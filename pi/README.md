# Pi

[Pi](https://pi.dev) is a terminal coding agent. `install.sh` installs it as a
global npm package on nvm's default Node (`nvm/default-packages` adds it to
every Node version nvm installs later), and links:

| Link | From |
| --- | --- |
| `~/.pi/agent/AGENTS.md` | `codex/AGENTS.md`, the global instructions Codex also uses |
| `~/.pi/agent/extensions` | `pi/extensions` |

Pi reads skills from `~/.agents/skills` itself, so every skill that
`agent-skills` manages is available in Pi too (see `agents/README.md`).

`~/.pi/agent/settings.json` (default model, installed pi packages) and
`~/.pi/agent/auth.json` (logins and API keys) stay local to each machine.

## Gemini on the Google AI Ultra plan

Pi is one of the apps in Google's
[AI Ultra coding-agent pilot](https://blog.google/innovation-and-ai/technology/developers-tools/google-ai-ultra-eligible-coding-agents/)
(through January 9, 2027).

1. Start `pi` and run `/login google-ai-ultra`.
2. In the browser, pick the personal `@gmail.com` account with the Ultra plan
   and allow access.
3. Pick a model with `/model`: Gemini 4 Hydrogen (fast), Neon (deep
   reasoning), Carbon (hardest work), or 3.5 Flash-Lite.

- Google ends the sign-in after 7 days; Pi asks you to `/login` again.
- The monthly allowance is shared by all four models. When it runs out, use a
  Gemini API key instead (`GEMINI_API_KEY` in `~/.localrc`, or **Google**
  under API keys in `/login`); those requests are billed to the key.
- Requests on the plan follow Google's Unpaid Services terms: Google may log
  prompts, code and responses and use them to improve its models. Don't use
  the plan on work or other confidential code.
- Use only Pi's built-in sign-in. Antigravity-login plugins and token bridges
  break Antigravity's terms and can cost you access.

## Extensions

Pi loads `~/.pi/agent/extensions/*.ts` and `*/index.ts` at startup; run
`/reload` after editing. `just pi-test` (part of `just check`) tests the
safety-gate rules.

| Extension | What it does |
| --- | --- |
| `safety-gate/` | Asks before commands that are hard to undo: recursive `rm`, `sudo`, force pushes, `git reset --hard`/`clean`/`checkout -- .`, mutating `kubectl`, `helm`, `terraform`/`terragrunt`, cloud deletes, `DROP TABLE`, publishing. Also asks before writing secrets and credentials (`.env*`, keys, kubeconfigs, `~/.localrc`, `~/.ssh`, `~/.kube`, Terraform state, `.git/`). With no UI to ask in (`pi -p`, RPC), it blocks and tells the agent to ask you. Rules: `safety-gate/rules.ts`. |
| `git-guard.ts` | Git runs with no-op editors and no prompts, so agent git commands can't hang on nvim or the commit template. Blocks `--no-verify`. |
| `plan-mode/` | `/plan` or Ctrl+Alt+P: read-only mode (no edit/write, read-only bash) for exploring and planning. Then choose to execute the numbered plan; `/plan-steps` shows progress. |
| `todo.ts` | A `todo` tool the agent keeps its task list in; `/todos` shows it. Stored in the session, so it follows `/fork` and `/tree`. |
| `git-checkpoint.ts` | Saves a `git stash create` snapshot before each turn. `/fork` to an earlier message offers to restore the code from then. Tracked files only; checkpoints last until Pi exits. |
| `notify.ts` | A desktop notification (terminal-notifier, or OSC 777) when Pi finishes and waits for you. |

`plan-mode/`, `todo.ts` and `git-checkpoint.ts` are adapted from Pi's MIT
example extensions (see `extensions/NOTICE.md`).

## Packages

Pi packages installed with `pi install` are recorded in the local
`settings.json`, like global skills: they stay on the machine. On a new
machine, install the ones you want:

```shell
# Web fetch and search (webfetch, websearch), pinned to a reviewed commit.
pi install git:github.com/dmmulroy/pi-web-tools@1590727735e383a741bb03b5a7ce460eb6717b14
```

`pi/env.zsh` points `websearch` at Exa's hosted endpoint. It works without a
key but is heavily rate limited; put `PI_WEB_TOOLS_EXA_API_KEY` in
`~/.localrc` to raise the limit. The Ultra plan doesn't support Google Search
grounding, so search has to come from a tool like this.

Packages run with your full permissions: read the source and pin a commit or
version before installing one.
