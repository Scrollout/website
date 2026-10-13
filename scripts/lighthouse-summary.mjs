// Usage: node scripts/lighthouse-summary.mjs reports/lighthouse
// Reads <dir>/{mobile,desktop}/lhr-*.json (3 runs per page), takes the median-performance run per URL
// and writes a Markdown table per preset to $GITHUB_STEP_SUMMARY, else <dir>/summary.md.
import { readdirSync, readFileSync, writeFileSync, appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'reports/lighthouse';
const pct = (x) => (x == null ? 'n/a' : Math.round(x * 100));
const kb = (b) => (b / 1024).toFixed(1);

function median(runs) {
  const s = [...runs].sort((a, b) => a.categories.performance.score - b.categories.performance.score);
  return s[Math.floor(s.length / 2)];
}

let md = '# Lighthouse (median of runs per page)\n';
for (const preset of ['mobile', 'desktop']) {
  const d = join(dir, preset);
  if (!existsSync(d)) continue;
  const byUrl = new Map();
  for (const f of readdirSync(d).filter((f) => /^lhr-.*\.json$/.test(f))) {
    const r = JSON.parse(readFileSync(join(d, f), 'utf8'));
    const key = new URL(r.finalDisplayedUrl ?? r.finalUrl).pathname;
    byUrl.set(key, [...(byUrl.get(key) ?? []), r]);
  }
  md += `\n## ${preset}\n\n| Page | Perf | A11y | Best Pr. | SEO | LCP | CLS | TBT | Transfer | JS |\n|---|---|---|---|---|---|---|---|---|---|\n`;
  for (const [url, runs] of [...byUrl].sort()) {
    const r = median(runs);
    const a = r.audits;
    const rs = Object.fromEntries((a['resource-summary']?.details?.items ?? []).map((i) => [i.resourceType, i.transferSize]));
    md +=
      `| \`${url}\` (${runs.length} runs) | ${pct(r.categories.performance.score)} | ${pct(r.categories.accessibility.score)} ` +
      `| ${pct(r.categories['best-practices'].score)} | ${pct(r.categories.seo.score)} ` +
      `| ${Math.round(a['largest-contentful-paint'].numericValue)} ms | ${a['cumulative-layout-shift'].numericValue.toFixed(3)} ` +
      `| ${Math.round(a['total-blocking-time'].numericValue)} ms | ${kb(rs.total ?? 0)} KB | ${kb(rs.script ?? 0)} KB |\n`;
  }
}
const notes = join(dir, 'notes.txt');
if (existsSync(notes)) md += `\n## Notes\n\n${readFileSync(notes, 'utf8').trim().split('\n').map((l) => `- ${l}`).join('\n')}\n`;
const out = process.env.GITHUB_STEP_SUMMARY;
if (out) appendFileSync(out, md);
else writeFileSync(join(dir, 'summary.md'), md);
console.log(md);
