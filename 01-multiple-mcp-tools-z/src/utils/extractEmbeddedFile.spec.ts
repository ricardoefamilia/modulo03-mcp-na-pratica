import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractEmbeddedFile } from './extractEmbeddedFile.ts';

describe('extractEmbeddedFile', () => {
  it('separa instrução do CSV embutido', () => {
    const raw = `
Here is a CSV file called sales-complete.csv.
What's the total revenue?.

id,product,price,date
1,shampoo,10.99,2024-01-01
2,milk,6.99,2024-01-01
`.trim();

    const result = extractEmbeddedFile(raw);

    assert.equal(result.detectedType, 'csv');
    assert.match(result.instruction, /total revenue/i);
    assert.ok(result.fileContent?.startsWith('id,product,price,date'));
    assert.ok(result.fileContent?.includes('milk'));
    assert.ok(!result.instruction.includes('shampoo'));
  });

  it('retorna só instrução quando não há arquivo', () => {
    const result = extractEmbeddedFile('Just say hello');
    assert.equal(result.fileContent, null);
    assert.equal(result.detectedType, null);
    assert.equal(result.instruction, 'Just say hello');
  });
});
