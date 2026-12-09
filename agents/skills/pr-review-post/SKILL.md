---
name: pr-review-post
description: "Write and post a GitHub pull request review verdict, approve or request changes, from Jordan's account in his format: a one-sentence verdict, Blocking and Non-blocking bullets that point to inline comments, plain-prose inline comments with suggestion blocks, and a required footer naming the harness and model that reviewed on his behalf. Use whenever an agent posts an approval or a changes request on someone else's PR for Jordan, outside rex-reviewer's own rounds. Not for replying to review comments on Jordan's own PRs: use pr-reply."
---

# pr-review-post

Reviews post from Jordan's account (captjt), so they follow his format, and
they always say which agent reviewed, on his behalf. You write a small JSON draft. The `post-review`
script renders it, checks it, and posts it. Never post a review with `gh`
directly.

## The format

```markdown
Changes are needed before merge: the moved Export button works while stores
are still loading, so an export meant for one store can include every store's
orders.

**Blocking**
- Export works before stores load; details in the inline comment on `OrdersPage.tsx:142`.

**Non-blocking**
- A fast double-click on Sign in starts two OAuth logins; details in the inline comment on `sign-in-button.tsx:27`.
- +1 to [Alex's point on the docs screenshots](https://github.com/…#discussion_r…): the orders screenshot still shows the old heading.

Checked at the head: the web app's `just ci` (512 tests) and the orders browser tests (38) pass.

---

<div align="right"><sub><i>Codex (GPT-6.1-Sol) on behalf of @captjt · checked by Claude Code (Opus 5.5)</i></sub></div>
```

An inline comment is plain prose, with a suggestion block when the fix
replaces the commented lines:

````markdown
Please keep this disabled until stores load. While `isStoresLoading` is
true, the dialog gets no stores, hides the store choice, and exports every
store's orders. On main the button didn't render until both queries settled.

```suggestion
<Button disabled={isOrdersLoading || isStoresLoading} onClick={() => setIsExportOpen(true)}>
```

---

<div align="right"><sub><i>Codex (GPT-6.1-Sol) on behalf of @captjt</i></sub></div>
````

The script adds the bullets' "details in the inline comment" pointers, the
section headings, the footers, and the hidden marker. You don't write those.
The footer names the agent with `--by` and `--checked-by`, and the account
from `gh`.

## Writing it

- **Verdict**: one or two sentences. For a changes request, say what has to
  change and the consequence. For an approval, say why it's safe to merge. On
  a later round, say what changed since the last review.
- **Bullets**: one line each, the defect and its consequence. Don't repeat
  the inline comment.
- **Other reviewers**: when someone already raised a point, don't file it
  again. Add a finding with `plus_one` linking their thread, and add to it
  only what's new.
- **Inline comments**: lead with the ask ("Please …") or the defect. Then
  give the concrete failure: what breaks, for whom, and how. Compare with
  main when it's a regression, then give the fix. Use `suggestion` only when
  it's the exact replacement for lines `start_line` to `line` at the head.
- **Checked**: at most one sentence on what was run, such as the tests that
  pass and the probes that reproduce. It isn't an inventory.
- **Voice**: no "I", "my", "we", or "our". The footer says who reviewed. The
  script refuses first-person text outside code. Refer to captjt's earlier
  reviews as "the last review".
- Plain American English for the PR author. Never refer to local files or
  `.tmp/` paths, which the author can't see.

## Severity and verdict

- **Blocking** needs a concrete failure the PR would ship: a bug, a security
  or privacy hole, data loss, a broken contract or migration, a regression
  against main, or a contradiction of the PR's own description. A risk with
  no demonstrated failure is non-blocking.
- `REQUEST_CHANGES` when at least one finding is blocking, `APPROVE`
  otherwise. The script refuses any other pairing.

## The draft

```json
{
  "event": "REQUEST_CHANGES",
  "verdict": "One or two sentences.",
  "findings": [
    {
      "severity": "blocking",
      "title": "Short claim, used as the bullet unless bullet is set",
      "bullet": "Optional one-line bullet text",
      "path": "apps/web/src/routes/orders/OrdersPage.tsx",
      "line": 142,
      "start_line": 140,
      "body": "The inline comment.",
      "suggestion": "Exact replacement for lines start_line..line"
    },
    {
      "severity": "non-blocking",
      "plus_one": "https://github.com/acme/storefront/pull/327#discussion_r…",
      "plus_one_label": "Alex's point on the docs screenshots",
      "bullet": "What to add to it, if anything"
    }
  ],
  "checked": "Optional: one sentence on what was run.",
  "merge_risk": {
    "alignment": { "verdict": "good", "gaps": [] },
    "impact": { "verdict": "medium", "gaps": ["Changes the shared `StoreNav`, used on every store page."] },
    "verification": { "verdict": "decent", "gaps": ["No screenshot of the new nav; the e2e specs cover it."] },
    "rollback_cost": { "verdict": "low", "gaps": [] },
    "error_detection": { "verdict": "n/a", "gaps": [] }
  },
  "replies": [
    { "comment_id": 2345678012, "body": "Fixed in 9b2d4e1: the button now waits for both queries." }
  ]
}
```

- `path` and `line` are on the PR head, the RIGHT side. A line outside the
  diff can't carry an inline comment, so that finding's body goes under its
  bullet, with its location.
- `replies` go under captjt's own earlier inline comments: "Fixed in <sha>:
  …" or "Still open: …". They post before the review. Never resolve threads.
- `merge_risk` is optional, and required in pr-review rounds. It holds the
  merge-risk skill's five verdicts (`~/.agents/skills/merge-risk/SKILL.md`),
  each with its gaps. The script weighs them into low, medium or high with the
  skill's formula, and shows the block after the "Checked" line:
  `**Merge risk: medium**`, then one line per category with its gaps as
  bullets. Write the verdicts; never the score or the level.
- Merge risk informs; it never blocks. It doesn't change the event or stop
  a review from posting. A high-risk PR with no concrete failure is still
  approved, and the block tells everyone where the risk is.

## Posting

Rex review rounds run on rex-reviewer (github.com/captjt/rex-reviewer), which
has its own briefs and posting action, `rex do reviewer_post`. This skill is
for reviews posted any other way. Dry-run first and read the preview:

```sh
post=~/.agents/skills/pr-review-post/scripts/post-review
$post --repo acme/storefront --pr 327 --head <sha> --by "Claude Code (Opus 5.5)" --dry-run draft.json
$post --repo acme/storefront --pr 327 --head <sha> --by "Claude Code (Opus 5.5)" draft.json
```

- `--by` is required: the harness and model that reviewed, as
  `<harness> (<model>)`, such as `Claude Code (Opus 5.5)` or
  `Codex (GPT-6.1-Sol)`. Name the model you're actually running on, from your
  own system prompt or config, by its display name. Never guess or copy the
  example. When another agent reviewed and you checked, pass its name as
  `--by` and yours as `--checked-by`.
- Always pass `--head` with the commit you reviewed. The script refuses if
  the PR moved (exit 3). Review the new commits, then post.
- Exit 4 means the draft broke a rule. The message says which. Fix the draft
  and rerun.
- On success it prints `{review_id, state, url, inline, replies}`.
