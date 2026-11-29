import type { PluginAgentCommandContext, PluginClientContext } from "@getpaseo/plugin/client";
import {
  planCancel,
  planEffort,
  planFeature,
  planMode,
  planModel,
  planProfile,
  planRename,
  type Plan,
} from "../shared/commands.ts";
import { agentPromptText, listAgentOptions, planAgent } from "../shared/agent-command.ts";
import { agentControl } from "../shared/rpc.ts";
import { composeResendPrompt, latestUserPrompt } from "../shared/resend.ts";
import { loadAgentOptions } from "./agent-picker.ts";
import { loadAgentState, loadProfiles } from "./agent-state.ts";
import type { PickerHost, RunPicker } from "./picker.tsx";
import { runtimeControlNotice } from "./runtime-notice.ts";
import { getDisabledCommands, subscribeDisabledCommands } from "./settings-store.ts";

type Context = PluginAgentCommandContext & { args: string };

/** Settings-page grouping. Order is the order of titled sections. */
export const COMMAND_SECTIONS = ["runtime", "session", "prompt"] as const;

export type CommandSection = (typeof COMMAND_SECTIONS)[number];

interface CommandMetadata {
  name: string;
  description: string;
  /** Longer help shown on the settings screen. */
  details: string;
  argumentHint: string;
  /** Which settings section this command belongs to. */
  section: CommandSection;
}

type CommandSpec = CommandMetadata &
  (
    | { plan(context: Context): Promise<Plan>; execute?: never }
    | { execute(context: Context): Promise<void>; plan?: never }
    | { agentPicker: true; plan?: never; execute?: never }
  );

async function renameCurrent(ctx: Context): Promise<void> {
  const request = planRename(ctx.args);
  if (request.target === "workspace") {
    await ctx.paseo.workspaces.ref(ctx.workspace.id).setTitle(request.title);
    return;
  }
  await ctx.rpc(agentControl, { op: "rename", agentId: ctx.agent.id, title: request.title });
}

async function resendLastPrompt(ctx: Context): Promise<void> {
  const agent = ctx.paseo.agents.ref(ctx.agent.id);
  let page = await agent.timeline.refetch({
    direction: "tail",
    projection: "projected",
    limit: 100,
  });
  while (true) {
    const prompt = latestUserPrompt(page.entries);
    if (prompt) {
      await agent.send(composeResendPrompt(prompt, ctx.args));
      return;
    }
    if (!page.hasOlder || !page.startCursor) {
      throw new Error("No previous user prompt to resend.");
    }
    page = await agent.timeline.refetch({
      direction: "before",
      cursor: page.startCursor,
      projection: "projected",
      limit: 100,
    });
  }
}

const AGENT_COMMAND: CommandSpec = {
  name: "agent",
  description: "Insert another workspace agent's paseo agent id",
  details:
    "Pick another visible agent in this workspace, or pass its title or ID. The ID is inserted into the current prompt without sending it.",
  argumentHint: "[agent]",
  section: "prompt",
  agentPicker: true,
};

export const COMMANDS: readonly CommandSpec[] = [
  {
    name: "model",
    description: "Show or switch the agent's model",
    details:
      "Pick from the provider's selectable models, or pass a model id or name. Matching is exact or by unique prefix.",
    argumentHint: "[model]",
    section: "runtime",
    plan: async (ctx) =>
      planModel(ctx.args, await loadAgentState(ctx.paseo, ctx.agent.id, { models: true })),
  },
  {
    name: "effort",
    description: "Show or set thinking effort",
    details:
      "Pick a thinking effort level of the current model, or pass one such as high.",
    argumentHint: "[level]",
    section: "runtime",
    plan: async (ctx) =>
      planEffort(ctx.args, await loadAgentState(ctx.paseo, ctx.agent.id, { models: true })),
  },
  {
    name: "profile",
    description: "Apply an agent profile's runtime settings",
    details:
      "Apply the model, mode, thinking and feature values of a saved agent profile. Fields that only apply at launch are skipped.",
    argumentHint: "[profile]",
    section: "runtime",
    plan: async (ctx) => {
      const [state, profiles] = await Promise.all([
        loadAgentState(ctx.paseo, ctx.agent.id, { models: true, modes: true }),
        loadProfiles(ctx.paseo),
      ]);
      return planProfile(ctx.args, state, profiles);
    },
  },
  {
    name: "mode",
    description: "Show or switch the agent's mode",
    details:
      "Pick a mode the agent supports, or pass one such as plan.",
    argumentHint: "[mode]",
    section: "runtime",
    plan: async (ctx) =>
      planMode(ctx.args, await loadAgentState(ctx.paseo, ctx.agent.id, { modes: true })),
  },
  {
    name: "feature",
    description: "Show or set a provider feature",
    details:
      "Browse provider features and their values, or pass a feature and value such as fast_mode on.",
    argumentHint: "[name] [value]",
    section: "runtime",
    plan: async (ctx) => planFeature(ctx.args, await loadAgentState(ctx.paseo, ctx.agent.id)),
  },
  {
    name: "rename",
    description: "Rename the tab or workspace",
    details:
      "Rename the current agent tab. Pass -w or --workspace to rename the workspace instead. -t and --tab are the same as the default.",
    argumentHint: "[-t|-w] <title>",
    section: "session",
    execute: renameCurrent,
  },
  {
    name: "cancel",
    description: "Cancel the agent's running turn",
    details:
      "Stop the current turn. Does nothing while the agent is idle.",
    argumentHint: "",
    section: "session",
    plan: async (ctx) => planCancel(ctx.agent.id, ctx.agent.status),
  },
  {
    name: "resend",
    description: "Resend the last user prompt",
    details:
      "Send the latest non-empty user prompt again. Text after the command is appended on a new line.",
    argumentHint: "[text]",
    section: "prompt",
    execute: resendLastPrompt,
  },
  AGENT_COMMAND,
];

function controlRunner(ctx: Context): RunPicker {
  return async (entry) => {
    const { control, note } = entry;
    if (!control) throw new Error("This option is unavailable.");
    const { notice } = await ctx.rpc(agentControl, control);
    const warning = notice && notice.type !== "info" ? notice.message : null;
    return [note, warning].filter(Boolean).join("\n") || null;
  };
}

function runtimeRunner(ctx: Context): RunPicker {
  return async (entry) => {
    const { control, note } = entry;
    if (!control) throw new Error("This option is unavailable.");
    if (control.op !== "model" && control.op !== "thinking" && control.op !== "mode") {
      throw new Error("This command must use the agent control RPC.");
    }
    const state = await loadAgentState(ctx.paseo, ctx.agent.id);
    const [composer] = ctx.composers({ agentId: ctx.agent.id });
    if (!composer) throw new Error("The agent's composer is unavailable.");
    if (control.op === "model") await composer.setModel(control.modelId);
    else if (control.op === "thinking") await composer.setThinking(control.thinkingOptionId);
    else await composer.setMode(control.modeId);
    return [note, runtimeControlNotice(state, control)].filter(Boolean).join("\n") || null;
  };
}

async function insertAgentId(
  client: PluginClientContext,
  agentId: string,
  targetAgentId: string,
): Promise<void> {
  const [composer] = client.composers({ agentId });
  if (!composer) throw new Error("The agent's composer is unavailable.");
  composer.insertText(agentPromptText(targetAgentId));
  await composer.focus();
}

async function executeAgentCommand(
  ctx: Context,
  client: PluginClientContext,
  pickers: PickerHost,
): Promise<void> {
  const options = listAgentOptions(await loadAgentOptions(ctx.paseo), {
    workspaceId: ctx.workspace.id,
    currentAgentId: ctx.agent.id,
  });
  const result = planAgent(ctx.args, options);
  if (result.kind === "insert") {
    await insertAgentId(client, ctx.agent.id, result.agentId);
    return;
  }
  pickers.show({ workspaceId: ctx.workspace.id, agentId: ctx.agent.id }, result.plan, async (entry) => {
    if (!entry.agentId) throw new Error("This option is unavailable.");
    await insertAgentId(client, ctx.agent.id, entry.agentId);
    return null;
  });
}

function addCommand(client: PluginClientContext, pickers: PickerHost, command: CommandSpec) {
  return client.addSlashCommand({
    name: command.name,
    description: command.description,
    argumentHint: command.argumentHint,
    context: "agent",
    async onSubmit(ctx) {
      if ("agentPicker" in command) {
        await executeAgentCommand({ ...ctx, args: ctx.args }, client, pickers);
        return;
      }
      if (command.execute) {
        await command.execute(ctx);
        return;
      }
      const plan = await command.plan(ctx);
      const run = ["model", "effort", "mode"].includes(command.name)
        ? runtimeRunner(ctx)
        : controlRunner(ctx);
      if (plan.kind === "picker") {
        pickers.show({ workspaceId: ctx.agent.workspaceId, agentId: ctx.agent.id }, plan, run);
        return;
      }
      const message = await run({ id: plan.control.op, title: "", control: plan.control, note: plan.note });
      if (message) throw new Error(message);
    },
  });
}

/** Registers the enabled commands and re-registers them in order whenever the settings change. */
export function registerCommands(client: PluginClientContext, pickers: PickerHost) {
  let removers: (() => void)[] = [];
  const clear = () => {
    for (const remove of removers) remove();
    removers = [];
  };
  const sync = (disabled: ReadonlySet<string>) => {
    clear();
    removers = COMMANDS.filter((command) => !disabled.has(command.name)).map((command) =>
      addCommand(client, pickers, command),
    );
  };
  sync(getDisabledCommands());
  const unsubscribe = subscribeDisabledCommands(sync);
  return () => {
    unsubscribe();
    clear();
  };
}
