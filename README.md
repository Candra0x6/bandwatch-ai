# BandWatch AI

> **Consumer Electricity Bill Auditor & 20-Hour Band A Supply Accountability Assistant for Nigeria**  
> Built for **Zura Hack: Beta Edition** — **Track 01: AI and agents**  
> **Live App:** [bandwatch-ai.vercel.app](https://bandwatch-ai.vercel.app) · **Repository:** [github.com/Candra0x6/bandwatch-ai](https://github.com/Candra0x6/bandwatch-ai)

**Overcharged on power or getting less than 20 hours on Band A? Audit your bill in 60 seconds.**

BandWatch AI lets any Nigerian electricity consumer snap an estimated paper bill or prepaid STS token receipt, verify every kobo against NERC MYTO tariffs and published monthly energy caps, listen to a plain-language explanation in **5 Nigerian languages** (English, Nigerian Pidgin, Yorùbá, Hausa, Igbo), track **20-hour Band A feeder reality**, and download a ready-to-send **Stage 1 (DisCo CCU)** or **Stage 2 (State Regulator / Federal NERC Forum)** Official PDF Dispute Pack — with **no login** and **zero stored bill photos**.

---

## The Problem

1. **Estimated Overbilling (~4.56M Unmetered Customers):** Per NERC's September/October 2026 Metering Factsheet, 4,559,400 active grid customers remain unmetered and exposed to arbitrary estimated bills that frequently exceed NERC's published monthly feeder caps (`Order No. NERC/307/2022`).
2. **Band A Tariff vs. 20-Hour Reality:** Band A consumers pay cost-reflective rates (`₦209.50/kWh` ex-VAT, `₦225.21/kWh` incl. 7.5% VAT) on a statutory guarantee of `>= 20 hours/day`. Sustained shortfalls trigger mandatory Band downgrade (7 consecutive days) and special compensation credits (`Addendum No. NERC/2024/003` & `Directive No. NERC/2026/002`, non-offsettable against prior debt) — yet consumers lack an easy way to document and corroborate outages with neighbors.
3. **Opaque Prepaid Token Deductions:** Prepaid buyers routinely lose 20–40% of their vend to unexplained arrears or prior-occupant debt deductions despite **NERC Customer Protection Regulations 2023, Reg 29(3)** prohibiting debt transfer to new tenants.
4. **Post-Electricity Act 2023 Regulatory Confusion:** As of August 2026 (`Order No. NERC/2026/087`), **17 Nigerian states** have transitioned intrastate oversight to State Electricity Regulatory Commissions (e.g., **LASERC** in Lagos), while **19 states + FCT Abuja** remain under **Federal NERC Forum Offices**. Consumers who escalate to the wrong regulator face months of rejection.

---

## The 60-Second Solution

1. **Zero-Friction Entry & Instant Sample Mode (`< 10s`):** Open the app with zero login and inspect three kobo-reconciled Nigerian personas immediately (**Tunde** — Ikeja Electric Band A shortfall in Lagos → `LASERC`; **Amina** — AEDC unmetered Lugbe salon overcharged `₦55,974.36` over NERC cap → `NERC Abuja Forum`; **Chinedu** — AEDC Gwarinpa prepaid shop losing `₦6,500.00` to prior-tenant debt under `Reg 29(3)`).
2. **Multimodal Vision OCR + Deterministic Math Engine (`< 60s`):** Snap or upload any bill photo (auto-compressed `<= 1 MB` JPEG in-browser with EXIF/GPS stripped) or PDF statement (`<= 3.5 MB`). AI Vision extracts printed fields and flags low-confidence boxes in Amber — **AI never computes Naira math**. All overcharges, 7.5% VAT, caps, appliance cross-checks, and user-editable per-kWh overrides (e.g., Enugu `EERC` `₦160.40/kWh`) run in a pure TypeScript deterministic engine.
3. **1-Tap 5-Language Nigerian Voice Explainer:** Listen to an everyday, non-legalistic summary with verbatim Naira figures in **English**, **Nigerian Pidgin**, **Yorùbá** (with tonal diacritics), **Hausa**, or **Igbo**, backed by a collapsible localized transcript.
4. **20-Hour Band A Supply Tracker & Dual-Jurisdiction PDF Pack:** Search 30 real NERC Order 307/2022 feeders (AEDC, IE, EKEDC), log daily hours (`0–24h`, `0.5h` step), unlock **Community-Corroborated** status strictly at `>= 3` distinct anonymous reporters `< 20h` (structurally separated from clearly badged *Sample Baseline Data*), and export a crisp A4 **Official PDF Dispute Pack** (bundled Noto Sans TTF for clean `₦` `U+20A6` rendering) + pre-filled `mailto:` email routed automatically to DisCo CCU (Stage 1) or the exact State SERC / Federal NERC Forum (Stage 2).

---

## Key Features (4 Core Flows)

| Flow | Highlights |
| :--- | :--- |
| **1. Instant Audit & Samples** | No-login visual-first **ARCHΣ blueprint** UI (`Instrument Serif` + `Geist Mono`), always-accessible 4-step quick navigation dock, 24-block Band A hour gauges, proportional cost comparison bars, 3 real Nigerian personas hydrated from deterministic fixtures, zero horizontal overflow across mobile (`375px`) and desktop (`1280px`). |
| **2. Bill / Receipt Audit + 5-Lang Voice** | Client-side Canvas EXIF/GPS stripping (`<= 1 MB`), server magic-byte validation (`JPEG`/`PNG`/`WEBP`/`PDF`), Gemini 3.8 Flash / Gemini 3.5 Flash Lite / GPT-4.1 mini cascade, editable per-kWh tariff override, unmetered appliance sanity check, triple-encoded Red/Amber/Green verdicts, and 5-language Nigerian MP3 audio (`en`, `pcm`, `yo`, `ha`, `ig`). |
| **3. 20-Hour Band A Supply Tracker** | 30 real NERC Order 307/2022 feeders, clear *Sample Baseline Data* vs *Live Reports* vs *Community-Corroborated (3+)* provenance badges, `0–24h` half-hour slider, anonymous HMAC-SHA256 `bw_anon_id` deduplication, 15-min burst rate limiting, and Band downgrade + 20% shortfall credit calculators (`Directive No. NERC/2026/002`). |
| **4. Smart Escalation & Official PDF Pack** | GOV.UK-style Stage 1 (DisCo CCU, 15 working days) vs Stage 2 (17 transitioned SERCs vs 19 Federal NERC Forum Offices + FCT Abuja) router, live letter preview, server-side `@react-pdf/renderer` A4 PDF with embedded Page 2 bill photo & `₦` glyph, `mailto:` launcher, 1-tap copy fallback, and mandatory Administrative Support Notice. |

---

## Architecture & Tech Stack

- **Framework & Runtime:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5.9.3` (`strict: true`), Tailwind CSS `4.3.5` (`@theme inline` ARCHΣ blueprint tokens, `Instrument Serif` + `Geist Mono` + `Geist`), Node.js `26.x`, `pnpm@11.4.0`.
- **Shared Contracts & Deterministic Domain Core (`src/contracts/`, `src/lib/domain/`):** Zod `4.6.7` schemas, pure client/server NERC MYTO ex-VAT tariff tables + 7.5% VAT math, 30 NERC Order 307/2022 feeder caps, appliance load estimator, and 36-state + FCT dual-jurisdiction router.
- **Multimodal Vision OCR (`POST /api/audit/extract`):** Vercel AI SDK v7 (`ai@7.1.14`, `generateText` + `Output.object`), supporting `@ai-sdk/google` (`gemini-3.8-flash` → `gemini-3.5-flash-lite`), `@ai-sdk/openai` (`gpt-4.1-mini`, `store: false`), and **OpenRouter** (`google/gemini-2.5-flash` → `openai/gpt-4o-mini` via OpenAI-compatible client), with strict magic-byte validation and RAM-only processing (`Cache-Control: no-store, private`).
- **5-Language Nigerian Voice (`POST /api/voice`):** Tier 0 static Nigerian Neural MP3 fast path (`public/samples/audio/*.mp3` — 15 pre-generated files across all 3 personas × 5 languages) → Tier 1 **Spitch** (`spitch@1.53.0`, `dataRetention: false`, `Accept: audio/mpeg`, Yorùbá `/v1/diacritics`) → Tier 2 **YarnGPT** streaming MP3 failover → Tier 3 OpenAI English TTS / graceful `transcript_only` + browser speech degradation.
- **Supply Tracker Persistence (`GET /api/feeders`, `POST /api/feeders/[id]/reports`):** Drizzle ORM `0.45.4` + `@neondatabase/serverless@1.2.2` (`neon-http`) with automatic zero-crash `InMemorySupplyTrackerRepository` fallback when `DATABASE_URL` is unset.
- **Official PDF Pack (`POST /api/pdf`):** `@react-pdf/renderer@4.9.2` running on Node.js serverless with statically traced `NotoSans-Regular.ttf` and `NotoSans-Bold.ttf` (`₦` `U+20A6`).
- **Testing & QA:** Vitest `5.1.2` (**43 domain & API unit/integration tests** across 9 files) and Playwright `1.66.1` (**19 E2E tests** across mobile `375×812` & desktop `1280×800`, covering touch targets, reduced-motion, zero overflow, and security specs).

---

## Screenshots

| Landing & Band A Blueprint (`1280×800`) | Audit Verdict & 5-Language Voice Deck (`1280×800`) |
| :---: | :---: |
| ![BandWatch AI Landing](docs/screenshots/01-landing-desktop.png) | ![BandWatch AI Verdict & Voice](docs/screenshots/02-verdict-voice-desktop.png) |

| 20h Band A Supply Tracker (`1280×800`) | Stage 2 LASERC Routing & PDF Pack (`1280×800`) |
| :---: | :---: |
| ![BandWatch AI 20h Supply Tracker](docs/screenshots/03-supply-tracker-desktop.png) | ![BandWatch AI Stage 2 Escalation](docs/screenshots/04-escalation-desktop.png) |

---

## Local Development Setup

### Prerequisites
- Node.js `26.x` (or `>= 22.x`) and `pnpm@11.4.0`

### 1. Install dependencies & configure environment

```bash
pnpm install
cp .env.example .env.local
```

Configure `.env.local` using the 6 canonical variables from `.env.example` (the app runs locally even with all keys unset via manual entry, deterministic math, in-memory supply tracker, and transcript-first voice fallback):

| Variable | Purpose | Behavior When Unset |
| :--- | :--- | :--- |
| `OPENROUTER_API_KEY` | OpenRouter Vision OCR (`google/gemini-2.5-flash` / `openai/gpt-4o-mini`) & 5-language script localization | Falls back to Google/OpenAI keys or manual-entry guidance |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Primary Vision OCR (`gemini-3.8-flash` / `gemini-3.5-flash-lite`) & 5-language script localization | Falls back to OpenAI/OpenRouter if set, else clear manual-entry guidance |
| `OPENAI_API_KEY` | Cross-vendor Vision OCR fallback (`gpt-4.1-mini`, `store: false`) & English TTS Tier 3 | Skipped cleanly |
| `SPITCH_API_KEY` | Primary 5-language Nigerian MP3 TTS, Yorùbá diacritics, and generating the 15 static sample MP3s | Falls back to YarnGPT or `transcript_only` |
| `YARNGPT_API_KEY` | Secondary 5-language Nigerian MP3 TTS failover | Falls back to `transcript_only` |
| `DATABASE_URL` | Neon Postgres pooled connection URL (`drizzle-orm/neon-http`) | Uses `InMemorySupplyTrackerRepository` pre-seeded with 30 NERC feeders |
| `REPORT_HASH_SECRET` | HMAC-SHA256 secret for anonymous `reporter_hash` & `ip_hash` deduplication | Uses ephemeral per-process secret locally |

### 2. Optional: Pre-generate the 15 static sample MP3 files

```bash
SPITCH_API_KEY=<your-key> pnpm tsx scripts/generate-sample-audio.ts
```

### 3. Optional: Push Drizzle schema & seed Neon Postgres

```bash
pnpm db:push
pnpm db:seed
```

### 4. Run development server & verification gates

```bash
pnpm dev
```

Run quality checks sequentially:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm test:e2e
```

---

## Vercel Deployment

BandWatch AI is pre-configured in `next.config.ts` for Vercel Serverless (Node.js `26.x`), including `serverExternalPackages: ['@react-pdf/renderer']` and `outputFileTracingIncludes: { '/api/pdf': ['./src/lib/pdf/fonts/**/*'] }`.

1. Push the public repository to GitHub.
2. Link and configure environment variables on Vercel (`GOOGLE_GENERATIVE_AI_API_KEY`, `SPITCH_API_KEY`, `DATABASE_URL`, `REPORT_HASH_SECRET`, plus optional `OPENAI_API_KEY` and `YARNGPT_API_KEY`).
3. Run `pnpm db:push && pnpm db:seed` against your Neon Postgres instance.
4. Deploy:
   ```bash
   vercel --prod
   ```
5. Verify `GET https://<your-domain>/api/health` returns `200 OK` with `"persistence": "neon"` (or `"memory"` if no DB URL is set) and test `POST /api/pdf`.

---

## Open-Source, Public API & AI Tool Credits (Zura Hack Rule 03)

In compliance with **Zura Hack: Beta Edition Rules 02–03 & Track Rule 07**, BandWatch AI credits every open-source library, public API, regulatory data source, typeface, and AI coding assistant used to build this project:

- **Core Web & UI Frameworks:** [Next.js](https://nextjs.org/) (`16.5.3`), [React](https://react.dev/) (`19.3.1`), [Tailwind CSS](https://tailwindcss.com/) (`4.3.5`), [Lucide Icons](https://lucide.dev/) (`lucide-react@1.94.0`), `clsx`, `tailwind-merge`.
- **Validation & Data Layer:** [Zod](https://zod.dev/) (`4.6.7`), [Drizzle ORM](https://orm.drizzle.team/) (`0.45.4` & `drizzle-kit@0.31.11`), [Neon Serverless Postgres](https://neon.tech/) (`@neondatabase/serverless@1.2.2`).
- **AI Vision & Nigerian Voice APIs:** [Vercel AI SDK](https://ai-sdk.dev/) (`ai@7.1.14`, `@ai-sdk/google`, `@ai-sdk/openai`), **[OpenRouter](https://openrouter.ai/)** (`google/gemini-2.5-flash`, `openai/gpt-4o-mini`), **Google Gemini** (`gemini-3.8-flash`, `gemini-3.5-flash-lite`), **OpenAI** (`gpt-4.1-mini`, `gpt-4o-mini-tts`), **Microsoft Edge Neural TTS** (`en-NG-EzinneNeural` & `en-NG-AbeoNeural` for pre-generated Nigerian sample MP3s), **[Spitch](https://spitch.app/)** (`spitch@1.53.0`), and **[YarnGPT](https://yarngpt.ai/)**.
- **Document & Typography Assets:** [`@react-pdf/renderer`](https://react-pdf.org/) (`4.9.2`), **Noto Sans** (SIL Open Font License 1.1 — `NotoSans-Regular.ttf` & `NotoSans-Bold.ttf` bundled for `₦` `U+20A6`), plus Google Fonts **Instrument Serif**, **Geist**, and **Geist Mono**.
- **Testing & Tooling:** [Vitest](https://vitest.dev/) (`5.1.2`), [Playwright](https://playwright.dev/) (`@playwright/test@1.66.1`), ESLint, TypeScript (`5.9.3`).
- **Public Regulatory Reference Sources:** Nigerian Electricity Regulatory Commission ([NERC](https://nerc.gov.ng/)) MYTO 2024–2026 Supplementary Orders, `Order No. NERC/307/2022` Monthly Energy Cap schedules (AEDC, Ikeja Electric, Eko Electric), `Addendum No. NERC/2024/003`, `Directive No. NERC/2026/002`, `Order No. NERC/2026/087`, NERC Customer Protection Regulations 2023, and official DisCo / State Electricity Regulatory Commission portals (`LASERC`, `AEDC`, `IE`, `EKEDC`).
- **AI Development Tools:** Built with assistance from **Google Antigravity** and **Claude Code** for architecture synthesis, deterministic test-driven development, UI implementation, and automated E2E/security verification.

---

> **Administrative Support Notice:** BandWatch AI provides an automated calculation worksheet and correspondence template to help consumers exercise Nigerian electricity regulatory rights. It does not constitute formal legal representation or regulatory adjudication.
