<script>
  // Showcase "title card": a large briefing card for a pinned project.
  // Shares the project card's tactical-glass frame, but each one differs:
  // accent colour (by rank), image side (alternates), and an animated HUD
  // overlay chosen from the project's NATO unit type. Behind each card sits a
  // fighter MFD page (A/G radar, RWR or TACAN) with a picture call beside it.
  import NatoSymbol from './NatoSymbol.svelte';
  import Scope, { scopeData, SCOPE_TITLE } from './Scope.svelte';
  import { reveal, scramble, tilt, gridRef } from './motion.js';

  let { proj, index, rank, total, flip = false, dtg = '' } = $props();

  const ACCENTS = ['var(--v)', 'var(--f)', 'var(--p)'];
  const OVERLAY = {
    mech: 'reticle', armor: 'reticle', infantry: 'reticle', missile: 'reticle', artillery: 'reticle',
    recon: 'survey', intel: 'survey', engineer: 'survey',
    signal: 'signal', medical: 'signal', supply: 'signal', mp: 'signal',
  };
  const UNIT_LABEL = {
    infantry: 'INFANTRY', armor: 'ARMOR', mech: 'MECH INFANTRY', recon: 'RECON',
    signal: 'SIGNAL', artillery: 'FIRES', engineer: 'ENGINEER', medical: 'MEDICAL',
    supply: 'SUPPLY', intel: 'INTELLIGENCE', mp: 'MILITARY POLICE', missile: 'MISSILE',
  };
  const ECHELON_LABEL = {
    '●': 'SQUAD', '●●': 'SECTION', '●●●': 'PLATOON', I: 'COMPANY', II: 'BATTALION',
    III: 'REGIMENT', X: 'BRIGADE', XX: 'DIVISION', XXX: 'CORPS', XXXX: 'ARMY',
  };
  // background MFD page per overlay (a project can override with `scope`)
  const SCOPE = { reticle: 'ag', survey: 'tacan', signal: 'rwr' };
  const CAT_LABEL = { ai: 'AI', math: 'MATH', games: 'GAMES', web: 'WEB' };
  const pad = (n) => String(n).padStart(2, '0');

  const accent = $derived(ACCENTS[(rank - 1) % ACCENTS.length]);
  const overlay = $derived(OVERLAY[proj.unit] ?? 'reticle');
  const scope = $derived(SCOPE_TITLE[proj.scope] ? proj.scope : SCOPE[overlay]);
  const sd = $derived(scopeData(scope, proj.name, rank));
  const url = $derived(new URL(proj.link));
  const isGithub = $derived(url.hostname === 'github.com');
  const domain = $derived((proj.site ?? url.hostname.replace(/^www\./, '')).toUpperCase());
  const image = $derived(proj.showcaseImage ?? proj.preview);
  const points = $derived(proj.highlights?.length ? proj.highlights.slice(0, 3) : null);
  const unitLine = $derived([UNIT_LABEL[proj.unit], ECHELON_LABEL[proj.echelon]].filter(Boolean).join(' · '));
  const theatre = $derived((proj.cats ?? []).map((c) => CAT_LABEL[c] ?? c.toUpperCase()).join(' / '));

  // signal overlay: a small fixed network of nodes
  const NODES = [[1180, 300], [1390, 210], [1460, 470], [1010, 560], [1250, 690], [860, 330]];
  const LINKS = [[0, 1], [0, 2], [0, 3], [3, 4], [0, 5], [2, 4]];
</script>

<div class="slot" class:flip style="--acc: {accent}">
  <!-- background: MFD page + picture call -->
  <div class="scope-bg" aria-hidden="true" use:reveal={{ y: 24 }}>
    <div class="scope-par"><Scope kind={scope} data={sd} /></div>
  </div>
  <div class="call" aria-hidden="true" use:reveal={{ y: 0, delay: 200 }}>
    <span class="call-head">// {SCOPE_TITLE[scope]} · PICTURE CALL · {dtg}</span>
    {#each sd.call as [who, msg], i}
      <span class="call-line" style="--i: {i}"><b>{who}</b>{msg}</span>
    {/each}
  </div>

<article class="sc" class:flip use:reveal={{ y: 40 }}>
  <!-- screen -->
  <a
    class="view"
    href={proj.link}
    target="_blank"
    rel="noopener"
    use:tilt={{ max: 0 }}
    data-lock="ENGAGE {proj.name.toUpperCase()}"
    aria-label="Open {proj.name} ({isGithub ? 'GitHub repository' : url.hostname}) in a new tab"
  >
    {#if image}
      <img
        src={image}
        alt={proj.previewAlt ?? `Screenshot of ${proj.name}`}
        loading="lazy"
        decoding="async"
      />
    {/if}
    <span class="shade" aria-hidden="true"></span>

    <svg class="hud {overlay}" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {#if overlay === 'reticle'}
        <g transform="translate(1040 430)">
          <circle r="96" class="ln" />
          <circle r="250" class="ln faint" />
          <g class="spin">
            <circle r="180" class="ln dash" />
            {#each Array(36) as _, i}
              <line y1="-180" y2={i % 3 === 0 ? -198 : -190} transform="rotate({i * 10})" class="ln" />
            {/each}
          </g>
          <path d="M-330 0H-120M120 0H330M0 -330V-120M0 120V330" class="ln" />
          <g class="lock">
            <path d="M-58 -34V-58H-34M34 -58H58V-34M58 34V58H34M-34 58H-58V34" class="ln hot" />
          </g>
          <circle r="4" class="dot" />
          <text x="112" y="-112" class="lbl">TGT {pad(rank)} · TRACK</text>
          <text x="112" y="-86" class="lbl dim">BRG 266° · RNG 1.58 AU</text>
        </g>
      {:else if overlay === 'survey'}
        {#each Array(9) as _, i}
          <line x1={i * 200} y1="0" x2={i * 200} y2="1000" class="ln faint dash" />
        {/each}
        {#each Array(6) as _, i}
          <line x1="0" y1={i * 200} x2="1600" y2={i * 200} class="ln faint dash" />
        {/each}
        {#each Array(41) as _, i}
          <line x1={i * 40} y1="0" x2={i * 40} y2={i % 5 === 0 ? 22 : 11} class="ln" />
        {/each}
        {#each Array(26) as _, i}
          <line x1="0" y1={i * 40} x2={i % 5 === 0 ? 22 : 11} y2={i * 40} class="ln" />
        {/each}
        {#each ['00h', '03h', '06h', '09h', '12h'] as t, i}
          <text x={i * 200 + 8} y="44" class="lbl dim">{t}</text>
        {/each}
        {#each ['+60°', '+30°', '00°', '−30°'] as t, i}
          <text x="30" y={i * 200 + 208} class="lbl dim">{t}</text>
        {/each}
        <rect class="beam" x="-220" y="0" width="220" height="1000" />
        <g transform="translate(520 380)">
          <path d="M0 -22L22 0L0 22L-22 0Z" class="ln hot" />
          <text x="34" y="6" class="lbl">OBJ {pad(rank)} · SURVEY</text>
        </g>
      {:else}
        {#each LINKS as [a, b]}
          <line x1={NODES[a][0]} y1={NODES[a][1]} x2={NODES[b][0]} y2={NODES[b][1]} class="ln faint" />
        {/each}
        {#each [130, 260, 390] as r}
          <circle cx={NODES[0][0]} cy={NODES[0][1]} {r} class="ln faint dash" />
        {/each}
        {#each [0, 1, 2] as k}
          <circle cx={NODES[0][0]} cy={NODES[0][1]} r="380" class="ring" style="animation-delay: {k * 1.2}s" />
        {/each}
        {#each NODES as [x, y], i}
          <circle cx={x} cy={y} r={i === 0 ? 9 : 5} class="node" class:core={i === 0} />
        {/each}
        <text x={NODES[0][0] + 22} y={NODES[0][1] - 18} class="lbl">SIG {pad(rank)} · {LINKS.length} LINKS</text>
      {/if}
    </svg>

    <span class="scan" aria-hidden="true"></span>
    <span class="glare" aria-hidden="true"></span>
    <span class="feed"><i class="rec"></i>FEED // {domain}</span>
    <span class="clock">{dtg}</span>
    <span class="vb tl"></span><span class="vb tr"></span><span class="vb bl"></span><span class="vb br"></span>
  </a>

  <!-- briefing -->
  <div class="brief">
    <span class="num" aria-hidden="true">{pad(rank)}</span>

    <div class="strip">
      <span class="pri">PRIORITY OP {pad(rank)}<span class="of">/{pad(total)}</span></span>
      <span class="theatre">{theatre}</span>
      <span class="status" class:live={proj.live}>{#if proj.live}<i class="pulse"></i>LIVE{:else}◇ REPO{/if}</span>
    </div>

    <div class="ident">
      <NatoSymbol unit={proj.unit} echelon={proj.echelon} hq={proj.hq} class="sym" label="{unitLine} symbol" />
      <div class="ident-text">
        <span class="unit">{unitLine}</span>
        <span class="opid">OP-{pad(index)} · SHOWCASE</span>
      </div>
    </div>

    <h3 use:scramble>{proj.name}</h3>
    {#if proj.tagline}<p class="tagline">{proj.tagline}</p>{/if}

    {#if points}
      <div class="obj-label">// OBJECTIVES</div>
      <ol class="obj">
        {#each points as pt, i}
          <li><span class="obj-n">{pad(i + 1)}</span><span>{pt}</span></li>
        {/each}
      </ol>
    {:else}
      <p class="desc">{proj.desc}</p>
    {/if}

    <ul class="tags" aria-label="Built with">
      {#each proj.tags as tag}<li>{tag}</li>{/each}
    </ul>

    <div class="actions">
      <a class="engage" href={proj.link} target="_blank" rel="noopener" data-lock="ENGAGE">
        <span>{isGithub ? 'OPEN REPO' : 'ENGAGE'}</span><span class="arr" aria-hidden="true">↗</span>
      </a>
      <span class="dest">
        <span>{isGithub ? 'GITHUB.COM' : domain}</span>
        <span class="grid">GRID {gridRef(proj.name)}</span>
      </span>
    </div>
  </div>

  <span class="cb tl"></span><span class="cb tr"></span><span class="cb bl"></span><span class="cb br"></span>
</article>
</div>

<style>
  /* ── slot: card + the MFD behind it ──────────────────────────── */
  .slot {
    --scope: 400px;   /* MFD size */
    --rise: 150px;    /* how much of it shows above the card */
    --peek: 56px;     /* and beside it */
    position: relative;
    padding-top: var(--rise);
  }
  .slot .sc { margin-right: var(--peek); }
  .slot.flip .sc { margin-right: 0; margin-left: var(--peek); }
  .scope-bg {
    position: absolute; top: 0; right: 0;
    width: var(--scope); aspect-ratio: 1;
    pointer-events: none;
  }
  .slot.flip .scope-bg { right: auto; left: 0; }
  .scope-par { width: 100%; height: 100%; }
  @supports (animation-timeline: view()) {
    .scope-par { animation: par linear both; animation-timeline: view(); }
    @keyframes par { from { transform: translateY(34px); } to { transform: translateY(-34px); } }
  }

  .call {
    position: absolute;
    bottom: calc(100% - var(--rise) + 16px);
    right: calc(var(--scope) + 20px);
    max-width: calc(100% - var(--scope) - 20px);
    display: flex; flex-direction: column; align-items: flex-end; gap: 6px;
    padding-right: 12px;
    border-right: 1px solid rgba(var(--acc), 0.5);
    font-family: var(--mono);
    font-size: 10.5px;
    letter-spacing: 0.12em;
    line-height: 1.45;
    color: var(--ink-2);
    text-align: right;
  }
  .slot.flip .call {
    right: auto; left: calc(var(--scope) + 20px);
    align-items: flex-start; text-align: left;
    padding: 0 0 0 12px;
    border-right: 0; border-left: 1px solid rgba(var(--acc), 0.5);
  }
  .call-head { font-size: 9.5px; letter-spacing: 0.22em; color: var(--ink-3); }
  .call-line b { color: rgb(var(--acc)); font-weight: 400; margin-right: 10px; letter-spacing: 0.18em; }
  .call-line:last-child::after {
    content: '▌';
    margin-left: 4px;
    color: rgb(var(--acc));
    animation: caret 1.05s steps(1) infinite;
  }
  @keyframes caret { 50% { opacity: 0; } }
  /* teletype: each line prints after the one before */
  .call:global(.rv) .call-line { clip-path: inset(0 100% 0 0); }
  .call:global(.rv-in) .call-line {
    clip-path: inset(0 0 0 0);
    transition: clip-path 1s steps(30) calc(0.4s + var(--i) * 1.05s);
  }

  .sc {
    position: relative;
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
    min-height: 440px;
    background: var(--glass);
    -webkit-backdrop-filter: var(--blur);
    backdrop-filter: var(--blur);
    border: 1px solid var(--line);
    border-radius: 6px;
    box-shadow: var(--glass-hi), var(--shadow);
    transition: box-shadow 0.5s var(--ease), border-color 0.3s;
  }
  .sc:hover { border-color: rgba(var(--acc), 0.4); box-shadow: var(--glass-hi), var(--shadow-lift); }
  .sc::before {
    /* accent edge along the top */
    content: '';
    position: absolute; left: 0; right: 0; top: -1px;
    height: 2px;
    background: linear-gradient(90deg, transparent, rgba(var(--acc), 1) 30%, rgba(var(--acc), 0.2) 80%, transparent);
    border-radius: 6px 6px 0 0;
  }
  .sc.flip { grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); }
  .sc.flip .view { order: 2; }

  /* ── screen ──────────────────────────────────────────────────── */
  .view {
    --gx: 50%; --gy: 50%;
    position: relative;
    display: block;
    margin: 12px;
    min-height: 380px;
    overflow: hidden;
    border-radius: 3px;
    border: 1px solid rgba(var(--acc), 0.35);
    background: #0d0718;
    isolation: isolate;
    clip-path: inset(0 0 0 0);
  }
  .view img {
    position: absolute; inset: 0;
    width: 100%; height: 100%;
    object-fit: cover;
    object-position: 50% 0%;
    transform-origin: 60% 40%;
    animation: drift 26s ease-in-out infinite alternate;
    filter: saturate(0.92);
    transition: filter 0.6s;
  }
  .sc.flip .view img { animation-name: drift-b; transform-origin: 40% 40%; }
  @keyframes drift { from { transform: scale(1.03) translate(0, 0); } to { transform: scale(1.12) translate(-2.5%, -1.5%); } }
  @keyframes drift-b { from { transform: scale(1.03) translate(0, 0); } to { transform: scale(1.12) translate(2.5%, -1.5%); } }
  .view:hover img { filter: saturate(1.05) brightness(1.04); }
  .shade {
    position: absolute; inset: 0;
    background:
      linear-gradient(180deg, rgba(13, 7, 24, 0.35), transparent 22%, transparent 70%, rgba(13, 7, 24, 0.55)),
      radial-gradient(130% 100% at 50% 45%, transparent 55%, rgba(13, 7, 24, 0.45));
    pointer-events: none;
  }

  .hud { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .hud .ln { fill: none; stroke: rgba(var(--acc), 0.75); stroke-width: 2; vector-effect: non-scaling-stroke; }
  .hud .ln.faint { stroke: rgba(var(--acc), 0.38); }
  .hud .ln.dash { stroke-dasharray: 6 10; }
  .hud .ln.hot { stroke: #fff; stroke-width: 2.5; filter: drop-shadow(0 0 6px rgba(var(--acc), 0.9)); }
  .hud .dot { fill: #fff; }
  .hud .lbl {
    font-family: var(--mono);
    font-size: 22px;
    letter-spacing: 3px;
    fill: #fff;
    paint-order: stroke;
    stroke: rgba(13, 7, 24, 0.7);
    stroke-width: 4px;
  }
  .hud .lbl.dim { fill: rgba(255, 255, 255, 0.72); font-size: 18px; }

  /* reticle */
  .hud .spin { animation: spin 40s linear infinite; }
  .hud .lock { animation: breathe 2.6s ease-in-out infinite; transform-origin: 0 0; }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes breathe { 50% { transform: scale(1.18); } }

  /* survey */
  .hud .beam {
    fill: rgba(var(--acc), 0.16);
    animation: beam 7s linear infinite;
  }
  @keyframes beam { from { transform: translateX(0); } to { transform: translateX(1840px); } }

  /* signal */
  .hud .ring {
    fill: none;
    stroke: rgba(var(--acc), 0.8);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
    transform-box: fill-box;
    transform-origin: center;
    animation: ring 3.6s ease-out infinite;
    opacity: 0;
  }
  @keyframes ring { from { transform: scale(0.08); opacity: 0.9; } to { transform: scale(1); opacity: 0; } }
  .hud .node { fill: rgba(var(--acc), 0.9); stroke: #fff; stroke-width: 1.5; vector-effect: non-scaling-stroke; }
  .hud .node.core { fill: #fff; filter: drop-shadow(0 0 8px rgba(var(--acc), 1)); }

  .scan {
    position: absolute; left: 0; right: 0; top: -20%;
    height: 20%;
    background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.10), transparent);
    animation: scan 5s linear infinite;
    pointer-events: none;
  }
  @keyframes scan { to { top: 100%; } }
  .glare {
    position: absolute; inset: 0;
    background: radial-gradient(520px circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.18), transparent 45%);
    opacity: 0;
    transition: opacity 0.4s;
    mix-blend-mode: soft-light;
    pointer-events: none;
  }
  .view:hover .glare { opacity: 1; }
  .feed, .clock {
    position: absolute;
    z-index: 2;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.16em;
    color: #fff;
    padding: 3px 8px;
    background: rgba(13, 7, 24, 0.6);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
  }
  .feed { left: 36px; bottom: 14px; display: inline-flex; align-items: center; gap: 8px; }
  .clock { right: 36px; top: 14px; font-variant-numeric: tabular-nums; color: rgba(255, 255, 255, 0.8); }
  .rec { width: 6px; height: 6px; border-radius: 50%; background: #ff5a8a; animation: blink 1.4s steps(2, start) infinite; }
  @keyframes blink { to { visibility: hidden; } }
  .vb { position: absolute; z-index: 2; width: 18px; height: 18px; border: 0 solid rgba(255, 255, 255, 0.9); transition: transform 0.45s var(--ease); }
  .vb.tl { top: 10px; left: 10px; border-width: 2px 0 0 2px; }
  .vb.tr { top: 10px; right: 10px; border-width: 2px 2px 0 0; }
  .vb.bl { bottom: 10px; left: 10px; border-width: 0 0 2px 2px; }
  .vb.br { bottom: 10px; right: 10px; border-width: 0 2px 2px 0; }
  .view:hover .vb.tl { transform: translate(5px, 5px); }
  .view:hover .vb.tr { transform: translate(-5px, 5px); }
  .view:hover .vb.bl { transform: translate(5px, -5px); }
  .view:hover .vb.br { transform: translate(-5px, -5px); }

  /* ── briefing ────────────────────────────────────────────────── */
  .brief {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 22px 30px 24px 18px;
    min-width: 0;
    overflow: hidden;
  }
  .sc.flip .brief { padding: 22px 18px 24px 30px; }
  .brief > :not(.num) { position: relative; z-index: 1; }
  .num {
    position: absolute;
    right: 10px; bottom: -34px;
    font-family: var(--display);
    font-weight: 700;
    font-size: 190px;
    line-height: 1;
    color: transparent;
    -webkit-text-stroke: 1.5px rgba(var(--acc), 0.16);
    pointer-events: none;
    user-select: none;
  }
  .strip {
    display: flex; align-items: center; gap: 12px;
    padding-bottom: 10px;
    border-bottom: 1px solid var(--line);
    font-size: 10px; letter-spacing: 0.2em;
    color: var(--ink-3);
  }
  .pri { color: rgb(var(--acc)); font-weight: 600; }
  .of { opacity: 0.55; }
  .theatre { flex: 1; }
  .status { display: inline-flex; align-items: center; gap: 6px; padding: 2px 8px; border: 1px solid var(--line); }
  .status.live { color: var(--deep-pink); border-color: rgba(var(--p), 0.35); background: rgba(var(--p), 0.06); }
  .pulse { width: 6px; height: 6px; border-radius: 50%; background: var(--deep-pink); animation: pulse 2s infinite; }
  @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(var(--p), 0.6); } 70%, 100% { box-shadow: 0 0 0 6px rgba(var(--p), 0); } }

  .ident { display: flex; align-items: center; gap: 14px; }
  .ident :global(.sym) {
    width: 52px; flex-shrink: 0;
    color: rgb(var(--acc));
    --sym-stroke: 7;
    --sym-fill: rgba(var(--acc), 0.12);
    filter: drop-shadow(0 0 10px rgba(var(--acc), 0.35));
  }
  .ident-text { display: flex; flex-direction: column; gap: 3px; }
  .unit { font-size: 10.5px; letter-spacing: 0.2em; color: rgb(var(--acc)); }
  .opid { font-size: 9.5px; letter-spacing: 0.2em; color: var(--ink-3); }

  h3 {
    font-family: var(--display);
    font-weight: 700;
    font-size: clamp(38px, 3.6vw, 56px);
    line-height: 0.95;
    letter-spacing: 0.01em;
    color: var(--violet);
    background: linear-gradient(180deg, rgb(var(--v)) 35%, rgb(var(--acc)));
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .tagline {
    font-family: var(--display);
    font-weight: 500;
    font-size: 19px;
    line-height: 1.35;
    color: var(--ink);
    max-width: 30ch;
  }
  .obj-label { font-size: 9.5px; letter-spacing: 0.22em; color: var(--fuchsia-text); margin-top: 2px; }
  .obj { list-style: none; display: flex; flex-direction: column; gap: 7px; margin-top: -6px; }
  .obj li {
    display: grid; grid-template-columns: 26px 1fr; gap: 10px; align-items: baseline;
    font-size: 13px; line-height: 1.55; color: var(--ink-2);
  }
  .obj-n { font-size: 10px; letter-spacing: 0.1em; color: rgb(var(--acc)); border-bottom: 1px solid rgba(var(--acc), 0.4); text-align: center; }
  .desc { font-size: 13.5px; line-height: 1.7; color: var(--ink-2); }

  .tags { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
  .tags li {
    font-size: 10px; letter-spacing: 0.1em; color: var(--ink-2);
    padding: 3px 8px;
    border: 1px solid var(--line);
    background: rgba(var(--acc), 0.05);
  }

  .actions {
    margin-top: auto;
    display: flex; align-items: center; gap: 16px;
    padding-top: 6px;
    position: relative;
  }
  .engage {
    position: relative;
    display: inline-flex; align-items: center; gap: 12px;
    padding: 12px 22px;
    font-size: 12px; letter-spacing: 0.2em;
    color: #fff;
    text-decoration: none;
    background: linear-gradient(135deg, rgb(var(--v)), rgb(var(--acc)));
    box-shadow: 0 10px 24px -10px rgba(var(--acc), 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    overflow: hidden;
    transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease);
  }
  .engage::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, 0.35) 50%, transparent 70%);
    transform: translateX(-120%);
    transition: transform 0.8s var(--ease);
  }
  .engage:hover { transform: translateY(-2px); box-shadow: 0 16px 30px -12px rgba(var(--acc), 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.3); }
  .engage:hover::after { transform: translateX(120%); }
  .engage .arr { transition: transform 0.35s var(--ease); }
  .engage:hover .arr { transform: translate(3px, -3px); }
  .dest { display: flex; flex-direction: column; gap: 3px; min-width: 0; font-size: 10px; letter-spacing: 0.16em; color: var(--violet); }
  .dest .grid { color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* outer corner brackets */
  .cb { position: absolute; width: 18px; height: 18px; border: 0 solid rgba(var(--acc), 0.7); pointer-events: none; transition: transform 0.5s var(--ease); }
  .cb.tl { top: -6px; left: -6px; border-width: 2px 0 0 2px; }
  .cb.tr { top: -6px; right: -6px; border-width: 2px 2px 0 0; }
  .cb.bl { bottom: -6px; left: -6px; border-width: 0 0 2px 2px; }
  .cb.br { bottom: -6px; right: -6px; border-width: 0 2px 2px 0; }
  .sc:hover .cb.tl { transform: translate(-4px, -4px); }
  .sc:hover .cb.tr { transform: translate(4px, -4px); }
  .sc:hover .cb.bl { transform: translate(-4px, 4px); }
  .sc:hover .cb.br { transform: translate(4px, 4px); }

  /* ── entrance: the screen shutters open, the briefing lines stagger in ── */
  .sc:global(.rv) .view { clip-path: inset(0 100% 0 0); transition: clip-path 1.3s var(--ease) 0.15s; }
  .sc.flip:global(.rv) .view { clip-path: inset(0 0 0 100%); }
  .sc:global(.rv-in) .view, .sc.flip:global(.rv-in) .view { clip-path: inset(0 0 0 0); }
  .sc:global(.rv) .brief > :not(.num) { opacity: 0; transform: translateY(14px); transition: opacity 0.7s var(--ease), transform 0.8s var(--ease); }
  .sc:global(.rv-in) .brief > :not(.num) { opacity: 1; transform: none; }
  .sc:global(.rv-in) .brief > :nth-child(2) { transition-delay: 0.25s; }
  .sc:global(.rv-in) .brief > :nth-child(3) { transition-delay: 0.32s; }
  .sc:global(.rv-in) .brief > :nth-child(4) { transition-delay: 0.39s; }
  .sc:global(.rv-in) .brief > :nth-child(5) { transition-delay: 0.46s; }
  .sc:global(.rv-in) .brief > :nth-child(6) { transition-delay: 0.53s; }
  .sc:global(.rv-in) .brief > :nth-child(7) { transition-delay: 0.6s; }
  .sc:global(.rv-in) .brief > :nth-child(8) { transition-delay: 0.67s; }
  .sc:global(.rv-in) .brief > :nth-child(9) { transition-delay: 0.74s; }

  /* ── responsive ──────────────────────────────────────────────── */
  @media (max-width: 1100px) {
    .slot { --scope: 320px; --rise: 120px; --peek: 0px; }
    .sc, .sc.flip { grid-template-columns: 1fr; }
    .sc.flip .view { order: 0; }
    .view { min-height: 0; aspect-ratio: 16 / 10; }
    .brief, .sc.flip .brief { padding: 6px 22px 24px; }
    .num { font-size: 140px; }
  }

  @media (max-width: 700px) {
    .slot { --scope: 240px; --rise: 90px; }
    .call { display: none; }
  }

  @media (prefers-reduced-motion: reduce) {
    .scope-par, .call-line::after { animation: none !important; }
    .call:global(.rv) .call-line { clip-path: none !important; transition: none !important; }
    .view img, .hud .spin, .hud .lock, .hud .beam, .hud .ring, .scan, .rec, .pulse { animation: none !important; }
    .hud .ring { opacity: 0.3; }
    .sc:global(.rv) .view { clip-path: none !important; transition: none !important; }
    .sc:global(.rv) .brief > * { opacity: 1 !important; transform: none !important; transition: none !important; }
  }
</style>
