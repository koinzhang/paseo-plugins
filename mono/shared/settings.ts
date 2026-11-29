import { defineSettings } from "@getpaseo/plugin";
import { z } from "zod";

export const MONO_SETTINGS = defineSettings({
  id: "display",
  scope: "host",
  version: 1,
  schema: z.object({
    compactSidebarNav: z.boolean().default(true),
    minimalChrome: z.boolean().default(true),
    hideDictation: z.boolean().default(true),
    hideVoiceMode: z.boolean().default(true),
    enhancedFileAttachments: z.boolean().default(true),
    hideEmptyContextMeter: z.boolean().default(true),
  }),
});

export type MonoSettings = z.output<typeof MONO_SETTINGS.schema>;

export const DEFAULT_MONO_SETTINGS: MonoSettings = MONO_SETTINGS.schema.parse({});

type SettingsListener = (settings: MonoSettings) => void;

let current: MonoSettings = DEFAULT_MONO_SETTINGS;
const listeners = new Set<SettingsListener>();

export function getMonoSettings(): MonoSettings {
  return current;
}

export function publishMonoSettings(next: MonoSettings): void {
  if (sameMonoSettings(current, next)) return;
  current = next;
  for (const listener of listeners) listener(current);
}

export function subscribeMonoSettings(listener: SettingsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function sameMonoSettings(left: MonoSettings, right: MonoSettings): boolean {
  return (Object.keys(DEFAULT_MONO_SETTINGS) as (keyof MonoSettings)[]).every(
    (key) => left[key] === right[key],
  );
}
