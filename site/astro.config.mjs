import { defineConfig } from 'astro/config';

// Público (BLUEPRINT §12.7). El sitemap llega con el dominio, que define `site`.
export default defineConfig({
  output: 'static',
  trailingSlash: 'ignore',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
