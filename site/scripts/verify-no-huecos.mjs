// No public page may address Lina or show a gap: fail the build when any
// built page renders HuecoLina markup (the "Por escribir" aside, its HTML
// comment marker or its styles). The style page is the only exception: it
// exists to showcase the component.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const pages = walk(dist).filter((path) => path.endsWith('.html'));
if (pages.length === 0) {
  console.error(`no-huecos: no HTML pages in ${dist}`);
  process.exit(1);
}

const markers = ['LINA:', 'Por escribir', 'class="hueco"'];
const errors = [];
for (const page of pages) {
  if (page.includes('_estilo')) continue;
  const html = readFileSync(page, 'utf8');
  for (const marker of markers) {
    if (html.includes(marker)) {
      errors.push(`${page}: contains a HuecoLina gap (${marker})`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`no-huecos: ${pages.length} page(s) checked, no HuecoLina gaps outside /_estilo`);
