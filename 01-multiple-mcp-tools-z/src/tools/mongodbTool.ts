import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

// https://github.com/mongodb-js/mongodb-mcp-server

const require = createRequire(import.meta.url);

/**
 * Resolve o entrypoint CLI do MongoDB MCP Server instalado localmente.
 * Evita `npx -y ...@latest`, que demora no download e causa timeout no handshake.
 */
function resolveMongoMcpServerEntry(): string {
  // main aponta para dist/cjs/lib.js; o CLI fica em dist/esm/index.js
  const packageMain = require.resolve('mongodb-mcp-server');
  return join(dirname(packageMain), '..', 'esm', 'index.js');
}

/**
 * Configuração do servidor MCP MongoDB via stdio.
 */
export const getMongoDBTool = () => {
  return {
    MongoDB: {
      transport: 'stdio' as const,
      command: process.execPath,
      args: [resolveMongoMcpServerEntry()],
      env: {
        MDB_MCP_CONNECTION_STRING: 'mongodb://localhost:27017/dataprocessing',
      },
    },
  };
};
