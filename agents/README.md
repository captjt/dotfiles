# Agent Skills

`~/.agents/skills` holds two kinds of skills side by side:

| Kind | Where it lives | Committed? |
| --- | --- | --- |
| **dotfiles** | `agents/skills/<name>` in this repo, linked into `~/.agents/skills` | Yes |
| **global** | a folder in `~/.agents/skills`, installed by the [skills CLI](https://github.com/vercel-labs/skills) and tracked in its lock (`~/.agents/.skill-lock.json`) | No, local to the machine |

Pi and Codex read `~/.agents/skills` directly. `agent-skills link` also links
every skill into the agents that use their own folder: Claude Code
(`~/.claude/skills`), Codex (`~/.codex/skills`), Droid (`~/.factory/skills`),
and Antigravity (`~/.gemini/config/skills`).

## agent-skills

`bin/agent-skills` (on PATH through `~/.bin`) manages both kinds:

```shell
agent-skills list                    # every skill, its kind, and its source
agent-skills add owner/repo          # install a global skill (pick which ones)
agent-skills add mattpocock/skills --skill handoff
agent-skills update                  # update global skills from their sources
agent-skills remove handoff          # remove a global skill
agent-skills new my-skill            # start a dotfiles skill in agents/skills
agent-skills adopt handoff           # move a global skill into the dotfiles
agent-skills link                    # relink after a pull, and prune broken links
```

Try a skill as a global install first, and `adopt` it once it's worth having
on every machine. Commit `agents/skills/<name>` after `new` or `adopt`.

`install.sh` runs `agent-skills link`, and so does `just agent-skills`.

## Notes

- Give a global skill a name no dotfiles skill uses. `agent-skills link` warns
  when both exist and leaves them as they are.
- Older setups linked all of `~/.agents` into this repo, so global installs
  landed in the dotfiles. `agent-skills link` replaces that link with a real
  folder (only the link is removed).
- An app that installs its own skill into `~/.agents/skills` (Wheelhouse does)
  writes into the repo when that skill is a dotfiles skill, because the entry
  is a link.
