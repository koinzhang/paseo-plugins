import { settingsRpc } from "@getpaseo/plugin";
import type { PluginClientContext } from "@getpaseo/plugin/client";
import { DisplaySettingsScreen } from "./client/settings-screen";
import { setMonoSettings } from "./client/settings-store";
import { installMonoWeb } from "./client/web";
import { MONO_THEMES } from "./shared/palette";
import { MONO_SETTINGS } from "./shared/settings";

export default function contribute(client: PluginClientContext) {
  const removers = MONO_THEMES.map((theme) => client.addTheme(theme));
  removers.push(
    client.addSettingsScreen({
      id: "display",
      title: "Settings",
      icon: "Settings",
      Component: DisplaySettingsScreen,
    }),
  );

  const removeWeb = installMonoWeb();
  let disposed = false;
  client
    .rpc(settingsRpc(MONO_SETTINGS.id).read, {})
    .then((result) => {
      if (disposed || result.status !== "ready") return;
      const parsed = MONO_SETTINGS.schema.safeParse(result.values);
      if (parsed.success) setMonoSettings(parsed.data);
    })
    .catch(() => {});

  return () => {
    disposed = true;
    removeWeb();
    for (const remove of removers) remove();
  };
}
