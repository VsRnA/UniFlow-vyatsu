import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { loadYML } from '#lib/system.js';

const schemasDirectory = fileURLToPath(new URL('../schemas/', import.meta.url));
const schemaFiles = (await readdir(schemasDirectory))
  .filter((file) => file.endsWith('.yml'))
  .sort();
const schemas = {};

for (const schemaFile of schemaFiles) {
  schemas[schemaFile.replace('.yml', '')] = await loadYML(path.join('schemas', schemaFile));
}

export default schemas;
