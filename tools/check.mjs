// Checks the catalog against the folders in site/. Run: node tools/check.mjs
// Errors: bad entry, missing folder/index.html, unlisted folder, duplicate slug.
// Warnings: no thumbnail.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import vm from 'node:vm';

const site = new URL('../site/', import.meta.url).pathname;
const ctx = { window: {} };
vm.runInNewContext(readFileSync(site + 'experiments.js', 'utf8'), ctx);
const list = ctx.window.EXPERIMENTS;
const errors = [], warnings = [];
if (!Array.isArray(list)) errors.push('experiments.js must set window.EXPERIMENTS to an array');

const seen = new Set();
for (const [i, e] of (list || []).entries()) {
  const at = `entry ${i} (${e?.slug ?? '?'})`;
  if (!/^[a-z0-9][a-z0-9-]*$/.test(e?.slug ?? '')) { errors.push(`${at}: slug must be kebab-case`); continue; }
  if (seen.has(e.slug)) errors.push(`${at}: duplicate slug`);
  seen.add(e.slug);
  if (!e.title) errors.push(`${at}: missing title`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date ?? '')) errors.push(`${at}: date must be YYYY-MM-DD`);
  if (!existsSync(`${site}${e.slug}/index.html`)) errors.push(`${at}: site/${e.slug}/index.html not found`);
  if (!e.thumb) warnings.push(`${at}: no thumbnail`);
  else if (!existsSync(`${site}${e.slug}/${e.thumb}`)) errors.push(`${at}: thumbnail site/${e.slug}/${e.thumb} not found`);
}
for (const d of readdirSync(site)) {
  if (d.startsWith('.') || d.startsWith('_') || !statSync(site + d).isDirectory()) continue;
  if (!seen.has(d)) errors.push(`site/${d}/ is not listed in experiments.js`);
}

for (const w of warnings) console.warn('warn:', w);
for (const e of errors) console.error('error:', e);
console.log(`${seen.size} experiments, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
