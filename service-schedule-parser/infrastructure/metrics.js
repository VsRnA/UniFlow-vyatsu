const counts = {
  documents: 0, success: 0, failures: 0, partial: 0, empty: 0, timeouts: 0, lessons: 0,
  retries: 0, cache_hits: 0, disk_cache_hits: 0, disk_cache_errors: 0, warnings: 0,
  duration_seconds: 0, ambiguous: 0, no_pdf: 0,
};

export function increment(name, amount = 1) {
  counts[name] += amount;
}

export function metrics() {
  return Object.entries(counts).map(([name, value]) =>
    `# TYPE parser_${name}_total counter\nparser_${name}_total ${value}\n`).join('');
}

export function sendMetrics(res) {
  res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8' });
  res.end(metrics());
}
