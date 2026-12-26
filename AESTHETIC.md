# Aesthetic: Tactical Glass

Design notes for this portfolio, written so the look can be reused in other projects.

**One line:** a military HUD / cockpit instrument language (NATO symbols, classification
strips, grid references, TACAN dials) rendered on frosted Apple-style glass over a slowly
drifting violet aurora. Precise and technical, but calm and easy to read.

---

## 1. Principles

1. **Tactical in the details, readable in the body.** Labels, codes and chrome are
   military-flavoured (`OP-03`, `// 02`, `GRID 11S LT 4821 3390`, `DTG 021422Z DEC 26`).
   Paragraphs are plain sentences in a solid, high-contrast ink colour.
2. **Every box is clearly framed.** Cards and panels always have a visible 1px border,
   a header strip or rule, and tactical corner brackets. Nothing floats undefined.
3. **Glass needs something behind it.** Frosted panels only read as glass because the
   aurora + grid backdrop moves behind them. Don't use glass on a flat background.
4. **Motion is fluid and purposeful.** Things ease in (never pop), hover states respond
   with depth, and instruments move like real instruments (needles overshoot and settle).
5. **Screens are always dark.** Anything that represents a display (preview windows,
   map plates, the TACAN MFD) is a dark "screen" in both light and dark mode.
6. **Restraint.** One accent glow per element at most. Text never glows.

---

## 2. Colour

Brand hues are stored as bare `r, g, b` triplets so they can be used at any alpha:
`rgba(var(--v), 0.16)`.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--v` violet | `143, 29, 209` `#8F1DD1` | `184, 124, 255` `#B87CFF` | primary: headings, active states, symbols |
| `--f` fuchsia | `209, 29, 185` `#D11DB9` | `238, 104, 218` `#EE68DA` | secondary accent, hover highlights, gradients |
| `--p` deep pink | `209, 29, 95` `#D11D5F` | `246, 92, 150` `#F65C96` | alerts: LIVE tags, REC dot, classification marks |
| `--bg` | `#E7E6EE` | `#0A0812` | page surface |
| `--ink` | `#2C1F3E` | `#ECE4F7` | body text |
| `--ink-2` | `#54456A` | `#B9ABCF` | secondary text, descriptions |
| `--ink-3` | `#85779A` | `#847799` | meta, labels, timestamps |
| `--fuchsia-text` | `#A8188F` | `#EF8BE0` | small fuchsia labels (contrast-safe) |
| `--line` | violet @ 0.16 | violet @ 0.16 | borders, rules |
| `--line-strong` | violet @ 0.34 | violet @ 0.36 | hover borders |

Dark mode keeps the same hues but **lifts** them so they read on near-black.

**Screen palette** (fixed, not theme-dependent), used inside dark displays:

| Role | Value |
|---|---|
| screen background | `#160C26` → `#0D0718` (vertical gradient) |
| screen border | `rgba(190, 140, 255, 0.28)` |
| primary trace / plot | `#E58CFF` |
| bright readout values | `#F3D6FF` |
| dim readout labels | `rgba(236, 200, 255, 0.6)` |
| needle / pointer (cyan) | `#7FF0FF` |
| lubber line / warnings | `#FF6FAE` |
| OK / AUTO status | `#B9F5D0`, dot `#2BD47D` |

Cyan is the **only** non-brand colour, and it appears only on instruments (the bearing needle).

**Signature gradient:** `linear-gradient(135deg, violet, fuchsia)`: primary buttons,
the active filter pill, name lettering (`violet 40% → fuchsia`), the scroll progress bar
(`violet → fuchsia → deep pink`).

---

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Display: names, headings, card titles | **Rajdhani** 700 | tight line-height (0.9–1.05), slight positive tracking (0.02–0.08em) |
| Everything else: body, labels, data | **Share Tech Mono** | labels uppercase with wide tracking |

Type scale used:

- Hero name: `clamp(56px, 8.4vw, 120px)`, line-height 0.9, violet→fuchsia gradient fill
- Section heading: `clamp(34px, 4.6vw, 58px)`, tracking 0.06em
- Card title: 23px Rajdhani 700
- Body: 13.5–16px mono, line-height 1.7–1.8, `--ink-2`
- Labels: 9–12px mono, **UPPERCASE**, tracking 0.14–0.22em, `--ink-3` or `--fuchsia-text`

Rules: headings are never mono, paragraphs are never uppercase, and numbers in readouts
use `font-variant-numeric: tabular-nums` so they don't jitter as they change.

---

## 4. Surfaces

### Glass (`.glass` in `src/app.css`)

```css
background: var(--glass);                       /* white @ .50  |  #1A132A @ .50 */
backdrop-filter: blur(18px) saturate(170%);
border: 1px solid var(--line);
box-shadow:
  inset 0 1px 0 rgba(255,255,255,.85),          /* top specular edge */
  inset 0 0 0 1px rgba(255,255,255,.22),
  0 1px 2px rgba(40,10,70,.06),
  0 14px 34px -14px rgba(60,20,100,.24);        /* soft violet drop */
```

Use `--glass-strong` (white @ .70) for chrome that sits over content: nav bar and sidebar.

### Backdrop (`src/lib/Backdrop.svelte`)

Fixed layer behind everything:
- three large radial blobs (violet, fuchsia, deep pink), `blur(90px)`, drifting 38–52s, transform-only
- a 64px grid in violet @ 0.06, faded out toward the edges with a radial mask
- an SVG `feTurbulence` grain at 5–7% opacity (adds a premium, printed feel)

### Corners and radii

Mostly square: **4px** for cards and panels, **6px** for larger panels and screens. Round
shapes are reserved for instruments, status dots and toggles. No pill-shaped cards.

---

## 5. Tactical vocabulary

These motifs carry the identity. Mix two or three per component, never all of them.

| Motif | Where | Notes |
|---|---|---|
| **Corner brackets** | cards, dossier, preview windows, cursor lock-on | 2px L-shapes just outside the border; they spread 3px apart on hover |
| **Classification strip** | top of every project card | `OP-07  UNCLASSIFIED  [● LIVE]`, tinted gradient, bottom rule |
| **Section codes** | section headers | `// 01` in fuchsia, heading, a rule that draws in, meta at right (`15 OPS · 6 LIVE`) |
| **NATO / APP-6 unit symbols** | cards, sidebar brand, dossier | `src/lib/NatoSymbol.svelte`: friendly rectangle frame, branch icon, echelon marks above, optional HQ staff |
| **Grid reference** | card footers | MGRS style, seeded from the name, zone 11S (Long Beach) |
| **DTG clock** | nav bar | military date-time group in UTC with a blinking REC dot |
| **Personnel file** | hero | definition list with dashed rules, barcode, hex ID |
| **Map plate** | cards without a screenshot | seeded topographic contours, range rings, radar sweep, unit symbol |
| **TACAN instrument** | sidebar stats | compass card, bearing needle, CH / HDG / BRG / DME readouts, morse IDENT |
| **Radar** | hero | range rings, rotating tick ring, conic sweep, pulsing blips |
| **Reticle cursor** | whole site (mouse only) | diamond + hairlines; locks brackets onto hovered links with a `LOCK · LABEL` tag |

**Unit symbol meanings used for projects** (set per project in `src/info.js`):
signal = networks/agents, medical = care, engineer = builds/proofs, recon = exploration,
artillery = computation, mech/armor = games, intel = about me, supply = services,
mp = detection, missile = projectiles. Echelon marks the project's size:
`● ●● ●●● I II III X XX` (squad up to division).

### Copy conventions

- Codes look like codes: `OP-00`, `SKL-03`, `CH 04X`, `ENTRY 02`, `ID 0x93C0BE`.
- Separators: `·` between items, `//` before labels.
- Status words: `LIVE`, `REPO`, `AUTO`, `HOLD`, `UNCLAS`, `COURSEWORK`, `FEATURED`.
- Calls to action stay tactical but obvious: `SEND TRANSMISSION ↗`, `VIEW PROJECTS ↓`.
- Personality lives in one or two lines (`Hello, don't mind me, I am just making AGI real
  quick.`), not in every label.

---

## 6. Motion

Easing:

```css
--ease:    cubic-bezier(0.22, 1, 0.36, 1);    /* default: fast out, long settle */
--ease-io: cubic-bezier(0.65, 0, 0.35, 1);    /* symmetric loops */
/* instrument needles: cubic-bezier(0.34, 1.45, 0.64, 1), slight overshoot */
```

| Pattern | Spec |
|---|---|
| Scroll reveal | `use:reveal`: opacity 0 → 1 with translateY 28px → 0, 0.9–1s, stagger 80–90ms per column |
| Heading decrypt | `use:scramble`: random glyphs resolve left to right, about 420ms + 32ms per character |
| Name reveal | each letter slides up out of a masked line, 38ms stagger |
| Card hover | lift −6px, `--shadow-lift`, tilt up to 4° toward the pointer, glare follows the pointer, corner brackets spread |
| Preview hover | a full-page screenshot pans top → bottom over 7s (a "live feed"); a scanline sweeps |
| Filter change | a gradient pill slides under the active tab; cards re-flow with FLIP (550ms, quartic out) |
| Instruments | compass card follows scroll (0.9s ease); needle steps every 2.4s and overshoots; vertex ping |
| Ambient | aurora drift 38–52s; radar sweep 6s; REC dot blink 1.6s |

Rules:
- Animate `transform` and `opacity`; avoid animating layout.
- Static canvases (the HUD frame) redraw only on resize or theme change, not every frame.
- **Always** honour `prefers-reduced-motion`: content shows at once, loops stop, and the
  TACAN stops auto-advancing.
- The custom cursor appears only on `(pointer: fine)` devices.

---

## 7. Components (where to look)

| File | What it is |
|---|---|
| `src/app.css` | all tokens (light and dark), `.glass`, reveal classes, reduced-motion rules |
| `src/lib/Backdrop.svelte` | aurora + grid + grain layer |
| `src/lib/HudFrame.svelte` | static viewport frame: corner brackets, ruler ticks, telemetry |
| `src/lib/HudCursor.svelte` | reticle cursor with lock-on |
| `src/lib/NatoSymbol.svelte` | APP-6 style unit symbol (SVG, coloured by `color` and `--sym-fill`) |
| `src/lib/ProjectCard.svelte` | the project card |
| `src/lib/ShowcaseCard.svelte` | the big showcase title card (pinned projects above the grid) |
| `src/lib/Scope.svelte` | background MFD pages (A/G radar, RWR, TACAN) and their picture calls |
| `src/lib/IntelPlate.svelte` | generated map plate for cards without screenshots |
| `src/lib/Tacan.svelte` | TACAN skill instrument in the sidebar |
| `src/lib/Transmissions.svelte` | the homepage writing section: large card, filters, dated list |
| `src/lib/motion.js` | `reveal`, `scramble`, `tilt`, seeded `hash` / `rng`, `gridRef` |

### Anatomy of a project card

```
┌ OP-00   FEATURED ──────────────────── [● LIVE] ┐  classification strip
│ ┌────────────────────────────────────────────┐ │
│ │ screenshot (pans on hover) or map plate     │ │  16:7 preview window
│ └ FEED // NULLCOLONY.NET ────────────────────┘ │
│ [▭] Null Colony                                 │  NATO symbol + title
│     SIGNAL · REGIMENT                           │  unit line
│ Description in readable ink…                    │
│ [Python] [Svelte] [MCP]                         │  loadout tags
├╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌╌┤
└ GRID 11S LS 4250 7174          NULLCOLONY.NET ↗┘  footer
```

### Anatomy of a showcase title card

Choose which projects get one in `showcase` at the top of `src/info.js` (exact project names, in
order). Each card is a wide glass panel split into a screen and a briefing; every other card
mirrors left/right, and the accent cycles violet → fuchsia → pink.

```
⌐                                                              ¬   outer brackets (accent)
┌──────────────────────────────┬─────────────────────────────────┐  accent edge on top
│ ⌜                 DTG CLOCK ⌝│ PRIORITY OP 01/03  GAMES  [●LIVE]│  strip
│   screenshot (slow drift)    │ [▭] MECH INFANTRY · DIVISION     │  NATO ident
│   + HUD overlay by unit:     │ Invictus: Astrum                 │  title (scramble)
│     reticle / survey / signal│ Tagline in Rajdhani.             │
│                              │ // OBJECTIVES  01 02 03          │  highlights
│ ⌞ ● FEED // DOMAIN          ⌟│ [tags]  [ENGAGE ↗]  DOMAIN/GRID  │
└──────────────────────────────┴───────────────────────────── 01 ┘  outlined numeral
⌙                                                              ⌐
```

- **Overlay by unit type:** armour, infantry and fires get a target reticle (`TGT · TRACK`);
  recon, intel and engineers get a star-chart survey grid with a sweeping beam; signal, medical
  and logistics get a node network with pulsing rings. So the cards rhyme but are never twins.
- **Entrance:** the screen wipes open from the outside edge (clip-path) and the briefing lines
  stagger in after it.
- **Data:** `tagline`, `highlights` (up to 3) and `showcaseImage` (about 1600px wide) are
  optional; they fall back to `desc` and `preview`.
- **The MFD behind it** (`src/lib/Scope.svelte`): each card sits on top of a fighter
  multi-function display that rises above it on the outer side, so the top of the page shows
  crisp and the rest reads through the glass. The page follows the overlay: reticle → A/G
  radar (expanded map, ground returns, B-sweep, designated target), signal → RWR (threat
  rings, emitter symbols, primary threat in a launch-flashing diamond), survey → TACAN HSI
  (rose, course needle, bearing pointer). Set `scope: 'ag' | 'rwr' | 'tacan'` on a project to
  override. Numbers are seeded from the project name.
- **Picture call:** beside the MFD, a two-line radio log (`OVERLORD` gives the picture,
  `SHADOW 1` answers) prints like a teletype and quotes the same bearings and ranges as the
  scope. Hidden on phones.

### Transmissions (writing)

Pieces live in `src/transmissions/*.md`, one file each; the header fields are described at the top
of `src/lib/server/transmissions.js`. The newest piece (or the one marked `featured: true`) gets the
large card on the homepage, with its own scope behind it.

The reading page (`src/routes/transmissions/[slug]`) is deliberately quiet: HUD frame and header
only, no aurora, no reticle cursor. Long text is set in **Literata** (`--book`), which is used
nowhere else except the excerpt on the large card. Poems keep every line break and indent as typed.

---

## 8. Reusing it elsewhere

1. Copy the `:root` and `html.dark` blocks from `src/app.css` (tokens), plus `.glass`.
2. Load the fonts:
   `https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@300;400;500;600;700&display=swap`
3. Drop in `Backdrop.svelte` behind the page and `motion.js` for reveals.
4. Build each container as a framed glass panel: header strip or rule, a code label,
   corner brackets.
5. Put live data in a dark "screen" with the fixed screen palette.
6. Keep body copy in `--ink` / `--ink-2` at 13.5px or larger; keep the tactical flavour
   in the labels.

### Don't

- Don't make paragraphs violet or semi-transparent: use the ink tokens.
- Don't round cards into pills or use soft 16px+ radii; this is precise, not bubbly.
- Don't add colours beyond the three brand hues (plus instrument cyan on screens).
- Don't put glass on a flat background, or stack glass on glass more than once.
- Don't animate everything at once: one ambient loop per area is plenty.
- Don't fake data that could mislead (grid references and IDs are decorative and clearly so;
  numbers like project counts are real).
