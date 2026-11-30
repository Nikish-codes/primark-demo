// Builds the GitHub Pages copy of the demo into dist-pages/.
// Usage: node scripts/build-pages.mjs <github-user> <repo>
// The site lives under /<repo>/ there, so root links written as "/projects/" etc. are prefixed after the build.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, rmSync, renameSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [user, repo] = process.argv.slice(2);
if (!user || !repo) throw new Error('usage: node scripts/build-pages.mjs <github-user> <repo>');
const base = `/${repo}`;
const env = { ...process.env, PAGES_SITE: `https://${user}.github.io`, PAGES_BASE: `${base}/` };
execSync('npx astro build --outDir dist-pages', { stdio: 'inherit', env });

const roots = 'projects|about|contact|preview-notice|media|fonts|brochures|favicon';
const rx = new RegExp(`(["'\`(]|, ?)/(${roots})`, 'g');
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
for (const f of walk('dist-pages')) {
  if (!/\.(html|css|js)$/.test(f)) continue;
  const s = readFileSync(f, 'utf8');
  const t = s.replace(rx, `$1${base}/$2`).replace(/href="\/"/g, `href="${base}/"`);
  if (t !== s) writeFileSync(f, t);
}
writeFileSync('dist-pages/.nojekyll', '');
writeFileSync('dist-pages/robots.txt', 'User-agent: *\nDisallow: /\n');
console.log('GitHub Pages build ready in dist-pages/');
