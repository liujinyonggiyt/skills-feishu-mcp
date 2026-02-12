# Feishu MCP Skill

This skill connects OpenClaw to Feishu's Model Context Protocol (MCP) service, enabling the agent to read documents, manage spreadsheets, and access other Feishu resources through the Feishu Open Platform.

## Features

- **Bridge to Feishu MCP**: Acts as a client for Feishu's SSE-based MCP server.
- **Tool Discovery**: Can list available tools provided by the Feishu MCP endpoint.
- **Tool Execution**: Can execute specific tools (e.g., reading docs, searching) with parameters.

## Installation

1.  **Create Feishu MCP Personal Server**:
    Follow the guide at [Feishu Open Platform](https://open.feishu.cn/document/mcp_open_tools/end-user-call-remote-mcp-server#23bde528) to create your MCP server instance.

2.  **Get SSE URL**:
    Once created, you will receive a unique SSE Endpoint URL (e.g., `https://open.feishu.cn/mcp/sse/{endpoint_id}`). You will need this URL when calling the tool.

## Usage

The skill exposes a single tool `feishu_mcp` with two main actions:

### 1. List Tools
Query the MCP server to see what capabilities are available.

```javascript
feishu_mcp({
  url: "https://open.feishu.cn/mcp/sse/...",
  action: "list"
})
```

### 2. Call a Tool
Execute a specific tool provided by the MCP server.

```javascript
feishu_mcp({
  url: "https://open.feishu.cn/mcp/sse/...",
  action: "call",
  toolName: "docx_v1_document_rawContent", // Example tool name
  toolParams: {
    path: { document_id: "..." },
    query: { lang: 0 }
  }
})
```

## Development

This skill uses `@modelcontextprotocol/sdk` to handle the SSE connection and JSON-RPC communication with Feishu.

## Loading in Agents

### OpenClaw

OpenClaw automatically loads skills located in its `skills` directory (e.g., `~/.openclaw/workspace/skills/`).

1.  Clone or copy this folder into your OpenClaw skills directory:
    ```bash
    cp -r feishu-mcp ~/.openclaw/workspace/skills/
    ```
2.  Restart OpenClaw or reload configuration. The `feishu_mcp` tool will now be available.

### OpenCode

For OpenCode or other agents using the `AgentSkill` format, you can register this skill path in your agent's configuration or load it dynamically if supported.

Ensure the `skill.json` is present in the root of the skill folder, as it defines the tool interface (`feishu_mcp`) and execution logic.
