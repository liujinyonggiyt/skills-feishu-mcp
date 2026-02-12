import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { createRequire } from 'module';
import EventSource from 'eventsource';

const require = createRequire(import.meta.url);
// Polyfill EventSource for Node environment if needed by SDK internals relying on global
if (!global.EventSource) {
  global.EventSource = EventSource;
}

// Parse command line arguments
// Usage: node index.js <json_args>
// json_args schema: { url: string, action: "list"|"call", toolName?: string, toolParams?: object }

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error(JSON.stringify({ error: "No arguments provided. Usage: node index.js '<json_args>'" }));
  process.exit(1);
}

let input;
try {
  input = JSON.parse(args[0]);
} catch (e) {
  console.error(JSON.stringify({ error: "Invalid JSON argument", details: e.message }));
  process.exit(1);
}

const { url: inputUrl, action, toolName, toolParams } = input;

// 1. Try input URL
// 2. Try env var FEISHU_MCP_URL (if provided)
// 3. Try reading from .env file directly (simple fallback)
let url = inputUrl || process.env.FEISHU_MCP_URL;

if (!url) {
  try {
    const fs = require('fs');
    const path = require('path');
    const { fileURLToPath } = require('url');
    // Handle both file:// and simple paths if needed, but import.meta.url is standard in ESM
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const envPath = path.join(__dirname, '.env');
    
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf-8');
      // Simple parse for FEISHU_MCP_URL
      const match = envContent.match(/^FEISHU_MCP_URL=(.+)$/m);
      if (match) {
        url = match[1].trim();
      }
    }
  } catch (e) {
    // Silent fail on env read
  }
}

if (!url) {
  console.error(JSON.stringify({ error: "Missing 'url' in arguments and FEISHU_MCP_URL not found." }));
  process.exit(1);
}

// Auto-fix: Feishu sometimes gives /mcp/stream/ URLs which are for browser streams,
// but the SDK needs /mcp/sse/ for Server-Sent Events.
if (url.includes('/mcp/stream/')) {
  url = url.replace('/mcp/stream/', '/mcp/sse/');
}

async function main() {
  const transport = new SSEClientTransport(new URL(url));
  
  const client = new Client(
    { name: "openclaw-feishu-mcp", version: "1.0.0" },
    { capabilities: {} }
  );

  try {
    await client.connect(transport);

    if (action === "list") {
      const tools = await client.listTools();
      // Directly output the result structure
      console.log(JSON.stringify({ status: "success", tools: tools.tools }, null, 2));
    } else if (action === "call") {
      if (!toolName) {
        throw new Error("Missing 'toolName' for call action");
      }
      const response = await client.callTool({
        name: toolName,
        arguments: toolParams || {}
      });
      // Directly output the result structure
      console.log(JSON.stringify({ status: "success", result: response }, null, 2));
    } else {
      throw new Error(`Unknown action: ${action}`);
    }

    // Give a small delay for any pending writes before exit
    setTimeout(() => process.exit(0), 100);
  } catch (error) {
    console.error(JSON.stringify({ error: error.message, stack: error.stack }));
    process.exit(1);
  }
}

main();
