// Port del test de negociación de UniverLab a runner node sin dependencias
// (este repo chequea con `node scripts/*.mjs`, sin jest/vitest).
// Cubre `wantsMarkdown` con q-value y `markdownTwinPath` con las extensiones
// reales de `site/public`. R1 del diseño: presencia con q=0 excluido, sin
// desempate por peso contra text/html.
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { wantsMarkdown, markdownTwinPath } from '../../functions/markdown-negotiation.mjs';

describe('wantsMarkdown', () => {
  it('reconoce Accept: text/markdown', () => {
    assert.equal(wantsMarkdown('text/markdown'), true);
  });

  it('reconoce text/markdown entre varios tipos', () => {
    assert.equal(wantsMarkdown('text/html, text/markdown, */*'), true);
  });

  it('reconoce text/markdown con q-value', () => {
    assert.equal(wantsMarkdown('text/markdown;q=0.8'), true);
  });

  it('sirve markdown aunque pida html con mayor peso', () => {
    assert.equal(wantsMarkdown('text/html;q=0.9, text/markdown;q=0.1'), true);
  });

  it('es insensible a mayúsculas', () => {
    assert.equal(wantsMarkdown('TEXT/MARKDOWN'), true);
  });

  it('rechaza text/markdown;q=0 (no lo quiero)', () => {
    assert.equal(wantsMarkdown('text/markdown;q=0'), false);
  });

  it('rechaza Accept: text/html', () => {
    assert.equal(wantsMarkdown('text/html'), false);
  });

  it('rechaza Accept: */*', () => {
    assert.equal(wantsMarkdown('*/*'), false);
  });

  it('rechaza un Accept ausente', () => {
    assert.equal(wantsMarkdown(null), false);
    assert.equal(wantsMarkdown(undefined), false);
    assert.equal(wantsMarkdown(''), false);
  });
});

describe('markdownTwinPath', () => {
  it('/ lleva a /index.md', () => {
    assert.equal(markdownTwinPath('/'), '/index.md');
  });

  it('/sobre lleva a /sobre/index.md', () => {
    assert.equal(markdownTwinPath('/sobre'), '/sobre/index.md');
  });

  it('/sobre/ lleva a /sobre/index.md', () => {
    assert.equal(markdownTwinPath('/sobre/'), '/sobre/index.md');
  });

  it('no reescribe llms.txt', () => {
    assert.equal(markdownTwinPath('/llms.txt'), null);
  });

  it('no reescribe onboarding.txt', () => {
    assert.equal(markdownTwinPath('/onboarding.txt'), null);
  });

  it('no reescribe SKILL.md', () => {
    assert.equal(markdownTwinPath('/skills/sesion-declarada/SKILL.md'), null);
  });

  it('no reescribe JSON', () => {
    assert.equal(markdownTwinPath('/.well-known/agent-skills/index.json'), null);
  });

  it('no reescribe XML', () => {
    assert.equal(markdownTwinPath('/sitemap-0.xml'), null);
  });

  it('no reescribe imágenes ni fuentes', () => {
    assert.equal(markdownTwinPath('/og/home.jpg'), null);
    assert.equal(markdownTwinPath('/favicon.ico'), null);
    assert.equal(markdownTwinPath('/logo/marca.svg'), null);
  });

  it('nunca reescribe nada bajo /_astro/', () => {
    assert.equal(markdownTwinPath('/_astro/index.CxK1a9.js'), null);
    assert.equal(markdownTwinPath('/_astro/pagina.a1b2c3.css'), null);
    assert.equal(markdownTwinPath('/_astro/fuente.9f8e7d.woff2'), null);
  });
});
