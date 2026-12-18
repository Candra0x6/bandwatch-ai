# 05 — Synthesis & Technology Lock: BandWatch AI

## Decisions

Every architectural decision below is locked from primary-source research completed on `2026-12-18` across `docs/research/01..05-*.md`. Downstream roles must build against this synthesis and `docs/handoffs/contracts.md` rather than re-evaluating alternatives.

1. **Hackathon Positioning & Compliance Gates (`docs/research/01-hackathon-and-domain.md`)**
   - **Track:** **AI and agents** on Zura Hack: Beta Edition (competing for the shared $1,000 overall pool — $500 1st / $300 2nd / $200 3rd — plus *Best design* and *People's choice* special awards).
   - **Deadline:** **Sun, 20 Dec 2026, 11:59 pm WAT** (`Mon, 21 Dec 2026, 05:59 am WIB`).
   - **Mandatory Compliance Controls:** (a) Connect Discord via the official event page `Connect Discord` button (`Builder` role) before submission; (b) keep the GitHub repository public with explicit credits for all open-source libraries, APIs, and AI tools in `README.md` and the submission write-up; (c) post a public `<= 2 min` (`<= 115s` target) demo video on X using `#zurahack` and tagging `@zura_hack`. No external sponsor APIs are mandated.

2. **Core Web Stack & Laptop Build Guardrails (`docs/research/03-core-architecture.md`, `docs/research/04-ux-design-system.md`)**
   - **Framework & Runtime:** **Next.js `16.5.3`** (App Router, Turbopack), **React `19.3.1`**, **Tailwind CSS `4.3.5`** (bespoke `@theme inline` tokens + **`lucide-react@1.94.0`** + `clsx` + `tailwind-merge`), **Zod `4.6.7`**, **Vitest `5.1.2`**, **`@playwright/test@1.66.1`**, deployed to **Vercel on Node.js `26.x`** with **`pnpm@11.4.0`**.
   - **TypeScript Pin:** Pin **`typescript@5.9.3`** (rejected `typescript@7.1.2` because `eslint-config-next@16.5.3` enforces `peerDependencies.typescript: ">=4.8.4 <6.1.0"`).
   - **UI Primitives Decision:** Bespoke Tailwind v4 components implementing `04-ux-design-system.md` verbatim. **Rejected `shadcn/ui`** to eliminate CLI/Radix setup overhead during a 56-hour sprint and preserve 100% token fidelity.
   - **Mandatory `next.config.ts` Guardrails (14 GB RAM / 4-Core Laptop + Vercel PDF Tracing):**
     - `productionBrowserSourceMaps: false`
     - `experimental: { cpus: 4, workerThreads: false }`
     - `serverExternalPackages: ['@react-pdf/renderer']`
     - `outputFileTracingIncludes: { '/api/pdf': ['./src/lib/pdf/fonts/**/*'] }`
     - `images: { unoptimized: true }`

3. **Persistence for 20-Hour Band A Feeder Supply Tracker (`docs/research/03-core-architecture.md`)**
   - **Selected:** **Neon Postgres + Drizzle ORM (`drizzle-orm@0.45.4` + `@neondatabase/serverless@1.2.2`, `drizzle-orm/neon-http`)** with `drizzle-kit@0.31.11`.
   - **Why:** Zero TCP connection-pool exhaustion on Vercel serverless, 1-click Vercel Marketplace provisioning, transparent scale-to-zero wake (no 7-day manual pause), and native Postgres constraints (`UNIQUE(feeder_id, report_date_wat, reporter_hash)`, `CHECK(hours_supplied >= 0 AND hours_supplied <= 24)`).
   - **Structural Trust Separation:** Three tables (`feeders`, read-only `feeder_baselines` labeled *"Sample Baseline Data"* and never queried for corroboration, and live `supply_reports` with `hours_supplied numeric(4,1)`). Anonymous no-login deduplication uses `bw_anon_id` `HttpOnly` cookie + HMAC-SHA256 `reporter_hash` + 15-minute `ip_hash` burst cap (`429`, `Retry-After: 900`).
   - **Zero-Crash Local/Demo Fallback:** `getSupplyTrackerRepository()` transparently switches to `InMemorySupplyTrackerRepository` (persisted on `globalThis` across Next.js dev HMR) whenever `DATABASE_URL` is unset, pre-seeded with the identical 30 real NERC feeders and baseline series.
   - **Rejected:** **Supabase** (7-day free-tier auto-pause risk during judging + Supavisor pooler setup overhead), **Upstash Redis** (poor multi-day relational aggregation ergonomics), **Turso/libSQL** (capable runner-up, weaker native Postgres numeric/date enforcement).

4. **Multimodal AI Vision Bill & Receipt OCR (`docs/research/02-ai-vision-and-voice.md`)**
   - **Selected:** **Vercel AI SDK v7 (`ai@7.1.14`, `@ai-sdk/google@4.0.145`, `@ai-sdk/openai@4.0.140`)** using `generateText()` + `Output.object({ schema })` and unified `{ type: 'file', mediaType, data }` message parts (never deprecated `generateObject()` or legacy `{ type: 'image' }` parts).
   - **Model Cascade (`< 5s` extraction target):**
     1. Primary: `google('gemini-3.8-flash')` with `providerOptions: { google: { thinkingConfig: { thinkingLevel: 'minimal' }, structuredOutputs: true } }`.
     2. Fast fallback (on 429/5xx/timeout): `google('gemini-3.5-flash-lite')` (`thinkingLevel: 'minimal'`).
     3. Cross-vendor fallback: `openai('gpt-4.1-mini')` (`providerOptions: { openai: { store: false, strictJsonSchema: true } }`, per-part `imageDetail: 'high'`).
   - **Rejected:** `gemini-2.5-flash` (officially deprecated by Google and auto-routed to `gemini-3.5-flash-lite`) and `gpt-4o-mini` (weaker digit fidelity on low-contrast wrinkled thermal prepaid slips).
   - **Strict Domain Boundary:** Vision OCR extracts printed fields + categorical `fieldConfidence` (`'high' | 'medium' | 'low'`) ONLY. It **never** performs Naira overcharge, VAT, cap, or shortfall arithmetic (`prd.md:130`).

5. **5-Language Nigerian Voice Explainer (`docs/research/02-ai-vision-and-voice.md`)**
   - **Selected:** Two-step resilient pipeline outputting universal **`audio/mpeg` (MP3)** for guaranteed 1-tap iOS Safari & Android Chrome playback:
     - **Step A (Localized Script Generation):** Deterministic `AuditVerdictResult` -> fast LLM rewrite (`gemini-3.5-flash-lite` / fallback `gpt-4.1-mini`) into 75–110 words of everyday non-legalistic **English (`en`), Nigerian Pidgin (`pcm`), Yorùbá (`yo`), Hausa (`ha`), or Igbo (`ig`)**, post-checked to confirm exact Naira amounts appear verbatim; for Yorùbá (`yo`), run Spitch `client.text.toneMark({ language: 'yo', text })` (`POST /v1/diacritics`) for tonal diacritic accuracy.
     - **Step B (4-Tier Audio Synthesis + SHA-256 In-Memory LRU Cache):**
       - **Tier 0 (Static Sample Fast Path):** 15 pre-generated MP3 files in `public/samples/audio/{tunde,amina,chinedu}-{en,pcm,yo,ha,ig}.mp3` (`< 100ms`, `$0` runtime cost).
       - **Tier 1 (Primary Live TTS — ALL 5 Languages):** **Spitch (`spitch@1.53.0`)** via `new Spitch({ dataRetention: false })`, calling `client.speech.generate({ text, voice, language, format: 'mp3' }, { headers: { Accept: 'audio/mpeg' } })` (explicit `Accept` header overrides SDK's default `audio/wav`).
       - **Tier 2 (Failover Live TTS — ALL 5 Languages):** **YarnGPT** (`POST https://api.yarngpt.ai/api/v1/streaming/conversation`, `output_format: 'mp3'`, `Idempotency-Key`, 10s timeout; single-turn stream, avoiding async `/tts` polling).
       - **Tier 3 (Graceful Degradation):** OpenAI `generateSpeech` (`gpt-4o-mini-tts`) for `en` only when `OPENAI_API_KEY` is set, otherwise HTTP `200` `{ mode: 'transcript_only', transcript }` so the localized script always displays without crashing the UI.
   - **Rejected as Primary:** **Gemini 3.8 TTS** (omits Yorùbá & Nigerian Pidgin, WAV/PCM only), **ElevenLabs Eleven v3** (omits native Nigerian Pidgin), **Google Cloud TTS / OpenAI TTS / Azure AI Speech** (English-only among the 5 PRD languages).

6. **Official PDF Dispute Pack & Privacy-by-Design Ephemeral Image Flow (`docs/research/03-core-architecture.md`, `docs/research/04-ux-design-system.md`)**
   - **Selected PDF Engine:** **`@react-pdf/renderer@4.9.2`** running server-side in `POST /api/pdf` (`export const runtime = 'nodejs'`, `renderToBuffer()`), ~10–15 MB unpacked (well under Vercel's 250 MB limit), with static **`NotoSans-Regular.ttf`** and **`NotoSans-Bold.ttf`** committed under `src/lib/pdf/fonts/` to render the Nigerian Naira symbol (`₦`, `U+20A6`) cleanly without runtime CDN fetches. Visually mirrors Track 04's Deep Civic Forest Green (`#0B5D41`) / Ledger Ink (`#11181C`) palette and embeds the mandatory Administrative Support Disclaimer on every page.
   - **Rejected PDF Engines:** **`pdf-lib`** (unmaintained since May 2022, WinAnsi crashes on `₦`, zero layout/table engine), **`jsPDF`** (heavy client bundle, brittle imperative prose layout).
   - **Ephemeral Privacy Pipeline:** Client-side `createImageBitmap(file, { imageOrientation: 'from-image' })` + `<canvas>` resize (`<= 1600px`) + iterative JPEG compression (`<= 1.0 MB`) automatically strips 100% of EXIF/GPS metadata. Compressed `Blob` lives strictly in React state (never `localStorage`). Server routes validate raw file magic bytes (`JPEG`/`PNG`/`WEBP`/`PDF`), process buffers strictly in RAM, emit `Cache-Control: no-store, private`, and persist zero photos or consumer PII.

7. **Nigerian Power Sector Domain Engine (`docs/research/01-hackathon-and-domain.md`)**
   - Store all MYTO 2024–2026 tariffs strictly **ex-VAT** (`Band A = ₦209.50/kWh`, `Lifeline R1 = ₦4.00/kWh`, Bands B–E per DisCo for AEDC, IE, EKEDC) and compute **7.5% VAT** (`× 1.075`) as an explicit line item, paired with user-editable per-kWh tariff override (covering state divergences such as Enugu `EERC`'s `₦160.40/kWh`) and all 11 Nigerian DisCos selectable.
   - Seed **30 real NERC Order 307/2022 feeders & monthly kWh caps** across AEDC, IE, and EKEDC, labeled *"NERC Published Cap Baseline (Editable)"*.
   - Route Stage 1 complaints to verified DisCo CCU emails (`customercare@abujaelectricity.com`, `customercare@ikejaelectric.com`, `customercare@ekedp.com`, citing the `15 working days` resolution window under `NERC Customer Protection Regulations 2023`) and Stage 2 escalations across all **17 transitioned states (SERCs)** vs **19 federal states + FCT Abuja (NERC Forum Offices)**.

8. **Visual Design System (`docs/research/04-ux-design-system.md`)**
   - Binding daylight Nigerian Civic-Fintech system (**"The Civic Utility Audit Sheet"**): warm alabaster `#F7F6F2`, white cards `#FFFFFF`, hairline `#E2DFD7`, Deep Civic Forest Green `#0B5D41`, Ledger Ink `#11181C`, Naira Warm Ochre `#9A5208`, WCAG 2.2 AA/AAA contrast, triple-encoded Red/Amber/Green verdict cards, `Plus Jakarta Sans` + `Inter` + `IBM Plex Mono` (`tabular-nums`, `₦`, `latin-ext` diacritics), `>= 48px` primary / `>= 44px` secondary touch targets, mobile bottom thumb-zone CTAs, GOV.UK Error Summary, strict `prefers-reduced-motion`, zero AI-purple gradients, zero emoji icons.

9. **Swarm Execution & Local Harness Safety (`docs/research/05-tooling-candidates.md`)**
   - **Do NOT invoke `work-backend` or `monk-review`** on this repository (both enforce a mandatory `monkies-brain` Step 0 gate for work repositories). Dispatch clean `/swarm` role workers (`platform-domain`, `ai-voice-api`, `me-frontend` for `frontend-ux`, and `qa-security-release` combining `deployment-expert` + read-only `code-review` + `work-security`).
   - Add `.claude/`, `.agents/`, and `.mcp.json` to `.gitignore` in Wave 1 so the public Zura Hack GitHub repo contains pure product code + `docs/` with zero local harness clutter.

---

## Contradictions Resolved

| # | Conflict Between Sources | Winner & Resolution | Rationale & Citation |
| :---: | :--- | :--- | :--- |
| 1 | **Transitioned States Count:** `prd.md:114`, `03-core-architecture.md`, and `04-ux-design-system.md` state **16 states** (mid-2026) vs `01-hackathon-and-domain.md` verifying **17 states** (Aug 2026). | **17 Transitioned States (`01-hackathon-and-domain.md` wins).** | Primary NERC archive confirms `Order No. NERC/2026/087` (Aug 18, 2026) transferred **Akwa Ibom (`AKSERC`)** with a 6-month transition through Feb 17, 2027. Include all 17 states in `jurisdiction.ts` (with Akwa Ibom transition note) and update UI/PDF copy to `"17 transitioned states"`. |
| 2 | **Amina's Sample Cap Amount:** `prd.md:66` & `04-ux-design-system.md` cite `₦24,500` cap / `₦43,500` overcharge as an illustrative example vs `01-hackathon-and-domain.md` verifying real AEDC Lugbe Band C cap `216 kWh × ₦51.79 × 1.075 = ₦12,025.64` (`₦55,974.36` overcharge on `₦68,000`). | **Real NERC Lugbe Band C math (`01-hackathon-and-domain.md` wins).** | Nigerian judges can check NERC Order 307/2022 Lugbe `AT3_H21_PL_PL` (`216 kWh`) directly; `₦68,000 -> ₦12,025.64 -> ₦55,974.36` reconciles to the kobo and matches Amina's `~65 kWh/mo` salon appliance draw. Role 3 reads all sample card metrics dynamically from `src/lib/domain/samples.ts` (zero hardcoded UI numbers). |
| 3 | **Tunde's Sample DisCo:** `04-ux-design-system.md:354` listed `EKEDC · Lagos` vs `01-hackathon-and-domain.md:267` reconciling **Ikeja Electric (`IE`)** `11-NEW ALAUSAINJ-T4-ALLEN` (Ikeja BU, Lagos → `LASERC`). | **Ikeja Electric (`IE`) (`01-hackathon-and-domain.md` wins).** | Fully reconciled to kobo precision (`₦67,563.75` / `300 kWh` / `12.5h` avg / `₦13,512.75` 20% credit / Band A `₦209.50` → Band C `₦45.80` downgrade). Both IE and EKEDC route Stage 2 to Lagos `LASERC`, and EKEDC is prominently featured across 10 seeded feeders in `feeders.ts`. |
| 4 | **`hours_supplied` Numeric Precision:** `03-core-architecture.md:178` typed `hours_supplied` as SQL `integer` vs `04-ux-design-system.md:462` slider `step="0.5"` and Tunde's `12.5h` fixture (`01-hackathon-and-domain.md:272`). | **Half-hour decimal precision (`numeric(4, 1)` + Zod `.multipleOf(0.5)`).** | Prevents `400` validation rejections or integer truncation when users submit `12.5h` on the 0–24h slider. |
| 5 | **OCR Field Confidence Representation:** `02-ai-vision-and-voice.md:119` used `'high' \| 'medium' \| 'low'` vs `04-ux-design-system.md:390, 534` checking numeric `< 0.80`. | **Categorical enum `'high' \| 'medium' \| 'low'` (`02-ai-vision-and-voice.md` wins).** | LLM floating-point confidence scores are poorly calibrated; Role 3 triggers the Amber review highlight on any field where `confidence !== 'high'`. |
| 6 | **API Route Paths Across Research Docs:** `04-ux-design-system.md` referenced `/api/scan`, `00-brief.md` drafted `/api/dispute/pdf` and `/api/voice/explain`, while `02` & `03` used `/api/audit/extract`, `/api/voice`, `/api/pdf`. | **Canonical 7-Route Contract locked in `docs/handoffs/contracts.md`.** | Unified paths: `GET /api/health`, `POST /api/audit/extract`, `POST /api/audit/calculate`, `POST /api/voice`, `GET /api/feeders`, `POST /api/feeders/[id]/reports`, `POST /api/pdf`. |
| 7 | **PDF-Statement Upload in Appendix A (`03-core-architecture.md` Open Q3):** Embed rendered PDF page via `pdfjs-dist` vs clean Appendix A reference note. | **Reference-Note Option wins for 56h MVP.** | Avoids shipping heavy `pdfjs-dist` workers while keeping JPEG/PNG bill photos embedded directly on Page 2 of the PDF Dispute Pack; `application/pdf` uploads render a clean Appendix A notice instructing the consumer to attach their original PDF statement alongside the pack. |

---

## The Stack, Fixed

Step 5 tooling and Wave 1 scaffolding install **exactly** this locked stack (no unapproved extras):

### Application Dependencies (`package.json`)
| Layer | Package | Pinned Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime / PM** | `node` / `pnpm` | `26.x` / `pnpm@11.4.0` | Matches local machine (`v26.12.1`) & Vercel default Node `26.x` |
| **Framework** | `next`, `react`, `react-dom` | `16.5.3`, `19.3.1`, `19.3.1` | App Router, RSC default, Node Route Handlers |
| **Validation** | `zod` | `4.6.7` | Single contract schema across domain, AI SDK v7, and APIs |
| **AI & Vision** | `ai`, `@ai-sdk/google`, `@ai-sdk/openai` | `7.1.14`, `4.0.145`, `4.0.140` | Multimodal OCR (`Output.object`) & 5-language script localization |
| **Nigerian TTS** | `spitch` (+ native `fetch` for YarnGPT) | `1.53.0` | 5-language Nigerian MP3 TTS + Yoruba `/v1/diacritics` |
| **Database** | `drizzle-orm`, `@neondatabase/serverless` | `0.45.4`, `1.2.2` | Stateless HTTP Neon Postgres + in-memory fallback |
| **PDF Pack** | `@react-pdf/renderer` | `4.9.2` | Server-side Stage 1/2 PDF pack with bundled NotoSans TTF (`₦`) |
| **UI & Icons** | `lucide-react`, `clsx`, `tailwind-merge` | `1.94.0`, latest stable | Crisp non-emoji icons & class merging over bespoke Tailwind v4 |

### DevDependencies (`package.json`)
| Package | Pinned Version | Notes |
| :--- | :--- | :--- |
| `typescript` | `5.9.3` | Pinned `< 6.1.0` for `eslint-config-next@16.5.3` compatibility |
| `@types/node`, `@types/react`, `@types/react-dom` | `26.6.12`, `19.3.4`, `19.3.4` | Strict TS types |
| `tailwindcss`, `@tailwindcss/postcss` | `4.3.5`, `4.3.5` | CSS-first `@theme inline` tokens |
| `drizzle-kit` | `0.31.11` | Schema push & migrations (stable `0.x`) |
| `vitest`, `@vitejs/plugin-react` | `5.1.2`, `6.3.1` | Domain & API TDD test runner |
| `@playwright/test` | `1.66.1` | Mobile `375×812` & Desktop `1280×800` E2E verification |
| `eslint`, `eslint-config-next` | `10.17.0`, `16.5.3` | Standard Next.js lint gate |
| `tsx` | latest stable | Run `scripts/generate-sample-audio.ts` & DB seed scripts |

### Canonical Environment Variables (`.env.example` Placeholders Only — Zero Speculative Flags)
| Variable | Required? | Purpose & Fallback When Unset |
| :--- | :---: | :--- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Primary AI | Powers `gemini-3.8-flash` / `gemini-3.5-flash-lite` OCR & voice script localization (falls back to OpenAI if set, else clear manual-entry guidance). |
| `OPENAI_API_KEY` | Optional Failover | Cross-vendor OCR fallback (`gpt-4.1-mini`, `store: false`) & English TTS Tier 3 fallback. |
| `SPITCH_API_KEY` | Primary Voice | Live 5-language Nigerian MP3 TTS + Yoruba `/v1/diacritics` + generating 15 static sample MP3s (falls back to YarnGPT or `transcript_only`). |
| `YARNGPT_API_KEY` | Optional Failover | Secondary 5-language Nigerian MP3 TTS failover (`POST /api/v1/streaming/conversation`). |
| `DATABASE_URL` | Production DB | Neon Postgres connection URL (automatically uses `InMemorySupplyTrackerRepository` when unset). |
| `REPORT_HASH_SECRET` | Production Security | HMAC-SHA256 key for anonymous `reporter_hash` & `ip_hash` (uses ephemeral process secret locally when unset; required in production). |

### Project-Scoped Step 5 Tooling (Installed Next, Zero Secrets)
- **5 Project-Scoped Skills (`-a claude-code antigravity`):** `web-design-guidelines`, `next-dev-loop`, `playwright-cli`, `neon-postgres`, `ai-sdk`.
- **3 Zero-Secret Project MCP Servers (`.mcp.json`):** `context7` (HTTP), `next-devtools` (stdio), `playwright` (`--headless` stdio).

---

## Unverified Assumptions (Carried to Step 8 Approval Gate & Empirical Verification)

1. **User API Key Inventory:** Need Candra to confirm at the Step 8 Approval Gate which keys are ready (`GOOGLE_GENERATIVE_AI_API_KEY`, `SPITCH_API_KEY`, `YARNGPT_API_KEY`, `OPENAI_API_KEY`, `DATABASE_URL`) so Role 2 can generate the 15 static sample MP3s and run live OCR/TTS smoke tests.
2. **Empirical OCR & TTS Latency:** No public latency benchmark exists for wrinkled Nigerian DisCo bills on `gemini-3.8-flash` or Vercel-to-Spitch/YarnGPT TTFB; Role 2 will run a 5-sample OCR smoke check and verify Spitch `language: 'pcm'` vs voice-only (`ufoma`) naturalness during Wave 2.
3. **Vercel Serverless `@react-pdf/renderer` Cold-Start & Next 16.5.3 Turbopack Flags:** Role 1 will verify `experimental.cpus` / `experimental.workerThreads` emit no schema errors on `next@16.5.3`, and Role 2/4 will empirically time `POST /api/pdf` with a 1 MB embedded JPEG on Vercel Node 26.
4. **Published Tariff & Cap Baselines:** Because NERC's December 2026 Supplementary Order PDFs use scanned image tables and machine-readable feeder caps come from April 2024 `Order No/NERC/307/2022`, all default rates and caps are transparently labeled as editable baselines; `Directive No. NERC/2026/002`'s 20% credit formula is framed with the mandatory Administrative Support Notice.
5. **State Regulator Emails Beyond Lagos (`LASERC`):** Only `LASERC` (`consumeraffairs@laserc.com.ng`) and Federal NERC Forum Offices have verified direct complaints emails; the remaining 16 transitioned state regulators populate official commission names/acronyms + an editable email input so BandWatch AI never invents an unverified address.
