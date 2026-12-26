<script>
  // Light/dark switch. app.html applies the saved theme before first paint.
  import { onMount } from 'svelte';

  let dark = $state(false);
  onMount(() => { dark = document.documentElement.classList.contains('dark'); });

  function toggleDark() {
    dark = !dark;
    document.documentElement.classList.toggle('dark', dark);
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch {}
  }
</script>

<button class="theme-toggle" class:on={dark} onclick={toggleDark} aria-label="Toggle dark mode" aria-pressed={dark} data-lock={dark ? 'LIGHT MODE' : 'DARK MODE'}>
  <span class="tt-track"><span class="tt-thumb"></span></span>
  <span class="tt-label">{dark ? 'NIGHT' : 'DAY'}</span>
</button>

<style>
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
</style>
