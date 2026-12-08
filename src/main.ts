import '@fontsource/outfit/400.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';
import '@fontsource/outfit/800.css';
import './style.css';

import { gsap } from 'gsap';
import { Maximize, Minimize } from 'lucide';
import { enter, leave, settle, spin } from './anim';
import { deck, slides } from './content';
import { h, icon } from './dom';
import { buildSlide } from './slides';

const W = 1920;
const H = 1080;
const IDLE_MS = 2500;
const total = slides.length;
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

document.title = deck.documentTitle;
document.documentElement.lang = 'es';

// ---------- Escenario ----------
const slideEls = slides.map((s, i) => buildSlide(s, i, total));
const progress = h('div', { class: 'progress-fill' });
const counter = h('div', { class: 'counter ui', 'aria-live': 'polite' });
const dots = h('nav', { class: 'dots ui', 'aria-label': deck.ui.deck });
const dotEls = slides.map((_, i) => {
  const b = h('button', { class: 'dot-btn', type: 'button', 'aria-label': `${deck.ui.goTo} ${i + 1}` }, h('span'));
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    go(i);
  });
  dots.append(b);
  return b;
});
const fsBtn = h('button', { class: 'fs-btn ui', type: 'button' });
fsBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  toggleFullscreen();
});

const stage = h(
  'main',
  { class: 'stage', 'aria-roledescription': 'carousel', 'aria-label': deck.documentTitle },
  ...slideEls,
  h('div', { class: 'grain', 'aria-hidden': 'true' }),
  h('div', { class: 'progress ui' }, progress),
  counter,
  dots,
  fsBtn,
);
const viewport = h('div', { class: 'viewport' }, stage);
document.getElementById('app')!.append(viewport);

function fit(): void {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const k = Math.min(vw / W, vh / H);
  stage.style.transform = `translate(${(vw - W * k) / 2}px, ${(vh - H * k) / 2}px) scale(${k})`;
}
window.addEventListener('resize', fit);
fit();

// ---------- Navegación ----------
let current = -1;
let tl: gsap.core.Timeline | null = null;
let out: gsap.core.Tween | null = null;
let spins: gsap.core.Tween[] = [];

function readHash(): number {
  const m = /^#\/(\d+)$/.exec(location.hash);
  const n = m ? parseInt(m[1], 10) - 1 : 0;
  return Math.min(Math.max(n, 0), total - 1);
}

function go(index: number, opts: { instant?: boolean } = {}): void {
  index = Math.min(Math.max(index, 0), total - 1);
  if (index === current) return;
  const reduced = motion.matches;
  const prev = current >= 0 ? slideEls[current] : null;
  const next = slideEls[index];

  // Cierra cualquier transición en curso.
  tl?.kill();
  out?.progress(1).kill();
  spins.forEach((t) => t.kill());
  slideEls.forEach((el) => {
    if (el !== prev && el !== next) gsap.set(el, { autoAlpha: 0 });
    el.classList.toggle('is-active', el === next);
    el.setAttribute('aria-hidden', String(el !== next));
  });

  if (prev) out = leave(prev, reduced || !!opts.instant);
  if (opts.instant) {
    gsap.set(next, { autoAlpha: 1 });
    settle(next);
    tl = null;
  } else {
    tl = enter(next, reduced);
    if (prev) tl.delay(reduced ? 0.1 : 0.25);
  }
  spins = spin(next, reduced);

  current = index;
  const label = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  counter.textContent = label;
  gsap.to(progress, { scaleX: (index + 1) / total, duration: reduced ? 0 : 0.8, ease: 'power3.out' });
  dotEls.forEach((d, i) => d.classList.toggle('active', i === index));
  const hash = `#/${index + 1}`;
  if (location.hash !== hash) history.replaceState(null, '', hash);
}

const nextSlide = (): void => go(current + 1);
const prevSlide = (): void => go(current - 1);

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  switch (e.key) {
    case 'ArrowRight':
    case 'PageDown':
    case ' ':
      e.preventDefault();
      nextSlide();
      break;
    case 'ArrowLeft':
    case 'PageUp':
      e.preventDefault();
      prevSlide();
      break;
    case 'Home':
      go(0);
      break;
    case 'End':
      go(total - 1);
      break;
    case 'f':
    case 'F':
      toggleFullscreen();
      break;
  }
});

// Clic: el cuarto izquierdo regresa, el resto avanza.
stage.addEventListener('click', (e) => {
  if ((e.target as Element).closest('.ui')) return;
  const r = stage.getBoundingClientRect();
  if (e.clientX - r.left < r.width * 0.25) prevSlide();
  else nextSlide();
});

// Swipe en pantallas táctiles.
let touchX = 0;
let touchY = 0;
let swiped = false;
viewport.addEventListener(
  'touchstart',
  (e) => {
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
    swiped = false;
  },
  { passive: true },
);
viewport.addEventListener(
  'touchend',
  (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      swiped = true;
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  },
  { passive: true },
);
// Evita que el swipe dispare también el clic.
stage.addEventListener('click', (e) => swiped && e.stopImmediatePropagation(), { capture: true });

window.addEventListener('hashchange', () => go(readHash()));

// ---------- Pantalla completa ----------
function renderFsButton(): void {
  const on = !!document.fullscreenElement;
  fsBtn.replaceChildren(icon(on ? Minimize : Maximize, 28));
  const label = on ? deck.ui.fullscreenExit : deck.ui.fullscreenEnter;
  fsBtn.setAttribute('aria-label', label);
  fsBtn.setAttribute('title', label);
  document.body.classList.toggle('is-fullscreen', on);
  poke();
}

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.().catch(() => undefined);
}
document.addEventListener('fullscreenchange', renderFsButton);

// En pantalla completa los controles se ocultan tras 2.5 s sin mover el mouse.
let idleTimer = 0;
function poke(): void {
  document.body.classList.remove('is-idle');
  window.clearTimeout(idleTimer);
  if (document.fullscreenElement) {
    idleTimer = window.setTimeout(() => document.body.classList.add('is-idle'), IDLE_MS);
  }
}
window.addEventListener('mousemove', poke);
window.addEventListener('touchstart', poke, { passive: true });

// ---------- Arranque ----------
renderFsButton();
document.fonts.ready.then(() => go(readHash()));
