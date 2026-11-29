// Run with `npm run test:browser`; requires the local ego-browser CLI.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const root = process.cwd();
const require = createRequire(path.join(root, "package.json"));
const ts = require("typescript");

async function compile(file) {
  const source = (await fs.readFile(path.join(root, file), "utf8"))
    .replace(/^import[\s\S]*?from\s+["'][^"']+["'];\n/gm, "")
    .replace(/\bexport\s+/g, "");
  return ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None },
  }).outputText;
}

const source = [
  "shared/sidebar-nav.ts",
  "shared/changes-toolbar.ts",
  "shared/composer.ts",
  "shared/file-attachment.ts",
  "shared/palette.ts",
  "client/web.ts",
].map(compile);
const bundledSource = (await Promise.all(source)).join("\n");
const fixturePath = path.join(root, ".cache", "layout-browser-fixture.html");
await fs.mkdir(path.dirname(fixturePath), { recursive: true });
await fs.writeFile(fixturePath, "<!doctype html><html><head></head><body></body></html>");

async function runBrowser(source) {
  const task = await taskSpace("Mono layout regression");
  console.log({ spaceId: task.spaceId });
  const page = task.page("p1");
  await page.goto("http://127.0.0.1:8765/");
  await page.cdp("Page.bringToFront", {});
  const result = await page.evaluate(async (source) => {
    localStorage.clear();
    document.body.innerHTML = `
      <div id="sidebar" style="border-right:1px solid rgb(80,80,80)">
        <div id="navigation" style="display:flex;flex-direction:column;border-bottom:1px solid rgb(80,80,80)">
          <div><div data-testid="sidebar-global-new-workspace" aria-label="New workspace" style="width:200px;height:40px"><span>+</span><span>New workspace</span></div></div>
          <div><div data-testid="sidebar-sessions" aria-label="History" style="width:200px;height:40px"><span>H</span><span>History</span></div></div>
          <div><div data-testid="plugin-sidebar-activity" aria-label="Activity" style="width:200px;height:40px"><span>A</span><span>Activity</span></div></div>
        </div>
        <div data-testid="sidebar-footer" style="border-top:1px solid rgb(80,80,80)">
          <div data-testid="sidebar-footer-separator" style="border-bottom:1px solid rgb(80,80,80)">Usage</div>
          <div data-testid="sidebar-add-project" style="height:20px"></div>
          <div data-testid="sidebar-settings" style="height:20px"></div>
        </div>
      </div>
      <div data-testid="composer-dock-header" style="width:500px;height:36px"><div id="header-row" style="width:500px;border-bottom:1px solid rgb(80,80,80)"></div></div>
      <div data-testid="workspace-tabs-row" style="border-bottom:1px solid rgb(80,80,80)"></div>
      <div data-testid="workspace-explorer-sidebar">
        <div><div data-testid="explorer-sidebar-tab-rail" style="width:100px;height:26px"></div><div id="explorer-divider" style="height:1px;background:rgb(80,80,80)"></div></div>
        <div data-testid="changes-repository-header" style="height:36px;background:rgb(20,20,20);border-bottom:1px solid rgb(80,80,80)"></div>
        <div data-testid="forge-setup-callout">Set up the Git host</div>
      </div>
      <div data-testid="message-input-root">
        <div id="composer-outline" style="border:1px solid rgb(80,80,80)"><textarea data-composer-input style="font-size:17px"></textarea></div>
        <div role="button" data-mono-test-icon="dictation"><svg><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path></svg></div>
        <div role="button" data-mono-test-icon="voice"><svg><path d="M10 3v18"></path><path d="M22 10v3"></path></svg></div>
        <div id="meter-slot"><div data-testid="context-window-meter" aria-label="Context window: No context data"><svg><circle></circle></svg></div></div>
        <div data-testid="composer-workspace-file-attachment-pill"><div><div><span>old icon</span></div><div><div>research.md</div><div style="color:rgb(100,100,100)">commands/specs/001-agent-commands/research.md</div></div></div></div>
      </div>
      <div role="button" id="composer-pill" style="min-height:32px;border:1px solid rgb(80,80,80);border-radius:16px"></div>
      <div data-testid="combobox-desktop-container" style="border:1px solid rgb(90,100,110)"></div>
    `;
    const pendingFrames = new Map();
    let frameId = 0;
    const requestFrame = (callback) => {
      pendingFrames.set(++frameId, callback);
      return frameId;
    };
    const cancelFrame = (id) => pendingFrames.delete(id);
    let settings = {
      compactSidebarNav: true,
      minimalChrome: true,
      hideDictation: true,
      hideVoiceMode: true,
      enhancedFileAttachments: true,
      hideEmptyContextMeter: true,
    };
    let listener;
    const create = new Function(
      "Platform",
      "getMonoSettings",
      "subscribeMonoSettings",
      "requestAnimationFrame",
      "cancelAnimationFrame",
      `${source}\nreturn installMonoWeb();`,
    );
    let cleanup = create(
      { OS: "web" },
      () => settings,
      (next) => {
        listener = next;
        return () => { listener = undefined; };
      },
      requestFrame,
      cancelFrame,
    );
    async function settle() {
      for (let index = 0; index < 3; index++) {
        await new Promise((resolve) => setTimeout(resolve, 0));
        const callbacks = [...pendingFrames.values()];
        pendingFrames.clear();
        for (const callback of callbacks) callback(performance.now());
      }
    }
    await settle();
    const navigation = document.querySelector('[data-testid="sidebar-global-new-workspace"]');
    const file = document.querySelector('[data-testid="composer-workspace-file-attachment-pill"]');
    const icon = file.firstElementChild.firstElementChild;
    const title = icon.nextElementSibling.firstElementChild;
    const subtitle = title.nextElementSibling;
    const enabled = {
      navigationRow: getComputedStyle(document.querySelector("#navigation")).flexDirection,
      navigationLabelHidden: getComputedStyle(navigation.lastElementChild).display === "none",
      navigationTooltip: navigation.getAttribute("title"),
      chrome: document.documentElement.hasAttribute("data-mono-chrome"),
      sidebarDivider: getComputedStyle(document.querySelector('[data-testid="sidebar-footer"]')).borderTopColor,
      popoverWidth: getComputedStyle(document.querySelector('[data-testid="combobox-desktop-container"]')).borderTopWidth,
      voiceHidden: getComputedStyle(document.querySelector('[data-mono-test-icon="dictation"]')).display === "none",
      emptyMeterHidden: getComputedStyle(document.querySelector("#meter-slot")).display === "none",
      fileMark: icon.getAttribute("data-mono-file-icon"),
      fileFontSize: getComputedStyle(title).fontSize,
      shortPath: title.getAttribute("data-mono-file-path"),
      fullPath: file.getAttribute("title"),
      noModelUI: !document.querySelector('[data-mono-model-toggle], [data-mono-owned="model-visibility"]'),
    };
    file.click();
    const pathOpened = file.hasAttribute("data-mono-file-path-open");
    file.click();
    settings = { ...settings, hideEmptyContextMeter: false };
    document.querySelector('[data-testid="context-window-meter"] svg').innerHTML = "<circle></circle><circle></circle>";
    listener(settings);
    await settle();
    const populatedMeterVisible = getComputedStyle(document.querySelector('[data-testid="context-window-meter"]')).display !== "none";
    cleanup();
    cleanup = undefined;
    const restored = {
      noOwnedAttributes: !document.querySelector("[data-mono-nav-active], [data-mono-chrome], [data-mono-file-pill], [data-mono-empty-context]"),
      noOwnedStyles: !document.querySelector("[data-mono-owned]"),
      navigationLabel: getComputedStyle(navigation.lastElementChild).display !== "none",
      navigationTooltip: navigation.getAttribute("title") === null,
      subtitleVisible: getComputedStyle(subtitle).display !== "none",
      fileFontSize: file.style.getPropertyValue("--mono-file-font-size") === "",
      popoverWidth: getComputedStyle(document.querySelector('[data-testid="combobox-desktop-container"]')).borderTopWidth,
      voiceVisible: getComputedStyle(document.querySelector('[data-mono-test-icon="dictation"]')).display !== "none",
      pathClosed: !file.hasAttribute("data-mono-file-path-open"),
    };
    return { enabled, pathOpened, populatedMeterVisible, restored };
  }, source);
  console.log(result);
  assert.equal(result.enabled.navigationRow, "row");
  assert.equal(result.enabled.navigationLabelHidden, true);
  assert.equal(result.enabled.navigationTooltip, "New workspace");
  assert.equal(result.enabled.chrome, true);
  assert.equal(result.enabled.sidebarDivider, "rgba(0, 0, 0, 0)");
  assert.notEqual(result.enabled.popoverWidth, "1px");
  assert.equal(result.enabled.voiceHidden, true);
  assert.equal(result.enabled.emptyMeterHidden, true);
  assert.equal(result.enabled.fileMark, "↓");
  assert.equal(result.enabled.fileFontSize, "17px");
  assert.equal(result.enabled.shortPath, "commands/…/research.md");
  assert.equal(result.enabled.fullPath, "commands/specs/001-agent-commands/research.md");
  assert.equal(result.enabled.noModelUI, true);
  assert.equal(result.pathOpened, true);
  assert.equal(result.populatedMeterVisible, true);
  assert.deepEqual(result.restored, {
    noOwnedAttributes: true,
    noOwnedStyles: true,
    navigationLabel: true,
    navigationTooltip: true,
    subtitleVisible: true,
    fileFontSize: true,
    popoverWidth: "1px",
    voiceVisible: true,
    pathClosed: true,
  });
  console.log("PASS Mono layout: navigation, chrome, voice, attachments, context meter, cleanup");
}

const server = spawnSync;
const { spawn } = await import("node:child_process");
const httpServer = spawn(process.execPath, ["-e", `
  const http = require("node:http");
  const fs = require("node:fs");
  const file = ${JSON.stringify(fixturePath)};
  http.createServer((request, response) => {
    response.setHeader("content-type", "text/html");
    response.end(fs.readFileSync(file));
  }).listen(8765, "127.0.0.1");
`], { stdio: "ignore" });

try {
  const result = server("ego-browser", ["nodejs"], {
    input: `(${runBrowser.toString()})(${JSON.stringify(bundledSource)});`,
    encoding: "utf8",
  });
  process.stdout.write(result.stdout ?? "");
  process.stderr.write(result.stderr ?? "");
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} finally {
  httpServer.kill();
  await fs.rm(fixturePath, { force: true });
}
