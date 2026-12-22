import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const operationsDirectory = fileURLToPath(new URL('../operations/', import.meta.url));

export async function loadOperations() {
  const files = (await readdir(operationsDirectory))
    .filter((file) => file.endsWith('.js'))
    .sort();
  const operations = new Map();

  for (const file of files) {
    const operationModule = await import(new URL(`../operations/${file}`, import.meta.url));
    for (const [operationId, operation] of Object.entries(operationModule.default || {})) {
      if (operations.has(operationId)) {
        throw new Error(`Duplicate operation ID: ${operationId}`);
      }
      operations.set(operationId, operation);
    }
  }

  return operations;
}
