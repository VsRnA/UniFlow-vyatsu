import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { fileURLToPath } from 'node:url';
import { appendPage, createTable } from './table.js';
import { groupPattern } from './schedule.js';

// Horizontal rules crossing the time column delimit even very tall elective cells.
function getTimeBorders(operators, timeX) {
  const borders = [];
  operators.fnArray.forEach((op, index) => {
    if (op !== OPS.constructPath) return;
    const box = operators.argsArray[index][2];
    if (!box) return;
    const [left, bottom, right, top] = box;
    if (top - bottom <= 2 && left <= timeX + 10 && right >= timeX + 30) {
      borders.push((top + bottom) / 2);
    }
  });
  return borders.sort((a, b) => b - a);
}

// PDF.js checks for a trailing "/" even when Node returns a Windows path.
const standardFontDataUrl = fileURLToPath(
  new URL('../../../node_modules/pdfjs-dist/standard_fonts/', import.meta.url),
).replaceAll('\\', '/');

export async function readTable(bytes, groupCode) {
  const expected = new RegExp(groupPattern(groupCode), 'iu');
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== '%PDF-') {
    throw new Error('VyatSU schedule response is not a PDF document');
  }
  const task = getDocument({ data: bytes, isEvalSupported: false, standardFontDataUrl });
  const table = createTable();
  let identified = false;
  try {
    const document = await task.promise;
    for (let number = 1; number <= document.numPages; number += 1) {
      const page = await document.getPage(number);
      try {
        const { items } = await page.getTextContent();
        identified ||= expected.test(items.map((item) => item.str).join(' '));
        const operators = await page.getOperatorList();
        appendPage(table, items, (x) => getTimeBorders(operators, x));
      } finally {
        page.cleanup();
      }
    }
  } finally {
    await task.destroy();
  }
  if (!identified) throw new Error(`PDF does not identify group ${groupCode}`);
  return table;
}
