-- Rate-limiting infrastructure for anonymous and authenticated feedback via Edge Function.
-- Raw IP addresses are never stored; only SHA-256 hashes are kept for 24 hours.

CREATE SCHEMA IF NOT EXISTS feedback_private;
REVOKE ALL ON SCHEMA feedback_private FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS feedback_private.rate_limit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip_hash text NOT NULL CHECK (char_length(ip_hash) = 64),
  message_hash text NOT NULL CHECK (char_length(message_hash) = 64),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_feedback_rate_limit_ip_created
  ON feedback_private.rate_limit_events (ip_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_feedback_rate_limit_created
  ON feedback_private.rate_limit_events (created_at DESC);

ALTER TABLE feedback_private.rate_limit_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE feedback_private.rate_limit_events FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.submit_feedback_checked(
  p_feedback_type text,
  p_message text,
  p_email text,
  p_page_url text,
  p_created_by text,
  p_ip_hash text,
  p_message_hash text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_ip_10m integer;
  v_ip_24h integer;
  v_global_1h integer;
  v_dup_5m boolean;
  v_total_rows integer;
BEGIN
  -- Prune expired rate-limit entries to keep the table tiny.
  DELETE FROM feedback_private.rate_limit_events
  WHERE created_at < pg_catalog.now() - interval '24 hours';

  -- Serialize checks briefly per IP hash to prevent concurrent burst bypasses.
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_ip_hash));

  SELECT pg_catalog.count(*) INTO v_total_rows FROM public.user_feedback;
  IF v_total_rows >= 5000 THEN
    RETURN 'storage_cap';
  END IF;

  SELECT pg_catalog.count(*) INTO v_global_1h
  FROM feedback_private.rate_limit_events
  WHERE created_at >= pg_catalog.now() - interval '1 hour';
  IF v_global_1h >= 100 THEN
    RETURN 'rate_limited';
  END IF;

  SELECT pg_catalog.count(*) INTO v_ip_10m
  FROM feedback_private.rate_limit_events
  WHERE ip_hash = p_ip_hash
    AND created_at >= pg_catalog.now() - interval '10 minutes';
  IF v_ip_10m >= 5 THEN
    RETURN 'rate_limited';
  END IF;

  SELECT pg_catalog.count(*) INTO v_ip_24h
  FROM feedback_private.rate_limit_events
  WHERE ip_hash = p_ip_hash
    AND created_at >= pg_catalog.now() - interval '24 hours';
  IF v_ip_24h >= 20 THEN
    RETURN 'rate_limited';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM feedback_private.rate_limit_events
    WHERE ip_hash = p_ip_hash
      AND message_hash = p_message_hash
      AND created_at >= pg_catalog.now() - interval '5 minutes'
  ) INTO v_dup_5m;

  IF v_dup_5m THEN
    RETURN 'duplicate';
  END IF;

  INSERT INTO feedback_private.rate_limit_events (ip_hash, message_hash)
  VALUES (p_ip_hash, p_message_hash);

  INSERT INTO public.user_feedback (feedback_type, message, email, page_url, created_by)
  VALUES (p_feedback_type, p_message, p_email, p_page_url, p_created_by);

  RETURN 'ok';
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.submit_feedback_checked(text, text, text, text, text, text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_feedback_checked(text, text, text, text, text, text, text)
  TO service_role;
