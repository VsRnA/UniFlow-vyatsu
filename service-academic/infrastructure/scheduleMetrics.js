import { createServer } from 'node:http';

let active = 0;
let last = { completed: 0, finished_seconds: 0, duration_seconds: 0 };

export async function trackImport(run) {
  const started = performance.now();
  active += 1;
  let totals;
  try {
    totals = await run();
    return totals;
  } finally {
    active -= 1;
    last = {
      completed: totals ? 1 : 0,
      finished_seconds: Math.floor(Date.now() / 1000),
      duration_seconds: (performance.now() - started) / 1000,
      ...totals,
    };
  }
}

export function importMetrics() {
  const values = { active, ...last };
  return Object.entries(values).map(([field, value]) => {
    const name = 'schedule_import_' + field.replace(/[A-Z]/g, (letter) => '_' + letter.toLowerCase());
    return `# TYPE ${name} gauge\n${name} ${value}\n`;
  }).join('');
}

export function startScheduleMetrics(port) {
  if (port === undefined) return undefined;
  const server = createServer((req, res) => {
    if (req.method !== 'GET' || req.url !== '/metrics') return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
    return res.end(importMetrics());
  });
  server.on('error', (error) => console.error('Schedule metrics unavailable:', error.message));
  return server.listen(port);
}
