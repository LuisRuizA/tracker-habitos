export interface HabitCsvRow {
  id: string;
  name: string;
  frequency: string;
  completed: string;
}

function escapeCell(value: string): string {
  const safe = String(value ?? '');
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportHabitsToCsv(rows: HabitCsvRow[]): string {
  const header = 'id,name,frequency,completed';
  const lines = rows.map((r) =>
    [r.id, r.name, r.frequency, r.completed].map(escapeCell).join(',')
  );
  return [header, ...lines].join('\n');
}

export function importHabitsFromCsv(csvText: string): HabitCsvRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length <= 1) return [];

  return lines.slice(1).map((line) => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current);

    return {
      id: cells[0] ?? '',
      name: cells[1] ?? '',
      frequency: cells[2] ?? 'daily',
      completed: cells[3] ?? 'false',
    };
  });
}