import { Play } from 'lucide';
import { deck, type Photo, type Slide } from './content';
import { h, icon, s } from './dom';

/** Pinta "360" en cian cuando aparece pegado a "Tec" o "TEC" (Tec360, TEC360). */
function brandify(text: string): (Node | string)[] {
  const out: (Node | string)[] = [];
  const re = /(Tec|TEC)(360)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out.push(text.slice(last, m.index) + m[1]);
    out.push(h('span', { class: 'cyan' }, m[2]));
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

export function logo(cls = ''): HTMLElement {
  return h(
    'span',
    { class: `logo ${cls}`.trim(), role: 'img', 'aria-label': deck.logo.first + deck.logo.second },
    h('span', {}, deck.logo.first),
    h('span', { class: 'cyan' }, deck.logo.second),
  );
}

/** Anillo de marca: círculo fino interior + arco cian abierto arriba. */
export function ring(withLogo: boolean, cls = ''): HTMLElement {
  const svg = s(
    'svg',
    { viewBox: '0 0 1000 1000', 'aria-hidden': 'true' },
    s(
      'g',
      { class: 'ring-rot' },
      s('circle', { cx: 500, cy: 500, r: 430, fill: 'none', stroke: '#2C4A57', 'stroke-width': 3, 'data-a': 'fade' }),
      s('path', {
        class: 'ring-arc',
        d: 'M745 76 A490 490 0 1 1 255 76',
        fill: 'none',
        stroke: '#56B4E3',
        'stroke-width': 16,
        'stroke-linecap': 'round',
        'data-a': 'draw',
      }),
    ),
  );
  return h(
    'div',
    { class: `ring ${cls}`.trim() },
    h('div', { class: 'ring-glow', 'data-a': 'fade' }),
    svg,
    withLogo ? h('div', { class: 'ring-logo', 'data-a': 'scale' }, logo()) : null,
  );
}

function header(eyebrow: string, title: string, subtitle?: string): HTMLElement {
  return h(
    'header',
    { class: 'head' },
    h('p', { class: 'eyebrow', 'data-a': 'up' }, eyebrow),
    h('h2', { class: 'title', 'data-a': 'up' }, ...brandify(title)),
    h('div', { class: 'bar', 'data-a': 'bar' }),
    subtitle ? h('p', { class: 'subtitle', 'data-a': 'up' }, subtitle) : null,
  );
}

function photo(p: Photo, cls = ''): HTMLElement {
  return h(
    'figure',
    { class: `photo ${cls}`.trim() },
    h('img', { src: p.src, alt: p.alt, draggable: 'false', decoding: 'async' }),
  );
}

function render(slide: Slide): HTMLElement[] {
  switch (slide.kind) {
    case 'cover':
      return [
        h(
          'div',
          { class: 'cover-text' },
          h('p', { class: 'eyebrow', 'data-a': 'up' }, slide.eyebrow),
          h(
            'h1',
            { class: 'display' },
            ...slide.title.map((line) => h('span', { class: 'line', 'data-a': 'up' }, ...brandify(line))),
          ),
          h('div', { class: 'bar', 'data-a': 'bar' }),
          h('p', { class: 'subtitle', 'data-a': 'up' }, slide.subtitle),
        ),
        ring(true, 'ring-cover spin'),
      ];

    case 'cards':
      return [
        header(slide.eyebrow, slide.title, slide.subtitle),
        h(
          'div',
          { class: `cards cards-${slide.cards.length}` },
          ...slide.cards.map((c) =>
            h(
              'article',
              { class: 'card', 'data-a': 'up' },
              h('div', { class: 'card-icon' }, icon(c.icon, 44)),
              h('h3', { class: 'card-title' }, c.title),
              h('p', { class: 'body' }, c.text),
            ),
          ),
        ),
      ];

    case 'roadmap':
      return [
        header(slide.eyebrow, slide.title),
        h(
          'div',
          { class: 'roadmap', style: `--n:${slide.steps.length}` },
          h('div', { class: 'track' }, h('div', { class: 'track-fill', 'data-a': 'line' })),
          ...slide.steps.map((step, i) =>
            h(
              'div',
              { class: 'step', 'data-a': 'step' },
              h('div', { class: 'node' }, String(i + 1).padStart(2, '0')),
              h('p', { class: 'step-label' }, step),
            ),
          ),
        ),
      ];

    case 'video':
      return [
        h(
          'div',
          { class: 'left' },
          header(slide.eyebrow, slide.title),
          h(
            'ul',
            { class: 'points' },
            ...slide.points.map((p) =>
              h(
                'li',
                { class: 'point', 'data-a': 'up' },
                h('div', { class: 'tile' }, icon(p.icon, 36)),
                h('p', { class: 'body' }, p.text),
              ),
            ),
          ),
        ),
        h(
            'div',
            { class: 'player-wrap', 'data-a': 'scale' },
            h(
              'div',
              { class: 'player' },
              photo(slide.poster, 'player-poster'),
              h(
                'button',
                { class: 'play', type: 'button', 'aria-label': deck.ui.play, tabindex: -1 },
                icon(Play, 48, 'icon play-icon'),
              ),
              h('div', { class: 'player-bar' }, h('div', { class: 'player-progress' })),
            ),
            h('p', { class: 'caption' }, h('span', { class: 'dot' }), slide.caption),
          ),
      ];

    case 'kit':
      return [
        header(slide.eyebrow, slide.title),
        h(
          'div',
          { class: 'split split-kit' },
          h('div', { class: 'kit-photo', 'data-a': 'scale' }, photo(slide.photo, 'photo-kit')),
          h(
            'ul',
            { class: 'chips' },
            ...slide.chips.map((c) =>
              h(
                'li',
                { class: 'chip', 'data-a': 'up' },
                c.photo ? photo(c.photo, 'thumb') : h('div', { class: 'thumb thumb-icon' }, icon(c.icon, 40)),
                h('span', { class: 'chip-label' }, c.label),
                c.photo ? icon(c.icon, 32, 'icon chip-icon') : null,
              ),
            ),
          ),
        ),
      ];

    case 'table':
      return [
        header(slide.eyebrow, slide.title),
        h('p', { class: 'lead body', 'data-a': 'up' }, slide.text),
        h(
          'div',
          { class: 'table', role: 'table' },
          ...slide.rows.map((r) =>
            h(
              'div',
              { class: 'row', role: 'row', 'data-a': 'row' },
              h(
                'div',
                { class: 'cell obj', role: 'cell' },
                r.photo ? photo(r.photo, 'thumb') : h('div', { class: 'thumb thumb-icon' }, icon(r.objectIcon ?? r.icon, 40)),
                h('span', {}, r.object),
              ),
              h('div', { class: 'arrow', 'aria-hidden': 'true' }, h('span', { class: 'arrow-line' }), h('span', { class: 'arrow-head' })),
              h(
                'div',
                { class: 'cell exp', role: 'cell' },
                h('div', { class: 'tile' }, icon(r.icon, 34)),
                h('span', {}, r.experience),
              ),
            ),
          ),
        ),
      ];

    case 'closing':
      return [
        ring(false, 'ring-closing spin'),
        h(
          'div',
          { class: 'closing-text' },
          h(
            'h2',
            { class: 'display' },
            ...slide.title.map((line) => h('span', { class: 'line', 'data-a': 'up' }, line)),
          ),
          h('div', { class: 'closing-logo', 'data-a': 'up' }, logo('logo-lg')),
        ),
      ];
  }
}

export function buildSlide(slide: Slide, index: number, total: number): HTMLElement {
  return h(
    'section',
    {
      class: `slide s-${slide.kind} glow-${slide.glow}`,
      'aria-roledescription': 'slide',
      'aria-label': `${index + 1} / ${total}`,
      'data-index': index,
    },
    ...render(slide),
  );
}
