import assert from "node:assert/strict";
import { test } from "node:test";
import {
  agentPromptText,
  listAgentOptions,
  planAgent,
  type AgentDirectoryOption,
} from "./agent-command.ts";

const agents: AgentDirectoryOption[] = [
  { id: "current", workspaceId: "workspace", title: "Current", provider: "codex", status: "idle" },
  { id: "reviewer", workspaceId: "workspace", title: "Reviewer", provider: "claude", status: "running" },
  { id: "untitled", workspaceId: "workspace", title: null, provider: "codex", status: "idle" },
  { id: "other-workspace", workspaceId: "other", title: "Other", provider: "codex", status: "idle" },
  { id: "closed", workspaceId: "workspace", title: "Closed", provider: "codex", status: "closed" },
  { id: "archived", workspaceId: "workspace", title: "Archived", provider: "codex", status: "idle", archivedAt: "2026-11-29" },
  { id: "background", workspaceId: "workspace", title: "Background", provider: "codex", status: "idle", background: true },
  { id: "internal", workspaceId: "workspace", title: "Internal", provider: "codex", status: "idle", internal: true },
];

const options = listAgentOptions(agents, { workspaceId: "workspace", currentAgentId: "current" });

test("agent options keep only other visible agents in the current workspace", () => {
  assert.deepEqual(options.map((option) => option.id), ["closed", "reviewer", "untitled"]);
  assert.equal(options[0]?.title, "Closed");
  assert.equal(options[0]?.subtitle, "codex · closed · closed");
  assert.equal(options[1]?.title, "Reviewer");
  assert.equal(options[1]?.subtitle, "claude · running · reviewer");
});

test("agent picker includes the exact prompt insertion target", () => {
  const result = planAgent("", options);
  assert.equal(result.kind, "picker");
  if (result.kind !== "picker") return;
  assert.equal(result.plan.title, "Agents");
  assert.deepEqual(result.plan.items.map((item) => item.id), ["closed", "reviewer", "untitled"]);
  assert.equal(agentPromptText("reviewer"), "paseo agent id: reviewer ");
});

test("agent picker has a disabled empty state", () => {
  const result = planAgent("", []);
  assert.equal(result.kind, "picker");
  if (result.kind !== "picker") return;
  assert.deepEqual(result.plan.items, [
    { id: "empty", title: "No other agents in this workspace", disabled: true },
  ]);
});

test("agent argument matches by ID or title and rejects ambiguity", () => {
  assert.deepEqual(planAgent("Reviewer", options), { kind: "insert", agentId: "reviewer" });
  assert.deepEqual(planAgent("untitled", options), { kind: "insert", agentId: "untitled" });
  assert.deepEqual(planAgent("closed", options), { kind: "insert", agentId: "closed" });
  assert.throws(
    () => planAgent("review", [...options, { id: "review-2", label: "Review two", title: "Review two", subtitle: "codex · idle · review-2" }]),
    /Ambiguous agent/,
  );
});
