<script>
  // Tactical reticle cursor. Hairlines + diamond follow the pointer with easing;
  // hovering a link or button "locks on": brackets glide to frame the target.
  // Only runs on fine pointers (mouse / trackpad); touch devices keep their defaults.
  import { onMount } from 'svelte';

  let canvas;

  onMount(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('hud-cursor');

    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    let mx = innerWidth / 2, my = innerHeight / 2;
    let hx = mx, hy = my, dx = mx, dy = my;
    let shown = false;
    let raf = 0;
    let V = '143,29,209', F = '209,29,185';

    // lock-on state
    /** @type {Element | null} */
    let target = null;
    let label = '';
    const box = { x: 0, y: 0, w: 0, h: 0, a: 0 };

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      V = cs.getPropertyValue('--v').trim() || V;
      F = cs.getPropertyValue('--f').trim() || F;
    };
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const onMove = (e) => {
      mx = e.clientX; my = e.clientY;
      if (!shown) { hx = dx = mx; hy = dy = my; shown = true; }
    };
    const onOver = (e) => {
      const el = e.target instanceof Element ? e.target.closest('a, button, [data-lock]') : null;
      if (el === target) return;
      target = el;
      if (el) {
        label = (el.getAttribute('data-lock') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 22).toUpperCase();
        if (box.a < 0.05) {
          const r = el.getBoundingClientRect();
          Object.assign(box, { x: mx, y: my, w: 0, h: 0 });
          if (reduced) Object.assign(box, { x: r.left, y: r.top, w: r.width, h: r.height });
        }
      }
    };
    const onLeaveWindow = () => { shown = false; };

    const lerp = (a, b, t) => a + (b - a) * t;
    const rgba = (c, a) => `rgba(${c},${a})`;

    function draw() {
      raf = requestAnimationFrame(draw);
      ctx.clearRect(0, 0, W, H);
      if (!shown) return;

      const k1 = reduced ? 1 : 0.12, k2 = reduced ? 1 : 0.24;
      hx = lerp(hx, mx, k1); hy = lerp(hy, my, k1);
      dx = lerp(dx, mx, k2); dy = lerp(dy, my, k2);

      // keep target if still attached to the DOM
      if (target && !target.isConnected) target = null;
      const locking = !!target;
      box.a = lerp(box.a, locking ? 1 : 0, locking ? 0.18 : 0.3);

      // hairlines (dim while locked)
      const hairA = 0.3 * (1 - box.a * 0.6);
      const gap = 20;
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = rgba(V, hairA);
      ctx.beginPath();
      ctx.moveTo(0, hy); ctx.lineTo(hx - gap, hy);
      ctx.moveTo(hx + gap, hy); ctx.lineTo(W, hy);
      ctx.moveTo(hx, 0); ctx.lineTo(hx, hy - gap);
      ctx.moveTo(hx, hy + gap); ctx.lineTo(hx, H);
      ctx.stroke();

      // diamond reticle (shrinks while locked)
      const d = 14 - box.a * 8;
      ctx.strokeStyle = rgba(V, 0.95);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(dx, dy - d); ctx.lineTo(dx + d, dy); ctx.lineTo(dx, dy + d); ctx.lineTo(dx - d, dy);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = rgba(V, 0.9);
      ctx.fillRect(dx - 1.5, dy - 1.5, 3, 3);

      // fuchsia side ticks
      ctx.strokeStyle = rgba(F, 0.45);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(dx - d - 4, dy); ctx.lineTo(dx - d - 10, dy);
      ctx.moveTo(dx + d + 4, dy); ctx.lineTo(dx + d + 10, dy);
      ctx.stroke();

      // coordinate readout
      ctx.font = '9px "Share Tech Mono", monospace';
      ctx.fillStyle = rgba(V, 0.5 * (1 - box.a));
      const cx = String(Math.round((mx / W) * 1920)).padStart(4, '0');
      const cy = String(Math.round(((H - my) / H) * 1080)).padStart(4, '0');
      ctx.fillText(`${cx}  ${cy}`, dx + d + 14, dy + 3);

      // lock-on brackets
      if (target) {
        const r = target.getBoundingClientRect();
        const pad = 6;
        const k = reduced ? 1 : 0.22;
        box.x = lerp(box.x, r.left - pad, k);
        box.y = lerp(box.y, r.top - pad, k);
        box.w = lerp(box.w, r.width + pad * 2, k);
        box.h = lerp(box.h, r.height + pad * 2, k);
      } else {
        box.x = lerp(box.x, mx, 0.2); box.y = lerp(box.y, my, 0.2);
        box.w = lerp(box.w, 0, 0.2); box.h = lerp(box.h, 0, 0.2);
      }
      if (box.a > 0.02) {
        const { x, y, w, h } = box;
        const L = Math.max(6, Math.min(16, w / 5, h / 5));
        ctx.strokeStyle = rgba(F, 0.95 * box.a);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y + L); ctx.lineTo(x, y); ctx.lineTo(x + L, y);
        ctx.moveTo(x + w - L, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + L);
        ctx.moveTo(x + w, y + h - L); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w - L, y + h);
        ctx.moveTo(x + L, y + h); ctx.lineTo(x, y + h); ctx.lineTo(x, y + h - L);
        ctx.stroke();

        if (target && label && h > 26) {
          ctx.font = '9px "Share Tech Mono", monospace';
          const text = `LOCK · ${label}`;
          const tw = ctx.measureText(text).width;
          const ly = y > 20 ? y - 7 : y + h + 14;
          ctx.fillStyle = rgba(F, 0.9 * box.a);
          ctx.fillRect(x, ly - 9, tw + 10, 13);
          ctx.fillStyle = `rgba(255,255,255,${box.a})`;
          ctx.fillText(text, x + 5, ly + 1);
        }
      }
    }

    readColors();
    resize();
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveWindow);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeaveWindow);
      document.documentElement.classList.remove('hud-cursor');
    };
  });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    z-index: 9999;
  }
</style>
