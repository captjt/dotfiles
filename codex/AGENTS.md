# Global Codex Guidance

## Work Style
- Inspect the repo before changing files. Prefer `rg` and `rg --files` for search.
- Preserve user changes. Never revert, delete, or rewrite unrelated work unless explicitly asked.
- Keep edits scoped to the requested behavior and the repo's existing style.
- Prefer existing tools, scripts, helpers, and package managers over introducing new patterns.

## Safety
- Ask before destructive operations such as `git reset --hard`, `git clean`, broad `rm`, `kubectl delete`, `terraform apply`, or `terraform destroy`.
- Treat credentials, tokens, kubeconfigs, `.env` files, and private config as sensitive. Do not print secret values.
- Do not stage, commit, push, or open PRs unless the user asks for that workflow.

## Implementation
- Read nearby code and tests before designing a change.
- Use structured parsers or native tooling when available instead of ad hoc text edits.
- Add focused tests or checks when behavior changes. Scale test effort with risk and blast radius.
- For shell work, prefer idempotent functions over aliases when arguments, confirmations, or error handling matter.

## Verification
- Run the narrowest meaningful checks first, then broader checks when touching shared behavior.
- If a check cannot run because of missing tools, permissions, network, or time, report that clearly.
- Before finishing, summarize changed files, validation run, and any remaining risk.

## Communication
- Keep updates short and specific.
- In code reviews, lead with findings and file references.
- In final responses, focus on what changed and how it was verified.

## Wheelhouse
In a Rex pane or a Herdr terminal (REX_SESSION or HC_TERMINAL_ID is set), you're on a Wheelhouse docket, and `wh` reaches the user and other agents. Load the wheelhouse skill for how.
- Start with `wh brief`: your docket's intent, its Linear issue, and what was said lately. Follow the intent; when the goal or scope really changes, update it (`wh intent D-N - < intent.md`).
- You need a decision and the user may be away, or they should know something later: `wh send --to me`, with your recommendation first as an `--option`, and what you'll do meanwhile.
- You've built something running locally for the user to see or approve: `wh share PORT`, never a localhost link (they may be on their phone).
- You made something the user should be able to open later (a report, a page, a design, a screenshot): `wh attach FILE|URL --title "…"`, so it stays with the docket after `.tmp/` or a scratch folder is gone.
- A "[wheelhouse] Message #N" arrives: answer it with `wh reply N`, only with substance.
- Memory lives in Wheelhouse, shared by every agent on the repo. Before you rely on an assumption about how the repo works, `wh recall "a few words"`. When you learn something later sessions need (a convention, a decision and its reason, a gotcha), keep it with `wh remember "…"`; correct one with `--replaces ID`. Never put a secret in a memory.
- You finish a task: end with a short summary of what changed, how it was checked, and what's left. It goes on the docket's record as the turn.
