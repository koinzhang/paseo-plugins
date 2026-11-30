# Changelog

All notable changes to `@koinzhang/paseo-plugin-commands` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-11-30

Requires Paseo **>= 0.16.0**.

### Added

- `/agent [agent]` inserts another workspace agent's `paseo agent id: <id> ` into the current prompt without sending it. The picker lists other visible, unarchived agents in the same workspace, including closed agents that have not been opened on this client; passing a title or ID skips the picker.

### Fixed

- Web pickers anchor to the measured composer icon instead of an inferred pill box.
- The picker keeps its first measured width while open, preventing the `/agent` popover from shrinking frame by frame; later layout changes still update its height.

## [0.2.2] - 2026-11-26

Requires Paseo **>= 0.16.0**.

### Changed

- `/model`, `/effort`, and `/mode` use the public Composer API instead of the plugin's private daemon control connection.
- Align the plugin SDK and daemon client with Paseo 0.17.4.

### Fixed

- Desktop pickers use the native Popover lifecycle so Escape closes the menu without also triggering Paseo's global agent interrupt shortcut.

## [0.2.1] - 2026-11-06

### Changed

- Publish `npm-shrinkwrap.json` so the installed `@getpaseo/client` and `ws` tree is locked.

## [0.2.0] - 2026-11-05

Requires Paseo **>= 0.15.0**.

### Changed

- Align with Paseo 0.15: `@getpaseo/client@0.15.1` for the daemon control connection, and UI components import from `@getpaseo/plugin/client/ui`.

## [0.1.0] - 2026-09-28

Requires Paseo **>= 0.9.0**.

### Added

- `/model`, `/effort`, `/profile`, `/mode`, `/feature`, `/rename`, and `/cancel` agent slash commands. Options come from provider capabilities; without an argument, a command opens a picker marking the current value.
- `/rename` renames the current agent tab by default. `-t` / `--tab` do the same; `-w` / `--workspace` rename the workspace.
- `/resend [text]` agent slash command to resend the latest non-empty user prompt, appending optional text on a new line.
- Settings → Plugins → commands → Settings: turn each slash command on or off, grouped into Runtime, Session, and Prompt sections, with a short description of what it does.

[0.3.0]: https://github.com/koinzhang/paseo-plugins/releases/tag/commands-v0.3.0
[0.2.2]: https://github.com/koinzhang/paseo-plugins/releases/tag/commands-v0.2.2
[0.2.1]: https://github.com/koinzhang/paseo-plugins/releases/tag/commands-v0.2.1
[0.2.0]: https://github.com/koinzhang/paseo-plugins/releases/tag/commands-v0.2.0
[0.1.0]: https://github.com/koinzhang/paseo-plugins/releases/tag/commands-v0.1.0
