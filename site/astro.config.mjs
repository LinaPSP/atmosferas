import { defineConfig } from 'astro/config';

// Preview privado: sin sitemap ni dominio hasta que Lina apruebe (BLUEPRINT §1.2).
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
