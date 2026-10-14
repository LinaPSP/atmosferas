// Guarda la regla del preview privado (BLUEPRINT §1.2): todo HTML lleva
// noindex, robots.txt bloquea todo y _headers manda X-Robots-Tag.
// Falla el CI si una página nueva se publica indexable por descuido.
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
  if (!/<meta name="robots" content="noindex, nofollow"\s*\/?>/.test(readFileSync(page, 'utf8'))) {
    errors.push(`${page}: missing <meta name="robots" content="noindex, nofollow">`);
  }
}

const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
if (!/^Disallow: \/\s*$/m.test(robots)) errors.push('robots.txt does not disallow /');

const headers = readFileSync(join(dist, '_headers'), 'utf8');
if (!/X-Robots-Tag: noindex/.test(headers)) errors.push('_headers has no X-Robots-Tag: noindex');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`noindex verified on ${pages.length} page(s), robots.txt and _headers`);
