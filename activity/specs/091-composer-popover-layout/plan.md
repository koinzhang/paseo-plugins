# Plan

- Replace the hard minimum width with a preferred width and parent-relative cap, sharing the frame sizing/insets between the two popovers.
- Use a native ScrollView for the body, with natural short-content sizing and shrinkable height; no manual viewport sizes or CSS-only platform offsets.
- Reserve trailing count width without shrinking it; long names retain the existing one-line truncation.
- Verify token invariants and full local suite, then exercise actual React Native Web components with synthetic data in a bounded canvas.
