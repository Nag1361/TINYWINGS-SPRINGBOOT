export function sanitizeCsvCell(value) {
  if (value == null) return '""';
  let text = String(value);
  if (text.length > 0 && ['=', '+', '-', '@', '\t', '\r'].includes(text[0])) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function buildCsvContent(headers, rows) {
  const headerLine = headers.map(sanitizeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

export function triggerBrowserDownload(blobOrText, filename, mimeType = 'text/csv;charset=utf-8;') {
  const blob =
    blobOrText instanceof Blob ? blobOrText : new Blob([blobOrText], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
