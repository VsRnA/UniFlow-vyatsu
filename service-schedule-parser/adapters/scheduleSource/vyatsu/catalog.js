import { parse } from 'parse5';
import config from '#config';
import { increment } from '#infrastructure/metrics.js';
import { download } from './download.js';
import { GROUP_CODE_PATTERN, parseFilenameDates, parseOverrides, selectSchedules } from './schedule.js';

const PAGE_CACHE_TTL = 30 * 60 * 1000;
const overrides = parseOverrides(config.VYATSU_PDF_OVERRIDES);

let cachedCatalog;
let catalogExpiresAt = 0;

function extractGroupCode(element) {
  let current = element;

  for (let depth = 0; current && depth < 10; depth += 1) {
    const matches = [...new Set(getTextContent(current).match(GROUP_CODE_PATTERN) || [])];
    if (matches.length === 1) return matches[0];
    if (matches.length > 1) return null;
    current = current.parentNode;
  }

  return null;
}

function getTextContent(root) {
  const text = [];
  const nodes = [root];

  while (nodes.length) {
    const node = nodes.pop();
    if (node.nodeName === '#text') {
      text.push(node.value);
      continue;
    }
    if (node.childNodes) nodes.push(...node.childNodes);
  }

  return text.join(' ');
}

function findScheduleLinks(root) {
  const links = [];
  const nodes = [root];

  while (nodes.length) {
    const node = nodes.pop();
    if (node.tagName === 'a') {
      const href = node.attrs.find((attribute) => attribute.name === 'href')?.value;
      if (href?.includes('/reports/schedule/Group/')) links.push(node);
    }
    if (node.childNodes) nodes.push(...node.childNodes);
  }

  return links;
}

async function fetchScheduleIndex() {
  const htmlBytes = await download(config.VYATSU_SCHEDULE_INDEX_URL, 10 * 1024 * 1024, 20000);
  const html = new TextDecoder().decode(htmlBytes);
  const document = parse(html);
  const catalog = new Map();

  for (const element of findScheduleLinks(document)) {
    const href = element.attrs.find((attribute) => attribute.name === 'href')?.value;
    const sourceUrl = URL.parse(href, config.VYATSU_SCHEDULE_INDEX_URL)?.href;
    const dates = parseFilenameDates(sourceUrl);
    if (!dates) continue;

    const groupCode = extractGroupCode(element);
    if (!groupCode) continue;

    const schedules = catalog.get(groupCode) || [];
    if (!schedules.some((schedule) => schedule.sourceUrl === sourceUrl)) {
      schedules.push({ groupCode, sourceUrl, from: dates.from, to: dates.to });
      catalog.set(groupCode, schedules);
    }
  }

  if (!catalog.size) throw new Error('No group schedule links were found on the VyatSU page');
  return catalog;
}

async function getScheduleCatalog() {
  if (cachedCatalog && Date.now() < catalogExpiresAt) return cachedCatalog;

  const request = fetchScheduleIndex();
  cachedCatalog = request;
  catalogExpiresAt = Date.now() + PAGE_CACHE_TTL;
  try {
    return await request;
  } catch (error) {
    cachedCatalog = undefined;
    catalogExpiresAt = 0;
    throw error;
  }
}

export async function findScheduleByUrl(sourceUrl) {
  const catalog = await getScheduleCatalog();
  let match;
  for (const schedules of catalog.values()) {
    const entry = schedules.find((schedule) => schedule.sourceUrl === sourceUrl);
    if (!entry) continue;
    if (match) return undefined;
    match = entry;
  }
  return match;
}

export async function listGroupSchedules({ date, page, pageSize }) {
  const catalog = await getScheduleCatalog();
  const groups = [];
  const ambiguousSchedules = [];
  let skippedGroups = 0;
  for (const [groupCode, entries] of catalog) {
    const candidates = selectSchedules(entries, date, overrides[groupCode]);
    if (!candidates.length) skippedGroups += 1;
    else if (candidates.length > 1) {
      ambiguousSchedules.push({ groupCode, sourceUrls: candidates.map((item) => item.sourceUrl).sort() });
    } else groups.push(candidates[0]);
  }
  if (page === 1) {
    increment('ambiguous', ambiguousSchedules.length);
    increment('no_pdf', skippedGroups);
  }
  groups.sort((a, b) => a.groupCode.localeCompare(b.groupCode, 'ru'));
  const offset = (page - 1) * pageSize;
  const schedules = groups.slice(offset, offset + pageSize);
  return {
    schedules,
    nextPage: offset + schedules.length < groups.length ? page + 1 : null,
    skippedGroups: page === 1 ? skippedGroups : 0,
    ambiguousGroups: page === 1 ? ambiguousSchedules.map((item) => item.groupCode) : [],
    ambiguousSchedules: page === 1 ? ambiguousSchedules : [],
  };
}
