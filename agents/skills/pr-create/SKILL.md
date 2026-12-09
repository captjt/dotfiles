---
name: pr-create
description: "Open a GitHub pull request for work an agent built, or update an open PR's description, from Jordan's account (captjt) in his format: a Conventional Commit title, the Linear line, a short why, What changes, optional Deploy or What stays sections, Testing with the commands and counts, and a required footer naming the harness and model on his behalf. Use whenever an agent opens a PR or rewrites a PR description for Jordan, including after a review round changes the behavior. Not for reviewing PRs (pr-review-post) or replying to review comments (pr-reply)."
---

# pr-create

PRs open from Jordan's account (captjt), but an agent wrote them, so every
description ends with a footer that names the agent, on his behalf. You write
the body as markdown. The `pr-create` script checks it, adds the footer, and
opens the PR or updates its description. Never open a PR with `gh` directly.

The footer replaces Claude Code's "🤖 Generated with Claude Code" line, so
don't add that line. The script removes it if it's there.

```sh
pr=~/.agents/skills/pr-create/scripts/pr-create
```

## Before opening

1. Branch from an up-to-date `main`, and make Conventional Commits with the
   area as the scope (see the repo's `CONTRIBUTING.md`).
2. For each area you touched, run the repo's format and CI checks (its
   `CONTRIBUTING.md`, `justfile` or `Makefile` says which).
3. Push: `git push -u origin <branch>`. The script refuses a branch with
   commits GitHub doesn't have.

## The title

A Conventional Commit that names the area and says what the change does, in
lowercase after the colon: `feat(cli): add a --json flag to status`,
`fix(web): wait for stores to load before enabling Export`. Use `!` after the
scope for a breaking change.

## The body

```markdown
Part of ENG-142. This is PR 2 of 3.

**Draft. It ships in the same release as the rest of ENG-142, and deploys
after the web checkout's coupon picker (#318) is live.** Until then, the web
app still sends a typed coupon code, and this turns that into a 400.

Carts now hold a coupon by its ID, so renaming a coupon no longer breaks the
carts that already have it.

## What changes

- `apply_coupon` accepts only a canonical coupon ID (`cpn_…`). A typed code
  gets a 400, whether it's sent as `coupon` or as the deprecated
  `couponCode`.
- **API change:** `couponCode`'s schema example is now a coupon ID. OpenAPI
  is regenerated.

## What stays

- Carts that already hold a typed code keep it until checkout. ENG-151
  removes code lookups once none are left.

## Testing

- `just ci` in `services/api` passes: 212 unit tests, plus the migration and
  OpenAPI checks.
- Tests cover a typed code under either field name refused before any
  database work, and padded or control-character IDs refused.
```

- **First line**: the Linear issue. "Closes ENG-N." when this PR completes
  it, "Part of ENG-N." otherwise. Add the PR's place in a stack ("This is PR
  2 of 3.", "**Stacked on #305**, which this PR targets. It retargets to
  `main` once #305 merges.").
- **Ordering and draft notes** go next, in bold, only when they matter: why
  it's a draft, what must deploy first, what must merge before it.
- **Why**: one short paragraph. The problem, or the decision this
  implements, in terms of who it affects. Rationale belongs here, not in a
  new doc in the repo.
- **What changes**: bullets about behavior, not a file-by-file list. Use
  bold lead-ins to group them by area or route, and nested bullets for
  detail. Name code in code spans. Flag `**API change:**` and
  `**Breaking:**` explicitly, with the migration.
- **Optional sections**, only when they carry something: `## What stays`
  (what deliberately didn't change, and why), `## Deploy` (order,
  migrations, config), `## Notes`, `## Decisions to check` (open choices for
  the reviewer), `## Before ready` (what a draft still needs).
- **Testing**: the exact commands run, with their results and counts, then
  what the new tests cover. Include probes and manual checks that settled a
  question.

## The voice

- No "I", "my", "we", or "our". The footer says who wrote it. Write
  "OpenAPI is regenerated", not "I regenerated OpenAPI".
- Plain American English. Use the product and component names the repo's
  own docs use, spelled the same way.
- Never mention local files, `.tmp/` paths, scratch notes, or anything the
  reviewer can't see.

## Linear

Linear reads closing words (close, fix, resolve, complete, in any tense)
before an issue ID in the title, the body, and the commits. It then moves
that issue, assigns it to Jordan, and closes it when the PR merges.

- Use a closing word only for the issue this PR completes, and pass that ID
  with `--closes`. The script refuses a closing word before any other ID.
- Mention other issues neutrally: "the ENG-120 fix", "ENG-151 removes it".
- After opening, check the state of every issue the PR mentions.

## Opening and updating

```sh
$pr --repo acme/storefront --title "feat(api): …" --by "Claude Code (Opus 5.5)" --closes ENG-142 --dry-run body.md
$pr --repo acme/storefront --title "feat(api): …" --by "Claude Code (Opus 5.5)" --closes ENG-142 body.md
```

- Write the body to a scratch file, dry-run it, read it, then open.
- `--by` is required: your harness and model, as `<harness> (<model>)`, such
  as `Claude Code (Opus 5.5)` or `Codex (GPT-6.1-Sol)`. Name the model you're
  actually running on, from your own system prompt or config, by its display
  name. Never guess or copy the example.
- `--draft` when Jordan asks for one, or when the PR can't merge yet, such as
  part of a release that ships together.
- `--reviewer LOGIN` only for the reviewers Jordan names.
- **Updating**: when a later commit changes the behavior or a contract, such
  as after a review round, update the description to match:
  `$pr --repo acme/storefront --pr <n> --by "…" body.md`. Start from the
  current body (`gh pr view <n> --json body --jq .body`). The script swaps
  the old footer for yours.
- Exit 3 means commits aren't pushed. Exit 4 means a rule broke: the title,
  first person, a Linear closing word, a branch that already has a PR, or a
  merged PR. The message says which.
- On success it prints `{pr, url, draft}`, or `{pr, url, updated}`.
