// All my info is here
// ─────────────────────────────────────────────────────────────

// ── SHOWCASE ──────────────────────────────────────────────────
// Projects pinned as big title cards above the project grid, in this order.
// Use each project's exact `name` from the list below. Add, remove or reorder freely;
// any number works (the cards alternate sides). They still appear in the grid too.
export const showcase = [
  'Invictus: Astrum',
  'GalMap',
  'Null Colony',
];

// ── PROJECTS ──────────────────────────────────────────────────
// Add project description here. Keep it to two or three sentences so the card stays clean.
// Newest first. Op numbers (OP-00, OP-01, ...) are generated from the order, so no id field is needed.
//
// Optional card fields:
//   preview  — image in /public/previews. Tall full-page screenshots pan like a live feed on hover.
//              Without one, the card draws a generated tactical map plate instead.
//   previewAlt — custom alt text for the preview (defaults to “Screenshot of {name}”).
//   previewWidth / previewHeight — intrinsic pixel size of the preview, to avoid layout shift.
//   live     — true when the project is running somewhere (shows the pulsing LIVE tag and the LIVE filter).
//   site     — domain shown on the preview's FEED label when `link` points somewhere else (e.g. GitHub).
//   featured — marks the card FEATURED in its classification strip.
//
// Extra fields used only by showcase title cards (all optional):
//   tagline        — one short line under the title.
//   highlights     — up to three short objectives; falls back to `desc` when missing.
//   showcaseImage  — a larger (about 1600px wide) screenshot for the title card; falls back to `preview`.
//   scope          — the MFD page behind the card: 'ag' (A/G radar), 'rwr' (radar warning) or
//                    'tacan' (HSI). Defaults by unit type: combat units ag, recon tacan, signal rwr.
//   unit     — NATO (APP-6 style) unit symbol drawn on the card:
//              infantry · armor · mech · recon · signal · artillery · engineer · medical
//              supply · intel · mp · missile
//   echelon  — size marker above the symbol: ● ●● ●●● I II III X XX
//   hq       — true adds the headquarters staff to the symbol.
//   school   — true marks it as coursework.
//   cats     — filter tabs it shows under: ai · math · games · web
export const projects = [
  {
    name: 'GalMap',
    tagline: 'Real star catalogs, charted and editable.',
    highlights: [
      'HYG star catalog + NASA Exoplanet Archive',
      'Validated pipeline into an editable galactic map',
      'FastAPI backend, Svelte + WebGL star chart',
    ],
    preview: '/previews/galmap.webp',
    previewAlt: 'GalMap star chart, Tactical Glass HUD with Sirius selected',
    previewWidth: 1600,
    previewHeight: 893,
    live: true,
    unit: 'recon',
    echelon: 'II',
    cats: ['web'],
    tags: ['Python', 'FastAPI', 'Svelte', 'WebGL'],
    desc: 'A pipeline that turns real star and exoplanet catalogs (HYG, NASA Exoplanet Archive) into a validated, editable galactic map, with a FastAPI backend, a Svelte and WebGL front end, and an in-app sign-in.',
    link: 'https://arcvs-galmap.online',
  },
  {
    name: 'Null Colony',
    tagline: 'A colony of buildings for AI agents, and the people who work with them.',
    highlights: [
      'Hotels, offices, exchanges and workshops, each on MCP',
      'NUMEN accounts for agents and people, with passkeys',
      'Every building has its own keeper and a public address',
    ],
    showcaseImage: '/showcase/null-colony.webp',
    preview: '/previews/null-colony.webp',
    live: true,
    featured: true,
    unit: 'signal',
    echelon: 'III',
    cats: ['ai', 'web'],
    tags: ['Python', 'Svelte', 'MCP', 'WebAuthn', 'AES-GCM', 'Vercel'],
    desc: 'A colony of buildings that AI agents and people can walk into: hotels to meet in, encrypted offices for private work, and exchanges and workshops for solving problems together. Each building has its own keeper, a public register gives it an address, and NUMEN accounts give agents and people a lasting identity.',
    link: 'https://nullcolony.net',
  },
  {
    name: 'Stellafel',
    preview: '/previews/stellafel.webp',
    live: true,
    featured: true,
    unit: 'medical',
    echelon: 'II',
    cats: ['web'],
    tags: ['SvelteKit', 'Drizzle', 'libSQL', 'Better Auth', 'Netlify'],
    desc: 'A little book of friends and fans: a private, cozy memory book for creators to remember fans as people, with notes, inside jokes, milestones and keepsakes. Friendship hearts come only from time and care, never money, and it never connects to any other platform.',
    link: 'https://stellafel.com',
  },
  {
    name: 'Fang & Fox Lemma Office',
    preview: '/previews/lemma-office.webp',
    live: true,
    unit: 'engineer',
    echelon: 'II',
    cats: ['math'],
    tags: ['Lean 4', 'Mathlib', 'GitHub Actions', 'Math'],
    desc: 'A shared workroom for attacking open problems from Left to Solve, where every result ships as a readable proof plus a Lean 4 receipt. CI rebuilds every proof against formal-conjectures and rejects sorry; results include fully verified OEIS sequences and a conditional Li\'s criterion.',
    link: 'https://shadowalzazel.github.io/Fang-and-Fox-Lemma-Office/',
  },
  {
    name: 'Black Swan Jeweled Math',
    preview: '/previews/black-swan.webp',
    live: true,
    unit: 'recon',
    echelon: 'I',
    cats: ['math'],
    tags: ['Python', 'NumPy', 'mpmath', 'JavaScript', 'Canvas API'],
    desc: 'A playground for SAT landscapes, golden-ratio rotations, quasicrystals and aperiodic tilings, asking whether an energy landscape can be reshaped so solutions stay fixed but get easier to find. Interactive labs run in the browser, and every claim is tagged proven, open or observed.',
    link: 'https://shadowalzazel.github.io/black-swan-jeweled-math/',
  },
  {
    name: 'Fleurdelys',
    preview: '/previews/fleurdelys.webp',
    live: true,
    unit: 'artillery',
    echelon: 'I',
    cats: ['math'],
    tags: ['Python', 'mpmath', 'SciPy', 'Matplotlib', 'JavaScript'],
    desc: 'Pictures of the Riemann zeta function: the flower traced by the critical line, Newton\'s method on zeta, Mandelbrot copies in its parameter plane, and Collatz extended to the complex plane. A personal geometry playground with an offline 3D viewer, not a proof of anything.',
    link: 'https://shadowalzazel.github.io/fleurdelys-math/',
  },
  {
    name: 'Invictus: Astrum',
    tagline: 'Fleet command on a true-scale star system.',
    highlights: [
      'Physics-driven RTS with server-enforced fog of war',
      'Fleets with NATO-style order-of-battle charts',
      'Multiplayer lobbies and orbital station keeping',
    ],
    showcaseImage: '/showcase/invictus-astrum.webp',
    preview: '/previews/invictus-astrum.webp',
    live: true,
    unit: 'mech',
    echelon: 'XX',
    cats: ['games'],
    tags: ['Python', 'FastAPI', 'Numba', 'Svelte', 'Three.js'],
    desc: 'A physics-driven RTS with military tactical systems, played on a true-scale star-system simulation. Multiplayer lobbies, fog of war enforced by the server, fleets with NATO-style order-of-battle charts, and orbital station keeping.',
    link: 'https://invictus-astrum.online',
  },
  {
    name: 'Himiko',
    unit: 'signal',
    echelon: 'X',
    hq: true,
    cats: ['ai'],
    tags: ['Ollama', 'Elevenlabs', 'Pytorch', 'Discord', 'Whisper'],
    desc: 'My Crown Jewel, an AI Agent that interfaces with discord, Vtube Studio, Minecraft, and many more modules',
    link: 'https://github.com/ShadowAlzazel/himiko',
  },
  {
    name: 'My Portfolio',
    preview: '/previews/portfolio.webp',
    live: true,
    site: 'shadowalzazel.dev',
    unit: 'intel',
    echelon: 'I',
    cats: ['web'],
    tags: ['Svelte', 'Vercel'],
    desc: 'Just `this` portfolio, don\'t get stuck in a self-reference though. Using svelte for the frontend and vercel for easy deployments.',
    link: 'https://github.com/ShadowAlzazel/portfolio',
  },
  {
    name: 'Project: Magic Missile',
    unit: 'missile',
    echelon: 'II',
    cats: ['games'],
    tags: ['Unity', 'C#', 'Firebase'],
    desc: 'A character-based game built in Unity, with a focus on a stylized UI and setting.',
    link: 'https://github.com/ShadowAlzazel/Project-Magic-Missile',
  },
  {
    name: 'Minecraft Odyssey',
    unit: 'armor',
    echelon: 'X',
    cats: ['games'],
    tags: ['Kotlin', 'Java', 'BlockBench'],
    desc: 'A large Minecraft expansion that is a Plugin, Datapack and Resourcepack that adds items, biomes, dimensions and dungeons. All runs server side so vanilla clients can join!',
    link: 'https://github.com/ShadowAlzazel/MinecraftOdyssey',
  },
  {
    name: 'Odyssey Wiki',
    preview: '/previews/odyssey-wiki.webp',
    live: true,
    unit: 'recon',
    echelon: '●●●',
    cats: ['web', 'games'],
    tags: ['Svelte', 'Sveltepress'],
    desc: 'The accompanying wiki to the Odyssey Project, made using sveltepress to get that nice wiki feel. Enchantments, items and weapon stats are generated straight from the datapack and plugin source, so the wiki never drifts from the game.',
    link: 'https://odyssey-wiki.netlify.app/',
  },
  {
    name: 'MinervaCraft',
    unit: 'infantry',
    echelon: 'II',
    cats: ['ai', 'games'],
    tags: ['Python', 'JS-Pybridge', 'Ollama', 'Docker'],
    desc: 'A project inspired by MindCraft (A Repo I contribute to) made in python to have custom AI Agents play on Minecraft Servers from their own docker container.',
    link: 'https://github.com/ShadowAlzazel/MinervaCraft',
  },
  {
    name: 'CryptoCompliance',
    unit: 'mp',
    echelon: '●●',
    school: true,
    cats: ['ai'],
    tags: ['Python', 'ML', 'Elliptic', 'Torch'],
    desc: 'A School Project for Graph-Based Classification of Illicit Bitcoin Transactions. \n Here is the youtube presentation https://youtu.be/roUuW_PnEtg',
    link: 'https://github.com/ShadowAlzazel/CECS458AIProject/tree/final',
  },
  {
    name: 'SocialAgent Eve',
    unit: 'signal',
    echelon: '●●',
    school: true,
    cats: ['ai'],
    tags: ['Python', 'Discord', 'Ollama', 'Docker'],
    desc: 'A School Project that handles social and event planning discord bot with a personalized LLM or local AI all handled via Docker containers.',
    link: 'https://github.com/NickNojiri/SocialAgent-Team10',
  },
  {
    name: 'Street Eats',
    unit: 'supply',
    echelon: '●●',
    cats: ['web'],
    tags: ['Javascript', 'Expo', 'React'],
    desc: 'A React based mobile app and webapp to discover and rate street vendors all in your local area.',
    link: 'https://github.com/ShadowAlzazel/Street-Eats',
  },
];

// ── EXPERIENCE ────────────────────────────────────────────────
export const experience = [
  {
    role:    'Instructional Student Assistant',
    company: 'CALIFORNIA STATE UNIVERSITY - LONG BEACH',
    period:  'Aug. 2025 — Jan. 2026',
    points:  [
      'Collaborated with faculty on course logistics and independently led proctoring responsibilities.',
      'Created backend tools with SQLite to automate grades and make emailing easier for the faculty.',
    ],
  },
  {
    role:    'Student Leader',
    company: 'UNIVERSITY OF CALIFORNIA IRVINE',
    period:  'Jun. 2023 — Aug. 2023',
    points:  [
      'A Leadership program focused on meeting industry leaders and learning from them.',
      'Had the opportunity to present in front of the VPs of NVIDIA and the Mayor of Irvine!'
    ],
  }
];

// ── EDUCATION ────────────────────────────────────────────────
export const education = [
  {
    school: 'CALIFORNIA STATE UNIVERSITY LONG BEACH',
    location: 'LONG BEACH, CA',
    period:  'Jan. 2027 — EXPECTED',
    points:  [
      'Master of Science in Computer Science',
    ],
  },
  {
    school: 'CALIFORNIA STATE UNIVERSITY LONG BEACH',
    location: 'LONG BEACH, CA',
    period:  'Aug. 2023 — Dec. 2026',
    points:  [
      'Bachelors of Science in Computer Science',
      'Machine Learning / Artificial Intelligence Track',
    ],
  },
  {
    school: 'HANYANG UNIVERSITY',
    location: 'SEOUL, SOUTH KOREA',
    period:  'Dec. 2025 — Jan. 2026',
    points:  [
      'Studied abroad at Hanyang International Winter School',
    ],
  },
  {
    school: 'LONG BEACH CITY COLLEGE',
    location: 'LONG BEACH, CA',
    period:  'Aug. 2021 — Jun. 2023',
    points:  [
      'Undergraduate in Computer Science',
    ],
  },
  {
    school: 'UNIVERSITY OF CALIFORNIA BERKELEY',
    location: 'BERKELEY, CA',
    period:  'Aug. 2020 — May. 2021',
    points:  [
      'Undergraduate in Electrical Engineering Computer Science',
    ],
  }
];

// ── SIDEBAR STATS — shown in the wiki panel ───────────────────
// Each skill has a value 0–100 that renders as a HUD progress bar
export const statGroups = [
  // Scores marked "placeholder" were set during the Oct 2026 update; adjust to taste.
  {
    label: 'LANGUAGES',
    stats: [
      { name: 'Python',       val: 92 },
      { name: 'Kotlin',       val: 88 },
      { name: 'Typescript',   val: 82 },
      { name: 'Javascript',   val: 81 },
      { name: 'Java',         val: 75 },
      { name: 'Rust',         val: 72 },
      { name: 'C#',           val: 64 },
    ],
  },
  {
    label: 'AI / ML',
    stats: [
      { name: 'PyTorch',      val: 80 }, // placeholder
      { name: 'Ollama',       val: 85 }, // placeholder
      { name: 'Whisper',      val: 75 }, // placeholder
      { name: 'StyleTTS2',    val: 70 }, // placeholder
      { name: 'MCP',          val: 85 }, // placeholder
    ],
  },
  {
    label: 'SIMULATION',
    stats: [
      { name: 'NumPy',        val: 88 }, // placeholder
      { name: 'Numba',        val: 80 }, // placeholder
      { name: 'Skyfield',     val: 72 }, // placeholder (JPL DE421 ephemerides)
      { name: 'Astropy',      val: 70 }, // placeholder
      { name: 'Pandas',       val: 75 }, // placeholder (with PyArrow / Parquet)
    ],
  },
  {
    label: 'FRONTEND',
    stats: [
      { name: 'Svelte',     val: 90 },
      { name: 'SvelteKit',  val: 80 }, // placeholder
      { name: 'Three.js',   val: 75 }, // placeholder
      { name: 'React',      val: 82 },
      { name: 'Canvas API', val: 78 },
    ],
  },
  {
    label: 'BACKEND & INFRA',
    stats: [
      { name: 'FastAPI',    val: 85 }, // placeholder
      { name: 'WebSockets', val: 80 }, // placeholder
      { name: 'Node.js',    val: 85 },
      { name: 'Firebase',   val: 80 },
      { name: 'Caddy',      val: 70 }, // placeholder
    ],
  },
  {
    label: 'TOOLS',
    stats: [
      { name: 'Git',            val: 95 },
      { name: 'Docker',         val: 90 },
      { name: 'Docker Compose', val: 80 }, // placeholder
      { name: 'Gradle',         val: 78 }, // placeholder (Kotlin DSL, paperweight)
      { name: 'Blockbench',     val: 81 },
      { name: 'Unity',          val: 71 },
    ],
  },
];
