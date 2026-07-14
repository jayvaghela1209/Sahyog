import { downloadBlob } from './download';

const BOM = '﻿'; // so Excel opens the file as UTF-8

function escapeCell(value) {
  const str = value == null ? '' : String(value);
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

/**
 * rows: array of objects; columns: [{ key, header, format? }]
 * Returns a CSV string with a header row.
 */
export function toCsv(rows, columns) {
  const header = columns.map((c) => escapeCell(c.header)).join(',');
  const body = rows.map((row) =>
    columns
      .map((c) => escapeCell(c.format ? c.format(row[c.key], row) : row[c.key]))
      .join(',')
  );
  return [header, ...body].join('\n');
}

export function downloadCsv(rows, columns, filename = 'export.csv') {
  const csv = toCsv(rows, columns);
  downloadBlob(new Blob([BOM + csv], { type: 'text/csv;charset=utf-8' }), filename);
}
