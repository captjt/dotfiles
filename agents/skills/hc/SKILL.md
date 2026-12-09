---
name: hc
description: "Run and drive programs and coding agents (Claude Code, Codex, Pi) in herdr-core terminals with hc: start one, send it a prompt, wait for its turn, read its screen, press keys, interrupt it, run on another machine, clean up. Use when the user asks to spin up, prompt, watch, delegate to or coordinate agents in Herdr, or to run a slow command in a terminal that stays alive. The Herdr equivalent of rex-agent. Requires HC_TERMINAL_ID or a running herdr-core. Not for Claude Code's in-process subagents (the Agent tool), and not for arranging the window (the herdr skill)."
metadata:
  herdr-stub: "1"
---

<!-- Kept in ~/.dotfiles/agents/skills/hc. Added 2026-12-08 for the move from Rex to Herdr. -->

Run `hc --skill` and follow the manual it prints. It comes from the installed
herdr-core, so it describes the commands that version has.

If the command fails, start with `hc --help` and `hc <command> --help`.

- Your own terminal is `$HC_TERMINAL_ID`. Terminals you start are your
  children and end when you end, unless started with `--outlive-parent`.
- Use `hc wait` instead of sleep.
- To message an agent or the user on a Wheelhouse docket, use `wh send` (the
  wheelhouse skill), not `hc send`: it goes on the record and waits for the
  agent's turn.
- `REX_BLOCK` or `REX_SESSION` beside `HC_TERMINAL_ID` were inherited from the
  Rex pane that started herdr-core: you are in Herdr, not Rex.
