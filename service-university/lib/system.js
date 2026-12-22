import path from 'node:path';
import { fileURLToPath } from 'node:url';
import RefParser from 'json-schema-ref-parser';

const serviceDirectory = fileURLToPath(new URL('../', import.meta.url));

export function loadYML(filepath) {
  return RefParser.dereference(path.resolve(serviceDirectory, filepath));
}
