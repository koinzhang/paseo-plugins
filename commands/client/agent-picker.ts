import type { PluginClientContext } from "@getpaseo/plugin/client";
import type { AgentDirectoryOption } from "../shared/agent-command.ts";

export async function loadAgentOptions(
  paseo: PluginClientContext["paseo"],
): Promise<AgentDirectoryOption[]> {
  const agents = new Map<string, AgentDirectoryOption>();
  let page = await paseo.agents.list({
    filter: { includeArchived: false },
    page: { limit: 200 },
  });
  for (let pages = 0; ; pages++) {
    for (const { agent } of page.entries) agents.set(agent.id, agent);
    if (!page.pageInfo.hasMore) return [...agents.values()];
    if (!page.pageInfo.nextCursor || pages >= 99) {
      throw new Error("The agent directory pagination is incomplete.");
    }
    page = await paseo.agents.list({
      filter: { includeArchived: false },
      page: { limit: 200, cursor: page.pageInfo.nextCursor },
    });
  }
}
