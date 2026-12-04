<script>
  import NatoSymbol from './NatoSymbol.svelte';
  import IntelPlate from './IntelPlate.svelte';
  import { tilt, gridRef } from './motion.js';

  let { proj, index, showcased = false } = $props();

  const UNIT_LABEL = {
    infantry: 'INFANTRY', armor: 'ARMOR', mech: 'MECH INFANTRY', recon: 'RECON',
    signal: 'SIGNAL', artillery: 'FIRES', engineer: 'ENGINEER', medical: 'MEDICAL',
    supply: 'SUPPLY', intel: 'INTELLIGENCE', mp: 'MILITARY POLICE', missile: 'MISSILE',
  };
  const ECHELON_LABEL = {
    '●': 'SQUAD', '●●': 'SECTION', '●●●': 'PLATOON', I: 'COMPANY', II: 'BATTALION',
    III: 'REGIMENT', X: 'BRIGADE', XX: 'DIVISION',
  };

  const op = $derived(`OP-${String(index).padStart(2, '0')}`);
  const url = $derived(new URL(proj.link));
  const isGithub = $derived(url.hostname === 'github.com');
  const repo = $derived(isGithub ? url.pathname.split('/').filter(Boolean).slice(0, 2).join('/') : '');
  const destination = $derived(isGithub ? 'GITHUB' : url.hostname.toUpperCase());
  const unitLine = $derived(
    [UNIT_LABEL[proj.unit], ECHELON_LABEL[proj.echelon]].filter(Boolean).join(' · ')
  );
</script>

<a
  class="card"
  href={proj.link}
  target="_blank"
  rel="noopener"
  use:tilt={{ max: 4 }}
  data-lock={op}
  aria-label="{proj.name}, opens {isGithub ? 'the GitHub repository' : url.hostname} in a new tab"
>
  <!-- classification strip -->
  <div class="strip">
    <span class="op">{op}</span>
    <span class="cls">{proj.school ? 'COURSEWORK' : showcased ? '◆ SHOWCASE' : proj.featured ? 'FEATURED' : 'UNCLASSIFIED'}</span>
    <span class="status" class:live={proj.live}>
      {#if proj.live}<i class="pulse"></i>LIVE{:else}◇ REPO{/if}
    </span>
  </div>

  <!-- preview -->
  <div class="view">
    {#if proj.preview}
      <img
        src={proj.preview}
        alt={proj.previewAlt ?? `Screenshot of ${proj.name}`}
        width={proj.previewWidth}
        height={proj.previewHeight}
        sizes="(min-width: 1400px) 25vw, (min-width: 720px) 33vw, 100vw"
        loading="lazy"
        decoding="async"
      />
      <span class="feed">FEED // {(proj.site ?? url.hostname.replace(/^www\./, '')).toUpperCase()}</span>
    {:else}
      <IntelPlate name={proj.name} unit={proj.unit} echelon={proj.echelon} hq={proj.hq} caption={repo.toUpperCase()} />
    {/if}
    <span class="scan" aria-hidden="true"></span>
    <span class="vb tl"></span><span class="vb tr"></span><span class="vb bl"></span><span class="vb br"></span>
  </div>

  <!-- body -->
  <div class="body">
    <div class="ident">
      <NatoSymbol unit={proj.unit} echelon={proj.echelon} hq={proj.hq} class="sym" label="{unitLine} symbol" />
      <div class="ident-text">
        <h3>{proj.name}</h3>
        <span class="unit">{unitLine}</span>
      </div>
    </div>
    <p class="desc">{proj.desc}</p>
    <ul class="tags" aria-label="Built with">
      {#each proj.tags as tag}<li>{tag}</li>{/each}
    </ul>
  </div>

  <!-- footer -->
  <div class="foot">
    <span class="grid">GRID {gridRef(proj.name)}</span>
    <span class="go">{destination}<span class="arr" aria-hidden="true">↗</span></span>
  </div>

  <span class="glare" aria-hidden="true"></span>
  <span class="cb tl"></span><span class="cb tr"></span><span class="cb bl"></span><span class="cb br"></span>
</a>

<style>
  .card {
    --rx: 0deg; --ry: 0deg; --gx: 50%; --gy: 0%;
    position: relative;
    display: flex;
    flex-direction: column;
    height: 100%;
    text-decoration: none;
    color: var(--ink);
    background: var(--glass);
    -webkit-backdrop-filter: var(--blur);
    backdrop-filter: var(--blur);
    border: 1px solid var(--line);
    border-radius: 4px;
    box-shadow: var(--glass-hi), var(--shadow);
    transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry));
    transition:
      transform 0.7s var(--ease),
      box-shadow 0.4s var(--ease),
      border-color 0.3s;
    isolation: isolate;
  }
  .card:hover {
    transform: perspective(1100px) rotateX(var(--rx)) rotateY(var(--ry)) translateY(-6px);
    transition: transform 0.18s ease-out, box-shadow 0.4s var(--ease), border-color 0.3s;
    border-color: var(--line-strong);
    box-shadow: var(--glass-hi), var(--shadow-lift);
  }
  .card:focus-visible { outline: 2px solid var(--fuchsia); outline-offset: 4px; }

  /* strip */
  .strip {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 9px 14px 8px;
    font-family: var(--mono);
    font-size: 10px;
    letter-spacing: 0.18em;
    color: var(--ink-3);
    border-bottom: 1px solid var(--line);
    background: linear-gradient(90deg, rgba(var(--v), 0.08), transparent 70%);
  }
  .op { color: var(--violet); font-weight: 600; }
  .cls { flex: 1; }
  .status {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 2px 8px;
    border: 1px solid var(--line);
    color: var(--ink-3);
  }
  .status.live { color: var(--deep-pink); border-color: rgba(var(--p), 0.35); background: rgba(var(--p), 0.06); }
  .pulse {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--deep-pink);
    box-shadow: 0 0 0 0 rgba(var(--p), 0.6);
    animation: pulse 2s infinite;
  }
  @keyframes pulse {
    70% { box-shadow: 0 0 0 6px rgba(var(--p), 0); }
    100% { box-shadow: 0 0 0 0 rgba(var(--p), 0); }
  }

  /* preview viewport */
  .view {
    position: relative;
    aspect-ratio: 16 / 7;
    margin: 12px 12px 0;
    overflow: hidden;
    border: 1px solid var(--line);
    background: #160d26;
  }
  .view img {
    position: absolute;
    left: 0; top: 0;
    width: 100%;
    height: auto;
    transform: translateY(0);
    transition: top 1.1s var(--ease), transform 1.1s var(--ease), filter 0.5s;
    filter: saturate(0.85) contrast(1.02);
  }
  /* hover: the full-page screenshot pans from top to bottom like a live feed */
  .card:hover .view img {
    top: 100%;
    transform: translateY(-100%);
    transition: top 7s cubic-bezier(0.45, 0, 0.4, 1), transform 7s cubic-bezier(0.45, 0, 0.4, 1), filter 0.5s;
    filter: none;
  }
  .view::after {
    /* tint + vignette so screenshots sit inside the palette */
    content: '';
    position: absolute; inset: 0;
    background:
      linear-gradient(180deg, rgba(var(--v), 0.10), transparent 30%, transparent 70%, rgba(20, 8, 36, 0.28)),
      radial-gradient(120% 90% at 50% 40%, transparent 60%, rgba(20, 8, 36, 0.25));
    pointer-events: none;
    transition: opacity 0.5s;
  }
  .card:hover .view::after { opacity: 0.5; }
  .feed {
    position: absolute; left: 8px; bottom: 7px;
    font-family: var(--mono);
    font-size: 9px; letter-spacing: 0.16em;
    color: #fff;
    padding: 2px 6px;
    background: rgba(18, 8, 32, 0.55);
    -webkit-backdrop-filter: blur(6px);
    backdrop-filter: blur(6px);
    z-index: 2;
  }
  .scan {
    position: absolute; left: 0; right: 0; top: -30%;
    height: 30%;
    background: linear-gradient(180deg, transparent, rgba(236, 150, 255, 0.16), transparent);
    opacity: 0;
    z-index: 1;
    pointer-events: none;
  }
  .card:hover .scan { opacity: 1; animation: scan 2.4s linear infinite; }
  @keyframes scan { to { top: 100%; } }
  .vb {
    position: absolute; width: 10px; height: 10px; z-index: 2;
    border: 0 solid rgba(255, 255, 255, 0.85);
    transition: transform 0.4s var(--ease);
  }
  .vb.tl { top: 6px; left: 6px; border-width: 1.5px 0 0 1.5px; }
  .vb.tr { top: 6px; right: 6px; border-width: 1.5px 1.5px 0 0; }
  .vb.bl { bottom: 6px; left: 6px; border-width: 0 0 1.5px 1.5px; }
  .vb.br { bottom: 6px; right: 6px; border-width: 0 1.5px 1.5px 0; }
  .card:hover .vb.tl { transform: translate(3px, 3px); }
  .card:hover .vb.tr { transform: translate(-3px, 3px); }
  .card:hover .vb.bl { transform: translate(3px, -3px); }
  .card:hover .vb.br { transform: translate(-3px, -3px); }

  /* body */
  .body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 18px 16px;
  }
  .ident { display: flex; align-items: center; gap: 12px; }
  .ident :global(.sym) {
    width: 40px;
    flex-shrink: 0;
    color: var(--violet);
    --sym-stroke: 7;
    --sym-fill: rgba(var(--v), 0.10);
    transition: color 0.3s;
  }
  .card:hover .ident :global(.sym) { color: var(--fuchsia); --sym-fill: rgba(var(--f), 0.14); }
  .ident-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  h3 {
    font-family: var(--display);
    font-size: 23px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: 0.02em;
    color: var(--violet);
  }
  .unit {
    font-family: var(--mono);
    font-size: 9.5px;
    letter-spacing: 0.18em;
    color: var(--fuchsia-text);
  }
  .desc {
    flex: 1;
    font-size: 13.5px;
    line-height: 1.7;
    color: var(--ink-2);
  }
  .tags { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
  .tags li {
    font-size: 10px;
    letter-spacing: 0.1em;
    color: var(--ink-2);
    padding: 3px 8px;
    border: 1px solid var(--line);
    background: rgba(var(--v), 0.04);
    transition: border-color 0.3s, color 0.3s;
  }
  .card:hover .tags li { border-color: rgba(var(--v), 0.28); color: var(--violet); }

  /* footer */
  .foot {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 10px 18px 11px;
    border-top: 1px dashed var(--line);
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--ink-3);
  }
  .grid { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .go { display: inline-flex; align-items: center; gap: 8px; color: var(--violet); white-space: nowrap; }
  .arr { display: inline-block; font-size: 14px; transition: transform 0.35s var(--ease); }
  .card:hover .arr { transform: translate(3px, -3px); }

  /* glass glare following the pointer */
  .glare {
    position: absolute; inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: radial-gradient(600px circle at var(--gx) var(--gy), rgba(255, 255, 255, 0.22), transparent 40%);
    opacity: 0;
    transition: opacity 0.4s;
    mix-blend-mode: soft-light;
    z-index: 3;
  }
  .card:hover .glare { opacity: 1; }

  /* outer tactical corner brackets */
  .cb {
    position: absolute; width: 14px; height: 14px;
    border: 0 solid rgba(var(--v), 0.55);
    pointer-events: none;
    transition: transform 0.45s var(--ease), border-color 0.3s;
  }
  .cb.tl { top: -5px; left: -5px; border-width: 2px 0 0 2px; }
  .cb.tr { top: -5px; right: -5px; border-width: 2px 2px 0 0; }
  .cb.bl { bottom: -5px; left: -5px; border-width: 0 0 2px 2px; }
  .cb.br { bottom: -5px; right: -5px; border-width: 0 2px 2px 0; }
  .card:hover .cb { border-color: var(--fuchsia); }
  .card:hover .cb.tl { transform: translate(-3px, -3px); }
  .card:hover .cb.tr { transform: translate(3px, -3px); }
  .card:hover .cb.bl { transform: translate(-3px, 3px); }
  .card:hover .cb.br { transform: translate(3px, 3px); }

  @media (prefers-reduced-motion: reduce) {
    .card, .card:hover { transform: none; }
    .card:hover .view img { top: 0; transform: none; }
    .card:hover .scan, .pulse { animation: none; }
  }
</style>
