<script>
  // Homepage writing section: one large card for the featured (or newest) piece,
  // then a dated list of everything, with filters once there is more than one kind.
  import Scope, { scopeData, SCOPE_TITLE } from './Scope.svelte';
  import { longDate } from './dates.js';
  import { reveal, scramble, hash, rng } from './motion.js';

  let { pieces, dtg = '' } = $props();

  const LABEL = { research: 'RESEARCH', essay: 'ESSAYS', poetry: 'POETRY', fiction: 'FICTION' };
  const lead = $derived(pieces.find((p) => p.featured) ?? pieces[0]);
  const kinds = $derived(Object.keys(LABEL).filter((k) => pieces.some((p) => p.kind === k)));
  let filter = $state('all');
  const shown = $derived(pieces.filter((p) => filter === 'all' || p.kind === filter));

  const scope = $derived(SCOPE_TITLE[lead?.scope] ? lead.scope : 'tacan');
  const sd = $derived(lead && scopeData(scope, lead.title, 1));

  // decorative carrier wave under the excerpt, seeded from the title
  const wave = $derived.by(() => {
    const R = rng(hash(lead?.title ?? ''));
    const a = 2 + R() * 3, b = 9 + R() * 6, c = R() * 6;
    return 'M' + Array.from({ length: 201 }, (_, i) => {
      const t = i / 200;
      const y = 40 + 30 * Math.sin(Math.PI * t) * Math.sin(t * a * 6.28 + c) * Math.cos(t * b * 6.28);
      return `${i * 4} ${y.toFixed(1)}`;
    }).join('L');
  });
</script>

{#if lead}
  <div class="slot">
    <div class="scope-bg" aria-hidden="true" use:reveal={{ y: 24 }}><Scope kind={scope} data={sd} /></div>
    <article class="card glass" use:reveal={{ y: 40 }}>
      <div class="screen">
        <span class="tag">RX // {LABEL[lead.kind]}</span>
        <span class="tag clock" aria-hidden="true">{dtg}</span>
        <blockquote>
          <p>{lead.excerpt || lead.summary}</p>
          {#if lead.excerptBy}<footer>{lead.excerptBy}</footer>{/if}
        </blockquote>
        <svg viewBox="0 0 800 80" preserveAspectRatio="none" aria-hidden="true"><path d={wave} /></svg>
      </div>
      <div class="brief">
        <p class="strip"><span>{lead.featured ? 'FEATURED' : 'LATEST'}</span><time datetime={lead.date}>{longDate(lead.date)}</time></p>
        <h3 use:scramble>{lead.title}</h3>
        <p class="sum">{lead.summary}</p>
        {#if lead.tags.length}
          <ul class="tags" aria-label="Topics">{#each lead.tags as t}<li>{t}</li>{/each}</ul>
        {/if}
        <a class="read" href="/transmissions/{lead.slug}" data-lock="READ" aria-label="Read {lead.title}">
          READ<span aria-hidden="true">→</span>
          {#if lead.kind !== 'poetry'}<small>{lead.minutes} MIN</small>{/if}
        </a>
      </div>
      <span class="cb tl"></span><span class="cb br"></span>
    </article>
  </div>
{/if}

{#if pieces.length > 1}
  {#if kinds.length > 1}
    <div class="filters glass" role="group" aria-label="Filter writing">
      {#each ['all', ...kinds] as k}
        <button class:active={filter === k} aria-pressed={filter === k} onclick={() => (filter = k)}>
          {LABEL[k] ?? 'ALL'}<sup>{k === 'all' ? pieces.length : pieces.filter((p) => p.kind === k).length}</sup>
        </button>
      {/each}
    </div>
  {/if}
  <ol class="log">
    {#each shown as p (p.slug)}
      <li>
        <a href="/transmissions/{p.slug}" data-lock="READ">
          <time datetime={p.date}>{longDate(p.date)}</time>
          <span class="title">{p.title}</span>
          <span class="kind">{p.kind.toUpperCase()}</span>
        </a>
      </li>
    {/each}
  </ol>
{/if}

<style>
  .slot { --acc: var(--f); position: relative; padding-top: 120px; }
  .scope-bg { position: absolute; top: 0; right: 0; width: 360px; aspect-ratio: 1; pointer-events: none; }

  .card {
    position: relative;
    display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    margin-right: 56px;
    border-radius: 6px;
  }

  /* always a dark display, in both themes */
  .screen {
    position: relative;
    display: grid; align-content: center;
    min-height: 360px;
    margin: 12px;
    padding: 56px 40px 96px;
    overflow: hidden;
    border: 1px solid rgba(190, 140, 255, 0.28);
    border-radius: 3px;
    background: linear-gradient(180deg, #160c26, #0d0718);
    color: #f3d6ff;
  }
  .screen blockquote p {
    font-family: var(--book); font-style: italic;
    font-size: clamp(26px, 3vw, 42px); line-height: 1.25;
    text-wrap: balance;
  }
  .screen footer { margin-top: 16px; font-size: 12px; line-height: 1.6; color: rgba(236, 200, 255, 0.72); }
  .screen svg { position: absolute; left: 0; right: 0; bottom: 14px; width: 100%; height: 64px; }
  .screen path { fill: none; stroke: #e58cff; stroke-width: 1.3; opacity: 0.7; vector-effect: non-scaling-stroke; }
  .tag { position: absolute; top: 16px; left: 18px; font-size: 10px; letter-spacing: 0.18em; color: rgba(236, 200, 255, 0.72); }
  .tag.clock { left: auto; right: 18px; font-variant-numeric: tabular-nums; }

  .brief { display: flex; flex-direction: column; gap: 16px; padding: 24px 30px 28px 18px; }
  .strip {
    display: flex; justify-content: space-between; gap: 12px;
    padding-bottom: 10px; border-bottom: 1px solid var(--line);
    font-size: 11px; letter-spacing: 0.16em; color: var(--ink-2);
  }
  .strip span { color: var(--fuchsia-text); }
  h3 { font-family: var(--display); font-weight: 700; font-size: clamp(28px, 2.7vw, 38px); line-height: 1.05; color: var(--violet); }
  .sum { font-size: 14px; line-height: 1.75; color: var(--ink-2); }
  .tags { display: flex; flex-wrap: wrap; gap: 6px; list-style: none; }
  .tags li { padding: 3px 9px; font-size: 11px; color: var(--ink-2); border: 1px solid var(--line); }
  .read {
    display: inline-flex; align-items: center; gap: 12px;
    align-self: flex-start; margin-top: auto;
    padding: 13px 22px;
    font-size: 12px; letter-spacing: 0.18em;
    color: #fff; text-decoration: none;
    background: linear-gradient(135deg, #8f1dd1, #c01caa);
    transition: transform 0.35s var(--ease);
  }
  .read:hover { transform: translateY(-2px); }
  .read small { font-size: 11px; opacity: 0.9; }

  .cb { position: absolute; width: 16px; height: 16px; border: 0 solid var(--fuchsia); pointer-events: none; }
  .cb.tl { top: -5px; left: -5px; border-width: 2px 0 0 2px; }
  .cb.br { bottom: -5px; right: -5px; border-width: 0 2px 2px 0; }

  .filters { display: inline-flex; flex-wrap: wrap; gap: 2px; margin-top: 44px; padding: 5px; border-radius: 4px; }
  .filters button { padding: 9px 16px; background: none; border: 0; font-size: 11px; letter-spacing: 0.14em; color: var(--ink-2); }
  .filters button:hover { color: var(--violet); }
  .filters button.active { color: #fff; background: linear-gradient(135deg, #8f1dd1, #c01caa); }
  .filters sup { margin-left: 5px; font-size: 9px; }

  .log { list-style: none; margin-top: 28px; border-bottom: 1px solid var(--line); }
  .log a {
    display: grid; grid-template-columns: 120px 1fr auto; align-items: baseline; gap: 20px;
    padding: 18px 6px;
    border-top: 1px solid var(--line);
    text-decoration: none;
    transition: background 0.3s;
  }
  .log a:hover { background: rgba(var(--v), 0.05); }
  .log time { font-size: 12px; color: var(--ink-2); }
  .title { font-family: var(--display); font-weight: 600; font-size: 22px; line-height: 1.15; color: var(--violet); }
  .kind { font-size: 11px; letter-spacing: 0.14em; color: var(--fuchsia-text); }

  @media (max-width: 1100px) {
    .slot { padding-top: 90px; }
    .scope-bg { width: 240px; }
    .card { grid-template-columns: 1fr; margin-right: 0; }
    .screen { min-height: 280px; padding-inline: 26px; }
    .brief { padding: 6px 22px 24px; }
  }
  @media (max-width: 600px) {
    .tag.clock { display: none; }
    .log a { grid-template-columns: 1fr auto; gap: 4px 12px; }
    .title { grid-column: 1 / -1; grid-row: 2; }
  }
</style>
