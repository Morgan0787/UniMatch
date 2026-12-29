import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const DEFAULT_ALLOWED_ORIGINS = ["https://getunimatch.app"];
const MAX_BODY_BYTES = 16 * 1024;
const MAX_MESSAGE_LENGTH = 4000;
const MAX_EMAIL_LENGTH = 254;
const MAX_PAGE_PATH_LENGTH = 200;
const FEEDBACK_TYPES = new Set([
  "Suggestion",
  "Bug / Problem",
  "General Feedback",
]);
const RELATIVE_PATH_RE = /^\/(?!\/)[A-Za-z0-9/_-]{0,199}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getAllowedOrigins(): Set<string> {
  const raw = Deno.env.get("FEEDBACK_ALLOWED_ORIGINS");
  if (!raw || !raw.trim()) return new Set(DEFAULT_ALLOWED_ORIGINS);
  const parsed = raw
    .split(",")
    .map((item) => item.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return new Set(parsed.length > 0 ? parsed : DEFAULT_ALLOWED_ORIGINS);
}

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    Vary: "Origin",
    "Cache-Control": "no-store",
  };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] =
      "authorization, apikey, content-type, x-client-info";
  }
  return headers;
}

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  origin: string | null,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

async function readBoundedText(req: Request, maxBytes: number): Promise<string | null> {
  const reader = req.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function normalizePagePath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const path = trimmed.split(/[?#]/, 1)[0];
  if (path.length > MAX_PAGE_PATH_LENGTH || !RELATIVE_PATH_RE.test(path)) {
    return null;
  }
  return path;
}

function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "unknown";
}

async function resolveVerifiedEmail(
  req: Request,
  supabaseUrl: string,
  anonKey: string,
): Promise<string | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.toLowerCase().startsWith("bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token || token === anonKey) return null;

  try {
    const userRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: anonKey,
      },
    });
    if (!userRes.ok) return null;
    const user = await userRes.json();
    return typeof user?.email === "string" && user.email.trim()
      ? user.email.trim()
      : null;
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.get("origin");
  const isAllowedOrigin = origin !== null && allowedOrigins.has(origin);

  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin) {
      return jsonResponse(403, { error: "forbidden_origin" }, null);
    }
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (req.method !== "POST") {
    return jsonResponse(
      405,
      { error: "method_not_allowed" },
      isAllowedOrigin ? origin : null,
    );
  }

  if (!isAllowedOrigin) {
    return jsonResponse(403, { error: "forbidden_origin" }, null);
  }

  const rawText = await readBoundedText(req, MAX_BODY_BYTES);
  if (rawText === null) {
    return jsonResponse(413, { error: "payload_too_large" }, origin);
  }

  let payload: Record<string, unknown>;
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Invalid object");
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse(400, { error: "invalid_request" }, origin);
  }

  // Honeypot: silently accept bot submissions without writing to the database.
  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return jsonResponse(200, { submitted: true }, origin);
  }

  const feedbackType = typeof payload.feedback_type === "string"
    ? payload.feedback_type.trim()
    : "";
  if (!FEEDBACK_TYPES.has(feedbackType)) {
    return jsonResponse(400, { error: "invalid_request" }, origin);
  }

  const message = typeof payload.message === "string" ? payload.message.trim() : "";
  if (message.length < 1 || message.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse(400, { error: "invalid_request" }, origin);
  }

  const rawEmail = payload.email == null ? "" : payload.email;
  if (typeof rawEmail !== "string") {
    return jsonResponse(400, { error: "invalid_request" }, origin);
  }
  const email = rawEmail.trim();
  if (email.length > MAX_EMAIL_LENGTH || (email && !EMAIL_RE.test(email))) {
    return jsonResponse(400, { error: "invalid_request" }, origin);
  }

  const pageUrl = normalizePagePath(payload.page_url);

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(503, { error: "unavailable" }, origin);
  }

  const createdBy = anonKey
    ? await resolveVerifiedEmail(req, supabaseUrl, anonKey)
    : null;
  const ipHash = await sha256Hex(`unimatch-fb:${getClientIp(req)}`);
  const messageHash = await sha256Hex(message.toLowerCase());

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: result, error } = await adminClient.rpc(
    "submit_feedback_checked",
    {
      p_feedback_type: feedbackType,
      p_message: message,
      p_email: email || null,
      p_page_url: pageUrl,
      p_created_by: createdBy,
      p_ip_hash: ipHash,
      p_message_hash: messageHash,
    },
  );

  if (error) {
    return jsonResponse(500, { error: "unavailable" }, origin);
  }

  if (result === "rate_limited") {
    return jsonResponse(429, { error: "rate_limited" }, origin);
  }
  if (result === "storage_cap") {
    return jsonResponse(503, { error: "unavailable" }, origin);
  }

  return jsonResponse(200, { submitted: true }, origin);
});
