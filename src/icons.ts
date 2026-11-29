import type { IconSource, NavPage } from './types.js';

type IconResolver = ((name: string, page?: NavPage) => Node | string | null | undefined) | undefined;

const URL_LIKE = /^(https?:|data:|blob:|\/|\.\.?\/)|\.(svg|png|jpe?g|gif|webp|avif)(\?.*)?$/i;
const ICON_NAME = /^[a-z][\w-]{2,}$/i;
export const SVG_NS = 'http://www.w3.org/2000/svg';

/** Opt in to parsing application-owned or sanitized SVG/HTML as an icon. */
export function trustedIcon(markup: string): () => DocumentFragment {
  return () => {
    const template = document.createElement('template');
    template.innerHTML = markup;
    return template.content;
  };
}

function isImageUrl(value: string): boolean {
  if (value.startsWith('<') || !URL_LIKE.test(value)) return false;
  try {
    const { protocol, hostname } = new URL(value, document.baseURI);
    if (protocol === 'file:') return hostname === '' && document.location?.protocol === 'file:';
    return protocol === 'http:' || protocol === 'https:' || protocol === 'blob:' || /^data:image\//i.test(value);
  } catch {
    return false;
  }
}

/** Turns an icon into DOM, falling back to a monogram when it cannot be resolved. */
export function renderIcon(src: IconSource | undefined, resolve: IconResolver, page?: NavPage, depth = 0): Node | null {
  try {
    return buildIcon(src, resolve, page, depth);
  } catch (error) {
    console.warn('[unfold-nav] Could not render icon:', error);
    return null;
  }
}

function buildIcon(
  src: IconSource | undefined,
  resolve: IconResolver,
  page: NavPage | undefined,
  depth: number,
): Node | null {
  if (src == null || src === '' || depth > 3) return null;
  if (typeof src === 'function') return renderIcon(src(), resolve, page, depth + 1);
  if (typeof src !== 'string') return src.cloneNode(true);

  const s = src.trim();
  if (isImageUrl(s)) {
    const img = document.createElement('img');
    img.src = s;
    img.alt = '';
    img.decoding = 'async';
    img.draggable = false;
    return img;
  }
  if (ICON_NAME.test(s)) {
    const resolved = resolve?.(s, page);
    return resolved == null || resolved === s ? null : renderIcon(resolved, undefined, page, depth + 1);
  }
  const glyph = document.createElement('span');
  glyph.className = 'glyph';
  glyph.textContent = s;
  return glyph;
}

export function monogram(label: string): HTMLElement {
  const el = document.createElement('span');
  el.className = 'mono';
  el.textContent = Array.from(label.trim())[0]?.toUpperCase() ?? '•';
  return el;
}

export function svgElement<K extends keyof SVGElementTagNameMap>(
  doc: Document,
  tag: K,
  attrs: Record<string, string>,
): SVGElementTagNameMap[K] {
  const node = doc.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
}

export function builtInIcon(doc: Document, name: 'graph' | 'close' | 'back'): SVGSVGElement {
  const icon = svgElement(doc, 'svg', {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.8',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  });
  const paths = {
    graph: 'M12 17.5 6 8.6M12 17.5V6.2M12 17.5l6-8.9',
    close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
    back: 'M19 12H5.5M11 6l-6 6 6 6',
  };
  icon.append(svgElement(doc, 'path', { d: paths[name] }));
  if (name === 'graph') {
    for (const [cx, cy, r] of [
      ['12', '18.2', '2.5'],
      ['5.6', '8', '2'],
      ['12', '5.4', '2'],
      ['18.4', '8', '2'],
    ]) {
      icon.append(svgElement(doc, 'circle', { cx, cy, r, fill: 'currentColor', stroke: 'none' }));
    }
  }
  return icon;
}
