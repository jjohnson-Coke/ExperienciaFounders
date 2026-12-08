import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

/** Curva de salida de marca. */
export const EASE = CustomEase.create('tec', '0.2, 0.75, 0.2, 1');
const STAGGER = 0.08;

const q = <T extends Element = HTMLElement>(root: Element, sel: string): T[] => Array.from(root.querySelectorAll<T>(sel));

/** Prepara el arco cian para dibujarse con stroke-dashoffset. */
function prepArc(path: SVGPathElement): number {
  const len = path.getTotalLength();
  gsap.set(path, { strokeDasharray: len, strokeDashoffset: len, autoAlpha: 1 });
  return len;
}

/** Deja la slide en su estado final, sin animación. */
export function settle(slide: HTMLElement): void {
  gsap.set(q(slide, '[data-a]'), { clearProps: 'opacity,visibility,transform' });
  q<SVGPathElement>(slide, '.ring-arc').forEach((p) => gsap.set(p, { strokeDasharray: 'none', strokeDashoffset: 0 }));
  q(slide, '.node').forEach((n) => n.classList.add('lit'));
  gsap.set(q(slide, '.node'), { clearProps: 'all' });
}

/** Línea de tiempo de entrada de una slide. */
export function enter(slide: HTMLElement, reduced: boolean): gsap.core.Timeline {
  const tl = gsap.timeline();
  const all = q(slide, '[data-a]');

  if (reduced) {
    settle(slide);
    tl.fromTo(slide, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' });
    return tl;
  }

  gsap.set(slide, { autoAlpha: 1 });
  q(slide, '.node').forEach((n) => n.classList.remove('lit'));

  // Secuencia escalonada general, en orden del documento.
  const seq = all.filter((el) => !['draw', 'line', 'step'].includes(el.getAttribute('data-a') ?? ''));
  let t = 0.15;
  for (const el of seq) {
    const kind = el.getAttribute('data-a');
    switch (kind) {
      case 'up':
        tl.fromTo(el, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: EASE }, t);
        break;
      case 'bar':
        tl.fromTo(el, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.9, ease: 'power3.out' }, t);
        break;
      case 'scale':
        tl.fromTo(el, { autoAlpha: 0, scale: 0.96, y: 24 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1.1, ease: EASE }, t);
        break;
      case 'row':
        tl.fromTo(el, { autoAlpha: 0, x: -48 }, { autoAlpha: 1, x: 0, duration: 0.8, ease: EASE }, t + 0.1);
        t += 0.1; // filas una a una
        break;
      default:
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, t);
    }
    t += STAGGER;
  }

  // Arco del anillo: se dibuja al entrar.
  q<SVGPathElement>(slide, '.ring-arc').forEach((path) => {
    prepArc(path);
    const full = slide.classList.contains('s-closing');
    tl.to(path, { strokeDashoffset: 0, duration: full ? 2.6 : 2.1, ease: full ? 'power2.inOut' : 'power3.out' }, 0.2);
  });

  // Roadmap: la línea cian se dibuja y los nodos se encienden en secuencia.
  const line = slide.querySelector<HTMLElement>('[data-a="line"]');
  const steps = q(slide, '[data-a="step"]');
  if (line && steps.length) {
    const start = t + 0.1;
    const dur = 1.8;
    gsap.set(steps, { autoAlpha: 0, y: 24 });
    tl.fromTo(line, { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: dur, ease: 'power2.inOut' }, start);
    steps.forEach((step, i) => {
      const at = start - 0.15 + (dur * i) / Math.max(1, steps.length - 1);
      const node = step.querySelector<HTMLElement>('.node');
      tl.to(step, { autoAlpha: 1, y: 0, duration: 0.7, ease: EASE }, at);
      if (node) tl.call(() => node.classList.add('lit'), [], at + 0.15);
    });
  }

  return tl;
}

/** Salida de la slide anterior. */
export function leave(slide: HTMLElement, reduced: boolean): gsap.core.Tween {
  return gsap.to(slide, {
    autoAlpha: 0,
    duration: reduced ? 0.3 : 0.6,
    ease: 'power2.out',
  });
}

/** Rotación muy lenta del anillo (portada y cierre). */
export function spin(slide: HTMLElement, reduced: boolean): gsap.core.Tween[] {
  if (reduced) return [];
  return q<SVGGElement>(slide, '.spin .ring-rot').map((g) =>
    gsap.to(g, { rotation: '+=360', svgOrigin: '500 500', duration: 160, repeat: -1, ease: 'none' }),
  );
}
