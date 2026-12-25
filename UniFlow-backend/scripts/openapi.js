import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import $RefParser from 'json-schema-ref-parser';

const sourcePath = resolve('src/docs/openapi.yml');
const natsSourcePath = resolve('src/docs/nats/openapi.yml');
const devPath = resolve('src/docs/dist/openapi.dev.json');
const publicPath = resolve('src/docs/dist/openapi.public.json');

const openapi = await $RefParser.dereference(sourcePath);
validateResolvedReferences(openapi);
validateOperationIds(openapi);
const natsOpenapi = await $RefParser.dereference(natsSourcePath);
validateResolvedReferences(natsOpenapi);
validateOperationIds(natsOpenapi);

if (process.argv.includes('--validate')) {
  process.stdout.write('OpenAPI source is valid\n');
} else {
  const publicOpenapi = createPublicSpec(openapi);
  removeExamples(publicOpenapi);
  validateResolvedReferences(publicOpenapi);
  validateOperationIds(publicOpenapi);
  await writeJson(devPath, openapi);
  await writeJson(publicPath, publicOpenapi);
  process.stdout.write(`Built ${devPath} and ${publicPath}\n`);
}

function validateOperationIds(specification) {
  const operationIds = new Set();
  const methods = new Set(['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']);

  for (const [path, pathItem] of Object.entries(specification.paths || {})) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!methods.has(method)) continue;
      if (!operation.operationId) throw new Error(`Missing operationId: ${method.toUpperCase()} ${path}`);
      if (operationIds.has(operation.operationId)) {
        throw new Error(`Duplicate operationId: ${operation.operationId}`);
      }
      operationIds.add(operation.operationId);
    }
  }
}

function validateResolvedReferences(value, path = 'root') {
  if (!value || typeof value !== 'object') return;
  if (Object.hasOwn(value, '$ref')) throw new Error(`Unresolved OpenAPI reference at ${path}`);
  Object.entries(value).forEach(([key, child]) => validateResolvedReferences(child, `${path}.${key}`));
}

function removeExamples(value) {
  if (!value || typeof value !== 'object') return;
  delete value.example;
  delete value.examples;
  Object.values(value).forEach(removeExamples);
}

function createPublicSpec(specification) {
  const paths = {};
  const usedSecuritySchemes = new Set();
  const methods = new Set(['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']);

  for (const [path, pathItem] of Object.entries(specification.paths || {})) {
    const publicPathItem = Object.fromEntries(Object.entries(pathItem).filter(([method, operation]) => {
      if (!methods.has(method) || operation['x-public'] !== true) return false;
      for (const requirement of operation.security || specification.security || []) {
        Object.keys(requirement).forEach((name) => usedSecuritySchemes.add(name));
      }
      return true;
    }));
    if (Object.keys(publicPathItem).length) paths[path] = publicPathItem;
  }

  const securitySchemes = Object.fromEntries(
    Object.entries(specification.components?.securitySchemes || {})
      .filter(([name]) => usedSecuritySchemes.has(name)),
  );
  const components = Object.keys(securitySchemes).length ? { securitySchemes } : {};

  return {
    ...specification,
    security: [],
    servers: [],
    paths,
    components,
  };
}

async function writeJson(filePath, data) {
  await mkdir(dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`);
}
