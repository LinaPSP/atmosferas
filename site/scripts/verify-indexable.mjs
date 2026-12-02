// The site is public (BLUEPRINT §12.7, phase 4): no page may carry noindex,
// robots.txt must not block the site and _headers must not send X-Robots-Tag.
// Fails the CI if a page goes out hidden from search engines by mistake.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const errors = [];

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const pages = walk(dist).filter((path) => path.endsWith('.html'));
if (pages.length === 0) errors.push(`no HTML pages in ${dist}`);
for (const page of pages) {
  if (/<meta name="robots" content="[^"]*noindex/i.test(readFileSync(page, 'utf8'))) {
    errors.push(`${page}: carries a noindex robots meta`);
  }
}

const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (/^Disallow: \/\s*$/m.test(robots)) errors.push('robots.txt disallows the whole site');

const headers = readFileSync(join(dist, '_headers'), 'utf8');
if (/X-Robots-Tag:\s*noindex/i.test(headers)) errors.push('_headers sends X-Robots-Tag: noindex');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`indexable: ${pages.length} page(s) without noindex, robots.txt and _headers open`);
