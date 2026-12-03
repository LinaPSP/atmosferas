// El único morph del sitio: el icono de un botón de copia se vuelve check
// en una copia exitosa y regresa al momento.
//
// Cada botón de copia trae el SVG estático de copia dentro de `.copy-icon`
// (server-renderizado, así el botón se lee bien sin JavaScript); en el
// primer éxito este módulo lo cambia por el elemento `<morph-icon>` de
// morphicons y lo morfea. `prefers-reduced-motion` lo respeta el propio
// elemento (`reduced-motion="user"`): el morph se vuelve un corte.
import { defineMorphIcon, type MorphIconElement } from 'morphicons/element';
import { check, copy } from './copy-icons';

/** Cuánto se queda el check antes de que el icono vuelva a `copy`. */
export const COPY_DONE_MS = 1500;

/** El `<morph-icon>` dentro del `.copy-icon` de un botón, creado al usar. */
function morphIn(host: HTMLElement): MorphIconElement {
  const existing = host.querySelector('morph-icon');
  if (existing !== null) {
    return existing as MorphIconElement;
  }
  defineMorphIcon();
  const icon = document.createElement('morph-icon') as MorphIconElement;
  icon.setAttribute('size', '16');
  icon.setAttribute('color', 'currentColor');
  icon.setAttribute('stroke-width', '2');
  icon.setAttribute('spring', 'snappy');
  icon.setAttribute('reduced-motion', 'user');
  icon.setAttribute('aria-hidden', 'true');
  icon.icon = copy;
  host.replaceChildren(icon);
  return icon;
}

/**
 * Muestra `copy` o `check` en el hueco de icono de un botón. El hueco
 * conserva su caja: solo cambia el trazo dentro del SVG de 16 px, así no
 * hay salto de maquetación. Un botón sin hueco `.copy-icon` se deja igual.
 */
export function setCopyState(button: Element, copied: boolean): void {
  const host = button.querySelector<HTMLElement>('.copy-icon');
  if (host === null) {
    return;
  }
  const icon = morphIn(host);
  icon.morphTo(copied ? check : copy, 'snappy');
  host.dataset.icon = copied ? 'check' : 'copy';
}

/** Texto a copiar de un botón: literal o tomado de un elemento por id. */
function textoDe(boton: HTMLButtonElement): { texto: string; fuente: Element | null } {
  if (boton.dataset.copyText !== undefined) {
    return { texto: boton.dataset.copyText, fuente: null };
  }
  const fuente = boton.dataset.copyTarget ? document.getElementById(boton.dataset.copyTarget) : null;
  return { texto: fuente?.textContent ?? '', fuente };
}

/**
 * Engancha cada botón `[data-copy-text]` o `[data-copy-target]`: copia al
 * pulsar, morfea a check con etiqueta que anuncia la copia y regresa tras
 * `COPY_DONE_MS`. Si el portapapeles se niega, el texto queda seleccionable
 * (o seleccionado en la fuente) y el botón lo dice.
 */
export function initBotonesCopiar(root: ParentNode = document): void {
  root.querySelectorAll<HTMLButtonElement>('[data-copy-text],[data-copy-target]').forEach((boton) => {
    if (boton.dataset.copyInit === '1') return;
    boton.dataset.copyInit = '1';
    const base = boton.dataset.copyLabel ?? boton.getAttribute('aria-label') ?? 'Copiar';
    const hecho = boton.dataset.copyDone ?? 'Copiado.';
    const fallo = boton.dataset.copyFail ?? 'No se pudo copiar; selecciona el texto a mano.';
    const grupo = boton.closest('[data-copy-grupo]') ?? boton.parentElement;
    const estado = grupo?.querySelector('[aria-live]') ?? null;
    boton.addEventListener('click', async () => {
      const { texto, fuente } = textoDe(boton);
      try {
        await navigator.clipboard.writeText(texto);
        setCopyState(boton, true);
        boton.setAttribute('aria-label', hecho);
        if (estado) estado.textContent = hecho;
        window.setTimeout(() => {
          setCopyState(boton, false);
          boton.setAttribute('aria-label', base);
        }, COPY_DONE_MS);
      } catch {
        if (fuente) {
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.selectAllChildren(fuente);
        }
        boton.setAttribute('aria-label', fallo);
        if (estado) estado.textContent = fallo;
      }
    });
  });
}
