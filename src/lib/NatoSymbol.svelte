<script>
  // NATO (APP-6 style) friendly-unit symbol: rectangular frame, branch icon inside,
  // echelon marker above, optional headquarters staff below-left.
  // Colors come from CSS: `color` for the strokes, `--sym-fill` for the frame fill.
  // `text` puts letters in the frame instead of the branch icon (e.g. initials).
  let { unit = 'infantry', echelon = '', hq = false, label = '', text = '', class: cls = '', ...rest } = $props();

  // frame box (viewBox units)
  const X = 10, Y = 34, W = 150, H = 100;
  const CX = X + W / 2, CY = Y + H / 2;

  const dots = $derived(/^●+$/.test(echelon) ? echelon.length : 0);
  const viewH = $derived(hq ? 186 : 144);
</script>

<svg viewBox="0 0 170 {viewH}" class="nato {cls}" role="img" aria-label={label || `${unit} unit symbol`} {...rest}>
  <!-- echelon -->
  {#if dots}
    {#each Array(dots) as _, i}
      <circle cx={CX + (i - (dots - 1) / 2) * 16} cy="18" r="5.5" fill="currentColor" />
    {/each}
  {:else if echelon}
    <text x={CX} y="27" text-anchor="middle" class="ech">{echelon}</text>
  {/if}

  <!-- frame -->
  <rect x={X} y={Y} width={W} height={H} class="frame" />

  <!-- branch icon -->
  <g class="icon">
    {#if text}
      <text x={CX} y={CY + 13} text-anchor="middle" class="txt">{text}</text>
    {:else}
    {#if unit === 'infantry' || unit === 'mech'}
      <path d="M{X} {Y} L{X + W} {Y + H} M{X + W} {Y} L{X} {Y + H}" />
    {/if}
    {#if unit === 'armor' || unit === 'mech'}
      <ellipse cx={CX} cy={CY} rx="48" ry="22" />
    {/if}
    {#if unit === 'recon'}
      <path d="M{X} {Y + H} L{X + W} {Y}" />
    {:else if unit === 'signal'}
      <path d="M{X} {Y} L{CX} {Y + H * 0.72} L{CX} {Y + H * 0.28} L{X + W} {Y + H}" />
    {:else if unit === 'artillery'}
      <circle cx={CX} cy={CY} r="13" fill="currentColor" />
    {:else if unit === 'engineer'}
      <path d="M{CX - 36} {CY + 16} V{CY - 14} H{CX + 36} V{CY + 16} M{CX} {CY - 14} V{CY + 16}" />
    {:else if unit === 'medical'}
      <path d="M{CX} {Y} V{Y + H} M{X} {CY} H{X + W}" />
    {:else if unit === 'supply'}
      <path d="M{X} {Y + H * 0.72} H{X + W}" />
    {:else if unit === 'missile'}
      <path d="M{CX} {Y + 14} L{CX + 11} {Y + 32} V{Y + 80} L{CX} {Y + 72} L{CX - 11} {Y + 80} V{Y + 32} Z" />
    {:else if unit === 'intel'}
      <text x={CX} y={CY + 13} text-anchor="middle" class="txt">MI</text>
    {:else if unit === 'mp'}
      <text x={CX} y={CY + 13} text-anchor="middle" class="txt">MP</text>
    {/if}
    {/if}
  </g>

  {#if hq}
    <path d="M{X} {Y + H} V{viewH - 4}" class="staff" />
  {/if}
</svg>

<style>
  .nato { display: block; overflow: visible; }
  .frame {
    fill: var(--sym-fill, rgba(var(--v), 0.10));
    stroke: currentColor;
    stroke-width: var(--sym-stroke, 6);
  }
  .icon path, .icon ellipse, .staff {
    fill: none;
    stroke: currentColor;
    stroke-width: calc(var(--sym-stroke, 6) * 0.8);
    stroke-linejoin: miter;
  }
  .icon path[d*='Z'] { fill: currentColor; }
  .staff { stroke-width: var(--sym-stroke, 6); }
  .ech, .txt {
    fill: currentColor;
    font-family: var(--display);
    font-weight: 700;
  }
  .ech { font-size: 26px; letter-spacing: 2px; }
  .txt { font-size: 38px; letter-spacing: 1px; }
</style>
