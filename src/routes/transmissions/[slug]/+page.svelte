<script>
  // Quiet reading page: HUD frame and header stay, but no moving backdrop and
  // no reticle cursor, and the text is set in a book face.
  import { onMount } from 'svelte';
  import HudFrame from '../../../lib/HudFrame.svelte';
  import ThemeToggle from '../../../lib/ThemeToggle.svelte';
  import { longDate } from '../../../lib/dates.js';

  let { data } = $props();
  const piece = $derived(data.piece);
  const url = $derived(`https://www.shadowalzazel.dev/transmissions/${piece.slug}`);

  let progress = $state(0);
  onMount(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress = max > 0 ? scrollY / max : 0;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => removeEventListener('scroll', onScroll);
  });
</script>

<svelte:head>
  <title>{piece.title} · ShadowAlzazel</title>
  <meta name="description" content={piece.summary} />
  <meta name="author" content="ShadowAlzazel" />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="article" />
  <meta property="og:title" content={piece.title} />
  <meta property="og:description" content={piece.summary} />
  <meta property="og:url" content={url} />
  <meta property="article:published_time" content={piece.date} />
</svelte:head>

<HudFrame quiet />

<nav class="bar" aria-label="Reading">
  <a class="back" href="/#transmissions"><span aria-hidden="true">←</span> TRANSMISSIONS</a>
  <span class="where">SHADOWALZAZEL</span>
  <ThemeToggle />
  <span class="progress" style="transform: scaleX({progress})" aria-hidden="true"></span>
</nav>

<main>
  <article class:poem={piece.kind === 'poetry'}>
    <header>
      <p class="code">// {piece.kind.toUpperCase()}</p>
      <h1>{piece.title}</h1>
      <p class="meta">
        <time datetime={piece.date}>{longDate(piece.date)}</time>
        <span>ShadowAlzazel</span>
        {#if piece.kind !== 'poetry'}<span>{piece.minutes} min read</span>{/if}
      </p>
    </header>

    {#if piece.text}
      <div class="verse">{piece.text}</div>
    {:else}
      <div class="prose">{@html piece.html}</div>
    {/if}

    <footer>
      <a href="/#transmissions"><span aria-hidden="true">←</span> ALL TRANSMISSIONS</a>
      <span>END OF TRANSMISSION</span>
    </footer>
  </article>
</main>

<style>
  .bar {
    position: fixed; inset: 0 0 auto 0;
    height: var(--nav-h);
    z-index: 200;
    display: flex; align-items: center; gap: 20px;
    padding: 0 48px;
    background: var(--bg);
    border-bottom: 1px solid var(--line);
  }
  .back, footer a {
    display: inline-flex; align-items: center; gap: 10px;
    padding: 10px 0;
    font-size: 12px; letter-spacing: 0.16em;
    color: var(--violet);
    text-decoration: none;
  }
  .back:hover, footer a:hover { color: var(--fuchsia-text); }
  .where { flex: 1; text-align: right; font-size: 11px; letter-spacing: 0.18em; color: var(--ink-3); }
  .progress {
    position: absolute; left: 0; right: 0; bottom: -1px;
    height: 2px;
    transform-origin: left;
    background: linear-gradient(90deg, var(--violet), var(--fuchsia), var(--deep-pink));
  }

  main { padding: calc(var(--nav-h) + 88px) 24px 96px; }
  article { max-width: 680px; margin: 0 auto; }

  header { margin-bottom: 52px; padding-bottom: 28px; border-bottom: 1px solid var(--line); }
  .code { font-size: 12px; letter-spacing: 0.16em; color: var(--fuchsia-text); margin-bottom: 18px; }
  h1 {
    font-family: var(--display);
    font-size: clamp(38px, 6vw, 60px);
    font-weight: 700; line-height: 1.02;
    letter-spacing: 0.01em;
    color: var(--violet);
    text-wrap: balance;
    margin-bottom: 22px;
  }
  .meta { display: flex; flex-wrap: wrap; gap: 6px 22px; font-size: 13px; color: var(--ink-2); }

  /* ── prose ───────────────────────────────────────────────────── */
  .prose, .verse { overflow-wrap: anywhere; font-family: var(--book); color: var(--ink); font-size: 19px; line-height: 1.72; }
  .prose :global(> * + *) { margin-top: 1.15em; }
  .prose :global(h2) {
    font-family: var(--display); font-weight: 700;
    font-size: 32px; line-height: 1.1; letter-spacing: 0.02em;
    color: var(--violet);
    margin-top: 1.9em;
  }
  .prose :global(h3) { font-family: var(--display); font-weight: 700; font-size: 24px; line-height: 1.2; margin-top: 1.7em; }
  .prose :global(h2 + *), .prose :global(h3 + *) { margin-top: 0.6em; }
  .prose :global(a) {
    color: var(--violet);
    text-decoration-color: rgba(var(--v), 0.4);
    text-underline-offset: 0.18em;
    overflow-wrap: anywhere;
  }
  .prose :global(a:hover) { text-decoration-color: currentColor; }
  .prose :global(ul), .prose :global(ol) { padding-left: 1.3em; }
  .prose :global(li + li) { margin-top: 0.45em; }
  .prose :global(li::marker) { color: var(--fuchsia-text); }
  .prose :global(blockquote) { padding-left: 1.2em; border-left: 2px solid var(--line-strong); font-style: italic; }
  .prose :global(img) { max-width: 100%; height: auto; }
  .prose :global(code) { font-family: var(--mono); font-size: 0.88em; }
  .prose :global(pre) { overflow-x: auto; padding: 16px 18px; border: 1px solid var(--line); }
  .prose :global(hr) { border: 0; border-top: 1px solid var(--line); margin: 2.4em 0; }
  .prose :global(.table) { overflow-x: auto; margin: 1.7em 0; border: 1px solid var(--line); }
  .prose :global(table) { width: 100%; border-collapse: collapse; font-size: 16px; line-height: 1.5; }
  .prose :global(th) {
    font-family: var(--mono); font-weight: 400; font-size: 11px;
    letter-spacing: 0.16em; text-transform: uppercase; text-align: left;
    color: var(--fuchsia-text);
    background: rgba(var(--v), 0.05);
  }
  .prose :global(th), .prose :global(td) { padding: 11px 16px; vertical-align: top; }
  .prose :global(tr + tr td), .prose :global(tbody tr:first-child td) { border-top: 1px solid var(--line); }
  .prose :global(td:first-child) { white-space: nowrap; color: var(--ink-2); }

  /* verse, margin notes and sign-offs inside a prose piece */
  .prose :global(.lines) { margin: 1.5em 0; padding-left: 1.6em; }
  .prose :global(.lines span) { display: block; padding-left: 1.4em; text-indent: -1.4em; }
  .prose :global(.lines p + p) { margin-top: 1.2em; }
  .prose :global(.notes) {
    margin: 2em 0;
    padding: 18px 22px;
    border: 1px solid var(--line);
    background: rgba(var(--v), 0.04);
    font-size: 16px; line-height: 1.6;
    color: var(--ink-2);
  }
  .prose :global(.notes p + p) { margin-top: 0.7em; }
  .prose :global(.mid) { text-align: center; }
  .prose :global(.sign) { text-align: right; font-style: italic; }
  .prose :global(sup) { font-size: 0.68em; line-height: 0; color: var(--fuchsia-text); }

  /* ── verse: exactly as typed ─────────────────────────────────── */
  .poem { max-width: 560px; }
  .verse { white-space: pre-wrap; tab-size: 4; font-size: 20px; line-height: 1.8; }

  footer {
    display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px 24px;
    margin-top: 72px; padding-top: 18px;
    border-top: 1px solid var(--line);
    font-size: 10px; letter-spacing: 0.2em; color: var(--ink-3);
  }

  @media (max-width: 700px) {
    .bar { padding: 0 16px; }
    .where { display: none; }
    .back { margin-right: auto; }
    main { padding: calc(var(--nav-h) + 48px) 22px 64px; }
    .prose { font-size: 18px; }
    .prose :global(.lines) { padding-left: 0; }
    .verse { font-size: 18px; }
    .prose :global(h2) { font-size: 28px; }
    .prose :global(td:first-child) { white-space: normal; }
  }
</style>
