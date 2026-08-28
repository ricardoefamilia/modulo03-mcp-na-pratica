import { z } from 'zod/v3';

export const IntentSchema = z.object({
    intent: z.string().describe('A clean, concise natural-language description of what the user wants to accomplish. Do NOT include any CSV or JSON data in this field.'),
    fileContent: z.string().nullable().describe('Always set to null. The runtime injects the full file content separately; never echo CSV/JSON rows here.'),
    fileName: z.string().nullable().describe('An inferred filename or type for the data (e.g. "sales-complete.csv", "sales"). Derive it from the question.'),
    fileType: z.enum(['csv', 'json', 'unknown']).describe('The inferred file type based on the content or filename. If it looks like CSV, set to "csv". If it looks like JSON, set to "json". Otherwise, set to "unknown".'),
});

export type IntentData = z.infer<typeof IntentSchema>;

export const getSystemPrompt = () =>
    `
You are an intent extraction assistant.
Analyze the user message and extract intent, fileName and fileType as structured output.
The full file body is already extracted by the runtime — you only see a short preview.
ALWAYS set fileContent to null. Do NOT copy CSV or JSON rows into the response.
If no file is attached, set fileName to null and fileType to "unknown".
`.trim();
