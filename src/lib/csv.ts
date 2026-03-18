type CSVHeader = { key: string; label: string };

function escapeCSVValue(value: unknown) {
  const stringValue = String(value ?? "");
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, "\"\"")}"`;
  }

  return stringValue;
}

export function generateCSV(data: object[], headers: CSVHeader[]) {
  const headerRow = headers.map((header) => escapeCSVValue(header.label)).join(",");
  const rows = data.map((row) =>
    headers
      .map((header) => escapeCSVValue((row as Record<string, unknown>)[header.key]))
      .join(",")
  );

  return [headerRow, ...rows].join("\n");
}

export function downloadCSV(data: object[], headers: CSVHeader[], filename: string) {
  const csv = generateCSV(data, headers);
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
