import { tool, type StructuredToolInterface } from '@langchain/core/tools';

/**
 * Cria aliases com underscore para tools cujo nome usa hífen
 * (ex.: insert-many → insert_many), para modelos free que erram o nome.
 */
export function withUnderscoreAliases(
  tools: StructuredToolInterface[],
): StructuredToolInterface[] {
  const existingNames = new Set(tools.map((t) => t.name));
  const aliases: StructuredToolInterface[] = [];

  for (const original of tools) {
    if (!original.name.includes('-')) {
      continue;
    }

    const aliasName = original.name.replaceAll('-', '_');
    if (existingNames.has(aliasName)) {
      continue;
    }

    aliases.push(
      tool(
        async (input, config) => original.invoke(input, config),
        {
          name: aliasName,
          description: `${original.description ?? original.name} (alias of ${original.name})`,
          schema: original.schema,
        },
      ),
    );
    existingNames.add(aliasName);
  }

  return [...tools, ...aliases];
}
