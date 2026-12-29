# UniMatch agent entrypoint

At the start of each UniMatch task, read “Сейчас” and “Как продолжать работу” in [ROADMAP.md](ROADMAP.md). Use its queue to resume work across chats. The user's latest request sets the scope. A roadmap entry alone does not authorize execution or publication.

When progress changes, update the roadmap before finishing. End substantive UniMatch replies with one short reminder in the user's language naming the next actionable step and why it matters, unless the user requests a different format or no reminder. Follow the current task through verification before moving the pointer.

Use `docs/agents/context/README.md` to choose context by task; read only the documents needed for the affected area. For imports, matching, university displays, auth access rules, or schema changes, apply `docs/agents/context/DECISIONS.md`.

For source, test, script, or documentation edits, read `CODING_STANDARDS.md`. Codex follows `docs/agents/WORKFLOW.md` for planning, delegation, and resuming multi-batch work. This project authorizes the subagent work specified there. OpenCode always follows `docs/agents/profiles/opencode/WORKFLOW.md`, including alongside Codex. For repeated public cost extraction, see `docs/agents/README.md`. Stop on free quota exhaustion without paid fallback.

Before completing a change, apply `docs/agents/context/MAINTENANCE.md` to decide which documentation needs updating. For switching tools or agent settings, read `docs/agents/README.md`.

## SEO & GEO tasks

For any task involving SEO, GEO, metadata, JSON-LD, `sitemap.xml`, `robots.txt`, redirects, URL slugs, internal linking, or thin-content rules:
1. First read `.agents/skills/project-seo/SKILL.md`.
2. Open only the 1–2 relevant files from `.agents/skills/project-seo/references/`.
3. Do **not** read `unimatch_seo_geo_playbook_2026.md` in full — use it only to look up a specific section if needed.

