# UniMatch workflow: direct OpenCode Free

Use direct opencode/deepseek-v4.1-flash-free with --pure by default. The isolated cost script also supports explicit -FreeModel mimo for opencode/mimo-v2.6-flash-free. No routed roles, paid models, automatic provider changes or quota retries. Stop on a free limit and preserve the pending task. Prefer scripts to repeated LLM transformations.

For /um-costs use only the supplied public excerpt. Return draft JSON without skills, tools, delegation or checkpoints. The lead verifies source scope and owns integration.

## Planner

The headings describe phases in one session. For small changes work directly. For larger changes use Plan to select context from docs/agents/context/README.md and plan small batches with a focused check.

## Coder

Use only the current approved batch and relevant Skills. Inspect named files plus the minimum direct dependencies, preserve unrelated work, write incrementally, and run a smoke check immediately after the batch. For UI, cover loading, error, disabled, focus, mobile, success, and reduced-motion states where relevant.

## Reviewer

Review the diff first, then verify in stages: build/typecheck, focused behavior, and only then browser/accessibility/security checks relevant to the batch. For UI, use `playwright`, `web-accessibility-review`, and screenshot evidence when applicable. For backend/auth/input/secrets, use `backend-engineering` and `security-best-practices` as relevant. Return PASS or FAIL with concrete evidence and exact remediation; do not edit.

## Repair loop

After every batch, maintain `.opencode/session/<task-slug>.md` with completed files, remaining files, verified contracts, commands/results, failed attempts, and next action. Keep only the failed criteria, affected files, failing command and next action for repairs. After two failures on the same batch, stop and report the blocker. Keep ordinary tasks to at most two repair cycles; do not re-plan unchanged work or rescan the entire repository.

## Skills

Skills are available through OpenCode's native `skill` tool. Agents should load them when the task matches, not merely mention them in prose. Do not ask the user to approve trusted local Skills individually. If a Skill is not relevant, do not load it just to enlarge a checklist.

## Documentation completion

The lead applies `docs/agents/context/MAINTENANCE.md` before finishing, updates affected documents and checks them against implementation. Preserve historical imports and distinguish implemented, verified, and planned work. Record documentation updates or no impact in the task checkpoint.
