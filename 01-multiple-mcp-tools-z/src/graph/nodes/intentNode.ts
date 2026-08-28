import { AIMessage } from 'langchain';
import { OpenRouterService } from '../../services/openRouterService.ts';
import type { GraphState } from '../state.ts';
import { getSystemPrompt, type IntentData, IntentSchema } from '../../prompts/v1/identifyIntent.ts';
import { extractEmbeddedFile } from '../../utils/extractEmbeddedFile.ts';

/**
 * Monta o prompt curto enviado ao LLM (sem o CSV/JSON completo).
 */
function buildIntentUserPrompt(
    instruction: string,
    fileContent: string | null,
    detectedType: 'csv' | 'json' | null,
): string {
    if (!fileContent) {
        return instruction;
    }

    const preview = fileContent.split('\n').slice(0, 5).join('\n');
    const lineCount = fileContent.split('\n').length;

    return `
${instruction}

[Attached file — preview only; set fileContent to null]
detectedType: ${detectedType ?? 'unknown'}
totalLines: ${lineCount}
preview:
${preview}
`.trim();
}

export function intentNode(openRouterService: OpenRouterService) {
    return async (state: GraphState): Promise<Partial<GraphState>> => {
        console.log('🧠 Intent node processing...');
        try {
            const rawQuestion = state.messages.at(-1)!.text as string;
            const { instruction, fileContent, detectedType } = extractEmbeddedFile(rawQuestion);

            const result = await openRouterService.generateStructured(
                getSystemPrompt(),
                buildIntentUserPrompt(instruction, fileContent, detectedType),
                IntentSchema,
            );

            const parsed = result.data as IntentData;
            if (!parsed.intent || !parsed.fileType) {
                console.log('❌ Missing intent or fileType in parsed data: ', parsed);
                throw new Error('Invalid intent data');
            }

            const fileType = parsed.fileType !== 'unknown'
                ? parsed.fileType
                : (detectedType ?? 'unknown');

            parsed.fileName ??= fileContent
                ? `data.${fileType === 'unknown' ? 'txt' : fileType}`
                : null;

            if (!parsed.fileName && fileContent) {
                throw new Error('Invalid intent data: missing fileName');
            }

            console.log('✅ Extracted intent: ', parsed.intent);
            console.log('✅ Extracted file type: ', fileType);
            console.log('✅ Extracted file name: ', parsed.fileName);
            console.log('✅ CONCLUSION: \n');

            return {
                intent: parsed.intent,
                fileContent: fileContent ?? parsed.fileContent ?? '',
                fileName: parsed.fileName ?? undefined,
            };

        } catch (error) {
            console.error('Intent node error:', error);
            return {
                messages: [new AIMessage('Sorry, I had trouble understanding the intent. Please rephrase your question or provide more details.')],
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    };
}
