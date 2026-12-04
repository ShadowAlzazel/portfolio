<script>
  import { onMount } from 'svelte';
  import { flip } from 'svelte/animate';
  import { fade } from 'svelte/transition';
  import Backdrop from './lib/Backdrop.svelte';
  import HudCursor from './lib/HudCursor.svelte';
  import HudFrame from './lib/HudFrame.svelte';
  import NatoSymbol from './lib/NatoSymbol.svelte';
  import ProjectCard from './lib/ProjectCard.svelte';
  import ShowcaseCard from './lib/ShowcaseCard.svelte';
  import Tacan from './lib/Tacan.svelte';
  import { reveal, scramble, hash } from './lib/motion.js';
  import { statGroups, experience, projects, education, showcase } from './info.js';

  // ── EDIT YOUR INFO HERE ───────────────────────────────────────
  const name       = 'ALFREDO PASTEN JR';
  const username   = 'SHADOWALZAZEL';
  const title      = 'CALIFORNIA STATE UNIVERSITY - LONG BEACH';
  const bio        = 'Hello, don\'t mind me, I am just making AGI real quick.';
  const email      = 'pastenalfredojr@gmail.com';
  const github     = 'https://github.com/ShadowAlzazel';
  const linkedin   = 'https://www.linkedin.com/in/alfredo-pasten-jr';
  const portfolio  = 'https://www.shadowalzazel.dev';
  const resume     = '/resume.pdf';
  const base       = 'LONG BEACH, CA';
  const coords     = { lat: '33.7701 N', lon: '118.1937 W' };

  // ── THEME ─────────────────────────────────────────────────────
  let dark = $state(typeof document !== 'undefined' && document.documentElement.classList.contains('dark'));
  function toggleDark() {
    dark = !dark;
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
  }

  // ── SIDEBAR NAV ───────────────────────────────────────────────
  const sections = [
    { id: 'hero',       label: 'INIT',       icon: '◈' },
    { id: 'showcase',   label: 'SHOWCASE',   icon: '◆' },
    { id: 'projects',   label: 'PROJECTS',   icon: '◧' },
    { id: 'experience', label: 'EXPERIENCE', icon: '◩' },
    { id: 'education',  label: 'EDUCATION',  icon: '◬' },
    { id: 'skills',     label: 'SKILLS',     icon: '◫' },
    { id: 'contact',    label: 'CONTACT',    icon: '◉' },
  ];
  let activeSec = $state('hero');
  const activeIndex = $derived(Math.max(0, sections.findIndex((s) => s.id === activeSec)));
  let menuOpen = $state(false);

  /** @param {string} id */
  function go(id) {
    menuOpen = false;
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  // ── PROJECT FILTERS ───────────────────────────────────────────
  const FILTERS = [
    { id: 'all',   label: 'ALL' },
    { id: 'live',  label: 'LIVE' },
    { id: 'ai',    label: 'AI / AGENTS' },
    { id: 'math',  label: 'MATH' },
    { id: 'games', label: 'GAMES' },
    { id: 'web',   label: 'WEB' },
  ];
  const matches = (p, f) => f === 'all' || (f === 'live' ? !!p.live : !!p.cats?.includes(f));
  const counts = Object.fromEntries(FILTERS.map((f) => [f.id, projects.filter((p) => matches(p, f.id)).length]));
  let filter = $state('all');
  const shown = $derived(projects.map((p, i) => ({ p, i })).filter(({ p }) => matches(p, filter)));
  const liveCount = counts.live;

  // ── SHOWCASE (pinned title cards; edit the list in info.js) ───
  const showcased = showcase
    .map((n) => ({ p: projects.find((p) => p.name === n), i: projects.findIndex((p) => p.name === n) }))
    .filter(({ p }, k) => {
      if (!p) console.warn(`showcase: no project named "${showcase[k]}" in info.js`);
      return !!p;
    });
  const showcaseNames = new Set(showcased.map(({ p }) => p.name));

  /** @type {HTMLButtonElement[]} */
  let filterBtns = $state([]);
  let pill = $state({ x: 0, w: 0 });
  function placePill() {
    const el = filterBtns[FILTERS.findIndex((f) => f.id === filter)];
    if (el) pill = { x: el.offsetLeft, w: el.offsetWidth };
  }
  $effect(() => { filter; placePill(); });

  // ── HUD TELEMETRY ─────────────────────────────────────────────
  const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
  const pad = (n) => String(n).padStart(2, '0');
  const dtgOf = (d) =>
    `${pad(d.getUTCDate())}${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}Z ${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`;
  let dtg = $state(dtgOf(new Date()));
  let progress = $state(0);

  // hero pointer parallax (-1..1)
  let px = $state(0), py = $state(0);
  let heroIn = $state(false);
  function heroMove(e) {
    const r = e.currentTarget.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1;
    py = ((e.clientY - r.top) / r.height) * 2 - 1;
  }

  // contact: copy email
  let copied = $state(false);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      location.href = `mailto:${email}`;
    }
  }

  // barcode for the dossier, stable per username
  const bars = Array.from({ length: 34 }, (_, i) => 1 + ((hash(username + i) >>> 3) % 3));

  onMount(() => {
    requestAnimationFrame(() => (heroIn = true));

    const navObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) activeSec = e.target.id; }),
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((s) => { const el = document.getElementById(s.id); if (el) navObs.observe(el); });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - innerHeight;
        progress = max > 0 ? scrollY / max : 0;
        ticking = false;
      });
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', placePill);
    document.fonts?.ready.then(placePill);
    onScroll();

    const clock = setInterval(() => (dtg = dtgOf(new Date())), 1000);

    return () => {
      navObs.disconnect();
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', placePill);
      clearInterval(clock);
    };
  });
</script>

<svelte:head>
  <title>ShadowAlzazel's Portfolio</title>
</svelte:head>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape') menuOpen = false; }} />

<Backdrop />
<HudFrame />
<HudCursor />

<!-- TOP NAV ─────────────────────────────────────────────────── -->
<nav class="topnav" aria-label="Status bar">
  <button class="menu-btn" onclick={() => (menuOpen = !menuOpen)} aria-label="Open directory" aria-expanded={menuOpen}>
    <span></span><span></span><span></span>
  </button>
  <span class="nav-id">◈ ACCESSING_PORTFOLIO(NAME = {name}, USER = {username});</span>
  <span class="nav-right">
    <span class="dtg" title="Date-time group (UTC)"><i class="rec"></i>DTG {dtg}</span>
    <button class="theme-toggle" class:on={dark} onclick={toggleDark} aria-label="Toggle dark mode" aria-pressed={dark} data-lock={dark ? 'LIGHT MODE' : 'DARK MODE'}>
      <span class="tt-track"><span class="tt-thumb"></span></span>
      <span class="tt-label">{dark ? 'NIGHT' : 'DAY'}</span>
    </button>
  </span>
  <span class="progress" style="transform: scaleX({progress})" aria-hidden="true"></span>
</nav>

<!-- SIDEBAR ─────────────────────────────────────────────────── -->
{#if menuOpen}
  <button class="scrim" transition:fade={{ duration: 200 }} onclick={() => (menuOpen = false)} aria-label="Close directory"></button>
{/if}
<aside class="sidebar" class:open={menuOpen}>
  <div class="brand">
    <NatoSymbol unit="intel" text="APJ" echelon="XXXX" hq class="brand-sym" label="Friendly army headquarters symbol, APJ" />
    <div>
      <div class="brand-name">{username}</div>
      <div class="brand-sub">FRIENDLY · {base}</div>
    </div>
  </div>

  <div class="panel-title">// DIRECTORY_BLOCK</div>
  <nav class="side-nav" style="--idx:{activeIndex}" aria-label="Sections">
    <span class="side-indicator" aria-hidden="true"></span>
    {#each sections as s, i}
      <button class="side-link" class:active={activeSec === s.id} onclick={() => go(s.id)} aria-current={activeSec === s.id ? 'true' : undefined}>
        <span class="side-icon">{s.icon}</span>
        <span class="side-label">{s.label}</span>
        <span class="side-num">0{i}</span>
      </button>
    {/each}
  </nav>

  <div class="side-divider"></div>

  <div class="stat-panel">
    <div class="panel-title">// TACAN · STAT_BLOCK</div>
    <Tacan groups={statGroups} heading={progress * 360} />
  </div>

  <div class="side-footer">REC · TELEMETRY · ON</div>
</aside>

<!-- MAIN ────────────────────────────────────────────────────── -->
<main>

  <!-- HERO -->
  <section id="hero" class="hero" class:in={heroIn} onpointermove={heroMove} style="--px:{px};--py:{py}">
    <div class="hero-text">
      <p class="overline"><span class="ol-dot"></span><span use:scramble>// PORTFOLIO_INIT — SYSTEM READY</span></p>
      <h1 class="hero-name" aria-label={name}>
        {#each name.split(' ') as word, wi}
          <span class="word" aria-hidden="true">{#each [...word] as ch, ci}<span class="ch" style="--d:{(wi * 5 + ci) * 38}ms">{ch}</span>{/each}</span>{' '}
        {/each}
      </h1>
      <p class="hero-title">{title}</p>
      <p class="hero-bio">{bio}<span class="caret" aria-hidden="true"></span></p>
      <div class="hero-actions">
        <button class="btn-primary" onclick={() => go(showcased.length ? 'showcase' : 'projects')}>
          <span>VIEW PROJECTS</span><span class="btn-arr" aria-hidden="true">↓</span>
        </button>
        <a class="btn-ghost" href="#contact" onclick={(e) => { e.preventDefault(); go('contact'); }}>CONTACT</a>
        <a class="btn-ghost" href={resume} target="_blank" rel="noopener">RESUME</a>
        <a class="btn-ghost" href={github} target="_blank" rel="noopener">GITHUB</a>
      </div>
    </div>

    <div class="hero-visual" aria-hidden="true">
      <div class="radar">
        <svg viewBox="0 0 400 400">
          <defs>
            <radialGradient id="radar-fill" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" style="stop-color: rgb(var(--f)); stop-opacity: 0.12" />
              <stop offset="1" style="stop-color: rgb(var(--v)); stop-opacity: 0" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="200" r="196" fill="url(#radar-fill)" />
          {#each [60, 110, 160, 196] as r}
            <circle cx="200" cy="200" {r} class="ring" />
          {/each}
          <path d="M4 200H396M200 4V396M61 61L339 339M339 61L61 339" class="cross" />
          <g class="ticks">
            {#each Array(72) as _, i}
              <line x1="200" y1="4" x2="200" y2={i % 6 === 0 ? 16 : 10} transform="rotate({i * 5} 200 200)" />
            {/each}
          </g>
          {#each [['000', 200, 32], ['090', 372, 204], ['180', 200, 380], ['270', 28, 204]] as [t, x, y]}
            <text {x} {y} text-anchor="middle" class="bearing">{t}</text>
          {/each}
        </svg>
        <div class="sweep"></div>
        <span class="blip" style="--x:30%;--y:34%;--t:0s"></span>
        <span class="blip" style="--x:68%;--y:26%;--t:1.3s"></span>
        <span class="blip" style="--x:72%;--y:70%;--t:2.4s"></span>
        <span class="blip" style="--x:24%;--y:66%;--t:3.1s"></span>
      </div>

      <div class="dossier glass">
        <div class="dos-head">
          <span>PERSONNEL FILE // 001</span>
          <span class="dos-cls">UNCLAS</span>
        </div>
        <div class="dos-id">
          <NatoSymbol unit="intel" text="APJ" echelon="XXXX" hq class="dos-sym" />
          <div>
            <div class="dos-call">{username}</div>
            <div class="dos-sub">CALLSIGN · CS / ML-AI</div>
          </div>
        </div>
        <dl class="dos-list">
          <div><dt>NAME</dt><dd>Alfredo Pasten Jr</dd></div>
          <div><dt>BASE</dt><dd>Long Beach, CA</dd></div>
          <div><dt>UNIT</dt><dd>CSULB · Computer Science</dd></div>
          <div><dt>TRACK</dt><dd>Machine Learning / AI</dd></div>
          <div><dt>OPS</dt><dd>{projects.length} logged · {liveCount} live</dd></div>
          <div><dt>STATUS</dt><dd class="ok"><i></i>Open to opportunities</dd></div>
        </dl>
        <div class="dos-foot">
          <svg class="barcode" viewBox="0 0 {bars.reduce((a, b) => a + b + 1.5, 0)} 20" preserveAspectRatio="none">
            {#each bars as b, i}
              <rect x={bars.slice(0, i).reduce((a, c) => a + c + 1.5, 0)} y="0" width={b} height="20" />
            {/each}
          </svg>
          <span>ID 0x{hash(username).toString(16).toUpperCase().slice(0, 6)}</span>
        </div>
        <span class="dos-c tl"></span><span class="dos-c br"></span>
      </div>
    </div>

    <div class="hero-telemetry" aria-hidden="true">
      <span>LAT {coords.lat}</span>
      <span>LON {coords.lon}</span>
      <span>AO  {base}</span>
    </div>

    <button class="scroll-cue" onclick={() => go(showcased.length ? 'showcase' : 'projects')} aria-label="Scroll down">
      <span>SCROLL</span><i></i>
    </button>
  </section>

  <!-- SHOWCASE -->
  {#if showcased.length}
    <section id="showcase" class="section showcase">
      <header class="sec-head" use:reveal>
        <span class="sec-num">// 01</span>
        <h2 use:scramble>SHOWCASE</h2>
        <span class="sec-line"></span>
        <span class="sec-meta">PRIORITY OPS · {showcased.length}</span>
      </header>
      <div class="showcase-list">
        {#each showcased as { p, i }, k (p.name)}
          <ShowcaseCard proj={p} index={i} rank={k + 1} total={showcased.length} flip={k % 2 === 1} {dtg} />
        {/each}
      </div>
    </section>
  {/if}

  <!-- PROJECTS -->
  <section id="projects" class="section">
    <header class="sec-head" use:reveal>
      <span class="sec-num">// 02</span>
      <h2 use:scramble>PROJECTS</h2>
      <span class="sec-line"></span>
      <span class="sec-meta">{projects.length} OPS · {liveCount} LIVE</span>
    </header>

    <div class="filters glass" role="tablist" aria-label="Filter projects" use:reveal={{ delay: 80 }}>
      <span class="filter-pill" style="transform: translateX({pill.x}px); width: {pill.w}px" aria-hidden="true"></span>
      {#each FILTERS as f, i}
        <button
          role="tab"
          aria-selected={filter === f.id}
          class="filter"
          class:active={filter === f.id}
          bind:this={filterBtns[i]}
          onclick={() => (filter = f.id)}
          data-lock="FILTER {f.label}"
        >
          {f.label}<sup>{counts[f.id]}</sup>
        </button>
      {/each}
    </div>

    <ul class="projects-grid">
      {#each shown as { p, i }, n (p.name)}
        <li animate:flip={{ duration: 550, easing: (t) => 1 - Math.pow(1 - t, 4) }} out:fade={{ duration: 160 }} use:reveal={{ delay: (n % 3) * 90 }}>
          <ProjectCard proj={p} index={i} showcased={showcaseNames.has(p.name)} />
        </li>
      {/each}
    </ul>
  </section>

  <!-- EXPERIENCE -->
  <section id="experience" class="section">
    <header class="sec-head" use:reveal>
      <span class="sec-num">// 03</span>
      <h2 use:scramble>EXPERIENCE</h2>
      <span class="sec-line"></span>
      <span class="sec-meta">SERVICE RECORD</span>
    </header>
    <ol class="timeline">
      {#each experience as job, i}
        <li class="tl-item" use:reveal={{ delay: i * 90 }}>
          <span class="tl-node" aria-hidden="true"></span>
          <article class="tl-card glass">
            <header class="tl-head">
              <div>
                <span class="tl-code">ENTRY {pad(i + 1)}</span>
                <h3>{job.role}</h3>
                <div class="tl-org">{job.company}</div>
              </div>
              <span class="tl-period">{job.period}</span>
            </header>
            <ul class="tl-points">
              {#each job.points as pt}<li><span class="bullet" aria-hidden="true">▸</span>{pt}</li>{/each}
            </ul>
          </article>
        </li>
      {/each}
    </ol>
  </section>

  <!-- EDUCATION -->
  <section id="education" class="section">
    <header class="sec-head" use:reveal>
      <span class="sec-num">// 04</span>
      <h2 use:scramble>EDUCATION</h2>
      <span class="sec-line"></span>
      <span class="sec-meta">TRAINING LOG</span>
    </header>
    <ol class="timeline">
      {#each education as school, i}
        <li class="tl-item" use:reveal={{ delay: i * 90 }}>
          <span class="tl-node" aria-hidden="true"></span>
          <article class="tl-card glass">
            <header class="tl-head">
              <div>
                <span class="tl-code">{school.location}</span>
                <h3>{school.school}</h3>
              </div>
              <span class="tl-period">{school.period}</span>
            </header>
            <ul class="tl-points">
              {#each school.points as pt}<li><span class="bullet" aria-hidden="true">▸</span>{pt}</li>{/each}
            </ul>
          </article>
        </li>
      {/each}
    </ol>
  </section>

  <!-- SKILLS -->
  <section id="skills" class="section">
    <header class="sec-head" use:reveal>
      <span class="sec-num">// 05</span>
      <h2 use:scramble>SKILLS</h2>
      <span class="sec-line"></span>
      <span class="sec-meta">LOADOUT</span>
    </header>
    <div class="skills-grid">
      {#each statGroups as group, gi}
        <article class="skill-panel glass" use:reveal={{ delay: (gi % 3) * 90 }}>
          <header class="skill-head">
            <span class="skill-code">SKL-{pad(gi + 1)}</span>
            <h3>{group.label}</h3>
            <span class="skill-avg">AVG {Math.round(group.stats.reduce((a, s) => a + s.val, 0) / group.stats.length)}</span>
          </header>
          <div class="skill-rows">
            {#each group.stats as stat, si}
              <div class="skill-row">
                <span class="skill-name">{stat.name}</span>
                <span class="gauge" role="meter" aria-valuenow={stat.val} aria-valuemin="0" aria-valuemax="100" aria-label={stat.name}>
                  {#each Array(20) as _, k}
                    <i class:on={k < Math.round(stat.val / 5)} style="--k:{si * 2 + k}"></i>
                  {/each}
                </span>
                <span class="skill-num">{stat.val}</span>
              </div>
            {/each}
          </div>
        </article>
      {/each}
    </div>
  </section>

  <!-- CONTACT -->
  <section id="contact" class="section contact">
    <div class="contact-panel glass" use:reveal>
      <div class="contact-left">
        <span class="sec-num">// 06 · OPEN CHANNEL</span>
        <h2 class="contact-heading">LET'S WORK<br /><em>TOGETHER</em></h2>
        <p class="contact-sub">Open to new opportunities, collaborations, and interesting problems.</p>
        <div class="contact-cta">
          <a class="btn-primary" href="mailto:{email}"><span>SEND TRANSMISSION</span><span class="btn-arr" aria-hidden="true">↗</span></a>
          <button class="btn-ghost" onclick={copyEmail} aria-live="polite">{copied ? 'COPIED ✓' : 'COPY EMAIL'}</button>
        </div>
      </div>
      <ul class="contact-links">
        {#each [
          ['RESUME', 'My Resume', resume],
          ['EMAIL', email, `mailto:${email}`],
          ['GITHUB', github.replace('https://', ''), github],
          ['LINKEDIN', linkedin.replace('https://', ''), linkedin],
          ['PORTFOLIO', portfolio.replace('https://', ''), portfolio],
        ] as [label, value, href]}
          <li>
            <a {href} class="contact-link" target={href.startsWith('mailto') ? undefined : '_blank'} rel="noopener" data-lock={label}>
              <span class="link-label">{label}</span>
              <span class="link-value">{value}</span>
              <span class="link-arr" aria-hidden="true">↗</span>
            </a>
          </li>
        {/each}
      </ul>
    </div>
    <footer>◈ {name} — {new Date().getFullYear()} · END OF TRANSMISSION</footer>
  </section>
</main>

<style>
  /* ── TOP NAV ─────────────────────────────────────────────────── */
  .topnav {
    position: fixed;
    top: 0; left: var(--sidebar-w); right: 0;
    height: var(--nav-h);
    z-index: 200;
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 0 40px 0 48px;
    background: var(--glass-strong);
    -webkit-backdrop-filter: var(--blur);
    backdrop-filter: var(--blur);
    border-bottom: 1px solid var(--line);
    box-shadow: var(--glass-hi);
  }
  .nav-id {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    letter-spacing: 0.14em;
    color: var(--violet-60);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .nav-right { display: flex; align-items: center; gap: 18px; }
  .dtg {
    display: inline-flex; align-items: center; gap: 8px;
    font-size: 11px; letter-spacing: 0.14em;
    color: var(--ink-3);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .rec {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--deep-pink);
    animation: blink 1.6s steps(2, start) infinite;
  }
  @keyframes blink { to { visibility: hidden; } }

  .theme-toggle {
    display: inline-flex; align-items: center; gap: 10px;
    background: none; border: 1px solid var(--line);
    padding: 6px 12px 6px 8px;
    font-size: 10px; letter-spacing: 0.18em;
    color: var(--violet);
    transition: border-color 0.3s;
  }
  .theme-toggle:hover { border-color: var(--line-strong); }
  .tt-track {
    position: relative;
    width: 30px; height: 14px;
    border-radius: 8px;
    background: rgba(var(--v), 0.14);
    box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.12);
  }
  .tt-thumb {
    position: absolute; top: 2px; left: 2px;
    width: 10px; height: 10px; border-radius: 50%;
    background: var(--violet);
    box-shadow: 0 0 8px rgba(var(--v), 0.6);
    transition: transform 0.45s var(--ease);
  }
  .theme-toggle.on .tt-thumb { transform: translateX(16px); }
  .tt-label { min-width: 38px; text-align: left; }

  .progress {
    position: absolute; left: 0; right: 0; bottom: -1px;
    height: 2px;
    transform-origin: left;
    background: linear-gradient(90deg, var(--violet), var(--fuchsia), var(--deep-pink));
    box-shadow: 0 0 10px rgba(var(--f), 0.6);
  }

  .menu-btn {
    display: none;
    flex-direction: column; gap: 4px;
    background: none; border: 1px solid var(--line);
    padding: 9px 8px;
  }
  .menu-btn span { display: block; width: 16px; height: 1.5px; background: var(--violet); }

  /* ── SIDEBAR ─────────────────────────────────────────────────── */
  .sidebar {
    position: fixed;
    top: 0; left: 0; bottom: 0;
    width: var(--sidebar-w);
    z-index: 300;
    display: flex;
    flex-direction: column;
    padding: 22px 0 18px;
    overflow-y: auto;
    background: var(--glass-strong);
    -webkit-backdrop-filter: var(--blur);
    backdrop-filter: var(--blur);
    border-right: 1px solid var(--line);
    box-shadow: var(--glass-hi);
    transition: transform 0.55s var(--ease);
  }
  .brand {
    display: flex; align-items: center; gap: 12px;
    padding: 0 20px 18px;
    margin-bottom: 16px;
    border-bottom: 1px solid var(--line);
  }
  .brand :global(.brand-sym) {
    width: 36px; color: var(--violet);
    --sym-stroke: 8; --sym-fill: rgba(var(--v), 0.12);
  }
  .brand-name {
    font-family: var(--display);
    font-weight: 700; font-size: 17px;
    letter-spacing: 0.08em;
    color: var(--violet);
  }
  .brand-sub { font-size: 9px; letter-spacing: 0.18em; color: var(--ink-3); margin-top: 2px; }

  .panel-title {
    font-size: 9px;
    letter-spacing: 0.22em;
    color: var(--deep-pink-70);
    margin: 0 20px 8px;
  }
  .stat-panel .panel-title { margin: 0 0 10px; }

  .side-nav {
    position: relative;
    display: flex; flex-direction: column;
    padding: 0 14px;
  }
  .side-indicator {
    position: absolute;
    left: 14px; right: 14px; top: 0;
    height: 31px;
    transform: translateY(calc(var(--idx) * 31px));
    background: linear-gradient(90deg, rgba(var(--v), 0.14), rgba(var(--v), 0.03));
    border-left: 2px solid var(--violet);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25);
    transition: transform 0.55s var(--ease);
  }
  .side-link {
    position: relative;
    height: 31px;
    display: flex; align-items: center; gap: 12px;
    padding: 0 14px;
    background: none; border: none;
    font-size: 11px; letter-spacing: 0.16em;
    color: var(--ink-3);
    text-align: left;
    transition: color 0.25s, transform 0.3s var(--ease);
  }
  .side-link:hover { color: var(--violet); transform: translateX(3px); }
  .side-link.active { color: var(--violet); }
  .side-icon { font-size: 13px; }
  .side-label { flex: 1; }
  .side-num { font-size: 9px; color: var(--fuchsia-40); }

  .side-divider { height: 1px; background: var(--line); margin: 10px 20px; }

  .stat-panel { flex: 1; padding: 0 20px; }
  .side-footer { padding-top: 18px; font-size: 8px; letter-spacing: 0.2em; color: var(--ink-3); opacity: 0.6; text-align: center; }

  .scrim {
    position: fixed; inset: 0; z-index: 250;
    background: rgba(10, 6, 20, 0.4);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
    border: none;
  }

  /* ── MAIN / SECTIONS ─────────────────────────────────────────── */
  main {
    position: relative;
    z-index: 1;
    margin-left: var(--sidebar-w);
  }
  .section {
    max-width: 1280px;
    margin: 0 auto;
    padding: 110px 64px 70px;
    position: relative;
  }

  .sec-head {
    display: flex;
    align-items: baseline;
    gap: 20px;
    margin-bottom: 44px;
  }
  .sec-num { font-size: 12px; letter-spacing: 0.16em; color: var(--fuchsia-text); white-space: nowrap; }
  .sec-head h2 {
    font-family: var(--display);
    font-size: clamp(34px, 4.6vw, 58px);
    font-weight: 700;
    letter-spacing: 0.06em;
    line-height: 1;
    color: var(--violet);
    white-space: nowrap;
  }
  .sec-line {
    flex: 1;
    height: 1px;
    align-self: center;
    background: linear-gradient(90deg, rgba(var(--v), 0.4), transparent);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 1.4s var(--ease) 0.25s;
  }
  :global(.rv-in) > .sec-line { transform: scaleX(1); }
  .sec-meta { font-size: 10px; letter-spacing: 0.2em; color: var(--ink-3); white-space: nowrap; }

  /* ── HERO ────────────────────────────────────────────────────── */
  .hero {
    min-height: 100vh;
    max-width: 1280px;
    margin: 0 auto;
    padding: calc(var(--nav-h) + 60px) 64px 80px;
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.75fr);
    align-items: center;
    gap: 40px;
    position: relative;
  }
  .overline {
    display: flex; align-items: center; gap: 10px;
    font-size: 12px; letter-spacing: 0.2em;
    color: var(--fuchsia-text);
    margin-bottom: 22px;
  }
  .ol-dot {
    width: 7px; height: 7px;
    background: var(--fuchsia);
    transform: rotate(45deg);
    box-shadow: 0 0 10px rgba(var(--f), 0.7);
  }
  .hero-name {
    font-family: var(--display);
    font-size: clamp(56px, 8.4vw, 120px);
    font-weight: 700;
    line-height: 0.9;
    letter-spacing: -0.005em;
    color: var(--violet);
    margin-bottom: 24px;
  }
  .word { display: inline-block; overflow: hidden; padding-bottom: 0.06em; vertical-align: top; }
  .ch {
    display: inline-block;
    transform: translateY(105%);
    opacity: 0;
    transition: transform 1.1s var(--ease) var(--d), opacity 0.6s ease var(--d);
    background: linear-gradient(180deg, rgba(var(--v), 1) 40%, rgba(var(--f), 0.9));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .hero.in .ch { transform: none; opacity: 1; }
  .hero-title, .hero-bio, .hero-actions {
    opacity: 0;
    transform: translateY(18px);
    transition: opacity 0.9s var(--ease), transform 1s var(--ease);
  }
  .hero.in .hero-title { opacity: 1; transform: none; transition-delay: 0.55s; }
  .hero.in .hero-bio { opacity: 1; transform: none; transition-delay: 0.7s; }
  .hero.in .hero-actions { opacity: 1; transform: none; transition-delay: 0.85s; }
  .hero-title { font-size: 14px; letter-spacing: 0.22em; color: var(--ink-2); margin-bottom: 26px; }
  .hero-bio {
    max-width: 540px;
    font-size: 16px; line-height: 1.8;
    color: var(--ink-2);
    margin-bottom: 40px;
  }
  .caret {
    display: inline-block;
    width: 8px; height: 1.05em;
    margin-left: 6px;
    vertical-align: -0.15em;
    background: var(--fuchsia);
    animation: blink 1.1s steps(2, start) infinite;
  }
  .hero-actions { display: flex; flex-wrap: wrap; gap: 12px; }

  .btn-primary, .btn-ghost {
    position: relative;
    display: inline-flex; align-items: center; gap: 12px;
    padding: 14px 26px;
    font-family: var(--mono);
    font-size: 12px; letter-spacing: 0.18em;
    text-decoration: none;
    overflow: hidden;
    transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease), border-color 0.25s, color 0.25s, background 0.25s;
  }
  .btn-primary {
    color: #fff;
    border: 1px solid transparent;
    background: linear-gradient(135deg, rgba(var(--v), 1), rgba(var(--f), 0.95));
    box-shadow: 0 10px 26px -10px rgba(var(--v), 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.3);
  }
  .btn-primary::after {
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(110deg, transparent 30%, rgba(255, 255, 255, 0.35) 50%, transparent 70%);
    transform: translateX(-120%);
    transition: transform 0.8s var(--ease);
  }
  .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 18px 34px -12px rgba(var(--v), 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3); }
  .btn-primary:hover::after { transform: translateX(120%); }
  .btn-arr { transition: transform 0.35s var(--ease); }
  .btn-primary:hover .btn-arr { transform: translateY(2px); }
  .btn-ghost {
    color: var(--violet);
    background: var(--glass);
    -webkit-backdrop-filter: var(--blur);
    backdrop-filter: var(--blur);
    border: 1px solid var(--line-strong);
    box-shadow: var(--glass-hi);
  }
  .btn-ghost:hover { transform: translateY(-2px); border-color: var(--violet); }

  /* hero visual: radar + dossier with pointer parallax */
  .hero-visual {
    position: relative;
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    opacity: 0;
    transform: scale(0.94);
    transition: opacity 1.2s var(--ease) 0.3s, transform 1.4s var(--ease) 0.3s;
  }
  .hero.in .hero-visual { opacity: 1; transform: none; }
  .radar {
    position: absolute; inset: 0;
    transform: translate(calc(var(--px) * -10px), calc(var(--py) * -10px));
    transition: transform 0.8s var(--ease);
  }
  .radar svg { width: 100%; height: 100%; overflow: visible; }
  .ring { fill: none; stroke: rgba(var(--v), 0.24); stroke-width: 1; }
  .cross { stroke: rgba(var(--v), 0.12); stroke-width: 1; stroke-dasharray: 3 6; }
  .ticks { stroke: rgba(var(--v), 0.4); stroke-width: 1; transform-origin: 200px 200px; animation: spin 120s linear infinite; }
  .bearing { font-family: var(--mono); font-size: 10px; fill: var(--ink-3); letter-spacing: 1px; }
  .sweep {
    position: absolute; inset: 2%;
    border-radius: 50%;
    background: conic-gradient(from 0deg, rgba(var(--f), 0.32), rgba(var(--f), 0) 70deg, transparent 360deg);
    mask-image: radial-gradient(circle, #000 69%, transparent 70%);
    animation: spin 6s linear infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  .blip {
    position: absolute; left: var(--x); top: var(--y);
    width: 7px; height: 7px; border-radius: 50%;
    background: var(--deep-pink);
    box-shadow: 0 0 10px rgba(var(--p), 0.9);
    opacity: 0;
    animation: blip 6s var(--t) infinite;
  }
  @keyframes blip { 0%, 100% { opacity: 0; transform: scale(0.6); } 8% { opacity: 1; transform: scale(1.2); } 40% { opacity: 0.2; transform: scale(1); } }

  .dossier {
    position: relative;
    width: min(330px, 86%);
    padding: 18px 20px 16px;
    border-radius: 6px;
    transform: translate(calc(var(--px) * 14px), calc(var(--py) * 14px)) rotateX(calc(var(--py) * -5deg)) rotateY(calc(var(--px) * 6deg));
    transition: transform 0.8s var(--ease);
  }
  .dos-head {
    display: flex; justify-content: space-between;
    font-size: 9.5px; letter-spacing: 0.2em;
    color: var(--ink-3);
    padding-bottom: 10px;
    border-bottom: 1px solid var(--line);
  }
  .dos-cls { color: var(--deep-pink); }
  .dos-id { display: flex; align-items: center; gap: 14px; padding: 14px 0 12px; }
  .dos-id :global(.dos-sym) { width: 46px; color: var(--violet); --sym-stroke: 7; --sym-fill: rgba(var(--f), 0.14); }
  .dos-call { font-family: var(--display); font-weight: 700; font-size: 22px; letter-spacing: 0.06em; color: var(--violet); }
  .dos-sub { font-size: 9.5px; letter-spacing: 0.18em; color: var(--fuchsia-text); }
  .dos-list { display: flex; flex-direction: column; }
  .dos-list div {
    display: grid; grid-template-columns: 66px 1fr;
    padding: 7px 0;
    border-top: 1px dashed var(--line);
    font-size: 12px;
  }
  .dos-list dt { color: var(--ink-3); letter-spacing: 0.16em; font-size: 10px; align-self: center; }
  .dos-list dd { color: var(--ink); }
  .dos-list .ok { display: flex; align-items: center; gap: 8px; color: var(--violet); }
  .dos-list .ok i { width: 6px; height: 6px; border-radius: 50%; background: #2bd47d; box-shadow: 0 0 8px #2bd47d; }
  .dos-foot {
    display: flex; align-items: center; gap: 12px;
    margin-top: 10px; padding-top: 12px;
    border-top: 1px solid var(--line);
    font-size: 9px; letter-spacing: 0.16em; color: var(--ink-3);
  }
  .barcode { flex: 1; height: 20px; fill: var(--ink-2); opacity: 0.7; }
  .dos-c { position: absolute; width: 14px; height: 14px; border: 0 solid var(--fuchsia); }
  .dos-c.tl { top: -4px; left: -4px; border-width: 2px 0 0 2px; }
  .dos-c.br { bottom: -4px; right: -4px; border-width: 0 2px 2px 0; }

  .hero-telemetry {
    position: absolute; bottom: 44px; right: 64px;
    display: flex; flex-direction: column; gap: 4px; text-align: right;
    font-size: 10px; letter-spacing: 0.16em; color: var(--ink-3);
    opacity: 0.7;
  }
  .scroll-cue {
    position: absolute; bottom: 36px; left: 64px;
    display: flex; align-items: center; gap: 12px;
    background: none; border: none;
    font-size: 10px; letter-spacing: 0.24em; color: var(--ink-3);
  }
  .scroll-cue i {
    position: relative; width: 1px; height: 38px; background: var(--line);
    overflow: hidden;
  }
  .scroll-cue i::after {
    content: ''; position: absolute; left: 0; top: -40%;
    width: 1px; height: 40%;
    background: var(--fuchsia);
    animation: cue 2s var(--ease-io) infinite;
  }
  @keyframes cue { to { top: 100%; } }

  /* ── SHOWCASE ────────────────────────────────────────────────── */
  .showcase { padding-bottom: 20px; }
  .showcase-list { display: flex; flex-direction: column; gap: 12px; }

  /* ── PROJECTS ────────────────────────────────────────────────── */
  .filters {
    position: relative;
    display: inline-flex;
    flex-wrap: wrap;
    gap: 2px;
    padding: 4px;
    margin-bottom: 32px;
    border-radius: 6px;
  }
  .filter-pill {
    position: absolute; top: 4px; left: 0;
    height: calc(100% - 8px);
    border-radius: 4px;
    background: linear-gradient(135deg, rgba(var(--v), 1), rgba(var(--f), 0.92));
    box-shadow: 0 6px 18px -6px rgba(var(--v), 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    transition: transform 0.55s var(--ease), width 0.55s var(--ease);
  }
  .filter {
    position: relative;
    z-index: 1;
    background: none; border: none;
    padding: 9px 16px;
    font-size: 11px; letter-spacing: 0.16em;
    color: var(--ink-2);
    transition: color 0.3s;
  }
  .filter:hover { color: var(--violet); }
  .filter.active { color: #fff; }
  .filter sup { font-size: 8px; margin-left: 4px; opacity: 0.7; }

  .projects-grid {
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr));
    gap: 28px;
  }
  .projects-grid > li { min-width: 0; }

  /* ── TIMELINE (experience + education) ───────────────────────── */
  .timeline {
    list-style: none;
    position: relative;
    display: flex; flex-direction: column; gap: 20px;
    padding-left: 36px;
  }
  .timeline::before {
    content: '';
    position: absolute; left: 7px; top: 8px; bottom: 8px;
    width: 1px;
    background: linear-gradient(180deg, var(--violet), rgba(var(--f), 0.5), transparent);
  }
  .tl-item { position: relative; }
  .tl-node {
    position: absolute; left: -36px; top: 26px;
    width: 15px; height: 15px;
    transform: rotate(45deg);
    border: 1.5px solid var(--violet);
    background: var(--bg);
    transition: background 0.3s, box-shadow 0.3s;
  }
  .tl-item:hover .tl-node { background: var(--fuchsia); box-shadow: 0 0 14px rgba(var(--f), 0.7); }
  .tl-card {
    padding: 22px 26px;
    border-radius: 4px;
    transition: transform 0.45s var(--ease), border-color 0.3s, box-shadow 0.45s var(--ease);
  }
  .tl-item:hover .tl-card { transform: translateX(6px); border-color: var(--line-strong); box-shadow: var(--glass-hi), var(--shadow-lift); }
  .tl-head {
    display: flex; justify-content: space-between; align-items: flex-start; gap: 20px;
    padding-bottom: 14px; margin-bottom: 14px;
    border-bottom: 1px solid var(--line);
  }
  .tl-code { font-size: 9.5px; letter-spacing: 0.2em; color: var(--fuchsia-text); }
  .tl-head h3 {
    font-family: var(--display);
    font-size: 23px; font-weight: 700;
    letter-spacing: 0.03em;
    color: var(--violet);
    margin: 4px 0 2px;
  }
  .tl-org { font-size: 11px; letter-spacing: 0.16em; color: var(--ink-3); }
  .tl-period {
    flex-shrink: 0;
    font-size: 10.5px; letter-spacing: 0.14em;
    color: var(--violet);
    padding: 5px 10px;
    border: 1px solid var(--line);
    background: rgba(var(--v), 0.05);
    white-space: nowrap;
  }
  .tl-points { list-style: none; display: flex; flex-direction: column; gap: 8px; }
  .tl-points li { display: flex; gap: 12px; font-size: 14px; line-height: 1.7; color: var(--ink-2); }
  .bullet { color: var(--fuchsia); flex-shrink: 0; }

  /* ── SKILLS ──────────────────────────────────────────────────── */
  .skills-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
    gap: 24px;
  }
  .skill-panel { padding: 20px 22px 22px; border-radius: 4px; }
  .skill-head {
    display: flex; align-items: baseline; gap: 12px;
    padding-bottom: 12px; margin-bottom: 16px;
    border-bottom: 1px solid var(--line);
  }
  .skill-code { font-size: 9.5px; letter-spacing: 0.18em; color: var(--fuchsia-text); }
  .skill-head h3 { flex: 1; font-family: var(--display); font-size: 19px; font-weight: 700; letter-spacing: 0.08em; color: var(--violet); }
  .skill-avg { font-size: 10px; letter-spacing: 0.14em; color: var(--ink-3); }
  .skill-rows { display: flex; flex-direction: column; gap: 11px; }
  .skill-row { display: grid; grid-template-columns: 104px 1fr 28px; align-items: center; gap: 12px; }
  .skill-name { font-size: 12.5px; color: var(--ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .gauge { display: grid; grid-template-columns: repeat(20, 1fr); gap: 2px; height: 10px; }
  .gauge i {
    background: rgba(var(--v), 0.1);
    transform: scaleY(0.5);
    transition: background 0.4s, transform 0.5s var(--ease), box-shadow 0.4s;
    transition-delay: calc(var(--k) * 22ms + 200ms);
  }
  :global(.rv-in) .gauge i.on {
    background: linear-gradient(180deg, rgba(var(--f), 0.95), rgba(var(--v), 0.95));
    transform: none;
    box-shadow: 0 0 6px rgba(var(--f), 0.35);
  }
  .skill-num { font-size: 13px; color: var(--violet); text-align: right; font-variant-numeric: tabular-nums; }

  /* ── CONTACT ─────────────────────────────────────────────────── */
  .contact { padding-bottom: 60px; }
  .contact-panel {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    padding: 48px;
    border-radius: 6px;
  }
  .contact-heading {
    font-family: var(--display);
    font-size: clamp(46px, 6vw, 88px);
    font-weight: 700; line-height: 0.92;
    color: var(--violet);
    margin: 16px 0 20px;
  }
  .contact-heading em {
    font-style: normal;
    color: transparent;
    -webkit-text-stroke: 1.5px var(--violet);
  }
  .contact-sub { font-size: 15px; line-height: 1.75; color: var(--ink-2); max-width: 420px; margin-bottom: 32px; }
  .contact-cta { display: flex; flex-wrap: wrap; gap: 12px; }
  .contact-links { list-style: none; align-self: center; }
  .contact-link {
    display: grid; grid-template-columns: 96px 1fr auto; align-items: center; gap: 16px;
    padding: 18px 6px;
    border-top: 1px solid var(--line);
    text-decoration: none;
    transition: padding 0.4s var(--ease), background 0.3s;
  }
  .contact-links li:last-child .contact-link { border-bottom: 1px solid var(--line); }
  .contact-link:hover { padding-left: 16px; background: rgba(var(--v), 0.05); }
  .link-label { font-size: 10px; letter-spacing: 0.22em; color: var(--fuchsia-text); }
  .link-value { font-size: 13.5px; letter-spacing: 0.04em; color: var(--ink-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: color 0.25s; }
  .contact-link:hover .link-value { color: var(--violet); }
  .link-arr { color: var(--violet); opacity: 0.4; transition: transform 0.35s var(--ease), opacity 0.3s; }
  .contact-link:hover .link-arr { opacity: 1; transform: translate(3px, -3px); }

  footer {
    margin-top: 64px;
    font-size: 10px; letter-spacing: 0.2em;
    color: var(--ink-3);
    text-align: center;
  }

  /* ── RESPONSIVE ──────────────────────────────────────────────── */
  @media (max-width: 1180px) {
    .hero { grid-template-columns: 1fr; padding-bottom: 120px; }
    .hero-visual { max-width: 440px; width: 100%; justify-self: center; }
    .contact-panel { grid-template-columns: 1fr; }
  }
  @media (max-width: 900px) {
    .topnav { left: 0; padding: 0 16px; gap: 12px; }
    .nav-id { display: none; }
    .nav-right { margin-left: auto; }
    .menu-btn { display: flex; }
    .sidebar { transform: translateX(-100%); box-shadow: none; }
    .sidebar.open { transform: none; box-shadow: 0 0 60px rgba(0, 0, 0, 0.3); }
    main { margin-left: 0; }
    .section { padding: 84px 22px 50px; }
    .hero { padding: calc(var(--nav-h) + 40px) 22px 100px; min-height: auto; }
    .hero-telemetry { display: none; }
    .scroll-cue { left: 22px; }
    .sec-head { flex-wrap: wrap; gap: 8px 16px; }
    .sec-line, .sec-meta { display: none; }
    .contact-panel { padding: 28px 22px; }
    .contact-link { grid-template-columns: 80px 1fr auto; }
    .timeline { padding-left: 26px; }
    .tl-node { left: -26px; width: 13px; height: 13px; }
    .timeline::before { left: 6px; }
    .tl-head { flex-direction: column; gap: 10px; }
  }
  @media (max-width: 520px) {
    .dtg { display: none; }
    .tl-card { padding: 18px; }
    .skill-row { grid-template-columns: 88px 1fr 26px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .ch, .hero-title, .hero-bio, .hero-actions, .hero-visual { transform: none !important; opacity: 1 !important; transition: none !important; }
    .radar, .dossier { transform: none !important; }
  }
</style>
