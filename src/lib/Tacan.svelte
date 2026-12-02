<script>
  // TACAN-style stat instrument for the sidebar.
  // A compass card turns with page scroll (HDG); each skill group is a "channel";
  // its skills are plotted on the card and a bearing needle steps between them.
  // DME reads the selected skill's value, BRG the needle's bearing on the card.
  import { onMount, untrack } from 'svelte';
  import { fade } from 'svelte/transition';

  let { groups, heading = 0 } = $props();

  const STEP_MS = 2400;        // auto-advance interval
  const C = 120;               // dial centre (viewBox 240)
  const R0 = 14, R1 = 76;      // plot radius for value 0 and 100
  const CARD = ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'];
  const MORSE = {
    A: '·−', B: '−···', C: '−·−·', D: '−··', E: '·', F: '··−·', G: '−−·', H: '····', I: '··',
    J: '·−−−', K: '−·−', L: '·−··', M: '−−', N: '−·', O: '−−−', P: '·−−·', Q: '−−·−', R: '·−·',
    S: '···', T: '−', U: '··−', V: '···−', W: '·−−', X: '−··−', Y: '−·−−', Z: '−−··',
  };

  const pad = (n, w = 2) => String(n).padStart(w, '0');

  let gi = $state(0);          // channel (group) index
  let si = $state(0);          // selected skill index
  let hold = $state(false);    // pointer over the instrument: pause auto-advance
  let needle = $state(0);      // cumulative needle angle, so it always takes the short way round

  const group = $derived(groups[gi]);
  const n = $derived(group.stats.length);
  const sel = $derived(group.stats[Math.min(si, n - 1)]);
  const angleOf = (i) => (i * 360) / n;

  const point = (i, v) => {
    const a = ((angleOf(i) - 90) * Math.PI) / 180;
    const r = R0 + (v / 100) * (R1 - R0);
    return [C + Math.cos(a) * r, C + Math.sin(a) * r];
  };
  const verts = $derived(group.stats.map((s, i) => point(i, s.val)));
  const poly = $derived(verts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '));

  const hdg = $derived(((Math.round(heading) % 360) + 360) % 360);
  const brg = $derived(((Math.round(angleOf(si) + heading) % 360) + 360) % 360);
  const ident = $derived(sel.name.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3));
  const morse = $derived([...ident].map((c) => MORSE[c] ?? '').join('  '));

  // swing the needle to the selected skill along the shortest arc
  $effect(() => {
    const target = angleOf(si);
    const cur = untrack(() => needle);
    const norm = ((cur % 360) + 360) % 360;
    const d = ((target - norm + 540) % 360) - 180;
    if (d !== 0) needle = cur + d;
  });

  function channel(step) {
    gi = (gi + step + groups.length) % groups.length;
    si = 0;
  }

  onMount(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      if (hold || document.hidden) return;
      if (si < n - 1) si += 1;
      else channel(1);
    }, STEP_MS);
    return () => clearInterval(id);
  });
</script>

<div class="tacan" role="group" aria-label="Skill instrument" onpointerenter={() => (hold = true)} onpointerleave={() => (hold = false)}>
  <!-- MFD screen -->
  <div class="mfd">
    <div class="ro">
      <span>CH <b>{pad(gi + 1)}X</b></span>
      <span class="mode" class:hold>{hold ? 'HOLD' : 'AUTO'}</span>
      <span>HDG <b>{pad(hdg, 3)}°</b></span>
    </div>

    <svg viewBox="0 0 240 240" aria-hidden="true">
      <defs>
        <radialGradient id="tacan-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#d11db9" stop-opacity="0.22" />
          <stop offset="1" stop-color="#8f1dd1" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle cx={C} cy={C} r="112" fill="url(#tacan-glow)" />
      <circle cx={C} cy={C} r="106" class="bezel" />

      <!-- compass card, turns with page scroll -->
      <g class="card" style="transform: rotate({-heading}deg)">
        {#each Array(72) as _, i}
          <line x1={C} y1={C - 106} x2={C} y2={C - (i % 2 === 0 ? 97 : 101)} transform="rotate({i * 5} {C} {C})" class:major={i % 6 === 0} />
        {/each}
        {#each CARD as label, i}
          <text x={C} y={C - 84} transform="rotate({i * 30} {C} {C})" class:cardinal={i % 3 === 0}>{label}</text>
        {/each}
      </g>

      <!-- fixed lubber line -->
      <path d="M{C} {C - 108} l-5 -8 h10 z" class="lubber" />

      <!-- value rings + spokes -->
      {#each [25, 50, 75, 100] as v}
        <circle cx={C} cy={C} r={R0 + (v / 100) * (R1 - R0)} class="ring" class:outer={v === 100} />
      {/each}
      {#each group.stats as _, i}
        {@const [x, y] = point(i, 100)}
        <line x1={C} y1={C} x2={x} y2={y} class="spoke" class:on={i === si} />
      {/each}

      <!-- skill plot -->
      {#key gi}
        <g in:fade={{ duration: 450 }}>
          <polygon points={poly} class="plot" />
          {#each verts as [x, y], i}
            <circle cx={x} cy={y} r={i === si ? 3.6 : 2.2} class="vtx" class:on={i === si} />
          {/each}
        </g>
      {/key}
      {#if verts[si]}
        <circle cx={verts[si][0]} cy={verts[si][1]} r="4" class="ping" />
      {/if}

      <!-- bearing needle (head arrow, double-line tail) -->
      <g class="needle" style="transform: rotate({needle}deg)">
        <path d="M{C} {C - 96} l7 13 h-5 v58 h-4 v-58 h-5 z" class="head" />
        <path d="M{C - 2} {C + 22} V{C + 92} M{C + 2} {C + 22} V{C + 92}" class="tail" />
      </g>

      <!-- own-aircraft symbol -->
      <path d="M{C} {C - 11} V{C + 13} M{C - 11} {C - 2} H{C + 11} M{C - 5} {C + 11} H{C + 5}" class="plane" />
    </svg>

    <div class="ident">
      <span>IDENT <b>{ident}</b></span>
      <span class="morse">{morse}</span>
    </div>
    <div class="ro">
      <span>BRG <b>{pad(brg, 3)}°</b></span>
      <span>DME <b>{sel.val.toFixed(1)}</b></span>
    </div>
  </div>

  <!-- channel selector -->
  <div class="chan">
    <button onclick={() => channel(-1)} aria-label="Previous skill group" data-lock="CH −">◀</button>
    <div class="chan-mid">
      <span class="chan-name">{group.label}</span>
      <span class="pips">{#each groups as _, k}<i class:on={k === gi}></i>{/each}</span>
    </div>
    <button onclick={() => channel(1)} aria-label="Next skill group" data-lock="CH +">▶</button>
  </div>

  <!-- skill rows for the channel -->
  {#key gi}
    <ul class="rows" in:fade={{ duration: 300 }}>
      {#each group.stats as s, i}
        <li style="--i:{i}">
          <button
            class="row"
            class:active={i === si}
            onpointerenter={() => (si = i)}
            onfocus={() => (si = i)}
            onclick={() => (si = i)}
            aria-label="{s.name}: {s.val} of 100"
            aria-pressed={i === si}
            data-lock={s.name}
          >
            <span class="nm">{s.name}</span>
            <span class="bar"><i style="--pct:{s.val}%"></i></span>
            <span class="val">{s.val}</span>
          </button>
        </li>
      {/each}
    </ul>
  {/key}
</div>

<style>
  .tacan { display: flex; flex-direction: column; gap: 10px; }

  /* ── MFD screen (always dark, like a cockpit display) ───────── */
  .mfd {
    position: relative;
    padding: 8px 10px 9px;
    border-radius: 6px;
    background:
      radial-gradient(120% 80% at 50% 0%, rgba(143, 29, 209, 0.28), transparent 60%),
      linear-gradient(180deg, #160c26, #0d0718);
    border: 1px solid rgba(190, 140, 255, 0.28);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      inset 0 0 24px rgba(143, 29, 209, 0.25),
      0 10px 24px -12px rgba(40, 10, 70, 0.6);
    color: rgba(236, 200, 255, 0.6);
    font-size: 9.5px;
    letter-spacing: 0.14em;
  }
  .ro { display: flex; justify-content: space-between; align-items: center; }
  .ro b, .ident b { color: #f3d6ff; font-weight: 400; font-variant-numeric: tabular-nums; }
  .mode {
    font-size: 8px;
    padding: 1px 5px;
    border: 1px solid rgba(190, 140, 255, 0.35);
    color: #b9f5d0;
  }
  .mode.hold { color: #ffb3d9; border-color: rgba(255, 140, 200, 0.5); }
  svg { display: block; width: 100%; height: auto; margin: 2px 0; overflow: visible; }

  .bezel { fill: none; stroke: rgba(190, 140, 255, 0.35); stroke-width: 1; }
  .card {
    transform-box: view-box;
    transform-origin: 50% 50%;
    transition: transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
  }
  .card line { stroke: rgba(220, 180, 255, 0.45); stroke-width: 1; }
  .card line.major { stroke: rgba(240, 210, 255, 0.9); stroke-width: 1.4; }
  .card text {
    font-family: var(--mono);
    font-size: 10px;
    fill: rgba(236, 210, 255, 0.7);
    text-anchor: middle;
    dominant-baseline: middle;
  }
  .card text.cardinal { fill: #fff; font-size: 12px; }
  .lubber { fill: #ff6fae; }

  .ring { fill: none; stroke: rgba(190, 140, 255, 0.16); stroke-width: 0.8; stroke-dasharray: 2 3; }
  .ring.outer { stroke: rgba(190, 140, 255, 0.3); stroke-dasharray: none; }
  .spoke { stroke: rgba(190, 140, 255, 0.16); stroke-width: 0.8; transition: stroke 0.4s; }
  .spoke.on { stroke: rgba(255, 140, 220, 0.55); }

  .plot {
    fill: rgba(209, 29, 185, 0.22);
    stroke: #e58cff;
    stroke-width: 1.4;
    stroke-linejoin: round;
    filter: drop-shadow(0 0 5px rgba(229, 140, 255, 0.6));
  }
  .vtx { fill: #e9b6ff; transition: r 0.3s; }
  .vtx.on { fill: #fff; }
  .ping {
    fill: none;
    stroke: #ff8fd0;
    stroke-width: 1.2;
    transform-box: fill-box;
    transform-origin: center;
    animation: ping 2.4s ease-out infinite;
  }
  @keyframes ping { from { transform: scale(1); opacity: 0.9; } to { transform: scale(3.2); opacity: 0; } }

  .needle {
    transform-box: view-box;
    transform-origin: 50% 50%;
    /* slight overshoot, like a real instrument needle settling */
    transition: transform 1s cubic-bezier(0.34, 1.45, 0.64, 1);
  }
  .head { fill: #7ff0ff; filter: drop-shadow(0 0 4px rgba(127, 240, 255, 0.7)); }
  .tail { stroke: #7ff0ff; stroke-width: 1.3; fill: none; opacity: 0.85; }
  .plane { stroke: #fff; stroke-width: 2; fill: none; stroke-linecap: round; }

  .ident { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px; }
  .morse { color: #ff9fd5; letter-spacing: 0.08em; font-size: 10px; }

  /* ── channel selector ────────────────────────────────────────── */
  .chan { display: flex; align-items: center; gap: 6px; }
  .chan button {
    width: 26px; height: 26px;
    flex-shrink: 0;
    border: 1px solid var(--line);
    background: var(--glass);
    color: var(--violet);
    font-size: 9px;
    transition: border-color 0.25s, background 0.25s;
  }
  .chan button:hover { border-color: var(--line-strong); background: rgba(var(--v), 0.08); }
  .chan-mid { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; min-width: 0; }
  .chan-name { font-size: 10px; letter-spacing: 0.2em; color: var(--violet); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .pips { display: flex; gap: 4px; }
  .pips i { width: 10px; height: 2px; background: rgba(var(--v), 0.18); transition: background 0.3s, width 0.4s var(--ease); }
  .pips i.on { width: 18px; background: var(--fuchsia); }

  /* ── skill rows ──────────────────────────────────────────────── */
  .rows { list-style: none; display: flex; flex-direction: column; gap: 1px; }
  .rows li { animation: rowIn 0.5s var(--ease) both; animation-delay: calc(var(--i) * 40ms); }
  @keyframes rowIn { from { opacity: 0; transform: translateX(-8px); } }
  .row {
    width: 100%;
    display: grid;
    grid-template-columns: 82px 1fr 22px;
    align-items: center;
    gap: 8px;
    padding: 4px 6px;
    background: none;
    border: none;
    border-left: 2px solid transparent;
    text-align: left;
    transition: background 0.25s, border-color 0.25s;
  }
  .row.active { background: rgba(var(--v), 0.08); border-left-color: var(--fuchsia); }
  .nm { font-size: 10.5px; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color 0.25s; }
  .row.active .nm { color: var(--violet); }
  .bar { position: relative; height: 4px; background: rgba(var(--v), 0.1); overflow: hidden; border-radius: 2px; }
  .bar i {
    position: absolute; inset: 0 auto 0 0;
    width: var(--pct);
    background: linear-gradient(90deg, rgba(var(--v), 0.85), rgba(var(--f), 0.8));
    animation: grow 1s var(--ease) both;
    animation-delay: calc(var(--i) * 40ms + 120ms);
  }
  @keyframes grow { from { width: 0; } }
  .val { font-size: 9.5px; color: var(--ink-3); text-align: right; font-variant-numeric: tabular-nums; }
  .row.active .val { color: var(--fuchsia-text); }

  @media (prefers-reduced-motion: reduce) {
    .card, .needle { transition: none; }
    .ping { animation: none; }
  }
</style>
