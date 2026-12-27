import assert from "node:assert/strict";
import { test } from "node:test";
import { POPOVER_WIDTH, popoverContent, popoverFrame } from "./popover-layout.ts";

test("regular and compact popovers can shrink to the host canvas", () => {
  assert.equal(popoverFrame(false).width, POPOVER_WIDTH);
  assert.equal(popoverFrame(true).width, "100%");
  for (const compact of [false, true]) {
    const frame = popoverFrame(compact);
    assert.equal(frame.maxWidth, "100%");
    assert.equal(frame.minWidth, 0);
    assert.equal(frame.flexGrow, 0);
    assert.equal(frame.flexShrink, 1);
    assert.equal(frame.minHeight, 0);
  }
});

test("popover content keeps both vertical and horizontal insets", () => {
  assert.ok(Number(popoverContent.paddingHorizontal) > 0);
  assert.ok(Number(popoverContent.paddingVertical) > 0);
});
