<script module>
  // Background MFD page drawn behind a showcase card, in the style of a fighter's
  // multi-function display. Three pages:
  //   ag    — air-to-ground radar, expanded map (B-scope): ground returns, scan bar, designated target
  //   rwr   — radar warning receiver: threat rings and emitter symbols
  //   tacan — HSI: compass rose, course needle and TACAN bearing pointer
  // Every number is seeded from the project name, so each card keeps its own picture,
  // and the picture call printed beside the scope quotes the same numbers.
  import { hash, rng } from './motion.js';

  const p3 = (n) => String(Math.round(n) % 360).padStart(3, '0');

  export const SCOPE_TITLE = { ag: 'A/G RADAR', rwr: 'RWR', tacan: 'TACAN' };

  export function scopeData(kind, seed, rank = 1) {
    const R = rng(hash(`${seed}:${kind}`));
    const brg = Math.floor(R() * 360);
    const dist = (6 + R() * 30).toFixed(1);
    const tgt = String(rank).padStart(2, '0');

    if (kind === 'rwr') {
      // primary threat ahead (top of the scope, where it shows above the card)
      const az = (360 - 35 + Math.floor(R() * 70)) % 360;
      const threats = [
        { sym: 'AI', az, r: 98, primary: true },
        { sym: 'U', az: az - 62 - R() * 14, r: 120 },
        { sym: 'S', az: az + 64 + R() * 14, r: 126 },
        { sym: '6', az: 165 + R() * 30, r: 108 },
        { sym: '11', az: 235 + R() * 20, r: 74 },
      ];
      return {
        threats,
        spike: p3(az),
        call: [
          ['OVERLORD', `PICTURE, TWO GROUPS AZIMUTH ${8 + Math.floor(R() * 12)}, LEAD GROUP HOT`],
          ['SHADOW 1', `SPIKE ${p3(az)} · MUD 6 · NAILS 2`],
        ],
      };
    }

    if (kind === 'tacan') {
      const hdg = Math.floor(R() * 360);
      const crs = (hdg + 20 + Math.floor(R() * 40)) % 360;
      const ch = String(1 + Math.floor(R() * 99)).padStart(2, '0') + (R() < 0.5 ? 'X' : 'Y');
      return {
        hdg, crs, brg: (crs + 4 + Math.floor(R() * 8)) % 360, dist, ch,
        call: [
          ['OVERLORD', 'PICTURE CLEAN'],
          ['SHADOW 1', `TACAN ${ch} LOCKED · STEER ${p3(crs)} · ${dist} NM`],
        ],
      };
    }

    // ag: ground returns in bands (coastline-ish), target high in the picture
    const ground = [];
    const k = R() * 6;
    for (let i = 0; i < 900 && ground.length < 260; i++) {
      const x = 70 + R() * 260, y = 90 + R() * 232;
      const n = Math.sin(x * 0.04 + k) + Math.cos(y * 0.055 + x * 0.012) + R() * 0.9;
      if (n > 0.8) ground.push([x, y, 0.2 + R() * 0.65]);
    }
    return {
      tx: 130 + R() * 140,
      ty: 106 + R() * 30,
      ground,
      brg: p3(brg), dist,
      call: [
        ['OVERLORD', `PICTURE, SINGLE GROUP, BRA ${p3(brg)}/${Math.round(dist)}, HOSTILE`],
        ['SHADOW 1', `IN HOT · TGT ${tgt} CAPTURED · ${p3(brg)}/${dist}`],
      ],
    };
  }
</script>

<script>
  let { kind = 'ag', data } = $props();

  // MFD furniture: five push buttons per side, labels for the top and bottom rows
  const OSB = [88, 144, 200, 256, 312];
  const LABELS = {
    ag: [['MAP', 'EXP1', 'FRZ', 'SNPT', 'AUTO'], ['RNG', 'A/G', 'TCN', 'SCL', 'DATA']],
    rwr: [['RWR', 'LIMIT', 'OFST', 'SPCL', 'BIT'], ['ALR-67', 'AUDIO', 'CHAFF', 'FLARE', 'MENU']],
    tacan: [['HSI', 'TCN', 'WYPT', 'SCL', 'DATA'], ['MAP', 'CRS', 'HDG', 'SEQ', 'MENU']],
  };
  const labels = $derived(LABELS[kind] ?? LABELS.ag);

  // polar helper for the round pages (0° = up, clockwise)
  const pol = (cx, cy, az, r) => {
    const a = (az * Math.PI) / 180;
    return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  };
  const ROSE = ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'];
  const pad3 = (n) => String(Math.round(n) % 360).padStart(3, '0');
</script>

<svg class="mfd {kind}" viewBox="0 0 400 400" aria-hidden="true">
  <!-- bezel and push buttons -->
  <rect x="2" y="2" width="396" height="396" rx="22" class="bezel" />
  <rect x="40" y="40" width="320" height="320" rx="6" class="glass" />
  {#each OSB as p}
    <rect x={p - 13} y="10" width="26" height="16" rx="3" class="osb" />
    <rect x={p - 13} y="374" width="26" height="16" rx="3" class="osb" />
    <rect x="10" y={p - 13} width="16" height="26" rx="3" class="osb" />
    <rect x="374" y={p - 13} width="16" height="26" rx="3" class="osb" />
  {/each}
  {#each labels[0] as t, i}<text x={OSB[i]} y="56" class="t mid">{t}</text>{/each}
  {#each labels[1] as t, i}<text x={OSB[i]} y="352" class="t mid">{t}</text>{/each}

  {#if kind === 'ag'}
    <!-- B-scope frame: double top line, azimuth ticks, range scale -->
    <path d="M66 74H334V326H66ZM66 86H334" class="ln" />
    {#each [-60, -40, -20, 0, 20, 40, 60] as a}
      {@const x = 200 + (a / 60) * 124}
      <path d="M{x} 86V{a === 0 ? 104 : 96}" class="ln" />
    {/each}
    {#each [137, 200, 263] as y}<path d="M334 {y}h-8" class="ln" />{/each}
    <text x="340" y="84" class="t">40</text>
    <text x="340" y="326" class="t">0</text>
    <!-- ground returns -->
    {#each data.ground as [x, y, o]}
      <rect x={x - 1.8} y={y - 1} width="3.6" height="2" class="gnd" style="opacity: {o}" />
    {/each}
    <!-- B-sweep -->
    <g class="bsweep"><path d="M200 88V326" class="ln hot" /></g>
    <!-- elevation scale + caret -->
    <path d="M54 130V300M54 130h6M54 172h4M54 215h6M54 258h4M54 300h6" class="ln" />
    <path d="M62 236l9 -5v10z" class="fill" />
    <!-- designated target: diamond + acquisition cursor -->
    <g class="tgt" transform="translate({data.tx} {data.ty})">
      <path d="M0 -9L9 0L0 9L-9 0Z" class="ln hot" />
      <rect x="-3" y="-3" width="6" height="6" class="fill" />
      <g class="acq"><path d="M15 -11V5M21 -11V5" class="ln hot" /></g>
      <text x="30" y="4" class="t">TGT</text>
    </g>
    <text x="324" y="316" class="t end">BRA {data.brg}°/{data.dist}</text>
  {:else if kind === 'rwr'}
    {@const C = [200, 204]}
    <circle cx={C[0]} cy={C[1]} r="132" class="ln" />
    <circle cx={C[0]} cy={C[1]} r="88" class="ln faint" />
    <circle cx={C[0]} cy={C[1]} r="44" class="ln faint dash" />
    {#each Array(12) as _, i}
      {@const a = pol(C[0], C[1], i * 30, 132)}
      {@const b = pol(C[0], C[1], i * 30, i % 3 === 0 ? 144 : 139)}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="ln" />
    {/each}
    <!-- own ship -->
    <path d="M200 192l3 8 11 5v3l-11-2-1 7 4 3v2l-6-1-6 1v-2l4-3-1-7-11 2v-3l11-5z" class="fill own" />
    <!-- threats -->
    {#each data.threats as th, i}
      {@const [x, y] = pol(C[0], C[1], th.az, th.r)}
      <g class="threat" class:primary={th.primary} style="--d: {i * 0.9}s" transform="translate({x} {y})">
        {#if th.primary}
          <path d="M0 -17L17 0L0 17L-17 0Z" class="ln hot dia" />
          <path d="M-10 -21L0 -29L10 -21" class="ln hot" />
        {/if}
        <text y="5" class="sym mid">{th.sym}</text>
      </g>
    {/each}
    <text x="56" y="318" class="t">LIM 6</text>
    <text x="344" y="318" class="t end">SPIKE {data.spike}</text>
    <text x="344" y="76" class="t end dim">PRI AI</text>
  {:else}
    {@const C = [200, 208]}
    <!-- heading readouts and fixed lubber line -->
    <text x="56" y="76" class="t">HDG {pad3(data.hdg)}</text>
    <text x="344" y="76" class="t end">CRS {pad3(data.crs)}</text>
    <path d="M200 86l-6 -10h12z" class="fill" />
    <!-- rotating rose (heading up) -->
    <g transform="rotate({-data.hdg} {C[0]} {C[1]})">
      <g class="rose">
        <circle cx={C[0]} cy={C[1]} r="120" class="ln" />
        {#each Array(72) as _, i}
          {@const a = pol(C[0], C[1], i * 5, 120)}
          {@const b = pol(C[0], C[1], i * 5, i % 2 === 0 ? 110 : 114)}
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="ln" />
        {/each}
        {#each ROSE as t, i}
          {@const [x, y] = pol(C[0], C[1], i * 30, 98)}
          <text {x} y={y + 4} class="t mid rose-t" transform="rotate({i * 30} {x} {y})">{t}</text>
        {/each}
        <!-- course needle with deviation bar -->
        <g transform="rotate({data.crs} {C[0]} {C[1]})">
          <path d="M200 112V150M200 266V304M194 120l6 -10 6 10" class="ln hot" />
          {#each [-44, -22, 22, 44] as dx}<circle cx={200 + dx} cy={C[1]} r="3" class="ln faint" />{/each}
          <g class="cdi"><path d="M206 160V256" class="ln hot" /></g>
          <path d="M214 196l6 -9 6 9z" class="fill" />
        </g>
        <!-- TACAN bearing pointer (head toward the station, tail opposite) -->
        <g class="bp" transform="rotate({data.brg} {C[0]} {C[1]})">
          <path d="M200 90V126M193 102l7 -12 7 12M200 290V326" class="ln bear" />
        </g>
      </g>
    </g>
    <!-- own ship -->
    <path d="M200 198v22M190 206h20M195 218h10" class="ln" />
    <text x="56" y="318" class="t">TCN {data.ch}</text>
    <text x="344" y="318" class="t end">{data.dist} NM</text>
    <text x="344" y="304" class="t end dim">DME</text>
  {/if}
</svg>

<style>
  .mfd { display: block; width: 100%; height: 100%; overflow: visible; }

  .bezel { fill: rgba(var(--acc), 0.035); stroke: rgba(var(--acc), 0.28); stroke-width: 1.2; }
  .glass { fill: rgba(var(--acc), 0.05); stroke: rgba(var(--acc), 0.32); stroke-width: 1; }
  .osb { fill: none; stroke: rgba(var(--acc), 0.3); stroke-width: 1; }

  .ln { fill: none; stroke: rgba(var(--acc), 0.5); stroke-width: 1.2; }
  .ln.faint { stroke: rgba(var(--acc), 0.24); }
  .ln.dash { stroke-dasharray: 3 5; }
  .ln.hot { stroke: rgba(var(--acc), 0.95); stroke-width: 1.6; }
  .ln.bear { stroke: var(--deep-pink); stroke-width: 2; }
  .fill { fill: rgba(var(--acc), 0.85); }
  .own { fill: rgba(var(--acc), 0.55); }
  .gnd { fill: rgb(var(--acc)); }

  .t {
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    fill: rgba(var(--acc), 0.85);
  }
  .t.dim { fill: rgba(var(--acc), 0.5); }
  .t.mid { text-anchor: middle; }
  .t.end { text-anchor: end; }
  .rose-t { font-size: 11px; }
  .sym {
    font-family: var(--display);
    font-weight: 700;
    font-size: 15px;
    fill: rgb(var(--acc));
    text-anchor: middle;
  }

  /* motion: everything slow, it is background */
  .bsweep { animation: bsweep 5.5s ease-in-out infinite alternate; }
  @keyframes bsweep { from { transform: translateX(-128px); } to { transform: translateX(128px); } }
  .tgt .acq { animation: acq 3.2s ease-in-out infinite; }
  @keyframes acq { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-10px); } }
  .tgt rect { animation: blink 1.6s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0.2; } }

  .threat { animation: flick 5s var(--d) infinite; }
  .threat.primary { animation: none; }
  .threat.primary .dia { animation: launch 4s infinite; }
  @keyframes flick { 0%, 100% { opacity: 0.9; } 45% { opacity: 0.35; } 55% { opacity: 0.9; } }
  @keyframes launch { 0%, 60%, 100% { opacity: 1; } 64%, 72%, 80% { opacity: 0.1; } 68%, 76% { opacity: 1; } }

  .rose { transform-origin: 200px 208px; animation: wander 16s ease-in-out infinite alternate; }
  @keyframes wander { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }
  .cdi { animation: cdi 9s ease-in-out infinite alternate; }
  @keyframes cdi { from { transform: translateX(-12px); } to { transform: translateX(10px); } }
  .bp path { transform-origin: 200px 208px; animation: swing 7s ease-in-out infinite alternate; }
  @keyframes swing { from { transform: rotate(-3deg); } to { transform: rotate(4deg); } }

  @media (prefers-reduced-motion: reduce) {
    .bsweep, .tgt .acq, .tgt rect, .threat, .dia, .rose, .cdi, .bp path { animation: none !important; }
  }
</style>
