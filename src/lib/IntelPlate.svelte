<script>
  // Generated "map plate" for projects without a screenshot: seeded topographic
  // contours, a grid, range rings, a radar sweep and the project's NATO symbol.
  import NatoSymbol from './NatoSymbol.svelte';
  import { hash, rng } from './motion.js';

  let { name, unit, echelon, hq = false, caption = '' } = $props();

  const VW = 400, VH = 175;
  const uid = $derived(`ip${hash(name).toString(36)}`);

  function contours(seed) {
    const r = rng(seed);
    const paths = [];
    const centers = [
      { x: 60 + r() * 110, y: 30 + r() * 110 },
      { x: 250 + r() * 120, y: 20 + r() * 130 },
    ];
    for (const c of centers) {
      const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
      const amp = [0.14 + r() * 0.08, 0.06 + r() * 0.06, 0.03 + r() * 0.03];
      const rings = 6 + Math.floor(r() * 4);
      for (let k = 1; k <= rings; k++) {
        const base = 9 + k * (11 + r() * 2);
        let d = '';
        for (let i = 0; i <= 72; i++) {
          const t = (i / 72) * Math.PI * 2;
          const rr = base * (1 + amp[0] * Math.sin(2 * t + ph[0]) + amp[1] * Math.sin(3 * t + ph[1]) + amp[2] * Math.sin(5 * t + ph[2] + k * 0.15));
          d += `${i ? 'L' : 'M'}${(c.x + Math.cos(t) * rr * 1.35).toFixed(1)} ${(c.y + Math.sin(t) * rr).toFixed(1)}`;
        }
        paths.push({ d: d + 'Z', index: k % 4 === 0 });
      }
    }
    return paths;
  }

  const lines = $derived(contours(hash(name)));
</script>

<svg class="plate" viewBox="0 0 {VW} {VH}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="{uid}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#160d26" />
      <stop offset="1" stop-color="#26103a" />
    </linearGradient>
    <radialGradient id="{uid}-glow" cx="0.5" cy="0.5" r="0.55">
      <stop offset="0" stop-color="rgb(209,29,185)" stop-opacity="0.32" />
      <stop offset="1" stop-color="rgb(143,29,209)" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="{uid}-sweep" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="rgb(236,120,255)" stop-opacity="0" />
      <stop offset="1" stop-color="rgb(236,120,255)" stop-opacity="0.35" />
    </linearGradient>
    <pattern id="{uid}-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M20 0H0V20" fill="none" stroke="rgba(190,150,255,0.10)" stroke-width="0.6" />
    </pattern>
  </defs>

  <rect width={VW} height={VH} fill="url(#{uid}-bg)" />
  <rect width={VW} height={VH} fill="url(#{uid}-grid)" />

  <g class="topo">
    {#each lines as l}
      <path d={l.d} class:index={l.index} />
    {/each}
  </g>

  <rect width={VW} height={VH} fill="url(#{uid}-glow)" />

  <!-- range rings + crosshair on the symbol -->
  <g class="rings">
    <circle cx={VW / 2} cy={VH / 2} r="52" />
    <circle cx={VW / 2} cy={VH / 2} r="84" />
    <circle cx={VW / 2} cy={VH / 2} r="118" class="dash" />
    <path d="M{VW / 2 - 140} {VH / 2}H{VW / 2 - 60} M{VW / 2 + 60} {VH / 2}H{VW / 2 + 140} M{VW / 2} 4V{VH / 2 - 42} M{VW / 2} {VH / 2 + 42}V{VH - 4}" />
  </g>

  <g class="sweep">
    <path d="M{VW / 2} {VH / 2} L{VW / 2 + 118} {VH / 2} A118 118 0 0 0 {VW / 2 + 118 * Math.cos(-0.6)} {VH / 2 + 118 * Math.sin(-0.6)} Z" fill="url(#{uid}-sweep)" />
  </g>

  <NatoSymbol {unit} {echelon} {hq} x={VW / 2 - 37} y={VH / 2 - (hq ? 36 : 36)} width="74" height={hq ? 81 : 63} class="plate-sym" />

  <g class="txt">
    <text x="12" y="18">SCHEMATIC // REPO</text>
    <text x={VW - 12} y="18" text-anchor="end">{caption}</text>
  </g>
</svg>

<style>
  .plate { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .topo path {
    fill: none;
    stroke: rgba(190, 140, 255, 0.22);
    stroke-width: 0.7;
  }
  .topo path.index { stroke: rgba(220, 150, 255, 0.42); stroke-width: 1; }
  .rings circle, .rings path {
    fill: none;
    stroke: rgba(236, 150, 255, 0.28);
    stroke-width: 0.7;
  }
  .rings .dash { stroke-dasharray: 2 5; }
  .sweep {
    transform-box: view-box;
    transform-origin: 50% 50%;
    animation: sweep 7s linear infinite;
    mix-blend-mode: screen;
  }
  @keyframes sweep { to { transform: rotate(-360deg); } }
  :global(.plate-sym) {
    color: #f3c8ff;
    --sym-fill: rgba(209, 29, 185, 0.28);
    --sym-stroke: 5;
    filter: drop-shadow(0 0 6px rgba(236, 120, 255, 0.55));
  }
  .txt text {
    font-family: var(--mono);
    font-size: 8.5px;
    letter-spacing: 1.6px;
    fill: rgba(236, 200, 255, 0.62);
  }
  @media (prefers-reduced-motion: reduce) { .sweep { animation: none; } }
</style>
