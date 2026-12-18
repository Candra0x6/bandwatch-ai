# 00 — Research Brief: BandWatch AI (Zura Hack: Beta Edition)

## Project Facts

### Product Overview (from `prd.md`)
- **Product Name:** BandWatch AI — Consumer Electricity Bill Auditor & Supply Accountability Assistant for Nigeria (`prd.md:3-5`).
- **Release Phase:** Phase 1 MVP — Web & Mobile Browser Experience, no app download and no login required (`prd.md:6, 36, 142`).
- **Primary Markets:** Nigerian households & SMEs, with verified default tariff and Monthly Energy Cap reference data for **Abuja (AEDC)**, **Ikeja Electric (IE)**, and **Eko Electric (EKEDC)**, plus manual tariff override so customers across all 11 Nigerian DisCos can audit bills accurately (`prd.md:7, 55, 144`).
- **Core Problem Solved:**
  1. Roughly 4.56M unmetered active grid customers receive monthly estimated bills frequently exceeding NERC Monthly Energy Caps, while prepaid meter users face unexplained debt/service deductions or tariff band misclassifications (`prd.md:15`).
  2. Band A customers pay premium tariffs (~₦209.50–₦225/kWh) for a regulated **20-hour daily power supply** commitment; when supply falls short, consumers qualify for band downgrades or shortfall compensation credits (modeled on NERC's 20% precedent) but lack organized proof or regulatory routing (`prd.md:16, 93-95`).
- **Target Personas (`prd.md:24-28`):**
  - **Tunde (Lagos):** Band A household/small office paying ~₦209.50/kWh but getting 12–13 hours/day.
  - **Amina (Kano / Abuja):** Unmetered salon owner billed ₦68,000/month with only clippers, fans, and LED lights; needs NERC cap audit + Hausa/Pidgin voice explanation.
  - **Chinedu (Abuja):** Prepaid retail shop owner buying a ₦20,000 token and receiving only ₦13,500 in electricity units due to unclear debt/service deductions.
- **Six Core Feature Modules (`prd.md:127-135`):**
  1. **Smart Bill & Token Scanner:** Photo/camera/screenshot/PDF extraction of DisCo, feeder/area, tariff band (A–E), billed amount (₦), units (kWh), billing month, and deductions, with an easy-to-edit review card, editable per-kWh tariff override, and optional unmetered appliance checklist (`prd.md:40, 49-56, 129`).
  2. **Rule-Based Overcharge Calculator:** Strictly deterministic arithmetic (zero LLM math guesswork) comparing billed totals against Bands A–E, 7.5% VAT, and NERC Monthly Energy Caps with step-by-step Naira breakdown (`prd.md:66, 130`).
  3. **Prepaid Deduction Unpacker:** Separates energy cost, VAT, and debt/arrears/service deductions; flags improper arrears recovery or band misclassification (`prd.md:28, 131`).
  4. **20-Hour Band A Supply Tracker:** Searchable DisCo + feeder selector, 20h daily benchmark vs logged hours visual scorecard, 0–24h daily log slider, visible *Sample Baseline Data* labeling vs live community reports, **"Community-Corroborated"** badge requiring `>= 3` consistent independent reports on the same feeder, and Band Downgrade + 20% Shortfall Compensation Credit eligibility summary (`prd.md:79-95, 132, 158`).
  5. **Multilingual Voice Explainer:** One-tap mobile-browser voice playback in **English, Nigerian Pidgin, Yoruba, Hausa, and Igbo** using everyday non-legalistic phrasing (`prd.md:69-71, 133, 145`).
  6. **Dual-Jurisdiction Complaint & Escalation Builder:** Stage 1 Formal DisCo CCU dispute letter vs Stage 2 Regulatory Escalation Pack (with ticket number/date); automatic State Electricity Regulatory Commission (16 states as of mid-2026) vs Federal NERC Forum Office routing; downloadable **Official PDF Pack** (letter + itemized calculation table + bill copy + administrative-support disclaimer) and pre-filled `mailto:` email launcher (`prd.md:105-119, 134, 156`).
- **Zero-Friction Entry & Safeguards:** Three 1-tap sample cases (*Band A Outage Shortfall*, *Unmetered Overbilling*, *Prepaid Hidden Deduction*) working within 10 seconds; full real bill audit verdict under 60 seconds; ephemeral privacy-by-design image processing (no permanent photo storage in Phase 1); explicit administrative-support disclaimer (`prd.md:36-41, 156-167`).

### Hackathon Facts (`https://www.zura.com.ng/hackathon/beta-edition`, fetched 2026-12-18)
- **Event:** Zura Hack: Beta Edition (Online, free, solo or team up to 4).
- **Timeline:** 7 Dec – 20 Dec 2026; submissions close **Sun, 20 Dec 2026, 11:59 pm WAT** (= **Mon, 21 Dec 2026, 05:59 am WIB**; ~56 hours remaining as of 2026-12-18 21:36 WIB).
- **Selected Track:** **AI and agents** (explicitly lists *"voice assistants in local languages"* as an example; competes for the shared overall pool).
- **Prizes:** $1,000 total ($500 1st / $300 2nd / $200 3rd across all tracks) + Special Awards (*Best design*, *Best beginner team*, *Most creative idea*, *People's choice*).
- **Judging Criteria (Equal 25% × 4):** Impact (25%), Execution (25% — *"A working demo beats a perfect deck"*), Design (25%), Pitch (25%).
- **Submission Requirements:**
  - Public code repository (all code written during hackathon; open-source libs, frameworks, public APIs, and AI tools allowed with credit in write-up).
  - Public demo video (`<= 2 minutes`) posted on X with `#zurahack` and tagging `@zura_hack`.
  - Connect Discord via the official event page `Connect Discord` button before submitting.

### Local Toolchain & Planned Swarm Context
- **Installed Local Versions:** Node `v26.12.1`, pnpm `11.4.0`, npm `12.2.1`, git `2.56.0`, gh `2.102.1`, vercel `59.7.0`.
- **Hardware Guardrails:** 14 GB RAM / 12 threads with automatic 4-core/4GB build cap (`safebuild`); Next.js must configure `experimental: { cpus: 4, workerThreads: false }` and `productionBrowserSourceMaps: false`.
- **Planned Implementation Swarm (4 Disjoint Roles post-Gate):**
  - **Role 1 — Platform & Domain Core Engineer:** Next.js strict TS scaffold, shared Zod contracts (`src/contracts/`), deterministic billing/cap/prepaid/routing engine (`src/lib/domain/`), DB schema & seed (`src/db/`), domain TDD suite.
  - **Role 2 — AI Vision, Voice & API Engineer:** Route Handlers (`src/app/api/`), multimodal OCR (`src/lib/ai/`), 5-language Nigerian TTS (`src/lib/voice/`), official PDF generator (`src/lib/pdf/`), API tests.
  - **Role 3 — Frontend & Experience Engineer:** Mobile-first Next.js UI (`src/app/`, `src/components/`, `src/hooks/`, `public/samples/`) implementing the Track 04 design system verbatim against `contracts.md`.
  - **Role 4 — QA, Security & Release Engineer:** Playwright E2E demo-path suite, multi-axis code review & security audit, Vercel deployment & live verification.

---

## Tracks Skipped and Why
- **Repo Audit (`04-repo-audit.md`):** Skipped because `/home/cn/Projects/Competition/Web2/Zure` is completely greenfield (contains only `prd.md`, no existing codebase or git repo).
- **Existing HTML Design-System Inventory (`01-design-system.md`):** Skipped because no existing HTML or Figma prototype exists; replaced by **Track 04 (`docs/research/04-ux-design-system.md`)**, which establishes the binding mobile-first design system blueprint from scratch.

---

## Research Tracks

### Track 01 — Hackathon Rules & Nigerian Power Sector Domain
- **Output File:** `/home/cn/Projects/Competition/Web2/Zure/docs/research/01-hackathon-and-domain.md`
- **PRD References:** `prd.md:1, 7, 15-16, 24-28, 41, 54-56, 84, 93-95, 105-119, 129-134, 144`
- **Questions to Answer:**
  1. Check `@zura_hack` and `zura.com.ng` for any extra sponsor prizes, partner APIs, judging rubrics, or submission clarifications beyond `/hackathon/beta-edition` and `/tracks`.
  2. Retrieve primary-source **NERC MYTO Supplementary Orders (2024–2026)** for **AEDC (Abuja)**, **Ikeja Electric (IE)**, and **Eko Electric (EKEDC)**: exact Band A–E per-kWh tariff rates, VAT (7.5%), and the official **NERC Monthly Energy Cap** methodology plus realistic feeder/cluster cap figures for unmetered residential (R2) and commercial (C1) customers.
  3. Verify NERC's **Band A 20-hour supply threshold** rules: consecutive-day shortfall window for automatic Band downgrade and the primary-source citation/formula for NERC's **20% shortfall compensation credit** precedent (and any NERC orders penalizing DisCos for Band A failures).
  4. Compile the verified list of **Nigerian states that received NERC regulatory transfer orders (State Electricity Regulatory Commissions)** through 2026 (confirm count—PRD mentions 16 states as of mid-2026—plus exact commission names, acronyms, and escalation contacts/cities) versus states still routed to **Federal NERC Forum Offices**.
  5. Collect official **Customer Complaints Unit (CCU)** email addresses, complaint portals, and escalation timelines (e.g., 15-working-day DisCo resolution window) for AEDC, Ikeja Electric, and Eko Electric, plus NERC Forum Office escalation procedure.
  6. Document the authentic printed anatomy of real **AEDC, IE, and EKEDC estimated paper bills** and **Nigerian STS prepaid token receipts / SMS** (account/meter number formats, tariff class codes like `R2S`, `R2T`, `C1`, `A-Non-MD`, VAT line, debt/arrears recovery percentage limits, kWh units) so our Vision OCR schema and the 3 sample cases (Tunde, Amina, Chinedu) are realistic and trustworthy to Nigerian judges.

### Track 02 — AI Vision OCR & 5-Language Nigerian Voice Tech Stack
- **Output File:** `/home/cn/Projects/Competition/Web2/Zure/docs/research/02-ai-vision-and-voice.md`
- **PRD References:** `prd.md:18, 27, 40, 49-55, 69-71, 129, 133, 145, 164, 167`
- **Questions to Answer:**
  1. Verify the exact latest stable npm versions of Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/openai`, `zod`) via `npm view` and check current structured extraction API (`generateText` + `Output.object()` vs `generateObject`).
  2. Benchmark multimodal Vision OCR models (**Gemini 2.5 Flash** vs **OpenAI GPT-4o-mini / GPT-4.1-mini**) for wrinkled Nigerian paper electricity bills, thermal prepaid receipts, SMS screenshots, and PDFs: accuracy on tabular Naira/kWh numbers, latency (`<5s`), pricing/free tier, max image/PDF payload, and recommended prompt + confidence-flagging strategy.
  3. **Critical Risk Deep-Dive — 5-Language Nigerian TTS (English, Nigerian Pidgin, Yoruba, Hausa, Igbo):** Research primary-source docs, exact language support, accent/tonal quality, pricing/free tier, latency, and API ergonomics across **YarnGPT**, **Spitch (`spi-tch` / `spitch.app`)**, **ElevenLabs**, **Gemini Native Audio / Google Cloud TTS**, **OpenAI TTS (`gpt-4o-mini-tts`)**, and **Azure AI Speech**.
  4. Design a resilient 2-step Voice Explainer pipeline: (a) deterministic verdict facts → LLM rewrite into natural, non-legalistic everyday **Nigerian English, Pidgin, Yoruba, Hausa, or Igbo** script; (b) audio synthesis + **pre-cached static MP3/OGG assets for the 3 sample cases** + live on-demand synthesis + graceful fallback if a provider key is missing or rate-limited; (c) verify iOS Safari & Android Chrome 1-tap audio unlock and blob playback behavior.

### Track 03 — Core Full-Stack Architecture, Persistence & PDF Generation
- **Output File:** `/home/cn/Projects/Competition/Web2/Zure/docs/research/03-core-architecture.md`
- **PRD References:** `prd.md:6, 79-90, 119, 130-134, 142, 146, 156-158`
- **Questions to Answer:**
  1. Check latest stable npm versions (`next`, `react`, `tailwindcss`, `zod`, `vitest`, `@playwright/test`) and confirm compatibility with Node `v26.12.1`, pnpm `11.4.0`, and Vercel Node runtime; specify safe `next.config.ts` settings for our 14 GB RAM / 4-core laptop constraint (`experimental: { cpus: 4, workerThreads: false }`, `productionBrowserSourceMaps: false`).
  2. Compare zero-ops persistence options for the **20-Hour Band A Supply Tracker** (`>= 3` independent reports for **Community-Corroborated** badge, anonymous no-login duplicate/spam mitigation via hashed IP/device window, strict separation of *Sample Baseline Data* vs live reports): **Neon Postgres + Drizzle ORM**, **Turso (libSQL) + Drizzle**, **Upstash Redis**, and **Supabase** — include speed to ship, free tier, Vercel serverless pooling, and a clean local/demo fallback if DB env vars are unset.
  3. Benchmark **Official PDF Dispute Pack** generation libraries (**`@react-pdf/renderer`** vs **`pdf-lib`** vs **`jsPDF`**) for Next.js App Router + Vercel serverless (250 MB unzipped limit, zero headless Chromium bloat): must cleanly render formal Stage 1/2 letterhead, itemized Naira calculation table, embedded uploaded bill photo copy, and consumer-support disclaimer, and download reliably on mobile Chrome/Safari.
  4. Specify the **privacy-by-design ephemeral image flow**: client-side Canvas resize/compress (`<= 1 MB` JPEG) before upload, server-side in-memory processing only (never persisted to S3/DB in Phase 1), and passing the compressed image into the PDF generator cleanly without storing PII.

### Track 04 — Mobile-First UX & Design System Blueprint
- **Output File:** `/home/cn/Projects/Competition/Web2/Zure/docs/research/04-ux-design-system.md`
- **PRD References:** `prd.md:6, 34-121, 127-135, 142-146, 156-167`
- **Questions to Answer:**
  1. Define a high-trust, award-caliber **Nigerian Civic-Fintech visual identity** targeted at scoring 25/25 on Design + competing for Zura's *Best Design* special award — crisp daylight surface, deep editorial ink, unmistakable semantic **Red / Amber / Green** verdict tokens, bold Naira (`₦`) typographic hierarchy, strictly avoiding generic AI-purple gradients or SaaS boilerplate.
  2. Specify complete **Design Tokens** (exact CSS variables & Tailwind v4 `@theme` tokens): color palette (surfaces, text, borders, semantic Red/Amber/Green, Naira accent), typography pairing via `next/font/google` (with `tabular-nums` for all Naira/kWh/hours), spacing rhythm, border radii, shadows, and 375px–1280px responsive grid/breakpoints.
  3. Specify the complete **Component & Screen Architecture** across all 4 PRD flows:
     - Flow 1: Zero-friction Landing Hero + dual CTA (*Audit My Bill* + *Try a Sample Case*) + 3 Sample Persona cards (Tunde, Amina, Chinedu).
     - Flow 2: Camera/Upload Dropzone + Editable Extraction Review Card + Editable Per-kWh Tariff Override + Optional Unmetered Appliance Checklist + Red/Amber/Green Verdict Dashboard + Side-by-Side Naira Math Breakdown + 1-Tap 5-Language Audio Player (language pills, play/pause, progress/waveform, transcript toggle).
     - Flow 3: Searchable DisCo/Feeder Picker + 20-Hour Benchmark Bar vs Logged Supply Scorecard + 0–24h Interactive Slider + visible *Sample Baseline Data* vs *Community-Corroborated (3+ reports)* badges + Band Downgrade & 20% Compensation Credit cards.
     - Flow 4: DisCo CCU Check Stepper (Stage 1 vs Stage 2) + Auto State-vs-Federal Jurisdiction Badge + Name/Contact Form + Official PDF Pack Download & Pre-filled Email CTAs + Administrative-Support Disclaimer footer.
  4. Define **Interaction, Accessibility & Edge States**: mobile 44px+ touch targets, OCR scanning progress state, low-confidence field highlight, audio loading/error states, empty feeder state, and strict `prefers-reduced-motion` support.

### Track 05 — Skills & MCP Tooling Candidates Audit
- **Output File:** `/home/cn/Projects/Competition/Web2/Zure/docs/research/05-tooling-candidates.md`
- **PRD References:** Entire `prd.md` + planned 4-role implementation swarm
- **Questions to Answer:**
  1. Inventory relevant skills and agents **already installed** on this machine (`ls ~/.claude/skills/ ~/.gemini/skills/ ~/.gemini/config/agents/`) so nothing is duplicated (specifically checking `me-frontend`, `work-backend`, `ai-architect`, `deployment-expert`, `code-review`, `work-security`, `monk-review`, `create-architecture`, `create-ux-design`, `awwwards-motion-design`, `work/skills/*`).
  2. Search official vendor GitHub organizations (`vercel-labs/agent-skills`, `vercel/ai`, `drizzle-team`, `neondatabase`, `microsoft/playwright`, etc.), `skills.sh`, and `registry.modelcontextprotocol.io` for **project-scoped** skills and MCP servers that directly accelerate Roles 1–4.
  3. Vet every candidate (official/maintained status, recent commits, clean scope — no exfiltration or global installs), map each recommended skill/MCP to a specific **Role + Task**, list rejected candidates with reasons, and provide exact preview/install commands (`npx skills add ... --list` / `-a claude-code -y`) for **Step 5** (**do NOT run any installs during Track 05**).
  4. **Safety constraint:** Do NOT run `claude mcp list` (known to hang) and do NOT read `.env*` or `~/.claude.json`.
