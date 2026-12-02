// Small motion helpers shared across the page.

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Reveal an element the first time it scrolls into view.
 * Adds `.rv` immediately and `.rv-in` once visible; the look lives in app.css.
 * @param {HTMLElement} node
 * @param {{ delay?: number, y?: number }} [opts]
 */
export function reveal(node, opts = {}) {
  const { delay = 0, y } = opts;
  node.classList.add('rv');
  node.style.setProperty('--rv-delay', `${delay}ms`);
  if (y !== undefined) node.style.setProperty('--rv-y', `${y}px`);

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        node.classList.add('rv-in');
        io.disconnect();
      }
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  io.observe(node);
  return { destroy: () => io.disconnect() };
}

const GLYPHS = '▚▞▙▟◢◣◤◥#/\\<>0123456789ABCDEFXZ';

/**
 * "Decrypt" the element's text when it first scrolls into view:
 * random glyphs resolve left to right into the real text.
 * @param {HTMLElement} node
 */
export function scramble(node) {
  const text = node.textContent ?? '';
  if (prefersReducedMotion()) return {};
  let raf = 0;

  const run = () => {
    const start = performance.now();
    const dur = 420 + text.length * 32;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const solved = Math.floor(t * text.length);
      let out = text.slice(0, solved);
      for (let i = solved; i < text.length; i++) {
        out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      node.textContent = out;
      if (t < 1) raf = requestAnimationFrame(tick);
      else node.textContent = text;
    };
    raf = requestAnimationFrame(tick);
  };

  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      run();
    }
  }, { threshold: 0.5 });
  io.observe(node);

  return {
    destroy() {
      io.disconnect();
      cancelAnimationFrame(raf);
      node.textContent = text;
    },
  };
}

/**
 * Pointer-driven 3D tilt plus a glare position, exposed as CSS variables
 * (--rx, --ry, --gx, --gy) on the element. Only on fine pointers.
 * @param {HTMLElement} node
 * @param {{ max?: number }} [opts]
 */
export function tilt(node, opts = {}) {
  const max = opts.max ?? 5;
  if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return {};
  let raf = 0;
  let px = 0.5, py = 0.5;

  const apply = () => {
    raf = 0;
    node.style.setProperty('--rx', `${(0.5 - py) * max * 2}deg`);
    node.style.setProperty('--ry', `${(px - 0.5) * max * 2}deg`);
    node.style.setProperty('--gx', `${px * 100}%`);
    node.style.setProperty('--gy', `${py * 100}%`);
  };
  const move = (e) => {
    const r = node.getBoundingClientRect();
    px = (e.clientX - r.left) / r.width;
    py = (e.clientY - r.top) / r.height;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  const leave = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    node.style.setProperty('--rx', '0deg');
    node.style.setProperty('--ry', '0deg');
  };

  node.addEventListener('pointermove', move);
  node.addEventListener('pointerleave', leave);
  return {
    destroy() {
      cancelAnimationFrame(raf);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
    },
  };
}

/** Deterministic 32-bit hash of a string. */
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Seeded PRNG (mulberry32) returning floats in [0, 1). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fake-but-stable MGRS-style grid reference for a name (zone 11S is Long Beach). */
export function gridRef(name) {
  const h = hash(name);
  const e = String(h % 10000).padStart(4, '0');
  const n = String(Math.floor(h / 10000) % 10000).padStart(4, '0');
  const sq = ['LT', 'MT', 'LS', 'MS'][h % 4];
  return `11S ${sq} ${e} ${n}`;
}
