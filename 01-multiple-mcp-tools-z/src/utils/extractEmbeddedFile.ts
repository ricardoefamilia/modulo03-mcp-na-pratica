/**
 * Resultado da separação entre instrução e arquivo embutido na mensagem.
 */
export type EmbeddedFileSplit = {
  instruction: string;
  fileContent: string | null;
  detectedType: 'csv' | 'json' | null;
};

/**
 * Separa a instrução em linguagem natural do bloco CSV/JSON embutido.
 * Evita que o LLM precise ecoar o arquivo inteiro (estoura maxTokens).
 */
export function extractEmbeddedFile(rawQuestion: string): EmbeddedFileSplit {
  const text = rawQuestion.replace(/\r\n/g, '\n');
  const lines = text.split('\n');

  let csvStartLine = -1;
  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i]?.trim() ?? '';
    const next = lines[i + 1]?.trim() ?? '';
    const looksLikeHeader = line.includes(',') && !line.includes(' ');
    const nextLooksLikeRow = next.includes(',');
    if (looksLikeHeader && nextLooksLikeRow) {
      csvStartLine = i;
      break;
    }
    // header com espaços no nome ainda é CSV se a linha seguinte tiver vírgulas
    if (
      /^[^,\n]+(?:,[^,\n]+)+$/.test(line) &&
      nextLooksLikeRow &&
      i > 0
    ) {
      csvStartLine = i;
      break;
    }
  }

  if (csvStartLine >= 0) {
    return {
      instruction: lines.slice(0, csvStartLine).join('\n').trim(),
      fileContent: lines.slice(csvStartLine).join('\n').trim(),
      detectedType: 'csv',
    };
  }

  const jsonMatch = text.match(/\n(\s*[\[{][\s\S]*)$/);
  if (jsonMatch?.[1]) {
    const candidate = jsonMatch[1].trim();
    try {
      JSON.parse(candidate);
      const idx = text.lastIndexOf(jsonMatch[1]);
      return {
        instruction: text.slice(0, idx).trim(),
        fileContent: candidate,
        detectedType: 'json',
      };
    } catch {
      // ignora JSON inválido
    }
  }

  return {
    instruction: text.trim(),
    fileContent: null,
    detectedType: null,
  };
}
