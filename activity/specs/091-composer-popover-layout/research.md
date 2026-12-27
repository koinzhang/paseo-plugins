# Research

Activity 0.8.2 upstream commit `9cc7801e17247cb20a17c133d687aaa971da4f94` uses a 300px minimum on regular popovers without padding and assumes the host owns outer scrolling. A 315px screenshot shows trailing values flush against/clipped by the host border.

Paseo host v0.22.4, source commit `c0accf5796c054f3c5a7efb20db2e85ea9af049e` (tag source checked; not an installed runtime): `packages/app/src/plugins/popover.tsx` uses `MenuSurface` bounded to 280–420px and 440px height; non-menu button popovers pass `scrollable=false` in `packages/app/src/plugins/buttons/view.tsx`. The host's `menu-overlay.browser.test.tsx` explicitly verifies zero padding for raw canvases and plugin-owned scrolling. The plugin's old assumption is no longer true at this host version, and a hard content minimum can defeat the host width cap. Keep compatibility with earlier scrollable hosts by allowing natural content height rather than imposing a fixed height.

## Verification

Isolated Chromium (React Native Web, actual Activity component sources, synthetic SDK/RPC data, bounded host-like container). At 280px the old count extends 21px past the host border; the changed count has 13px clearance and shows all five digits. Verified 280/315/420px regular and 260/390px compact, auto-sized host at 302px, natural short-list height, 25-row vertical scrolling without horizontal overflow, Skills/MCP switching, skill detail scrolling and 25-row Attention content. Full local typecheck and 293 node tests pass. This is not a live Paseo / native-device test.
