import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { increment } from '#infrastructure/metrics.js';

// Bump on incompatible changes to extraction rules or the result schema.
const FORMAT = 1;
const sha256 = (data) => createHash('sha256').update(data).digest('hex');
const cacheFile = /^vyatsu-[a-f0-9]{64}\.json$/;

async function prune(directory, limit) {
  const files = (await readdir(directory)).filter((name) => cacheFile.test(name));
  if (files.length <= limit) return;
  const entries = await Promise.all(files.map(async (name) => {
    const file = join(directory, name);
    return { file, time: (await stat(file)).mtimeMs };
  }));
  entries.sort((a, b) => b.time - a.time);
  await Promise.all(entries.slice(limit).map(({ file }) => rm(file, { force: true })));
}

function cacheError(error) {
  if (error.code === 'ENOENT') return;
  increment('disk_cache_errors');
  console.warn('Schedule disk cache unavailable:', error.message);
}

export function createDiskCache(directory, limit = 1024) {
  let writes = 0;
  return async (schedule, bytes, parse) => {
    if (!directory) return parse();
    const { groupCode, sourceUrl, from, to } = schedule;
    const key = sha256(JSON.stringify([groupCode, sourceUrl, from, to]));
    const file = join(directory, 'vyatsu-' + key + '.json');
    // PDF.js may transfer the input buffer to its worker. Hash it before parsing.
    const digest = sha256(bytes);
    try {
      const entry = JSON.parse(await readFile(file, 'utf8'));
      const result = entry.result;
      if (entry.format === FORMAT && entry.digest === digest && result?.status === 'SUCCESS'
          && result.groupCode === groupCode && result.sourceUrl === sourceUrl && result.from === from && result.to === to
          && result.lessons?.length > 0 && result.statistics?.parsedLessons === result.lessons.length
          && Array.isArray(result.warnings) && entry.checksum === sha256(JSON.stringify(result))) {
        increment('disk_cache_hits');
        return result;
      }
    } catch (error) {
      cacheError(error);
    }

    const result = await parse();
    if (result.status !== 'SUCCESS') return result;
    const temporary = file + '.' + randomUUID() + '.tmp';
    try {
      await mkdir(directory, { recursive: true });
      const checksum = sha256(JSON.stringify(result));
      await writeFile(temporary, JSON.stringify({ format: FORMAT, digest, checksum, result }), { mode: 0o600 });
      await rename(temporary, file);
      // Avoid scanning hundreds of files for every group in an import.
      if (writes++ % Math.min(32, limit) === 0) await prune(directory, limit);
    } catch (error) {
      cacheError(error);
      await rm(temporary, { force: true }).catch(cacheError);
    }
    return result;
  };
}
