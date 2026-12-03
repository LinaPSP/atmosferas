import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Público (BLUEPRINT §12.7). El sitemap llega con el dominio, que define `site`.
// `/_estilo` es la página del sistema visual (placeholder) y `404.html` un
// documento de error: ninguno de los dos entra al índice. `/onboarding.txt`
// es texto plano para pegar, no una página: tampoco entra.
export default defineConfig({
  site: 'https://atmosferas.xyz',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => {
        const ruta = new URL(page).pathname;
        return !/\/(_estilo|404)(\/|$)/.test(ruta) && !/\/onboarding\.txt$/.test(ruta) && !/^\/lab\/?$/.test(ruta);
      },
    }),
  ],
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
