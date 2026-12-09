---
name: pr-reply
description: "Answer review comments on Jordan's own GitHub PRs from his account (captjt), as an agent on his behalf: one reply per thread that leads with the outcome and the pushed commit, names the test that covers it, or gives the reason a point stays, plus answers to review bodies, re-requests to the reviewers, and a required footer naming the harness and model. Use when Jordan asks to address, answer, or reply to review comments on his PR. Not for reviewing someone else's PR: use pr-review-post."
---

# pr-reply

Replies post from Jordan's account (captjt), but an agent writes them, so
every reply says which one, on his behalf. You write a small JSON draft. The
`pr-reply` script renders it, checks it, and posts it. Never post replies with
`gh` directly.

```sh
reply=~/.agents/skills/pr-reply/scripts/pr-reply
```

## The loop

1. **See what's open**: `$reply open --repo acme/storefront --pr <n>`. It
   lists the unresolved threads whose last comment isn't Jordan's, the review
   bodies and conversation comments nothing of his has answered yet, and the
   reviewers to re-request.
2. **Fix what's valid**, with tests, and run each touched area's CI checks.
   Make one commit per area, such as `fix(web): address #<n> review`. Check that the PR is still open, then
   push. A push to a merged PR's deleted branch silently recreates it.
3. **Write the draft**: answer every item `open` listed, including the ones
   you didn't change.
4. **Dry-run, read it, then post** (see Posting).
5. If the behavior or a contract changed, update the PR description to
   match.

Don't resolve threads unless Jordan asks; the reviewers resolve them. Don't
watch the PR for more comments afterward.

## The voice

The footer says who wrote the reply, so the text never speaks in the first
person. Write "the description now says so", not "I updated the
description". Address the reviewer as "you". Leave out thanks, apologies, and
"great catch".

Lead with the outcome and the commit, then give the concrete change, then the
test that covers it:

```markdown
Fixed in 3e1a7c2d9. `parse_coupon_id` now refuses any whitespace or control
character anywhere in an ID, so `cpn_123 ` can no longer become a second
coupon with its own usage limit. `a_coupon_id_must_be_canonical` covers a
trailing space, tab, newline, NBSP and NUL.

---

<div align="right"><sub><i>Claude Code (Opus 5.5) on behalf of @captjt</i></sub></div>
```

- **Openers**: "Fixed in <sha>.", "Done in <sha>.", "Agreed, and fixed in
  <sha>.", "Narrowed in <sha>; see Sam's thread on L315." For a point
  that changes nothing: "Agreed. …" with what already covers it, or "Kept as
  is: …" with the reason. Never skip a point silently.
- **The change**: name what changed in the code's own terms (functions,
  fields, error text, in code spans), and the failure it prevents. Don't
  repeat the reviewer's comment back.
- **The test**: name the test that covers it, or the suite and its count
  ("the cart specs pass (142 tests)").
- **Several changes**: use bullets, one per change.
- **One point, one answer**: when another thread already answers it, point
  there ("Alex's L284 thread has the ordering") rather than repeating it.
- **Questions**: answer directly, first sentence.
- Plain American English. Never mention local files, `.tmp/` paths, or
  anything the reviewer can't see.

## The draft

```json
{
  "replies": [
    { "comment_id": 1234567890, "body": "Fixed in 5c8f0b2a4. …" }
  ],
  "answers": [
    {
      "url": "https://github.com/acme/storefront/pull/312#pullrequestreview-2345678901",
      "label": "Alex's review",
      "quote": "Optional: the sentence being answered",
      "body": "From your \"left open\" list:\n- **The upgrade order:** …"
    }
  ],
  "rerequest": ["alex-example"]
}
```

- `replies` answer review threads. `comment_id` is any comment in the thread;
  the script posts on the thread.
- `answers` answer review bodies and conversation comments, which have no
  thread. They post together as one conversation comment, each under a link
  to what it answers, which is how `open` knows they're answered. Answer a
  review body's point in the related thread instead when there is one.
- `rerequest`: the reviewers whose comments this round addressed, from
  `open`'s list. Leave out reviewers who approved with nothing to address.

## Posting

```sh
$reply post --repo acme/storefront --pr 312 --by "Claude Code (Opus 5.5)" --dry-run draft.json
$reply post --repo acme/storefront --pr 312 --by "Claude Code (Opus 5.5)" draft.json
```

- `--by` is required: your harness and model, as `<harness> (<model>)`, such
  as `Claude Code (Opus 5.5)` or `Codex (GPT-6.1-Sol)`. Name the model you're
  actually running on, from your own system prompt or config, by its display
  name. Never guess or copy the example.
- Exit 3 means a reply names a commit that isn't on GitHub. Push, then rerun.
- Exit 4 means the draft broke a rule, such as first-person text or a comment
  that isn't on this PR, or the PR isn't Jordan's. The message says which.
  Fix the draft and rerun.
- On success it prints `{replies, comment, rerequested}`.
