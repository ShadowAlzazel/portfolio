<script>
  // Decorative HUD overlay — corner brackets, ruler ticks, grid, telemetry text
  import { onMount } from 'svelte';

  // `quiet` (reading pages) leaves out everything that would sit over the text
  let { quiet = false } = $props();

  let canvas;
  let W = 0, H = 0;
  let ctx;
  let raf;

  // brand colors, read from the CSS variables so dark mode follows along
  let V = 'rgba(143,29,209,';
  let F = 'rgba(209,29,185,';
  function readColors() {
    const cs = getComputedStyle(document.documentElement);
    V = `rgba(${cs.getPropertyValue('--v').trim() || '143,29,209'},`;
    F = `rgba(${cs.getPropertyValue('--f').trim() || '209,29,185'},`;
  }
  const MARGIN = 24;
  const BRACKET = 36;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    schedule();
  }

  // The frame is static: redraw only on resize or theme change.
  function schedule() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(drawFrame);
  }

  // diagonal corner guides
  function drawGuides() {
    ctx.strokeStyle = V + '0.055)';
    ctx.lineWidth = 0.5;
    const diagLen = Math.max(W, H) * 0.35;
    [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([cx, cy, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + sx * MARGIN * 1.4, cy + sy * MARGIN * 1.4);
      ctx.lineTo(cx + sx * (MARGIN + diagLen) * 0.707, cy + sy * (MARGIN + diagLen) * 0.707);
      ctx.stroke();
    });
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);

    if (!quiet) drawGuides();

    // corner brackets
    ctx.strokeStyle = V + '0.38)';
    ctx.lineWidth = 1;
    [
      [MARGIN, MARGIN, 1, 1],
      [W - MARGIN, MARGIN, -1, 1],
      [MARGIN, H - MARGIN, 1, -1],
      [W - MARGIN, H - MARGIN, -1, -1],
    ].forEach(([bx, by, sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(bx + sx * BRACKET, by);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx, by + sy * BRACKET);
      ctx.stroke();
    });

    // fuchsia accent — bottom right bracket
    ctx.strokeStyle = F + '0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W - MARGIN - BRACKET, H - MARGIN);
    ctx.lineTo(W - MARGIN, H - MARGIN);
    ctx.lineTo(W - MARGIN, H - MARGIN - BRACKET);
    ctx.stroke();

    // top center marker
    ctx.strokeStyle = V + '0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(W / 2 - BRACKET, MARGIN);
    ctx.lineTo(W / 2 + BRACKET, MARGIN);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2, MARGIN);
    ctx.lineTo(W / 2, MARGIN + BRACKET * 0.5);
    ctx.stroke();

    // ruler ticks — top
    for (let i = 0; i <= 40; i++) {
      const tx = i / 40 * W;
      const major = i % 4 === 0;
      ctx.strokeStyle = V + (major ? '0.40)' : '0.18)');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, MARGIN * 0.45);
      ctx.lineTo(tx, MARGIN * 0.45 + (major ? 10 : 4));
      ctx.stroke();
    }

    // ruler ticks — right
    for (let i = 0; i <= 22; i++) {
      const ty = i / 22 * H;
      const major = i % 4 === 0;
      ctx.strokeStyle = V + (major ? '0.40)' : '0.18)');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(W - MARGIN * 0.45 - (major ? 10 : 4), ty);
      ctx.lineTo(W - MARGIN * 0.45, ty);
      ctx.stroke();
    }

    // bottom telemetry text
    ctx.font = '9px "Share Tech Mono", monospace';
    ctx.fillStyle = V + '0.22)';
    ['MGS  245', 'TWS  967', 'STP  197', 'LTD  657'].forEach((line, i) => {
      ctx.fillText(line, MARGIN + 8, H - MARGIN - 50 + i * 13);
    });

    // bottom center label
    if (!quiet) {
      ctx.fillStyle = V + '0.22)';
      ctx.textAlign = 'center';
      ctx.fillText('REC  TELEMETRY  ON', W / 2, H - MARGIN - 8);
    }

    // right numeric column
    ctx.fillStyle = V + '0.14)';
    ctx.textAlign = 'right';
    [36393, 32897, 12361, 32154, 75691, 32697, 51336].forEach((n, i) => {
      ctx.fillText(n, W - MARGIN - 16, H / 2 - 40 + i * 12);
    });
    ctx.textAlign = 'left';
  }

  onMount(() => {
    ctx = canvas.getContext('2d');
    readColors();
    resize();
    window.addEventListener('resize', resize);
    const mo = new MutationObserver(() => { readColors(); schedule(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    document.fonts?.ready.then(schedule);

    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      window.removeEventListener('resize', resize);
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
    z-index: 10;
  }
  @media (max-width: 900px) { canvas { display: none; } }
</style>
