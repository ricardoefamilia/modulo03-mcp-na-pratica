import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);

/**
 * Resolve o entrypoint CLI do MCP filesystem instalado localmente.
 * Evita `npx -y ...`, que pode causar timeout no handshake.
 */
function resolveFilesystemMcpServerEntry(): string {
  const packageJsonPath = require.resolve(
    '@modelcontextprotocol/server-filesystem/package.json',
  );
  return join(dirname(packageJsonPath), 'dist', 'index.js');
}

/**
 * Configuração do servidor MCP de filesystem via stdio.
 * Expõe o diretório do projeto (process.cwd()) para read/write.
 */
export const getFSTool = () => {
  return {
    filesystem: {
      transport: 'stdio' as const,
      command: process.execPath,
      args: [resolveFilesystemMcpServerEntry(), process.cwd()],
    },
  };
};
