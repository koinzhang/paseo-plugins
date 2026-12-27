import type { ViewStyle } from "react-native";

/** A preferred size, not a minimum: the host may offer a narrower canvas. */
export const POPOVER_WIDTH = 300;
export const POPOVER_INSET = { horizontal: 12, vertical: 8 } as const;

export function popoverFrame(compact: boolean): ViewStyle {
  return {
    width: compact ? "100%" : POPOVER_WIDTH,
    maxWidth: "100%",
    minWidth: 0,
    flexGrow: 0,
    flexShrink: 1,
    minHeight: 0,
  };
}

export const popoverContent: ViewStyle = {
  paddingHorizontal: POPOVER_INSET.horizontal,
  paddingVertical: POPOVER_INSET.vertical,
};
