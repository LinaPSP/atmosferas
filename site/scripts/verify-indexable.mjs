// The site is public on its own domain (BLUEPRINT §12.7, phase 4): no page
// may carry noindex, robots.txt must not block the site, and no global
// X-Robots-Tag rule may hide it. Only the atmosferas-cym.pages.dev host stays out
// of search engines, through a host-scoped _headers rule; any custom domain
// stays indexable. The CI fails if a page goes out hidden by mistake.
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

// Split _headers into blocks: a non-indented line opens a path block, the
// indented lines under it are its headers. A noindex rule is only accepted
// when its block path targets the pages.dev host.
const headers = readFileSync(join(dist, '_headers'), 'utf8');
const blocks = [];
let current = null;
for (const line of headers.split('\n')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (/^\s/.test(line)) {
    if (current) current.headers.push(line.trim());
  } else {
    current = { path: line.trim(), headers: [] };
    blocks.push(current);
  }
}
const HOST_RULE = 'https://atmosferas-cym.pages.dev/*';
const noindexBlocks = blocks.filter((block) =>
  block.headers.some((header) => /^x-robots-tag:\s*noindex/i.test(header)),
);
if (!noindexBlocks.some((block) => block.path === HOST_RULE)) {
  errors.push(`_headers lacks the host-scoped rule ${HOST_RULE} with X-Robots-Tag: noindex`);
}
for (const block of noindexBlocks) {
  if (block.path !== HOST_RULE) {
    errors.push(`_headers sends X-Robots-Tag: noindex outside the pages.dev host (${block.path})`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`indexable: ${pages.length} page(s) without noindex, robots.txt open, pages.dev host excluded`);
