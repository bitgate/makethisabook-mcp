import { spawn } from "node:child_process";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { VERSION } from "../src/version.js";

const BUNDLE_PATH = resolve(import.meta.dirname, "..", "dist/index.js");

interface JsonRpcResponse {
  jsonrpc: "2.0";
  id?: number;
  result?: Record<string, unknown>;
  error?: { code: number; message: string };
}

async function runStdioSession(messages: Array<Record<string, unknown>>): Promise<JsonRpcResponse[]> {
  return new Promise((resolvePromise, reject) => {
    const child = spawn(process.execPath, [BUNDLE_PATH], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    const responses: JsonRpcResponse[] = [];
    let buffer = "";
    let stderr = "";
    const expectedResponses = messages.filter((m) => "id" in m).length;

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`MCP stdio session timed out. Got ${responses.length}/${expectedResponses} responses. stderr=${stderr}`));
    }, 15000);

    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });

    child.stdout.on("data", (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          responses.push(JSON.parse(trimmed) as JsonRpcResponse);
        } catch {
          clearTimeout(timer);
          child.kill("SIGKILL");
          reject(new Error(`Non-JSON line written to MCP stdout: ${trimmed}`));
          return;
        }
      }
      if (responses.length >= expectedResponses) {
        clearTimeout(timer);
        child.stdin.end();
        child.kill("SIGTERM");
        resolvePromise(responses);
      }
    });

    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });

    for (const msg of messages) {
      child.stdin.write(`${JSON.stringify(msg)}\n`);
    }
  });
}

describe("MCP stdio JSON-RPC round-trip against bundled dist/index.js", () => {
  it("initializes, lists all 6 tools, and executes every tool cleanly", async () => {
    const responses = await runStdioSession([
      {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "vitest-client", version: "1.0.0" },
        },
      },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} },
      {
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "kdp_spine_and_cover", arguments: { pages: 240, trim: "6x9", paper: "cream" } },
      },
      {
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "kdp_margins_and_gutter", arguments: { pages: 240, bleed: true, trim: "6x9" } },
      },
      {
        jsonrpc: "2.0",
        id: 5,
        method: "tools/call",
        params: {
          name: "kdp_royalty_and_print_cost",
          arguments: { pages: 300, listPrice: 14.99, paper: "white", trim: "6x9", marketplace: "US" },
        },
      },
      {
        jsonrpc: "2.0",
        id: 6,
        method: "tools/call",
        params: {
          name: "kdp_preflight_check",
          arguments: { pages: 240, trim: "6x9", paper: "cream", coverWidthIn: 12.85, coverHeightIn: 9.25 },
        },
      },
      {
        jsonrpc: "2.0",
        id: 7,
        method: "tools/call",
        params: { name: "kdp_typst_template", arguments: { title: "Ship Fast", author: "A. Dev", trim: "6x9", pages: 200, paper: "cream" } },
      },
      {
        jsonrpc: "2.0",
        id: 8,
        method: "tools/call",
        params: { name: "makethisabook_plans_and_formats", arguments: {} },
      },
    ]);

    const byId = new Map(responses.map((r) => [r.id, r]));

    const init = byId.get(1);
    expect(init?.error).toBeUndefined();
    const serverInfo = init?.result?.serverInfo as { name: string; version: string };
    expect(serverInfo.name).toBe("makethisabook-kdp-tools");
    expect(serverInfo.version).toBe(VERSION);

    const list = byId.get(2);
    const tools = (list?.result?.tools as Array<{ name: string }>).map((t) => t.name);
    expect(tools).toEqual([
      "kdp_spine_and_cover",
      "kdp_margins_and_gutter",
      "kdp_royalty_and_print_cost",
      "kdp_preflight_check",
      "kdp_typst_template",
      "makethisabook_plans_and_formats",
    ]);

    const parseToolText = (id: number) => {
      const resp = byId.get(id);
      expect(resp?.error).toBeUndefined();
      const content = resp?.result?.content as Array<{ type: string; text: string }>;
      return JSON.parse(content[0]!.text);
    };

    expect(parseToolText(3).coverWidthIn).toBe(12.85);
    expect(parseToolText(4).kdpMinimum.insideGutterIn).toBe(0.5);
    expect(parseToolText(5).directRoyalty).toBe(4.39);
    expect(parseToolText(6).passed).toBe(true);
    expect(parseToolText(7).bookTyp).toContain("Ship Fast");
    expect(parseToolText(8).url).toBe("https://makethisabook.com");
  });
});
