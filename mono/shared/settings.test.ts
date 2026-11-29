import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_MONO_SETTINGS, MONO_SETTINGS, sameMonoSettings } from "./settings.ts";

test("every tweak is enabled by default", () => {
  assert.deepEqual(DEFAULT_MONO_SETTINGS, {
    compactSidebarNav: true,
    minimalChrome: true,
    hideDictation: true,
    hideVoiceMode: true,
    enhancedFileAttachments: true,
    hideEmptyContextMeter: true,
  });
});

test("each setting is stored independently", () => {
  assert.deepEqual(MONO_SETTINGS.schema.parse({ hideDictation: false, enhancedFileAttachments: false }), {
    compactSidebarNav: true,
    minimalChrome: true,
    hideDictation: false,
    hideVoiceMode: true,
    enhancedFileAttachments: false,
    hideEmptyContextMeter: true,
  });
});

test("settings equality compares every field", () => {
  assert.equal(sameMonoSettings(DEFAULT_MONO_SETTINGS, { ...DEFAULT_MONO_SETTINGS }), true);
  assert.equal(
    sameMonoSettings(DEFAULT_MONO_SETTINGS, { ...DEFAULT_MONO_SETTINGS, compactSidebarNav: false }),
    false,
  );
  assert.equal(
    sameMonoSettings(DEFAULT_MONO_SETTINGS, { ...DEFAULT_MONO_SETTINGS, enhancedFileAttachments: false }),
    false,
  );
});
