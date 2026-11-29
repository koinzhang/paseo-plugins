import type { PluginServerContext } from "@getpaseo/plugin/server";
import { MONO_SETTINGS } from "./shared/settings";

export default function contribute(server: PluginServerContext) {
  server.registerSettings(MONO_SETTINGS);
  return () => {};
}
