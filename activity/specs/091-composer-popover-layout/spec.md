# 091 — Composer popover layout

The composer Activity and Attention popovers must fit their host canvas, with readable insets and trailing counts/actions visible at narrower widths. Long lists and skill documents must remain reachable by vertical scrolling.

## Acceptance

- Regular popovers preserve a compact preferred width but shrink to the available content width.
- Compact sheets fill the host's offered width without imposing a desktop minimum.
- Both lists have consistent horizontal/vertical padding, and the count remains fully visible beside long labels.
- Bounded popovers support vertical scroll; short lists do not force full-height expansion.
- No data, permissions, query, registration or navigation changes.
