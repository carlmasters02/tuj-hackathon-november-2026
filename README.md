<p align="center"><img src="apps/web/src/assets/logo.png" alt="Humagination" width="460"></p>

# Humagination

**Learn and create with your own mind — checked by code, never by AI.**

> **Contributors and coding agents:** start with [`ARCHITECTURE.md`](ARCHITECTURE.md) for the single-file implementation map, security invariants, compatibility rules and common review pitfalls.

Humagination is a hackathon project on an *anti-AI* theme. It helps people stop leaning on AI chatbots, and it uses **zero AI itself**. Every feature is plain, deterministic code: parsers, equation solvers, regular expressions, hash chains, digital signatures and image maths. A script enforces this on every lint run.

The app has three tabs, plus a browser extension:

| Tab | What it does for the user |
|---|---|
| **Dashboard** | Your share of the thinking this week (your own minutes vs time on AI sites), Human Points and levels, streak, progress, and where you left off. |
| **Tutor** — Math, Code, Writing | Math (College Algebra, Precalculus, Calculus 1–3, Probability & Statistics), Code (Python, C, Java) and Writing (research papers, argumentative essays, poetry). It checks your work and says *where* and *what kind* of mistake you made. It never gives the answer. |
| **Portfolio** — Art, Words, Music | Share work, with likes and comments on everything. Work made in the app (the writing editor, the drawing studio with Digital Art and Pixel Art modes, the composer) is recorded event by event, and non-empty final work whose replay passes the checks gets the **creation-record seal**. Uploads and microphone recordings are welcome but never sealed. AI crawlers are refused, originals are encrypted, and every view is watermarked with the viewer's name. |
| **Reliance Tracker** — Chrome extension | Measures your active time on AI sites so the dashboard can compare it with time you spent thinking for yourself, and can ask you to try first before an AI site opens. |

Everyone signs in to **their own account** (email + password, optional Google). Published work is visible to other signed-in people; drafts, documents, progress and tracker data stay private to their owner.

---

## Contents
1. [Features in detail](#features-in-detail)
2. [Accounts, pages and the demo archive](#accounts-pages-and-the-demo-archive)
3. [How it's built](#how-its-built)
4. [Getting started](#getting-started)
5. [Security model](#security-model)
6. [How everything is verified](#how-everything-is-verified)
7. [Known limitations](#known-limitations)
8. [Demo script (3 minutes)](#demo-script-3-minutes)
9. [Contributing](#contributing)

---

## Features in detail

The **Tutor hub** (`/tutor`) shows Math, Code and Writing as three cards, each listing its courses or genres in order with your progress (problems solved, exercises completed, pieces in progress).

### 1. StepCheck — math tutor (`/tutor/math`)
Students solve a problem one step per line. Each line renders live as math (KaTeX).

- **The first wrong line turns red.** Lines after it grey out until it's fixed.
  - *Expressions* are equivalent if `simplify(a − b) = 0` (mathjs), or, as a fallback, if they agree numerically at 8 seeded random points.
  - *Equations* are equivalent if they have the same real solution set (nerdamer, with every root checked by plugging it back in).
- **Finishing requires the right final form:** `x` isolated, fully expanded, factored, a fraction in lowest terms, an exact value like `x = 2 + sqrt(3)`, `+ C` on an antiderivative, and so on.
- **Problem types beyond algebra:**
  - *Derivatives* (Calc 1) and *partial derivatives* (Calc 3, other letters held constant): every line must equal the derivative.
  - *Antiderivatives* (Calc 2): every line must differentiate back to the integrand.
  - *Values* (definite and double integrals, series, probability, statistics, trig values): every line must equal the answer, which stays on the server.
  - Students can type `ln`, `log(x, 2)`, `e^x`, `sin`, `sqrt`, `n!`, `C(n, k)` and `P(n, k)`.
- **Tiered hints, all hand-written rules:**
  1. Tier 1 names the line.
  2. Tier 2 names the mistake: sign error, operation on only one side, partial distribution, dividing only one term, or arithmetic slip.
  3. Tier 3 points at the exact term.

  Each tier unlocks only after another failed attempt. Each rule rebuilds what the line *would* be if the student had made that mistake, and checks whether that matches.
- **397 problems across 72 units and Extra practice:** College Algebra, Precalculus, Calculus 1–3, and Probability & Statistics each map twelve substantive units across a 15-week semester with course outcomes, teaching summaries and unit-level objectives. Every unit includes at least four new interactive examples—at least 48 per course—for 338 new problems in total, and the original 59 exercises remain under Extra practice so old links and progress continue to work. Semester content lives in `packages/shared/courses/math/`; legacy problems live in `packages/shared/problems/math/`; tests solve every problem from its server-side answer. These are guided course pathways, not claims of college credit or replacements for a school's instruction and assessment.
- Checking runs **on the server**, so the answer never reaches the browser.

### 2. Code Dojo — Python, C, Java (`/tutor/code`)
- **36 exercises:** 12 per language, on the *same concept ladder* with the *same tests*, so students can compare languages. The ladder: I/O → conditionals → loops → functions → arrays → strings → structs/classes → recursion → pointers (C) / interfaces (Java) → three mini projects (grade calculator, text statistics, bank account).
- **Run:** Python runs instantly in the browser with Pyodide (5 s timeout, no network). C and Java run on the server against the example tests.
- **Submit:** always graded **on the server** against hidden tests too, so completions and points can't be faked. Hidden tests report only a pass count. Visible tests show a line diff.
- **Error Explainer:** 30 hand-written rules per language turn compiler and runtime errors into plain English, with a "where to look" pointer, and highlight the reported line. C also has **Check memory** (AddressSanitizer + UBSan, Judge0 only).
- Required and forbidden code patterns, for example "no loops" in the recursion exercise, or "don't use `gets()`".
- Hints unlock after 2, 4 and 6 failed submissions. **There is no "show solution" button.**
- **Rosetta view:** after solving an exercise, compare *your own* solutions to it across languages.

### 3. RedPen — writing coach (inside the editor)
Flags passive voice, filler and weasel words, hedges and intensifiers, sentences over 30 words, repeated words, clichés, complex words, possibly insensitive wording and wordy phrases. It also shows Flesch reading-ease and grade-level scores. Each flag explains *why* it matters and gives a generic example. **RedPen never rewrites text and offers no one-click fixes.**

**Genre coach** (Tutor → Writing). Pieces started from a genre get a checklist beside the editor. Like RedPen, it only reports what it sees:
- *Research papers:* states a question; in-text citations like (Author, 2020) or [1]; paragraphs with figures or findings that cite nothing; a References / Works Cited list; first-person opinion in findings.
- *Argumentative essays:* a position in the first paragraph; intro, body and conclusion; evidence in the body paragraphs; a counterargument that gets answered; a concluding paragraph.
- *Poetry:* lines and stanzas, syllables per line, the rhyme scheme (ABAB, AABB…), abstract emotion words, and very long lines. Prose-only RedPen rules are hidden for poems.

### 4. Written Here — authentic editor + certificates (`/write`, `/verify`)
1. Every edit (insert, delete, paste, cut, undo, redo, focus, blur) becomes an event in a **SHA-256 hash chain**. Events go to the server every 2 seconds.
2. For each batch, the server recomputes the chain, **replays the edits onto its own copy of the text**, checks it matches the editor exactly, and records the **server receipt time**. That makes a log fabricated offline easy to spot.
3. Pastes from outside the document that are longer than 40 characters are allowed, but they're highlighted and count against authenticity.
4. **Finalize** replays the whole log from an empty page and computes:
   - the % of the final text typed here
   - external pastes
   - typing speed, flagging more than 120 wpm sustained over a minute
   - "injection bursts": text that appears instantly without a paste
   - the revision ratio (near-zero revisions suggests transcription)
   - whether the client timeline is consistent with the server's clock

   The displayed verdict for a passing creation record is **Creation record verified**. Legacy values such as **Mostly Human** and **Unverified** remain for compatible certificate verification.
5. The server signs a certificate with **Ed25519**. Its public page shows the verdict and statistics, re-checks the signature, chain and replay on every load, and includes a **replay player** (1×, 5×, 20×) that re-types the document. Pastes flash amber.
6. `/verify` lets anyone check pasted certificate JSON plus text **entirely in their browser**.

**Word-style writer.** The editor has page sheets with zoom, Letter/A4 sizes, margins, page numbers, MLA 9 and APA 7 templates, font/size/spacing controls, tables, checklists, links, headers, block quotes, find & replace, an outline and a version-history slider. Citation sources produce APA or MLA in-text labels and a sorted References / Works Cited section. Comments are private, while footnotes appear in an on-screen Notes section. Word export includes real footnotes, tables, references, headers/footers and page numbers; Print / Save as PDF uses the chosen page setup.

Formatting-only changes are saved without inventing typing events: their content must still project to the exact replayed server text. Finalization also preserves a sanitized rich-document snapshot with frozen citation labels, page setup and sources. Comment marks and private metadata are removed, and the snapshot's plain-text projection must equal the signed replay. Published writing renders that snapshot inside the viewer watermark; older certificates retain their plain-text replay.

### 5. Reliance Tracker — Chrome extension (`apps/extension`) + dashboard (`/dashboard`)
- Counts **active** time only: an AI site's tab is focused, its window is focused, and the user isn't idle. The extension tracks 13 sites (ChatGPT, Claude, Gemini, Copilot, Perplexity…) plus any custom domains you add.
- **Privacy:** it stores and sends only `{date, domain, seconds}`. It never sees URLs, page content, prompts or keystrokes. The popup shows the exact JSON it will send.
- **Think First mode** (optional): before an AI site opens, it shows a "write your own attempt first" page with a 2-minute timer and links to non-AI tools. You can always continue.
- **The dashboard** leads with your **share of the thinking** this week (your minutes vs minutes on AI sites), then the **Reliance Score** (`100 × AI ÷ (AI + human + 1)`, lower is better), a streak, **Human Points** (capped daily, with levels: Spark, Glow, Lamp, Lantern, Beacon, Lighthouse, and a breakdown of where they came from), a day-by-day chart, a per-site breakdown, Tutor and Portfolio progress, and "pick up where you left off".
- **Weekly leaderboard:** opt-in only, with friends by username invite, and labelled *"Self-reported via extension — for motivation, not proof."*

### 6. Portfolio (`/portfolio`): Art, Words, Music
Tutor → **Writing** is for drafting and coaching; Portfolio → **Words** is only for finished prose and poetry, with authors, likes, comments and certificates. Coaching controls never appear in the portfolio.

Every work has **likes and comments**. **Only work with a verified creation record gets the creation-record seal**: the app holds an intact event log, its server replay matches the non-empty final work, and its receipt timing and plausibility checks pass:

| Section | Sealed when… | Uploads |
|---|---|---|
| **Words** | made in the editor with a **verified creation record** (see section 4) | — |
| **Art** | drawn in the **drawing studio** (`/portfolio/art/studio`) | allowed, never sealed |
| **Music** | composed in the **composer** (`/portfolio/music/composer`) | allowed (MP3/OGG/WAV), never sealed |

The **Portfolio hub** (`/portfolio`) shows Art, Words and Music as three horizontal cards with hand-drawn illustrations, plus a link to upload finished work and a short explanation of the seal. Each section page lists published work; **Art** has a searchable discovery wall (search by title or artist, filter by *studio verified* / *not studio verified*).

**Drawing studio** (`/portfolio/art/studio`). The hub offers two ways to start: **Digital Art** and **Pixel Art** (which opens straight into pixel mode). Both use the same canvas, recorder and certificate.

| Mode | Tools |
|---|---|
| **Digital art** | Pen (B), Marker (M), Eraser (E), **Line** (L), **Box** (R), **Oval** (O) and an **eyedropper** (I). Brush size is a 1–80 px slider (`[` and `]` step it). Holding **Shift** keeps lines at 45° and makes squares and circles. A row of recent colours appears beside the 14-colour palette and the custom colour mixer. |
| **Pixel art** | Pixel brush (P) and pixel eraser (E) on a grid of **10, 15, 20 or 30 px** cells (120 × 90 down to 40 × 30). A toggleable grid overlay, and **Mirror left ↔ right** for symmetric sprites. Fast drags fill every cell in between, so lines have no gaps. The grid is an editor overlay only; it never appears in the published image. |

Undo (Ctrl+Z) and *Clear the page* work in both modes, and a piece can mix freehand strokes, shapes and pixels. Shapes are recorded as two-point strokes and pixels as the top-left corner of each painted cell. One shared function, `strokeShape()` in `packages/shared/src/creation.ts`, turns every stroke into geometry for **both** the browser canvas and the server's PNG render, so the certified image can't drift from what the artist saw. The server rejects shapes with the wrong number of points and pixels that are off the grid, outside the canvas or an unsupported size.

**Composer** (`/portfolio/music/composer`): a 16-step × 12-note sequencer over two octaves of C major with tempo control and playback.

**Microphone recorder** (`/portfolio/music/record`). Records from your microphone in the browser, converts it locally to canonical PCM WAV, and lets you preview it before publishing. Nothing leaves the tab until you choose to publish. Microphone access is allowed **only on this page** (`Permissions-Policy: microphone=(self)` here, `microphone=()` everywhere else). Recordings are published as uploads: welcome, playable through signed links, but never sealed.

**How the studio and composer are recorded.** These use the same protocol as the writing editor. Every stroke, undo and clear (studio) or note placed and removed (composer) is an event in a **SHA-256 hash chain**, sent every 2 seconds and stamped with the server's receipt time. **Finish** replays the whole log on the server, recomputes the chain and the stats, and signs an **Ed25519 certificate**:
- Studio art is **rendered by the server from the strokes**, so the published image is exactly what the log describes. It then goes through the art pipeline below.
- For studio art and composer music, a non-empty final replay and no integrity, plausibility or timing flags are enough; there is **no minimum stroke/note count or active-time requirement**. Counts and duration remain visible as context. Flags include strokes laid down faster than a hand can move, edits faster than a person can click, and a client timeline that disagrees with the server's clock.
- The certificate page re-verifies the signature, chain and replay on every load, and plays the piece back: a stroke-by-stroke redraw, or the score played and re-written note by note.

**Art pipeline (uploads and studio pieces):**
  1. The file type is checked by its bytes, not its name.
  2. The image is re-encoded, which strips EXIF and GPS data and anything hidden in the file.
  3. A SHA-256 and a hand-written **perceptual hash (dHash)** block re-uploads of someone else's work.
  4. An **invisible, HMAC-signed ownership watermark** is hidden in the image's pixels.
  5. The original is **encrypted** and never served.
- **Viewing:** images are served only to logged-in users through 5-minute signed links tied to that viewer. Each copy is stamped with the **viewer's username and date** in a near-invisible pattern, so leaks are traceable. Images are drawn on a canvas with right-click and drag disabled.
- **AI crawlers** (GPTBot, ClaudeBot, CCBot, Google-Extended and ~25 more) get **403 Forbidden**. Portfolio responses also send `robots.txt` rules, `X-Robots-Tag: noai, noimageai`, a `noai` meta tag and `tdm-reservation: 1`. Old `/gallery` links redirect to `/portfolio`.
- **Social:** profiles (`/u/<username>`), follow, like, comment, report. Comment times are shown in the viewer's own time zone. Owners can unpublish or delete at any time, which deletes the files.

---

## Accounts, pages and the demo archive

- **Real accounts.** Sign up with email, username and password (≥ 12 characters, common passwords rejected), or with Google when enabled. Each person has their own dashboard, drafts, documents, progress, points and portfolio. Signed-out visitors can read the homepage, the developers page, the legal pages and `/verify`; everything else asks them to log in. Login and sign-up errors are deliberately generic so the site doesn't reveal which emails have accounts (`HM_DETAILED_AUTH_ERRORS=false`).
- **Homepage** (`/`): the pitch, a call to action (*Go to your dashboard* when signed in, *Start creating* otherwise), *Verify a certificate*, six feature cards and an honest "what we promise — and what we don't" panel. The installable web app also opens here.
- **About the developers** (`/about/developers`): the four-person team with photos, roles, bios and links to LinkedIn, GitHub and personal sites. Profiles live in `apps/web/src/lib/siteInformation.ts`.
- **Legal pages** (`/legal/…`): Terms of Use, Privacy Policy, Cookie Policy, Accessibility and Copyright & Content, linked from every page's footer.
- **The demo archive.** During early testing the site ran in demo mode, where every visitor shared one `@demo` account. Real logins replaced that on 22 November 2026. Everything made in demo mode (14 published pieces, drafts, documents and certificates) **stays in the `@demo` account as an archive** until it is reassigned to the people who made it. The app refuses to delete that account, and a full backup was taken and checked byte for byte before the switch.

---

## Brand & theme

The whole UI takes its colors from the logo: soft **parchment** backgrounds, **navy** text and primary buttons, and the bulb's **sun yellow** and **orange** for happy accents (highlights, active nav, focus rings, chart bars).

| Token | Hex | Used for |
|---|---|---|
| `canvas` | `#F7F0E1` | Parchment page background (with a faint paper grain) |
| `surface` / `muted` / `line` | `#FFFBF2` / `#F1E7D2` / `#E5D8BC` | Cream cards and inputs, hover fills, borders |
| `fg` (navy) | `#1B2B5E` | Body text, headings, primary buttons |
| `fg-dim` / `fg-faint` | `#48537A` / `#646985` | Secondary text / captions |
| `sun` / `sun-soft` | `#FBCB3D` / `#FDF1C7` | Highlighter accents, active nav, focus rings |
| `flame` | `#FF9F1C` | AI minutes in charts, paste highlights |
| `redpen` / `ok` / `warn` | `#C0392B` / `#2A7247` / `#9A5A00` | Errors and RedPen, success, warnings |

All text colors meet WCAG AA contrast (≥ 4.5:1) on both parchment and cream. Tokens live in `apps/web/src/app/globals.css`, and the extension mirrors them in `apps/extension/src/ui.css`.

**Type:**
- **Source Sans 3** for UI body text and **Playfair Display** for application/display headings, both self-hosted from pinned OFL-1.1 Fontsource packages because the CSP allows same-origin fonts only.
- A book serif for long-form writing: the editor, the replay player and published pieces. Writer and publication font choices stay independent of the application display font, including the existing Bricolage option.

**Logo and app icons** are generated from one source file, `apps/web/brand/humagination-logo.png`, by `pnpm --filter web brand`. The script turns the white background into transparency without white halos.

| Asset | What it is |
|---|---|
| `src/assets/logo.png` | Full logo for the header |
| `src/app/icon.png` | Favicon: light bulb only |
| `src/app/apple-icon.png` | iPhone home-screen icon: bulb on parchment |
| `public/icons/icon-*.png`, `public/icons/maskable-*.png` | Android / PWA icons, declared in `src/app/manifest.ts` |
| `apps/extension/public/icon*.png` | Chrome toolbar icons |

On phones the app icon is **just the light bulb**.

---

## How it's built

```mermaid
flowchart LR
  subgraph Browser
    UI[Next.js pages]
    PY[Pyodide worker<br/>Python Run only]
    RP[RedPen worker]
    ED[TipTap editor<br/>provenance recorder]
  end
  EXT[Chrome extension<br/>date → domain → seconds]
  subgraph Server["Next.js route handlers"]
    MW[middleware: CSP, headers,<br/>AI-crawler 403, session refresh]
    API[zod-validated APIs<br/>origin check · rate limits · auth]
    SR[service-role client<br/>tamper-sensitive writes]
  end
  subgraph Supabase
    AUTH[Auth]
    PG[(Postgres + Row Level Security)]
    ST[(Private storage buckets)]
  end
  RUN[Piston / Judge0 sandbox<br/>private network]
  UI --> MW --> API
  ED -- events every 2 s --> API
  EXT -- token, daily totals --> API
  API --> AUTH
  API -- user's JWT --> PG
  API --> SR --> PG
  SR --> ST
  API -- run / submit --> RUN
```

**Stack:**
- **Web app:** Next.js 15 (App Router) + TypeScript + Tailwind v4
- **Backend:** Supabase (Postgres, Auth, Storage)
- **Editors and rendering:** TipTap (writing), CodeMirror 6 (code), KaTeX (math)
- **Deterministic engines:** mathjs + nerdamer, retext + write-good, Pyodide
- **Crypto and images:** @noble/ed25519 + @noble/hashes, sharp
- **Validation:** zod everywhere
- **Tooling:** Vitest, ESLint, pnpm workspaces

### Repository layout
```
apps/
  web/              Next.js app — pages in src/app, API route handlers in src/app/api,
                    server-only helpers in src/lib (auth, crypto, rate limits, storage, runners)
    brand/          source logo; scripts/brand-assets.mjs generates all logos & icons from it
    test/           e2e-live.ts (full user journey), e2e-accounts.ts (two accounts), unit tests
  extension/        Chrome Manifest V3 extension (Vite build → apps/extension/dist)
    test/           accounting unit tests, e2e-browser.mjs (real Chromium run)
packages/
  shared/           Pure, unit-tested logic used by browser and server:
                    provenance/ (hash chain, replay, stats) · math/ (checker + hint rules)
                    code/ (grading, error rules, exercises) · gallery/ (dHash, watermark, signed URLs)
                    redpen · scoring · certificate · ratelimit · passwords · aiDomains · crawlers
    courses/math/   six 12-unit semester pathways (College Algebra → Probability & Statistics)
    problems/       math/*.json (legacy "Extra practice" sets) and code/<lang>/*.json (36 exercises)
supabase/
  migrations/       Schema, Row Level Security policies, storage buckets, RPC functions
infra/
  piston/           Default code sandbox (docker compose, bound to 127.0.0.1)
  judge0/           Alternative code sandbox (Judge0 CE)
scripts/            no-ai-check, service-role leak check, key generator, exercise generator
artDetector.ts      unwired prototype from a teammate's PR; not imported by the app (see Known limitations)
DECISIONS.md        Every judgement call made where the spec was ambiguous
```

---

## Getting started

**You need:** Node 20+, pnpm 9, Docker (for the code sandbox), and a Supabase project (hosted, or local with the Supabase CLI).

```bash
git clone https://github.com/carlmasters02/tuj-hackathon-november-2026.git
cd tuj-hackathon-november-2026
pnpm install                              # also copies the Pyodide runtime into apps/web/public

# writes apps/web/.env.local with fresh secrets (never printed) + your project's public URL/key
node scripts/setup-env.mjs --url https://<ref>.supabase.co --anon <publishable-key>
# then paste SUPABASE_SERVICE_ROLE_KEY (Supabase → Project Settings → API keys → secret) into it
```

**Database.**
1. Apply the ordered files in `supabase/migrations/`, either with `supabase db push` or by pasting them into the SQL editor. When creating the project, turn **"Grant API access to new tables automatically" off** and **"Enable RLS on new tables automatically" on**. Migration 4 then grants each role exactly the access it needs.
2. In the Supabase dashboard (these settings can't be set from SQL):
   - Authentication → Email: turn **Confirm email** on, set minimum password length to **12**, and turn **Leaked password protection** on. (For a live demo or for running the E2E suites, Confirm email can stay **off** so new accounts are usable immediately; Supabase's built-in mailer is heavily rate-limited, so confirmation needs a real SMTP provider.)
   - Authentication → URL configuration: set the Site URL to your production URL, and add `http://localhost:3000/auth/callback` plus `https://<your-domain>/auth/callback` to the redirect URLs.
3. **Google sign-in** (optional):
   1. In Google Cloud Console → APIs & Services, set up the OAuth consent screen as **External**.
   2. Go to Credentials → OAuth client ID → **Web application**. Add the redirect URI `https://<ref>.supabase.co/auth/v1/callback`.
   3. Paste the client ID and secret into Supabase → Authentication → Providers → **Google**.
   4. New Google users pick a username once, on `/welcome`.

**Code sandbox** (needed for Code Dojo submissions):
```bash
cd infra/piston
# once: pin the privileged image by digest (git-ignored .env); repeat only to upgrade on purpose
echo "PISTON_IMAGE_DIGEST=$(docker buildx imagetools inspect ghcr.io/engineer-man/piston:latest --format '{{.Manifest.Digest}}')" > .env
docker compose up -d && ./install-runtimes.sh   # Python 3.12, GCC 10.2, Java 15
```

**Demo mode (local testing only; production runs with real logins):** set `HM_DEMO_MODE=true` to skip login. Every visitor is signed in to one shared, pre-confirmed `demo` account, and a yellow banner says so. Sessions, row-level security and rate limits still apply. It needs **"Enable magic links and email OTP"** left on in Supabase, because the server mints a one-time token for the sign-in. Turn it **off** before real users sign up.

**Run it:**
```bash
pnpm seed     # optional demo data: users alice@example.com / bob@example.com, a certificate, two artworks
pnpm dev      # http://localhost:3000
```

**Extension:**
1. Run `pnpm --filter extension build`.
2. Open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick `apps/extension/dist`.
3. In the web app, go to **Settings → Extension tokens** and create a token.
4. Paste the token into the extension's Options page.

### Commands
| Command | Purpose |
|---|---|
| `pnpm dev` | Start the web app |
| `pnpm lint` | AI-free check → service-role leak check → ESLint → typecheck all packages |
| `pnpm test` | All unit and integration tests (Vitest) |
| `pnpm e2e:live <url>` | Full end-to-end test of a **deployed** site from the user's side (100 checks). It signs up a throwaway account, uses every feature, then deletes the account. Needs "Confirm email" off. |
| `pnpm e2e:accounts <url>` | Two-account test (33 checks): two made-up people sign up, log out and back in, and try to read, change, finish, rename and delete each other's work. Both accounts are deleted afterwards. |
| `pnpm e2e:browser <url>` | Builds the extension and drives it in headless Chromium against a running server (19 checks). Defaults to `http://localhost:3000`. |
| `pnpm test:authz` | Database permission tests against your real Supabase project |
| `pnpm build` | Production build of every package |
| `pnpm gen:keys` | Generate the app secrets |
| `pnpm gen:exercises` | Regenerate the 36 exercise files from `scripts/gen-exercises.mjs` |
| `pnpm gen:types` | Generate database types (needs the Supabase CLI and `SUPABASE_PROJECT_REF`) |
| `pnpm seed` | Load demo data |
| `node scripts/setup-env.mjs` | Create `apps/web/.env.local` with freshly generated secrets |
| `pnpm --filter web brand` | Regenerate the logo, favicon, iPhone/Android and extension icons from `apps/web/brand/humagination-logo.png` |

### Environment variables
All are listed in `.env.example`.

- **Browser-safe:** `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are the only ones the browser may see.
- **Server-only Supabase key:** `SUPABASE_SERVICE_ROLE_KEY` must stay on the server.
- **App secrets** (from `pnpm gen:keys`):
  - `HM_MASTER_KEY` encrypts data at rest.
  - `HM_SIGNING_KEY` signs certificates.
  - `HM_MEDIA_HMAC_KEY` signs media links.
  - `HM_EXT_TOKEN_PEPPER` hashes extension tokens.
  - `HM_WATERMARK_KEY` authenticates the image watermark.
- **Code sandbox:** `CODE_RUNNER`, `PISTON_URL`, `JUDGE0_URL`, `JUDGE0_AUTH_TOKEN`.

---

## Security model

| Concern | What we do |
|---|---|
| **No AI anywhere** | `scripts/no-ai-check.mjs` fails the build if any AI SDK, ML library or model-API hostname appears in a `package.json`, the lockfile (including packages installed indirectly) or source code. |
| **Accounts** | Supabase Auth: email + password (with confirmation) or **Sign in with Google**. Google uses PKCE, the verifier is kept in an httpOnly cookie, and redirects can only go to our own Supabase project and same-site paths. Passwords are ≥ 12 characters, checked against the 10,000 most common passwords (in browser and on server) and Supabase's leaked-password check. 10 failed logins lock the account for 15 minutes. |
| **Who can see what** | **Row Level Security on every table, deny by default**, plus **explicit, least-privilege table grants** (migration 4): signed-out visitors can't even query private tables, and storage paths, file hashes and token hashes are hidden column by column. Users read only their own rows. The only public data is published gallery works, public profiles, certificates and opted-in leaderboard rows. |
| **Anti-tampering** | Provenance logs, certificates, points, tracker data and tutor progress **can't be written by clients at all**. Only server routes write them, after checking the user. |
| **Secret keys** | The service-role key is server-only. `scripts/no-service-role-in-client.mjs` fails the build if it shows up in browser code, the extension or a built bundle. |
| **Requests** | Every input is validated with zod and size-capped. State-changing requests must come from our own origin (CSRF). Rate limits: login 5/min, signup 3/min, uploads 10/min, API 120/min, media 60/min, code 20/min. They're stored in Postgres (`hm_take_token`), so every serverless instance shares them; keys are hashed, so no raw IPs or emails are stored. |
| **Browser hardening** | Nonce-based Content-Security-Policy with no inline scripts. Pyodide's `wasm-unsafe-eval` is allowed *only* in its own worker. Also `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, and HSTS in production. |
| **Data at rest** | Drafts, originals and saved solutions are encrypted with AES-256-GCM (random IV per value, each ciphertext bound to its row). Storage buckets are all private. |
| **Uploads** | File type is detected by magic bytes; images ≤ 15 MB, audio ≤ 25 MB. Images are re-encoded to strip metadata and hidden payloads. |
| **Extension** | Uses a revocable token stored only as a salted hash, which can reach one endpoint only. |
| **Code sandbox** | Never reachable from the browser, and only on localhost or a private network. No network inside the sandbox. Limits: CPU 2 s (Java 4 s), memory 128 MB (Java 256 MB), output 64 KB, source 20 KB. |

---

## How everything is verified

### Automated checks (run them yourself)
```
$ pnpm lint
✓ no-ai-check passed — Verified AI-free.
✓ service-role key is not referenced by any client-side code.
  eslint ✓   typecheck: shared ✓  extension ✓  web ✓

$ pnpm test
 Test Files  22 passed (22)
      Tests  591 passed (591)
```

On top of the unit tests, three end-to-end suites run against a real server and database. They were last run against production (humagination.vercel.app) on 22 November 2026 with real logins on:

| Suite | Result | What it proves |
|---|---|---|
| `pnpm e2e:live` | **100 / 100** | The whole product from a user's side: sign-up rules (common passwords and duplicate usernames rejected), login, StepCheck across all six courses, Code Dojo, the editor and its certificate, uploads (re-encoded, hashed, watermarked and encrypted; a non-image disguised as a PNG is rejected by its bytes), signed watermarked previews, AI crawlers refused with 403, the microphone recorder's WAV pipeline and permission headers, the drawing studio (freehand, all three shape tools and pixel cells) and composer, rejection of tampered chains, sequence gaps and off-grid pixels, signed certificates that re-verify publicly, likes, comments, extension tokens and tracker ingest, and account deletion. |
| `pnpm e2e:accounts` | **33 / 33** | Demo sign-in is off, signed-out visitors are sent to `/login`, logout and login work, wrong passwords are refused. Ben can't open, edit, finish, rename or delete Ana's drafts, documents or portfolio pieces, but can like and comment on her published work; her certificate names her as the author; deleted accounts can't log in. |
| `pnpm e2e:browser` | **19 / 19** | The real extension loaded in Chromium: it installs with only `alarms`, `idle`, `storage` and `tabs` permissions and sets its alarms. Options rejects malformed tokens and saves the server origin; the popup toggles Think First. Think First intercepts ChatGPT and keeps only the hostname; *Continue anyway* is counted and allows the site for 20 minutes. Active time is credited in 15-second ticks; no URLs, paths or queries are stored; the popup shows the exact JSON, and sync is accepted by the server. |

A crawl of all 36 pages of the live site as a made-up user also checked every page for HTTP errors, React and console errors, broken images and horizontal overflow. It found and fixed one hydration error (comment times formatted differently on the server and in the browser).

| What | How it's proven | Where |
|---|---|---|
| The AI-free check really works | Adding `openai` to a `package.json`, or calling an AI API in code, makes it exit 1 (checked by hand) | `scripts/no-ai-check.mjs` |
| Math checking | Every legacy and semester problem is solvable via its server-side answer. Six 12-unit curricula, unit objectives, unique ids and legacy links are validated; equivalence, solution sets, final forms, parse errors and all targeted hint rules are covered. | `packages/shared/test/math.test.ts`, `mathCourseContent.test.ts` |
| Typography compatibility | Local-only font assets, retained Bricolage writer option, and display fonts that cannot override MLA/APA/publication document typography | `apps/web/test/typography.test.ts` |
| Tamper detection | Editing one stored event, deleting or reordering events, or moving a log to another document all break the chain | `provenance.test.ts` |
| Replay & authenticity stats | Exact replay; typed text → verified creation record; external paste lowers the score; undo/redo of a paste stays a paste; injection bursts, superhuman speed, transcription and fake timelines are all flagged | `provenance.test.ts` |
| Certificates | Ed25519 sign/verify; any change to the certificate, or a different key, fails | `provenance.test.ts` |
| Drawing studio geometry | Shapes need exactly two points; pixels must be on the grid, inside the canvas and a supported size; shapes render as stroked paths and pixels as crisp filled cells; a mixed freehand + shape + pixel drawing certifies | `creation.test.ts` |
| Code exercises are correct | All 36 exercises pass with test-only reference solutions on real gcc, javac and python. Wrong answers fail the hidden tests; hidden test data never reaches the browser | `code.test.ts` |
| Error explainer | 30 rules per language; sample outputs map to the expected rule and line number, including **real** gcc/javac/python error output | `code.test.ts` |
| Code sandbox (live) | All 36 reference solutions graded through the real Piston adapter: **36/36 passed**. Compile errors, segfaults, Java exceptions, Python errors and timeouts were all explained correctly | `packages/shared/test/piston/harness.ts` |
| Output comparison, rate limits | Whitespace normalization, diffs, 20 runs/min and 5 concurrent per user, login/token-bucket behaviour | `code.test.ts`, `ratelimit.test.ts` |
| Gallery primitives | dHash similarity, watermark round-trip (survives 10 % random pixel noise, rejects wrong keys), signed links expire and are viewer-bound | `gallery.test.ts` |
| Scoring | Reliance score, points and bonuses, daily cap, streak rules | `scoring.test.ts` |
| RedPen & passwords | Expected rules fire, flags never contain replacement text, Flesch scores sensible; common/derived passwords rejected | `redpen.test.ts` |
| Extension | 15-second ticks, idle and sleep gaps capped, only date → domain → seconds stored | `apps/extension/test/accounting.test.ts` |
| Microphone recorder | WAV encoding is canonical and byte-exact; recorder lifecycle and limits | `apps/web/test/audio.test.ts`, `recorder.test.ts` |
| Site information | Unique legal routes, four keyed developer profiles, profile links are https only | `apps/web/test/siteInformation.test.ts` |
| Database permissions | Two real users: B can't read or change A's drafts, events, tracker data, progress or points; nobody can write tamper-sensitive tables; private buckets are closed; anonymous users see only public data | `apps/web/test/authz.test.ts` (`pnpm test:authz`, **needs a live Supabase project**) |

### Checked by hand against a production build
`next build` compiles every route. Against `next start`:
- Security headers and a per-request CSP nonce are present on every page.
- `curl -A GPTBot` and `curl -A ClaudeBot` get **403**.
- `robots.txt` blocks AI bots, and gallery pages send `X-Robots-Tag: noai, noimageai`.
- Cross-origin and no-origin POSTs get **403**.
- Signed-out API calls get **401**, and protected pages redirect to login.
- Repeated signups get **429**.
- The Pyodide worker is served with its own CSP.

### Not yet verified end-to-end
- Code Dojo **Submit** needs a hosted Piston or Judge0 sandbox; production has none yet, so Submit reports "unavailable" (the E2E accepts that) while Python **Run** works in the browser.
- The extension's server-permission prompt: headless Chrome can't click it, so `e2e:browser` loads a copy of the build that pre-grants localhost. Everything else is the shipped build.
- Judge0 configuration is provided but untested. It needs a cgroup v1 host, and our dev machine uses v2.

---

## Known limitations
- **Screenshots can only be deterred, not prevented.** The viewer watermark makes leaks *traceable*. The invisible ownership watermark survives exact copies but **not resizing or heavy re-compression**.
- **Tracker numbers are self-reported** by the user's own extension: good for motivation, not proof.
- **A certificate can't prove someone didn't copy by hand** from another screen. The revision and typing-rhythm stats help readers judge. Japanese and Chinese input methods insert whole phrases at once, so instant insertions are only flagged after 3 occurrences.
- **The code sandbox must stay on a private network**, ideally a dedicated VM: Piston and Judge0 run privileged, so a sandbox escape is root on that host. Judge0 needs cgroup v1. Piston works on cgroup v2 but can't do the C memory check.
- **Writer pagination:** on-screen pages are approximate and a single block taller than one page runs past its sheet; print and DOCX paginate with the real page engine. Footnotes appear as endnotes under **Notes** on screen, while DOCX contains true Word footnotes.
- Rate limits are shared across instances through Postgres. The "5 concurrent code runs" cap is still per instance.
- **On Vercel:** ffmpeg isn't available, so MP3/OGG and non-canonical WAV previews can't be transcoded there; those uploads return a clear "not available" message. The browser recorder converts microphone input to strict canonical PCM WAV locally, which uploads and serves through the same signed preview pipeline without requiring ffmpeg. Recordings remain unsealed uploads. Code Dojo **Submit** needs a Piston or Judge0 sandbox reachable from Vercel; without one, Submit is unavailable while Python **Run** still works in the browser.
- Three Supabase Auth settings must be switched on by hand (see [Getting started](#getting-started)). For the hackathon, email confirmation is off so new accounts work immediately.
- **Demo-era artwork is still owned by `@demo`.** It will be reassigned once every teammate has an account. Certificates sign the author's username, so a moved piece keeps a certificate that says it was made in the demo account unless it is re-issued.
- **`artDetector.ts` (repo root) is not part of the app.** It was merged from a teammate's prototype for flagging AI-generated uploads and is not imported anywhere. It calls a detection server on `localhost:8000`, so it can't work from visitors' browsers, and wiring it in would conflict with the "no AI anywhere" promise. It stays out of the product until the team decides otherwise.

---

## Deploying (Vercel + Supabase)
1. Import the GitHub repo into Vercel with **Root Directory `apps/web`** (framework: Next.js). `apps/web/vercel.json` pins functions to `sin1`, the same region as the Supabase project.
2. In Vercel → Settings → Environment Variables → **Import .env**, upload `apps/web/.env.local`. Mark `SUPABASE_SERVICE_ROLE_KEY` and every `HM_*` value as **Sensitive**.
3. Add the production URL to Supabase's Site URL and redirect URLs (`https://<domain>/auth/callback`), and to the Google OAuth client's authorized JavaScript origins.
4. Deploy. Then check that `curl -A GPTBot https://<domain>/` returns 403 and `/api/cert/public-key` returns your key.

---

## Demo script (3 minutes)
1. **A chatbot's math mistake gets caught.** On `/tutor/math/lin-3` (`3(x − 2) = 2x + 4`), enter `3x - 6 = 2x + 4`, then `x = 4 - 6`, then `x = -2`. Line 2 turns red. Check again to unlock the hint: *"a term moved to the other side of the = sign but kept its sign."*
2. **A paste shows up.** In `/write`, type a paragraph, paste a block of text from elsewhere (it's highlighted), then click **Finalize**. The certificate shows a lower typed %, and the replay flashes the paste.
3. **Tampering is caught.** Edit one character of the certificate's stored log in the Supabase table editor, then reload `/verify/<id>`. The hash-chain and replay checks turn red.
4. **Pixel art with a certificate.** In the drawing studio choose **New pixel drawing**, turn on **Mirror**, paint a sprite on the 20 px grid, add a circle with the Oval tool while holding Shift, then **Finish**. The published image matches the canvas exactly, and *Watch how it was made* redraws it cell by cell.
5. **AI crawlers are blocked.** Upload art, then run `curl -i -A "GPTBot" http://localhost:3000/portfolio/art` and get a **403**. Open the art as another user and take a screenshot: their username is faintly tiled across it.
6. **The score responds.** After a StepCheck or Code Dojo session, `/dashboard` shows more human minutes and a lower reliance score.

---

## Contributing
- **No AI at runtime, ever.** No AI SDKs, ML libraries or model API calls. `pnpm lint` enforces this; the banned list is in `scripts/banned-ai.mjs`.
- Put pure logic in `packages/shared` with a test next to it in `packages/shared/test`.
- Every API route validates its input with zod, calls `requireUser()` and `assertSameOrigin()` for state changes, and rate-limits.
- Tamper-sensitive tables are written only from route handlers via `supabaseAdmin()`. Never import it from a `"use client"` file.
- Keep UI wording honest: say "screenshot-deterred and traceable", never "screenshot-proof".
- Public legal documents live under `apps/web/src/app/legal/`; developer profiles (photos in `apps/web/public/developers/`, links) live in `apps/web/src/lib/siteInformation.ts`.
- Note judgement calls in `DECISIONS.md`.
- Run `pnpm lint && pnpm test` before pushing, and `pnpm e2e:live <url>` plus `pnpm e2e:accounts <url>` against a deployment before a demo.

**Credits:** the common-password list is the 10k list from [SecLists](https://github.com/danielmiessler/SecLists) (MIT). Code sandboxes are [Piston](https://github.com/engineer-man/piston) and [Judge0 CE](https://github.com/judge0/judge0).
