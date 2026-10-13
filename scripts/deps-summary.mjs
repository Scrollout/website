// Combines the `make deps` raw reports into reports/deps/{osv.json,osv.md,outdated.md,summary.md} and prints a table.
// Exit 1 only for known vulnerabilities in production dependencies or base images; dev-only ones are listed, not failing.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] || 'reports/deps';
const read = (f) => (existsSync(join(dir, f)) ? JSON.parse(readFileSync(join(dir, f), 'utf8')) : null);

// vulnerabilities
const rows = [];
const add = (scope, p, dev) => {
  for (const v of p.vulnerabilities || [])
    rows.push({ scope, dev, pkg: `${p.package.name}@${p.package.version}`, id: v.id, summary: (v.summary || '').slice(0, 90) });
};
const npm = read('osv-npm.json');
const images = readdirSync(dir).filter((f) => /^osv-image-.*\.json$/.test(f)).sort();
for (const r of npm?.results || []) for (const p of r.packages) add('npm lockfile', p, (p.dependency_groups || []).includes('dev'));
for (const f of images)
  for (const r of read(f).results || []) for (const p of r.packages) add(f.slice(10, -5), p, false);
writeFileSync(join(dir, 'osv.json'), JSON.stringify({ npm, images: images.map((f) => ({ file: f, ...read(f) })), findings: rows }, null, 2));
// Explicit allowlist (make/deps/accepted.json: id, until, reason): accepted findings stay listed and stop failing until `until` (UTC date).
const today = new Date().toISOString().slice(0, 10);
const accepted = existsSync('make/deps/accepted.json') ? JSON.parse(readFileSync('make/deps/accepted.json', 'utf8')) : [];
for (const r of rows) r.until = accepted.find((a) => a.id === r.id && a.until >= today)?.until;
const prodAll = rows.filter((r) => !r.dev);
const prod = prodAll.filter((r) => !r.until);
const dev = rows.filter((r) => r.dev);
const missing = !npm;
const table = (head, body) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...body.map((r) => `| ${r.join(' | ')} |`)].join('\n');
const osvMd = [
  '### Vulnerabilities (OSV-Scanner: package-lock.json + Dockerfile base images)',
  missing ? '\nOSV-Scanner produced no result: **error**.' : '',
  rows.length ? '\n' + table(['Scope', 'Package', 'Advisory', 'Summary', 'Effect'], rows.map((r) => [r.scope, r.pkg, r.id, r.summary, r.dev ? 'dev only, non-failing' : r.until ? `accepted until ${r.until}` : '**production, fails**'])) : '\nNo known vulnerabilities.',
].join('\n');
writeFileSync(join(dir, 'osv.md'), osvMd + '\n');

// outdated: Renovate (npm, Dockerfile, make image tags) + SHA-pinned actions (git ls-remote)
const out = [];
const rep = read('renovate-report.json');
for (const [mgr, files] of Object.entries(rep?.repositories?.local?.packageFiles || {}))
  for (const f of files)
    for (const d of f.deps || [])
      for (const u of d.updates || [])
        if (mgr !== 'github-actions') out.push([mgr, f.packageFile, d.depName, d.currentValue ?? '', u.newVersion ?? u.newValue ?? '', u.updateType ?? '']);
const actions = existsSync(join(dir, 'actions.tsv'))
  ? readFileSync(join(dir, 'actions.tsv'), 'utf8').trim().split('\n').filter(Boolean).map((l) => l.split('\t'))
  : [];
const stale = actions.filter((a) => a[4] === 'yes' || a[5] === 'yes' || a[3] === '?');
const outMd = [
  '### Outdated (informational, never fails)',
  rep ? '' : '\nRenovate produced no report.',
  out.length ? '\n' + table(['Manager', 'File', 'Dependency', 'Current', 'Available', 'Type'], out) : '\nNo Renovate updates found.',
  '\n**GitHub Actions pinned by SHA** (latest release tag via `git ls-remote --tags`, no token):',
  actions.length ? '\n' + table(['Action', 'Pinned tag', 'Latest tag', 'Tag moved since pin', 'Newer major'], actions.map((a) => [a[0], a[2], a[3], a[4], a[5]])) : '\nNone found.',
].join('\n');
writeFileSync(join(dir, 'outdated.md'), outMd + '\n');

const fail = missing || prod.length > 0;
const short = [
  ['osv (prod+images)', fail ? 'FAIL' : 'PASS', prod.length, 'known vulns in production deps / base images'],
  ['osv (accepted)', 'INFO', prodAll.length - prod.length, 'allowlisted until expiry (make/deps/accepted.json)'],
  ['osv (dev only)', 'INFO', dev.length, 'dev-only advisories, non-failing'],
  ['renovate', rep ? 'INFO' : 'ERROR', out.length, 'npm / Dockerfile / make image updates available'],
  ['actions', 'INFO', stale.length, `of ${actions.length} SHA-pinned actions have a newer tag or a moved pin`],
];
const text = [['CHECK', 'RESULT', 'COUNT', 'DETAIL'], ...short].map((r) => `${String(r[0]).padEnd(18)} ${String(r[1]).padEnd(6)} ${String(r[2]).padEnd(5)} ${r[3]}`).join('\n');
const summary = `## make deps\n\n${table(['Check', 'Result', 'Count', 'Detail'], short)}\n\n${osvMd}\n\n${outMd}\n`;
writeFileSync(join(dir, 'summary.md'), summary);
console.log(text);
process.exit(fail ? 1 : 0);
