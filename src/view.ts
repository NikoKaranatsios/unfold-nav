import { svgElement } from './icons.js';
import { STYLES } from './styles.js';

export function buildView(shadow: ShadowRoot) {
  const doc = shadow.ownerDocument;
  function element<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attrs: Record<string, string> = {},
  ): HTMLElementTagNameMap[K] {
    const node = doc.createElement(tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    return node;
  }

  const style = element('style');
  style.textContent = STYLES;
  const root = element('div', { class: 'root', part: 'root' });
  const dockBar = element('div', { class: 'dock-bar', part: 'dock-bar', 'aria-hidden': 'true' });
  const dock = element('div', { class: 'dock', part: 'dock' });
  const trigger = element('button', {
    class: 'trigger',
    part: 'trigger',
    type: 'button',
    'aria-haspopup': 'dialog',
    'aria-expanded': 'false',
    'aria-controls': 'graph',
  });
  const hold = svgElement(doc, 'svg', { class: 'hold', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
  hold.append(svgElement(doc, 'circle', { cx: '50', cy: '50', r: '47', pathLength: '1' }));
  const triggerIcon = element('span', { class: 'trigger-icon', part: 'trigger-icon', 'aria-hidden': 'true' });
  const iconSlot = element('slot', { name: 'icon' });
  const iconOwn = element('span', { class: 'icon-own' });
  triggerIcon.append(iconSlot, iconOwn);
  trigger.append(hold, triggerIcon);
  dock.append(trigger);

  const overlay = element('dialog', { class: 'overlay', part: 'overlay', id: 'graph' });
  const backdrop = element('div', { class: 'backdrop', part: 'backdrop', 'aria-hidden': 'true' });
  const edges = svgElement(doc, 'svg', { class: 'edges', part: 'edges', 'aria-hidden': 'true' });
  const layer = element('div', { class: 'layer', role: 'tree' });
  const labels = element('div', { class: 'labels', 'aria-hidden': 'true' });
  const measure = element('div', { class: 'measure' });
  labels.append(measure);
  const hub = element('button', { class: 'hub', part: 'hub', type: 'button' });
  const hubIcon = element('span', { class: 'hub-icon', 'aria-hidden': 'true' });
  hub.append(hubIcon);
  overlay.append(backdrop, edges, layer, labels, hub);

  const probe = element('div', { class: 'safe-probe', 'aria-hidden': 'true' });
  root.append(dockBar, dock, overlay, probe);
  shadow.append(style, root);
  return {
    root,
    dockBar,
    dock,
    trigger,
    triggerIcon,
    iconSlot,
    iconOwn,
    overlay,
    edges,
    layer,
    labels,
    measure,
    hub,
    hubIcon,
    probe,
  };
}
