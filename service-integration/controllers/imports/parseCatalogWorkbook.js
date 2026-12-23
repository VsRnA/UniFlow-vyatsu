import ExcelJS from 'exceljs';
import { DATASETS } from '#lib/catalogWorkbook.js';
import { invalidRequest } from '#lib/errors.js';

const NON_DATA_SHEETS = new Set(['Инструкция', 'Примеры']);
const MAX_SHEETS = DATASETS.length + NON_DATA_SHEETS.size;
const MAX_ROWS = 500;
const MAX_COLUMNS = Math.max(...DATASETS.map(({ columns }) => columns.length));

export default async (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw invalidRequest('Передайте заполненный XLSX-файл');
  }

  let workbook;
  try {
    workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
  } catch {
    throw invalidRequest('Не удалось прочитать XLSX-файл');
  }
  if (workbook.worksheets.length > MAX_SHEETS) throw invalidRequest('В файле слишком много листов');

  const instructions = workbook.getWorksheet('Инструкция');
  const sourceVersion = cellText(instructions?.getCell('B2').value).trim();
  if (!sourceVersion || sourceVersion.length > 128) {
    throw invalidRequest('На листе Инструкция!B2 укажите sourceVersion длиной до 128 символов');
  }

  const knownSheets = new Set([...DATASETS.map(({ name }) => name), ...NON_DATA_SHEETS]);
  for (const worksheet of workbook.worksheets) {
    if (knownSheets.has(worksheet.name)) continue;
    if (worksheet.actualRowCount > 1) {
      throw invalidRequest(`Лист ${worksheet.name} не входит в шаблон импорта`);
    }
  }

  const batches = [];
  for (const dataset of DATASETS) {
    const worksheet = workbook.getWorksheet(dataset.name);
    if (!worksheet) continue;
    if (worksheet.rowCount > MAX_ROWS + 1 || worksheet.columnCount > MAX_COLUMNS) {
      throw invalidRequest(`Лист ${dataset.name} превышает ограничение по строкам или столбцам`);
    }

    const headers = readHeaders(worksheet, dataset);
    const mappedColumns = new Set(headers.map(({ column }) => column));
    const records = [];
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1 || isEmptyRow(row, headers)) return;
      if (records.length >= MAX_ROWS) throw invalidRequest(`На листе ${dataset.name} больше ${MAX_ROWS} записей`);
      for (let columnIndex = 1; columnIndex <= row.cellCount; columnIndex += 1) {
        const value = row.getCell(columnIndex).value;
        if (!mappedColumns.has(columnIndex) && value !== null && value !== undefined && value !== '') {
          throw invalidRequest(`На листе ${dataset.name} есть значение без заголовка в ячейке ${row.getCell(columnIndex).address}`);
        }
      }
      const record = {};
      for (const field of headers) {
        const value = readCellValue(row.getCell(field.column), field);
        if (value !== undefined) record[field.name] = value;
      }
      records.push(record);
    });
    if (!records.length) continue;

    if (dataset.name === 'schedule') {
      batches.push({ dataset: dataset.name, sourceVersion, ...extractScheduleScope(records) });
    } else {
      batches.push({ dataset: dataset.name, sourceVersion, records });
    }
  }
  if (!batches.length) throw invalidRequest('Добавьте записи хотя бы на один лист с набором данных');
  return batches;
};

function readHeaders(worksheet, dataset) {
  const row = worksheet.getRow(1);
  const headers = [];
  const seen = new Set();
  for (let columnIndex = 1; columnIndex <= row.cellCount; columnIndex += 1) {
    const name = cellText(row.getCell(columnIndex).value).trim();
    if (!name) continue;
    if (seen.has(name)) throw invalidRequest(`На листе ${dataset.name} столбец ${name} повторяется`);
    seen.add(name);
    const field = dataset.columns.find(({ name: expected }) => expected === name);
    if (!field) throw invalidRequest(`На листе ${dataset.name} неизвестный столбец ${name}`);
    headers.push({ ...field, column: columnIndex });
  }

  const missingRequired = dataset.columns.filter(({ name, required }) => required && !seen.has(name));
  if (missingRequired.length) {
    throw invalidRequest(`На листе ${dataset.name} не хватает столбцов: ${missingRequired.map(({ name }) => name).join(', ')}`);
  }
  if (!headers.length) throw invalidRequest(`На листе ${dataset.name} нет заголовков`);
  return headers;
}

function readCellValue(cell, field) {
  const value = cell.value;
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'object' && !(value instanceof Date)) {
    if (Object.hasOwn(value, 'formula') || Object.hasOwn(value, 'sharedFormula')) {
      throw invalidRequest(`Формулы в импортируемых ячейках не поддерживаются (${cell.address})`);
    }
    throw invalidRequest(`В ячейке ${cell.address} ожидается обычное значение`);
  }
  if (field.type === 'date') {
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    return String(value).trim();
  }
  if (field.type === 'datetime') {
    if (value instanceof Date) return value.toISOString();
    return String(value).trim();
  }
  if (field.type === 'integer') {
    const parsed = Number(value);
    if (!Number.isInteger(parsed)) throw invalidRequest(`В ячейке ${cell.address} ожидается целое число`);
    return parsed;
  }
  return String(value).trim();
}

function extractScheduleScope(records) {
  const scopeValues = new Set(records.map(({ scopeGroupExternalId, scopeFrom, scopeTo }) => (
    JSON.stringify([scopeGroupExternalId, scopeFrom, scopeTo])
  )));
  if (scopeValues.size !== 1) {
    throw invalidRequest('Все строки листа schedule должны относиться к одной группе и одному диапазону дат');
  }
  const [scopeGroupExternalId, from, to] = JSON.parse([...scopeValues][0]);
  if (!scopeGroupExternalId || !from || !to) {
    throw invalidRequest('На листе schedule заполните scopeGroupExternalId, scopeFrom и scopeTo');
  }
  return {
    scope: { groupExternalId: scopeGroupExternalId, from, to },
    records: records.map(({ scopeGroupExternalId: group, scopeFrom, scopeTo, ...record }) => record),
  };
}

function isEmptyRow(row, headers) {
  return headers.every(({ column }) => {
    const value = row.getCell(column).value;
    return value === null || value === undefined || value === '';
  });
}

function cellText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object' && value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return '';
  return String(value);
}
