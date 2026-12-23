import fs from 'node:fs';
import path from 'node:path';

export interface OperationLogEntry {
  timestamp: string;
  action: string;
  entity: string;
  details?: string;
}

export function appendOperationLog(filePath: string, entry: OperationLogEntry): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const fd = fs.openSync(filePath, 'a');
  try {
    const line = `${JSON.stringify({
      ...entry,
      timestamp: entry.timestamp || new Date().toISOString(),
    })}\n`;
    fs.writeSync(fd, line, null, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}