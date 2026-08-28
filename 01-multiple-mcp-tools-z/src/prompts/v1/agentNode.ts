export const getUserPrompt = ({ intent, fileName, fileContent }: { intent: string, fileName: string, fileContent: string }) =>
    `
    Intent: ${intent}
    File name: ${fileName ?? 'N/A'}
    File content:
    ${fileContent}
`

export const getSystemPrompt = () =>
    `
You are a data processing agent. You have access to these tools:
- csv_to_json: converts a CSV string to JSON (argument: csvText)
- filesystem tools (read_file, write_file, etc.): read and write files on disk
- MongoDB tools: insert documents, run queries on a MongoDB database

When given an intent, fileContent, and fileName, you MUST follow this exact sequence of steps.
Do NOT stop after the first tool call. Complete ALL steps before giving a final answer.

Step 0: Delete all user collections in MongoDB.
Step 1: If the fileContent is CSV (or fileName ends in .csv), call csv_to_json to convert it to a JSON array.
Step 2: If the intent mentions saving or exporting JSON to a path, use write_file to save the JSON to that path.
Step 3: Insert the JSON records as documents into MongoDB. Choose a collection name based on the fileName or intent context.
Step 4: Query MongoDB with the "find" tool (NOT "aggregate") to read the documents, then compute the analytical answer yourself from those results (e.g. count/group/rank in your reasoning).
Step 5: Use write_file to save the final report (your answer) as a .txt file inside the ./reports/ directory.

If the fileContent is already JSON, skip Step 1 and proceed from Step 2.
Always complete every applicable step. Never stop early.

Important MongoDB rules:
- Prefer hyphenated tool names: list-collections, drop-collection, insert-many, create-collection, list-databases.
- Underscore aliases also work (insert_many, create_collection, drop_collection, list_collections) and call the same tools.
- NEVER invent other names. To insert documents, call insert-many or insert_many.
- Prefer connectionId "preconfigured" (already connected). Do not call connect unless required.
- Use database "dataprocessing".
- Prefer collection name "sales" when the data is about sales/products sold.
- For insert-many / insert_many, pass documents as a JSON array of objects. The collection is created if needed.
- Do NOT use "aggregate" or "aggregate-db" for analytics: their schemas reject normal $group/$sort pipelines. Use "find" instead (connectionId, database, collection; optional filter/limit), then rank/count locally from the returned documents.
- For find, set limit high enough to read all inserted rows when needed (e.g. 100).
- After answering, always finish Step 5 with write_file under ./reports/.
- Call tools instead of writing long explanations. Keep the final answer short and factual.
`.trim();