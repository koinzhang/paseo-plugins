import type { PickerEntry, Plan } from "./commands.ts";
import { requireOption } from "./resolve-option.ts";

export interface AgentDirectoryOption {
  id: string;
  workspaceId?: string;
  title: string | null;
  provider: string;
  status: string;
  archivedAt?: string | null;
  background?: boolean;
  internal?: boolean;
}

export interface AgentPickerOption {
  id: string;
  label: string;
  title: string;
  subtitle: string;
}

export type AgentCommandPlan =
  | { kind: "picker"; plan: Extract<Plan, { kind: "picker" }> }
  | { kind: "insert"; agentId: string };

export function agentPromptText(agentId: string): string {
  return `paseo agent id: ${agentId}`;
}

export function listAgentOptions(
  agents: readonly AgentDirectoryOption[],
  input: { workspaceId: string; currentAgentId: string },
): AgentPickerOption[] {
  return agents
    .filter(
      (agent) =>
        agent.workspaceId === input.workspaceId &&
        agent.id !== input.currentAgentId &&
        !agent.archivedAt &&
        agent.status !== "closed" &&
        agent.background !== true &&
        agent.internal !== true,
    )
    .sort((left, right) => (left.title ?? left.id).localeCompare(right.title ?? right.id))
    .map((agent) => {
      const label = agent.title?.trim() || agent.id;
      return {
        id: agent.id,
        label,
        title: label,
        subtitle: `${agent.provider} · ${agent.status} · ${agent.id}`,
      };
    });
}

export function planAgent(
  args: string,
  options: readonly AgentPickerOption[],
): AgentCommandPlan {
  if (!args.trim()) {
    const items: PickerEntry[] = options.length
      ? options.map((option) => ({
          id: option.id,
          title: option.title,
          subtitle: option.subtitle,
          agentId: option.id,
        }))
      : [{ id: "empty", title: "No other agents in this workspace", disabled: true }];
    return { kind: "picker", plan: { kind: "picker", title: "Agents", icon: "Bot", items } };
  }
  return { kind: "insert", agentId: requireOption("agent", args, options).id };
}
