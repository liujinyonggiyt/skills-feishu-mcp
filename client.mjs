import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const EventSource = require('eventsource');

// Patch EventSource for SDK compatibility (if needed)
global.EventSource = EventSource;

const MCP_URL = process.argv[2];
if (!MCP_URL) {
  console.error("Usage: node client.mjs <url>");
  process.exit(1);
}

async function main() {
  console.log(`Connecting to ${MCP_URL} via SDK...`);
  
  const transport = new SSEClientTransport(new URL(MCP_URL));
  const client = new Client({
    name: "OpenClaw",
    version: "1.0.0"
  }, {
    capabilities: {
      sampling: {}
    }
  });

  try {
    await client.connect(transport);
    console.log("Connected!");

    const tools = await client.listTools();
    console.log("Available Tools:");
    console.log(JSON.stringify(tools, null, 2));

  } catch (err) {
    console.error("Connection failed:", err);
  } finally {
    // client.close(); // Keep open for a bit?
  }
}

main();
