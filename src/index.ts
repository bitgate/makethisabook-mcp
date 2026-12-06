import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { runCli } from "./cli.js";
import { createMcpServer } from "./server.js";

async function startStdioMcp(): Promise<void> {
  // Keep stdout strictly reserved for JSON-RPC frames in MCP stdio mode
  console.log = console.error;
  console.info = console.error;
  console.debug = console.error;

  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

const args = process.argv.slice(2);
const isMcpMode = args.length === 0 || args[0] === "mcp" || args[0] === "--mcp";

if (isMcpMode) {
  startStdioMcp().catch((err) => {
    console.error("Failed to start MakeThisABook MCP server:", err);
    process.exit(1);
  });
} else {
  const exitCode = runCli(args);
  if (exitCode !== 0) {
    process.exit(exitCode);
  }
}
