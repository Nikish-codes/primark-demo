// Builds the GitHub Pages copy of the demo into dist-pages/ (its own git repo, pushed to the public preview repo).
// Custom domain:   node scripts/build-pages.mjs --domain primark-demo.bay19studio.tech
// github.io path:  node scripts/build-pages.mjs <github-user> <repo>
// Under a sub-path (/<repo>/) root links written as "/projects/" etc. are prefixed after the build.
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
let site, base;
if (args[0] === '--domain' && args[1]) {
  site = `https://${args[1]}`;
  base = '';
} else if (args.length === 2) {
  site = `https://${args[0]}.github.io`;
  base = `/${args[1]}`;
} else {
  throw new Error('usage: node scripts/build-pages.mjs --domain <domain>  |  <github-user> <repo>');
}

// Astro empties the output folder, so keep the deploy repo's history aside while building.
const keep = '.pages-git';
if (existsSync('dist-pages/.git')) { rmSync(keep, { recursive: true, force: true }); renameSync('dist-pages/.git', keep); }
try {
  execSync('npx astro build --outDir dist-pages', { stdio: 'inherit', env: { ...process.env, PAGES_SITE: site, PAGES_BASE: `${base}/` } });
} finally {
  if (existsSync(keep)) renameSync(keep, 'dist-pages/.git');
}

if (base) {
  const roots = 'projects|about|contact|preview-notice|media|fonts|brochures|favicon';
  const rx = new RegExp(`(["'\`(]|, ?)/(${roots})`, 'g');
  const walk = (d) => readdirSync(d).flatMap((f) => (f === '.git' ? [] : statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  for (const f of walk('dist-pages')) {
    if (!/\.(html|css|js)$/.test(f)) continue;
    const s = readFileSync(f, 'utf8');
    const t = s.replace(rx, `$1${base}/$2`).replace(/href="\/"/g, `href="${base}/"`);
    if (t !== s) writeFileSync(f, t);
  }
}
writeFileSync('dist-pages/.nojekyll', '');
writeFileSync('dist-pages/robots.txt', 'User-agent: *\nDisallow: /\n');
if (args[0] === '--domain') writeFileSync('dist-pages/CNAME', `${args[1]}\n`);
console.log(`GitHub Pages build ready in dist-pages/ for ${site}${base}/`);
