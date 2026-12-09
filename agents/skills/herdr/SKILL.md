---
name: herdr
description: "Drive the Herdr app's window with herdr-app: list and arrange spaces, tabs and panes, open a space or tab for the user to look at, focus one, change layouts, keys or mods. Use when the user mentions Herdr or the Herdr app, or asks to show, arrange or open something in a Herdr space or tab. For starting, prompting, reading or waiting on agents and programs in herdr-core terminals, use the hc skill. Not the older herdr 0.9 multiplexer (the `herdr` command, HERDR_ENV)."
metadata:
  herdr-stub: "1"
---

<!-- Kept in ~/.dotfiles/agents/skills/herdr. It replaced the herdr 0.9 skill on 2026-12-08 (backup in ~/.local/share/rex-to-herdr-backup/2026-12-08). -->

Run `herdr-app --skill` and follow the guide it prints. It comes from the
installed Herdr app, so it describes the commands that version has.

If the command fails, start with `herdr-app status` and `herdr-app commands`.

- Your own terminal is `$HC_TERMINAL_ID` (a herdr-core address such as `t7`),
  not a pane ID.
- Never launch bare `herdr-app`, and never stop or restart the user's app or
  herdr-core.
- `REX_BLOCK` or `REX_SESSION` beside `HC_TERMINAL_ID` were inherited from the
  Rex pane that started herdr-core: you are in Herdr, not Rex.
