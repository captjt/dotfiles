#!/usr/bin/env zsh
# pi-web-tools (installed with `pi install`, see pi/README.md): web search
# through Exa's hosted MCP endpoint. Without a key it's heavily rate limited;
# put PI_WEB_TOOLS_EXA_API_KEY in ~/.localrc to raise the limit.
export PI_WEB_TOOLS_EXA_ENDPOINT="https://mcp.exa.ai/mcp"
