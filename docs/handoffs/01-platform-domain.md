# 01 — Platform & Domain Core Engineer (Wave 1 Foundation)

## Context — read first
Read these files in full before writing a single line of code:
1. `docs/handoffs/00-overview.md` — master architecture, P0 demo path, standing rules.
2. `docs/handoffs/contracts.md` — **authoritative boundary contract** (implement every schema verbatim in `src/contracts/`).
3. `docs/research/05-synthesis.md` — locked stack, pinned versions, resolved contradictions (`17` states, Amina real NERC cap, `hours_supplied numeric(4,1)`, categorical confidence).
4. `docs/research/01-hackathon-and-domain.md` — Sections 2–7 (exact MYTO ex-VAT tariff tables, 30 verified NERC Order 307/2022 feeder caps, 20h Band A downgrade & Directive `NERC/2026/002` 20% credit formula, all 17 transitioned state regulators vs Federal NERC Forum Offices, CCU emails, kobo-reconciled Tunde/Amina/Chinedu sample cases).
5. `docs/research/03-core-architecture.md` — Sections 1–2 (exact `package.json`, `next.config.ts` 4-core guardrails, Neon + Drizzle HTTP schema & in-memory fallback).
6. `docs/research/06-tooling.md` — installed project-scoped skills and MCP servers.

## Tools — skills and MCP
Invoke these skills BEFORE writing the code they cover:
- **Project-scoped skills (`.claude/skills/` & `.agents/skills/`):**
  - `next-dev-loop` — verify Next.js `16.5.3` scaffold boots cleanly with zero schema/config warnings.
  - `neon-postgres` — Drizzle + `@neondatabase/serverless` HTTP pooling & schema patterns (**HARD OVERRIDE:** ignore any line in `neon-postgres` suggesting reading `.env` files — never read `.env*` secrets!).
- **Local installed skills:**
  - `work/skills/nextjs-app-router` — Next.js 16 App Router conventions & `next.config.ts`.
  - `work/skills/typescript-types` — strict Zod-derived TypeScript types (`strict: true`, zero `any`).
  - `mattpocock-skills` `tdd` & `domain-modeling` — test-first deterministic Naira/kobo billing, cap, prepaid, and jurisdiction engine.
  - `review-edge-case-hunter` — audit boundary cases (0 kWh, negative variance clamping, rounding, `>= 3` corroboration edge cases, 17th state Akwa Ibom transition note).
- **MCP servers (`.mcp.json`, when loaded in session):**
  - `context7` — live docs for `drizzle-orm@0.45.4`, `zod@4.6.7`, `vitest@5.1.2`.
  - `next-devtools` — confirm zero startup/config errors on Next 16.5.3.

## Owned paths
You have **exclusive write ownership** of:
- `package.json`
- `pnpm-lock.yaml`
- `tsconfig.json`
- `next.config.ts`
- `postcss.config.mjs`
- `eslint.config.mjs`
- `vitest.config.ts`
- `drizzle.config.ts`
- `.env.example`
- `.gitignore`
- `src/contracts/**`
- `src/lib/domain/**`
- `src/db/**`
- `tests/domain/**`

Do **NOT** write inside `src/app/**`, `src/components/**`, `src/hooks/**`, `src/lib/ai/**`, `src/lib/voice/**`, `src/lib/pdf/**`, `src/lib/client/**`, `public/**`, or `e2e/**`.

## Responsibilities
1. Initialize the clean Next.js `16.5.3` + React `19.3.1` + Tailwind `4.3.5` + TypeScript `5.9.3` workspace (using `pnpm@11.4.0` and Node `26.x`) with laptop 4-core/RAM guardrails and Vercel PDF tracing config.
2. Implement the complete Zod v4 boundary contracts in `src/contracts/` matching `docs/handoffs/contracts.md` 1:1.
3. Build and TDD-verify the 100% deterministic Nigerian electricity domain engine in `src/lib/domain/` (browser-safe, zero Node/DB imports, zero LLM calls).
4. Implement the Drizzle ORM Neon Postgres schema (`src/db/schema.ts`), seed script (`src/db/seed.ts`), and dual-mode `SupplyTrackerRepository` (`NeonSupplyTrackerRepository` + `InMemorySupplyTrackerRepository` fallback on `globalThis`).

## Scope
### In scope
- Exact pinned package manifest (`05-synthesis.md`) and `.gitignore` (ignoring `.claude/`, `.agents/`, `.mcp.json`, `skills-lock.json`, `.env*`, `.next/`, `node_modules/`, `playwright-report/`, `test-results/`).
- Canonical `src/contracts/` exports (`enums.ts`, `api.ts`, `audit.ts`, `voice.ts`, `feeders.ts`, `dispute.ts`, `index.ts`).
- Deterministic domain modules (`src/lib/domain/`):
  - `tariffs.ts` — exact ex-VAT MYTO 2024–2026 tariffs for AEDC, IE, EKEDC (`R1 = ₦4.00`, `Band A = ₦209.50`, Bands B–E for `NON_MD`/`MD1`/`MD2`), `VAT_RATE = 0.075`, all 11+ Nigerian DisCos lookup (`ALL_NIGERIAN_DISCOS`).
  - `feeders.ts` — all **30 real NERC Order 307/2022 feeders** with official names, business units, states, bands, monthly kWh caps, and seeded 7-day baseline series (`Sample Baseline Data`).
  - `appliances.ts` — 7 Nigerian home/SME appliance load models (LED bulbs, fans, fridge/freezer, clippers/salon dryer, TV, AC, iron/water dispenser) returning realistic monthly kWh min/max range.
  - `audit.ts` — pure kobo-safe calculators (`auditEstimatedBill`, `unpackPrepaidReceipt`, `evaluateBandASupply`, `calculateAuditVerdict`) with itemized `mathBreakdown[]`, tariff-override support, Band misclassification detection (`> 5%` deviation with zero debt), and `Directive No. NERC/2026/002` 20% credit math.
  - `jurisdiction.ts` — all **17 transitioned states** (SERCs including `LASERC` `consumeraffairs@laserc.com.ng` and Akwa Ibom `AKSERC` with Feb 17, 2027 transition note), all **19 federal states + FCT Abuja** (`NERC Forum Offices` with real emails/phones/addresses from `01-hackathon-and-domain.md`), and verified DisCo CCU contacts for AEDC, IE, and EKEDC.
  - `samples.ts` — reconciled **Tunde** (IE Lagos Band A 12.5h shortfall -> `LASERC`), **Amina** (AEDC Lugbe Band C 216 kWh cap `₦12,025.64` vs `₦68,000` -> `₦55,974.36` overcharge -> `NERC Abuja Forum`), and **Chinedu** (AEDC Gwarinpa `₦20,000` vend -> `₦13,500` units / `₦6,500` arrears deduction -> `CPR 2023 Reg 29(3)` -> `NERC Abuja Forum`) plus pre-authored localized 75–110 word everyday scripts across all 5 languages (`en`, `pcm`, `yo`, `ha`, `ig`) preserving exact Naira figures and Yorùbá/Igbo/Hausa diacritics.
  - `letter.ts` — formal Stage 1 (DisCo CCU, 15 working days `CPR 2023`) and Stage 2 (SERC / NERC Forum) letter text builder, `buildMailtoHref()`, and canonical `ADMINISTRATIVE_DISCLAIMER`.
- Drizzle schema (`src/db/schema.ts`) with `feeders`, read-only `feeder_baselines`, and live `supply_reports` (`hours_supplied numeric(4, 1) CHECK (0..24)`, `UNIQUE(feeder_id, report_date_wat, reporter_hash)`, indexed `ip_hash` + `created_at` for 15-min burst rate limit).
- Dual-mode repository (`src/db/repository.ts`) computing `Africa/Lagos` WAT date, strict `>= 3` distinct `reporter_hash` shortfall corroboration (`hours_supplied < 20`), ignoring `feeder_baselines` in corroboration counts, idempotent same-day upsert, and 15-min IP burst rate check.

### Out of scope
- Any Next.js UI pages, layouts, CSS, or React components (Role 3).
- Any Route Handlers under `src/app/api/**`, AI OCR calls, Spitch/YarnGPT TTS calls, or PDF generation (Role 2).
- Playwright E2E tests or Vercel deployment config (Role 4).

## Objectives
1. Unblock Wave 2 (Roles 2 & 3 running concurrently) with a rock-solid, zero-error TypeScript scaffold and 100% deterministic, TDD-verified domain & persistence layer.
2. Guarantee zero floating-point drift on Nigerian Naira calculations and zero mixing of `Sample Baseline Data` into live community corroboration counts.

## Requirements
- **[P0]** Pin exact dependency versions from `docs/research/05-synthesis.md` (`next@16.5.3`, `react@19.3.1`, `zod@4.6.7`, `typescript@5.9.3`, `tailwindcss@4.3.5`, `drizzle-orm@0.45.4`, `@neondatabase/serverless@1.2.2`, `@react-pdf/renderer@4.9.2`, `ai@7.1.14`, `@ai-sdk/google@4.0.145`, `@ai-sdk/openai@4.0.140`, `spitch@1.53.0`, `lucide-react@1.94.0`, `vitest@5.1.2`, `@playwright/test@1.66.1`).
- **[P0]** Configure `next.config.ts` with `productionBrowserSourceMaps: false`, `experimental: { cpus: 4, workerThreads: false }`, `serverExternalPackages: ['@react-pdf/renderer']`, `outputFileTracingIncludes: { '/api/pdf': ['./src/lib/pdf/fonts/**/*'] }`, and `images: { unoptimized: true }`. Verify no Next 16.5.3 config warnings.
- **[P0]** Implement every schema in `docs/handoffs/contracts.md` under `src/contracts/` with strict TypeScript exports.
- **[P0]** Implement all domain modules (`tariffs.ts`, `feeders.ts`, `appliances.ts`, `audit.ts`, `jurisdiction.ts`, `samples.ts`, `letter.ts`) with pure browser-safe exports from `src/lib/domain/index.ts`.
- **[P0]** Reconcile the 3 sample personas to kobo precision: Tunde (`₦67,563.75` / `300 kWh` / `12.5h` / `₦13,512.75` 20% credit / `LASERC`), Amina (`₦68,000.00` vs `₦12,025.64` Lugbe Band C 216 kWh cap -> `₦55,974.36` overcharge / `NERC Abuja Forum`), Chinedu (`₦20,000.00` vend -> `₦13,500.00` energy / `₦6,500.00` arrears deduction / `Reg 29(3)` / `NERC Abuja Forum`).
- **[P0]** Implement Drizzle schema (`hours_supplied numeric(4, 1)`), `NeonSupplyTrackerRepository`, `InMemorySupplyTrackerRepository` (`globalThis` persisted), `getSupplyTrackerRepository()`, and `src/db/seed.ts`.
- **[P0]** Write comprehensive Vitest TDD suite in `tests/domain/` covering tariffs, VAT, estimated caps, tariff override (e.g., Enugu `₦160.40/kWh`), prepaid unpacking & misclassification, Band A downgrade/20% credit, all 17 transitioned states vs 19 federal states + FCT Abuja, all 3 sample personas, letter/mailto generation, and repository corroboration (`< 3` vs `>= 3` distinct reporters, duplicate same-day upsert, baseline isolation, 15-min rate limit).
- **[P1]** Add `"scripts"` in `package.json`: `dev`, `build`, `start`, `typecheck` (`tsc --noEmit`), `lint`, `test` (`vitest run`), `test:e2e` (`playwright test`), `db:push` (`drizzle-kit push`), `db:seed` (`tsx src/db/seed.ts`).
- **[P1]** Author `.env.example` with the exact 6 canonical environment variable placeholders from `contracts.md` and `.gitignore` excluding `.claude/`, `.agents/`, `.mcp.json`, `.env*`, `.next/`.

## Dependencies
- **Blocked by:** Step 8 Human Approval Gate (`"yes"`).
- **Blocks:** Role 2 (`ai-voice-api`) and Role 3 (`frontend-ux`) cannot begin Wave 2 until Role 1 reports `[READY]` with `pnpm typecheck && pnpm test` green.

## Constraints
- **Personal Hackathon Override:** Bypass `monkies-brain` completely — do not attempt any `work:brain-pull`.
- **Zero Comments:** No comments in `.ts` files (only single-line `// TEMPORARY — ...` if explicitly sanctioned).
- **Strict TypeScript:** Zero `any`, zero `@ts-ignore`, zero unsafe `!`.
- **Browser Safety of `src/lib/domain/`:** Never import `node:*`, `drizzle-orm`, or `@neondatabase/serverless` inside `src/lib/domain/` or `src/contracts/` (Role 3 imports them directly in client components).
- **No Unapproved Dependencies:** Do not add packages beyond `05-synthesis.md` without PM approval.
- **Secrets & Git:** Never read `.env*` files; never run `git commit` or `git push`.

## Deliverables
- **[P0]** Root configuration (`package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `drizzle.config.ts`, `.env.example`, `.gitignore`).
- **[P0]** `src/contracts/` implementing 100% of `docs/handoffs/contracts.md`.
- **[P0]** `src/lib/domain/` implementing full deterministic Nigerian power math, 30 real feeders, 17-state + federal jurisdiction router, 3 reconciled sample personas + 15 localized scripts, and Stage 1/2 letter & mailto builders.
- **[P0]** `src/db/` (`schema.ts`, `client.ts`, `repository.ts`, `seed.ts`) with Neon HTTP + in-memory fallback.
- **[P0]** `tests/domain/` passing Vitest suite covering all domain & repository invariants.

## Acceptance criteria
1. `pnpm install` completes cleanly on Node `26.x` / pnpm `11.4.0` with zero peer-dependency errors for `eslint-config-next@16.5.3` / `typescript@5.9.3` / `ai@7.1.14` / `zod@4.6.7`.
2. `pnpm typecheck` exits `0` with `strict: true` and zero `any` or `@ts-ignore` occurrences (`grep -rn "as any\|@ts-ignore" src/ tests/` returns empty).
3. `pnpm test` exits `0` with all domain and repository tests passing, explicitly asserting:
   - Tunde verdict = `red`, `downgradeEligible: true`, `estimatedCreditNaira: 13512.75`, Stage 2 = `LASERC` (`consumeraffairs@laserc.com.ng`).
   - Amina verdict = `red`, `regulatedOrFairValueNaira: 12025.64`, `varianceNaira: 55974.36`, Stage 2 = `NERC Abuja Forum` (`abujaforum@nerc.gov.ng`).
   - Chinedu verdict = `amber`, `totalDeductionsNaira: 6500`, `lostUnitsKwh` ≈ `28.86`, cites `Reg 29(3)`, Stage 2 = `NERC Abuja Forum`.
   - Enugu tariff override (`₦160.40/kWh`) sets `tariffSource: 'manual_override'` and recalculates VAT (`7.5%`) accurately.
   - All 17 transitioned states resolve to `state_regulator` (Akwa Ibom carries Feb 17, 2027 transition note) and all 19 remaining states + FCT Abuja resolve to `federal_nerc`.
   - `InMemorySupplyTrackerRepository` accepts `12.5` hours, keeps `isCorroborated: false` for 0/1/2 reporters regardless of baseline rows, flips `isCorroborated: true` at 3 distinct reporters `< 20h`, upserts same-day duplicate reporter without incrementing distinct count, and rejects >10 requests/15min with rate-limit error.
4. `src/lib/domain/` and `src/contracts/` contain zero server-only imports (`node:*`, `drizzle-orm`, `@neondatabase/serverless`).
5. `.gitignore` excludes `.claude/`, `.agents/`, `.mcp.json`, and `.env*`; `.env.example` contains exactly the 6 canonical env var names with empty values.
