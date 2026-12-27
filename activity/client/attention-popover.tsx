import {
  type PluginButtonContentProps,
  useAgent,
} from "@getpaseo/plugin/client";
import { useEffect, useMemo, type ReactNode } from "react";
import type { TextStyle, ViewStyle } from "react-native";
import {
  filterAttentionAgents,
  type AttentionAgentItem,
} from "./attention-agents.ts";
import { openAttentionAgent } from "./open-agent.ts";
import { useLatestUserMessagePreview } from "./use-latest-user-message.ts";
import { useAttentionStatuses } from "./attention-status-store.ts";
import { AgentRow, type AgentRowStyles } from "./workspace/agent-row.tsx";
import { CONTROL, ICON_SIZE, ROW_PADDING, TEXT, pillRadius } from "./design-tokens.ts";
import { useMessages } from "./use-app-language.ts";
import { ComposerPopoverBody, InlineEmpty } from "./ui.tsx";

function AttentionRow({
  item,
  theme,
  styles,
  onOpen,
}: {
  item: AttentionAgentItem;
  theme: PluginButtonContentProps["theme"];
  styles: AgentRowStyles;
  onOpen: () => void;
}): ReactNode {
  const title = useAgent(item.agentId, (agent) => agent.title);
  const preview = useLatestUserMessagePreview(item.agentId);
  useEffect(() => {
    if (preview.isError) {
      console.warn("[activity] latest user message preview failed", item.agentId, preview.error);
    }
  }, [preview.isError, preview.error, item.agentId]);

  const meta =
    preview.data ??
    (preview.isLoading ? "…" : null);

  return (
    <AgentRow
      label={title ?? item.agentId}
      archived={false}
      canOpen
      meta={meta}
      permissionCount={item.permissionCount}
      attentionKind={item.kind}
      running={false}
      busy={false}
      actionDisabled
      theme={theme}
      styles={styles}
      onOpen={onOpen}
    />
  );
}

/** Popover body: other agents in this workspace that need attention. */
export function AttentionPopover(props: PluginButtonContentProps) {
  const m = useMessages();
  if (props.context !== "agent") {
    return (
      <ComposerPopoverBody compact={props.layout.compact}>
        <InlineEmpty text={m.attention.agentOnly} color={props.theme.colors.foregroundMuted} />
      </ComposerPopoverBody>
    );
  }
  return <AttentionPopoverAgent {...props} context="agent" />;
}

function AttentionPopoverAgent(
  props: PluginButtonContentProps & { context: "agent" },
) {
  const { theme, layout, workspaceId, agentId, close } = props;
  const m = useMessages();
  const statuses = useAttentionStatuses(workspaceId);
  const items = useMemo(
    () => filterAttentionAgents(statuses, agentId),
    [statuses, agentId],
  );

  const styles = useMemo(() => {
    const row: ViewStyle = {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      paddingVertical: ROW_PADDING.dense,
    };
    const title: TextStyle = {
      ...TEXT.rowTitle,
      color: theme.colors.foreground,
    };
    return {
      agentListRow: row,
      agentIconWrap: {
        width: ICON_SIZE.leading,
        height: ICON_SIZE.leading,
        alignItems: "center",
        justifyContent: "center",
      } satisfies ViewStyle,
      runningBadge: { display: "none" } as ViewStyle,
      subAgentBadge: { display: "none" } as ViewStyle,
      subAgentBadgeText: { display: "none" } as TextStyle,
      listMain: { flex: 1, minWidth: 0, gap: 3 } satisfies ViewStyle,
      listLink: title,
      listTitle: title,
      listMeta: {
        ...TEXT.meta,
        color: theme.colors.foregroundMuted,
      } satisfies TextStyle,
      titleAction: { width: 0, height: 0 } satisfies ViewStyle,
      permissionBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 3,
        height: CONTROL.pillBadgeHeight,
        paddingHorizontal: 5,
        borderRadius: pillRadius(CONTROL.pillBadgeHeight),
        borderWidth: 1,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface1,
        flexShrink: 0,
      } satisfies ViewStyle,
      permissionBadgeText: {
        ...TEXT.pillBadge,
        color: theme.colors.statusWarning,
      } satisfies TextStyle,
    } satisfies AgentRowStyles;
  }, [theme]);

  if (!statuses) {
    return (
      <ComposerPopoverBody compact={layout.compact}>
        <InlineEmpty text={m.common.loading} color={theme.colors.foregroundMuted} />
      </ComposerPopoverBody>
    );
  }

  if (items.length === 0) {
    return (
      <ComposerPopoverBody compact={layout.compact}>
        <InlineEmpty text={m.attention.empty} color={theme.colors.foregroundMuted} />
      </ComposerPopoverBody>
    );
  }

  return (
    <ComposerPopoverBody compact={layout.compact} gap={2}>
      {items.map((item) => (
        <AttentionRow
          key={item.agentId}
          item={item}
          theme={theme}
          styles={styles}
          onOpen={() => {
            openAttentionAgent(item.agentId);
            close();
          }}
        />
      ))}
    </ComposerPopoverBody>
  );
}
