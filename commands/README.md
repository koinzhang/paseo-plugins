# Commands

Essential client-side slash commands for controlling the current Paseo agent.

Commands:

- `/model [model]` — show or switch the model
- `/effort [level]` — show or set thinking effort
- `/profile [profile]` — apply an agent profile's runtime settings (model, mode, effort, features)
- `/mode [mode]` — show or switch the mode
- `/feature [name] [value]` — show or set a provider feature
- `/rename [-t|-w] <title>` — rename the current tab, or the workspace with `-w`
- `/cancel` — cancel the running turn
- `/resend [text]` — resend the latest non-empty user prompt, appending any text on a new line
- `/agent [agent]` — insert another workspace agent's `paseo agent id: <id> ` into the current prompt

Options come from what the agent's provider reports; nothing is hardcoded. Without an argument,
a command opens a menu right away, anchored above the composer on desktop and as a sheet on
mobile, with the current choice checked. Input is matched case-insensitively by ID, label, or
alias: an exact match wins, then a unique prefix, then a unique substring (models skip the
substring stage). Ambiguous input lists the candidates. `/rename` without a flag renames the
current tab; `-t` and `--tab` do the same, and `-w` or `--workspace` renames the workspace.
`/resend` resends the latest prompt as text, appending extra text after one newline.
`/agent` lists other visible, unarchived agents in the same workspace, including closed agents
that have not been opened on this client. Selecting one inserts its paseo agent id without sending
the prompt. Pass an agent title or ID to skip the picker.

Turn individual commands on or off in **Settings → Plugins → commands → Settings**. A disabled command disappears
from slash autocomplete, so the provider's own command of the same name (if any) takes over.

## Examples

```text
/model gpt-5.6-sol
/effort high
/feature fast_mode on
/profile reviewer
/rename Payment Review
/rename -w Payments work
/resend Also cover the empty input
/agent Reviewer
```

## Install

```bash
paseo plugin add npm:@koinzhang/paseo-plugin-commands
```

To install from GitHub, use `paseo plugin add github:koinzhang/paseo-plugins:commands`.

Requires Paseo >= 0.16.0. `/model`, `/effort`, and `/mode` use the public Composer API. Profile,
feature, rename, and cancel controls use the daemon side of the plugin, which connects to its local
daemon (`PASEO_LISTEN` or `$PASEO_HOME/paseo.pid`). If the daemon requires a password, set
`PASEO_PASSWORD` for it.

## Development

```bash
cd commands
npm install
npm run typecheck
npm test
paseo plugin install "$PWD"
paseo plugin reload commands
```

Command definitions and option matching live in `shared/` (`commands.ts`, `parse.ts`,
`resolve-option.ts`), model / effort / mode writes use the public Composer API, the remaining
daemon-side controls live in `server/`, and the menus plus settings UI live in `client/`. Specs are
in [`specs/`](./specs/).
