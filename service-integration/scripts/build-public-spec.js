import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import RefParser from 'json-schema-ref-parser';
import yaml from 'js-yaml';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const sourcePath = resolve(process.argv[2] || `${scriptDirectory}/../schemas/rest/openapi.yml`);
const outputPath = resolve(process.argv[3] || `${scriptDirectory}/../build/public-openapi.yml`);
const specification = await RefParser.dereference(sourcePath);
const publicPaths = {};
const operationIds = new Set();

for (const [path, pathItem] of Object.entries(specification.paths || {})) {
  const publicPathItem = {};

  for (const [method, operation] of Object.entries(pathItem)) {
    if (!operation || operation['x-public'] !== true) continue;
    if (!operation.operationId) {
      throw new Error(`Public operation ${method.toUpperCase()} ${path} must have an operationId`);
    }
    if (operationIds.has(operation.operationId)) {
      throw new Error(`Duplicate public operationId: ${operation.operationId}`);
    }

    operationIds.add(operation.operationId);
    delete operation['x-public'];
    publicPathItem[method] = operation;
  }

  if (Object.keys(publicPathItem).length) publicPaths[path] = publicPathItem;
}

if (!operationIds.size) throw new Error(`No x-public operations found in ${sourcePath}`);

const publicSpecification = {
  openapi: specification.openapi,
  info: {
    ...specification.info,
    title: 'UniFlow API обмена Excel с ВятГУ',
    description: 'Скачивание шаблона каталога и загрузка заполненной книги Excel.',
  },
  servers: specification.servers,
  paths: publicPaths,
  components: {
    securitySchemes: specification.components?.securitySchemes,
  },
};

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, yaml.dump(publicSpecification, { noRefs: true, lineWidth: 120 }));
console.info(`Built public OpenAPI with ${operationIds.size} operations: ${outputPath}`);
