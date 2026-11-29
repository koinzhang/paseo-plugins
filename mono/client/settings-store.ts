import { publishMonoSettings, type MonoSettings } from "../shared/settings";

export { getMonoSettings, subscribeMonoSettings } from "../shared/settings";

export function setMonoSettings(next: MonoSettings): void {
  publishMonoSettings(next);
}
