// Pages Function: sirve el gemelo `index.md` cuando el cliente lo pide con
// `Accept: text/markdown` (spec: cada página en markdown por negociación de
// contenido). Cualquier otro Accept sigue a la página HTML de hoy, intacta.

import { wantsMarkdown, markdownTwinPath } from './markdown-negotiation.mjs';

export { wantsMarkdown, markdownTwinPath };

const MARKDOWN_HEADERS = {
  'Content-Type': 'text/markdown; charset=utf-8',
  'Vary': 'Accept',
};

// @ts-ignore - Pages Functions inyecta `env.ASSETS` en el despliegue;
// astro build solo transpila este archivo, no lo chequea.
export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  const pathname = url.pathname;

  if (request.method === 'GET' || request.method === 'HEAD') {
    const accept = request.headers.get('Accept');
    const direct = pathname.endsWith('/index.md');
    const twinPath = direct ? pathname : wantsMarkdown(accept) ? markdownTwinPath(pathname) : null;
    if (twinPath) {
      const twin = await env.ASSETS.fetch(new URL(twinPath, url.origin).href);
      if (twin.ok) {
        const headers = new Headers(twin.headers);
        for (const [k, v] of Object.entries(MARKDOWN_HEADERS)) headers.set(k, v);
        return new Response(twin.body, { status: 200, headers });
      }
      // Sin gemelo (404, _estilo, asset): cae a la respuesta normal.
      if (direct) return next();
    }
  }

  const res = await next();
  // Toda HTML anuncia que varía según Accept (el gemelo vive en la misma URL).
  const contentType = res.headers.get('Content-Type') || '';
  if (contentType.includes('text/html')) {
    const vary = res.headers.get('Vary');
    if (!vary || !/accept/i.test(vary)) {
      const headers = new Headers(res.headers);
      headers.set('Vary', vary ? `${vary}, Accept` : 'Accept');
      return new Response(res.body, { status: res.status, headers });
    }
  }
  return res;
}
