import { MultiServerMCPClient } from '@langchain/mcp-adapters';
import { getMongoDBTool } from '../tools/mongodbTool.ts';
import { getCSVTOJSONTool } from '../tools/csvToJSONTool.ts';
import { getFSTool } from '../tools/fsTool.ts';
import { withUnderscoreAliases } from '../tools/toolNameAliases.ts';

const MCP_CONNECT_ATTEMPTS = 3;
const MCP_RETRY_DELAY_MS = 2_000;

/**
 * Aguarda um intervalo em milissegundos.
 */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Obtém as tools MCP (MongoDB + filesystem) e a tool local csv_to_json.
 * Faz retry no handshake stdio do MongoDB MCP (timeouts intermitentes).
 */
export const getMCPTools = async () => {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MCP_CONNECT_ATTEMPTS; attempt++) {
    try {
      const client = new MultiServerMCPClient({
        mcpServers: {
          ...getMongoDBTool(),
          ...getFSTool(),
        },
        defaultToolTimeout: 120_000,
        onMessage: (log, source) => {
          console.log(`[${source.server}] ${log.data}`);
        },
      });

      const mcpTools = await client.getTools();
      const csvTool = getCSVTOJSONTool();
      const allTools = withUnderscoreAliases([...mcpTools, csvTool]);

      console.log(
        `✅ MCP tools loaded: ${allTools.map((t) => t.name).join(', ')}`,
      );

      return allTools;
    } catch (error) {
      lastError = error;
      console.warn(
        `⚠️ MCP connect attempt ${attempt}/${MCP_CONNECT_ATTEMPTS} failed:`,
        error instanceof Error ? error.message : error,
      );
      if (attempt < MCP_CONNECT_ATTEMPTS) {
        await sleep(MCP_RETRY_DELAY_MS * attempt);
      }
    }
  }

  throw lastError;
};
