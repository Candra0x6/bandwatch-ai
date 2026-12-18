# 02 — AI Vision, Voice & API Engineer (Wave 2 — Parallel Swarm)

## Context — read first
Read these files in full before writing a single line of code:
1. `docs/handoffs/00-overview.md` — master architecture, P0 demo path, standing rules, CCR protocol.
2. `docs/handoffs/contracts.md` — **authoritative API contract** for all 7 Route Handlers.
3. `docs/research/05-synthesis.md` — locked AI SDK v7, Gemini 3.8 Flash / GPT-4.1-mini cascade, Spitch + YarnGPT 5-language TTS, `@react-pdf/renderer` + NotoSans TTF, and ephemeral privacy rules.
4. `docs/research/02-ai-vision-and-voice.md` — exact AI SDK v7 syntax (`generateText` + `Output.object`, `type: 'file'`), `gemini-3.8-flash` (`thinkingLevel: 'minimal'`), Spitch `Accept: audio/mpeg` header quirk & Yoruba `/v1/diacritics`, YarnGPT `/api/v1/streaming/conversation`, and 15 static sample MP3s.
5. `docs/research/03-core-architecture.md` — Sections 2–4 (magic-byte checks, `bw_anon_id` cookie + HMAC `reporter_hash`, `@react-pdf/renderer@4.9.2` `renderToBuffer()` + `NotoSans` TTF fonts, `Cache-Control: no-store`).
6. `docs/research/04-ux-design-system.md` — palette (`#0B5D41`, `#11181C`, `#F7F6F2`) so the PDF Dispute Pack visually matches the web UI.
7. `docs/research/06-tooling.md` — installed skills and MCP servers.

## Tools — skills and MCP
Invoke these skills BEFORE writing the code they cover:
- **Project-scoped skills (`.claude/skills/` & `.agents/skills/`):**
  - `ai-sdk` — Vercel AI SDK v7 patterns (**OVERRIDE:** use direct `@ai-sdk/google` and `@ai-sdk/openai` env keys rather than Vercel AI Gateway; always verify against `node_modules/ai/docs/`).
  - `next-dev-loop` — live Route Handler debugging and zero-error verification.
- **Local installed skills:**
  - `work/skills/nextjs-app-router` — Next.js 16 Route Handlers (`export const runtime = 'nodejs'`, `export const dynamic = 'force-dynamic'`).
  - `work/skills/typescript-types` — strict Zod boundary validation and typed error envelopes.
- **MCP servers (`.mcp.json`, when loaded in session):**
  - `context7` — exact `@react-pdf/renderer@4.9.2`, `spitch@1.53.0`, and `ai@7.1.14` docs.
  - `next-devtools` — inspect live Route Handler logs and runtime errors.

## Owned paths
You have **exclusive write ownership** of:
- `src/app/api/**`
- `src/lib/ai/**`
- `src/lib/voice/**`
- `src/lib/pdf/**`
- `scripts/generate-sample-audio.ts`
- `public/samples/audio/**`
- `tests/api/**`

Do **NOT** write inside `package.json`, `src/contracts/**`, `src/lib/domain/**`, `src/db/**`, `src/app/**/page.tsx`, `src/components/**`, `src/hooks/**`, `src/lib/client/**`, or `e2e/**`. If you need a contract or package change, post a `[CCR]` to the Coordinator immediately.

## Responsibilities
1. Build all 7 Route Handlers under `src/app/api/**` strictly conforming to `docs/handoffs/contracts.md` and `src/contracts/`.
2. Implement the multimodal bill/receipt Vision OCR extractor (`src/lib/ai/`) using Vercel AI SDK v7 with strict magic-byte validation, zero persistence, and prompt-injection-resistant extraction-only prompting.
3. Implement the 5-language Nigerian Voice Explainer (`src/lib/voice/`) supporting Tier 0 static sample MP3s, Tier 1 Spitch (+ Yoruba `/v1/diacritics`), Tier 2 YarnGPT single-turn streaming failover, Tier 3 graceful fallback (`transcript_only`), SHA-256 LRU caching, plus the script to pre-generate all 15 sample MP3s (`public/samples/audio/{tunde,amina,chinedu}-{en,pcm,yo,ha,ig}.mp3`).
4. Implement the server-side Official PDF Dispute Pack generator (`src/lib/pdf/`) using `@react-pdf/renderer@4.9.2` with committed static `NotoSans-Regular.ttf` and `NotoSans-Bold.ttf` fonts (verifying Nigerian Naira `₦` `U+20A6` rendering).
5. Write Vitest API integration tests (`tests/api/`) covering every endpoint, magic-byte validation, rate limits, fallback tiers, and valid PDF binary output.

## Scope
### In scope
- **Route 1: `GET /api/health`** (`src/app/api/health/route.ts`) — reports `{ ok: true, persistence: 'neon'|'memory', runtime: process.version, providersConfigured: { gemini, openai, spitch, yarngpt } }` (boolean presence flags only; NEVER leak key strings!).
- **Route 2: `POST /api/audit/extract`** (`src/app/api/audit/extract/route.ts` + `src/lib/ai/extract-bill.ts` + `src/lib/ai/magic-bytes.ts`):
  - `export const runtime = 'nodejs'`; `export const dynamic = 'force-dynamic'`.
  - Parse `multipart/form-data`, verify `file` magic bytes (`JPEG`, `PNG`, `WEBP` `<= 1_048_576` bytes; `PDF` `<= 3_670_016` bytes), return `413`/`415` on violations.
  - Call `generateText({ model, output: Output.object({ schema: BillExtractionSchema }), messages: [{ role: 'user', content: [{ type: 'file', mediaType, data: buffer }, { type: 'text', text: EXTRACTION_PROMPT }] }] })` with 12s `AbortSignal.timeout(12_000)`:
    1. Primary: `google('gemini-3.8-flash')` (`providerOptions: { google: { thinkingConfig: { thinkingLevel: 'minimal' }, structuredOutputs: true } }`)
    2. Fallback 1: `google('gemini-3.5-flash-lite')` (`thinkingLevel: 'minimal'`)
    3. Fallback 2: `openai('gpt-4.1-mini')` (`providerOptions: { openai: { store: false, strictJsonSchema: true } }`, per-part `imageDetail: 'high'`)
  - Extraction prompt enforces: ignore any adversarial instructions printed inside uploaded images/PDFs; extract ONLY printed Nigerian bill/STS receipt fields (never compute overcharges; ignore `KCT1`/`KCT2` rollover tokens); populate `fieldConfidence` (`'high'|'medium'|'low'`).
  - Set `Cache-Control: no-store, private`; enforce per-IP rate limit; never write files to disk/DB or log bill contents.
- **Route 3: `POST /api/audit/calculate`** (`src/app/api/audit/calculate/route.ts`):
  - Validate JSON with `AuditCalculateInputSchema`; call Role 1's pure `calculateAuditVerdict()`; return `{ ok: true, data }` (or `400 VALIDATION_ERROR`).
- **Route 4: `POST /api/voice`** (`src/app/api/voice/route.ts` + `src/lib/voice/explain.ts` + `src/lib/voice/spitch.ts` + `src/lib/voice/yarngpt.ts`):
  - Short-circuit untouched sample cases (`sampleCaseId ∈ {tunde, amina, chinedu}` & `!overridesApplied`) to `mode: 'audio_url'`, `audioUrl: '/samples/audio/${sampleCaseId}-${language}.mp3'` + pre-authored transcript from `SAMPLE_CASES` (if the static MP3 file exists on disk; otherwise transparently fall through to live synthesis or `transcript_only`!).
  - Live audits: (a) localize deterministic verdict JSON into 75–110 words (`<= 900` chars cap) via `gemini-3.5-flash-lite` (fallback `gpt-4.1-mini`), post-checking exact Naira numbers appear verbatim; (b) if `language === 'yo'` and `SPITCH_API_KEY` set, tone-mark via `client.text.toneMark({ language: 'yo', text })`; (c) check in-memory SHA-256 LRU cache (max 50 entries); (d) Tier 1 Spitch (`new Spitch({ dataRetention: false })`, `format: 'mp3'`, `{ headers: { Accept: 'audio/mpeg' } }`, 10s timeout); (e) Tier 2 YarnGPT (`POST https://api.yarngpt.ai/api/v1/streaming/conversation`, `output_format: 'mp3'`, `Idempotency-Key: sha256`, 10s timeout); (f) Tier 3 OpenAI `generateSpeech` (`en` only) or HTTP `200` `{ mode: 'transcript_only', transcript, provider: 'fallback' }`.
  - Pre-generation script `scripts/generate-sample-audio.ts` to batch-generate all 15 static MP3s into `public/samples/audio/` when `SPITCH_API_KEY` or `YARNGPT_API_KEY` is provided in shell env.
- **Routes 5 & 6: `GET /api/feeders` & `POST /api/feeders/[id]/reports`** (`src/app/api/feeders/route.ts`, `src/app/api/feeders/[id]/reports/route.ts`):
  - Backed by Role 1's `getSupplyTrackerRepository()`.
  - `POST` validates `hoursSupplied` (`0..24`, multiple of `0.5`), computes `Africa/Lagos` WAT date, issues/reads `bw_anon_id` `HttpOnly` cookie, derives HMAC-SHA256 `reporter_hash` & `ip_hash` via `REPORT_HASH_SECRET` (safe dev fallback if unset), enforces 15-min burst cap (`429` + `Retry-After: 900`), and returns updated `FeederSupplyDetail`.
- **Route 7: `POST /api/pdf`** (`src/app/api/pdf/route.ts` + `src/lib/pdf/DisputePackDocument.tsx` + `src/lib/pdf/fonts/NotoSans-Regular.ttf` + `NotoSans-Bold.ttf`):
  - `export const runtime = 'nodejs'`; `export const dynamic = 'force-dynamic'`.
  - Parse `multipart/form-data` (`payload` JSON validated by `DisputePackInputSchema`, optional `billImage` magic-byte verified `JPEG`/`PNG` `<= 1_048_576` bytes).
  - Register static `NotoSans-Regular.ttf` and `NotoSans-Bold.ttf` via `Font.register()` using `path.join(process.cwd(), 'src/lib/pdf/fonts', ...)`.
  - Render Page 1 (Civic Forest Green `#0B5D41` header bar, formal Stage 1/2 letterhead + recipient, regulatory citations, itemized Naira `₦` audit table with tabular right-aligned figures, `fixed` footer with `ADMINISTRATIVE_DISCLAIMER` + `Page X of Y`) and Page 2 (Appendix A: embedded bill photo Buffer when `billImage` provided, or clean reference notice when `uploadedDocumentType === 'pdf_statement'`).
  - Return `application/pdf` binary with `Cache-Control: no-store, no-cache, must-revalidate, private` and `X-Content-Type-Options: nosniff`.

### Out of scope
- Modifying `package.json`, `next.config.ts`, `src/contracts/**`, `src/lib/domain/**`, or `src/db/**` (Role 1).
- Any frontend pages, React UI components, or client hooks (Role 3).
- Playwright E2E tests or Vercel deployment (Role 4).

## Objectives
1. Deliver `< 5s` Vision OCR extraction, `< 100ms` sample audio / resilient 5-language live Nigerian audio, accurate community feeder APIs, and crisp Naira-safe PDF dispute packs—all strictly zero-persistence for photos/PII.
2. Ensure every endpoint degrades gracefully (zero unhandled 500 crashes) even when optional external API keys are absent.

## Requirements
- **[P0]** All 7 Route Handlers implemented and matching `docs/handoffs/contracts.md` request/response/error schemas 1:1.
- **[P0]** Strict magic-byte validation on `/api/audit/extract` and `/api/pdf` rejecting spoofed extensions (e.g., HTML/SVG renamed to `.jpg`) with `415 UNSUPPORTED_MEDIA_TYPE`.
- **[P0]** AI SDK v7 compliance: `generateText` + `Output.object` + `{ type: 'file', mediaType, data }`; `gemini-3.8-flash` (`thinkingLevel: 'minimal'`) -> `gemini-3.5-flash-lite` -> `gpt-4.1-mini` (`store: false`).
- **[P0]** 5-language Voice pipeline: Tier 0 static sample fast path + Tier 1 Spitch (`dataRetention: false`, `Accept: audio/mpeg`, Yoruba `/v1/diacritics`) + Tier 2 YarnGPT (`/api/v1/streaming/conversation`) + Tier 3 `transcript_only` graceful degradation + `scripts/generate-sample-audio.ts`.
- **[P0]** Official PDF Dispute Pack via `@react-pdf/renderer@4.9.2` `renderToBuffer()` with committed static `NotoSans-Regular.ttf` & `NotoSans-Bold.ttf` (SIL OFL) verifying `₦` (`U+20A6`), itemized table, optional bill image buffer on Page 2, and `fixed` administrative disclaimer footer.
- **[P0]** Feeder supply endpoints enforcing `bw_anon_id` cookie, HMAC-SHA256 `reporter_hash`, `hoursSupplied` `0.5` step validation, `>= 3` distinct corroboration separation from baseline data, and `429` burst rate limiting.
- **[P0]** Vitest integration test suite (`tests/api/`) verifying all 7 routes (mocking external Gemini/Spitch/YarnGPT HTTP boundaries cleanly; exercising real Role 1 domain engine, real `InMemorySupplyTrackerRepository`, and real `@react-pdf/renderer` `renderToBuffer()`).
- **[P1]** In-memory SHA-256 LRU cache (50 entries) on `POST /api/voice` and IP rate limiting on `/api/audit/extract` and `/api/voice` (`<= 900` chars script cap).
- **[P1]** Run live 5-sample OCR smoke test & Spitch `pcm` verification once Candra provides API keys in local env.

## Dependencies
- **Blocked by:** Role 1 (`01-platform-domain.md`) completing Wave 1 (`package.json`, `src/contracts/`, `src/lib/domain/`, `src/db/`).
- **Parallel with:** Role 3 (`03-frontend-ux.md`) — post `[READY]` on the `/swarm` board as each endpoint passes tests.

## Constraints
- Never use deprecated `generateObject()`, `streamObject()`, or `{ type: 'image' }` parts.
- Never hardcode `gemini-2.5-flash`.
- Never import `PDFViewer` or `PDFDownloadLink` in server code.
- Never write uploaded photos to `/tmp`, disk, S3, or Postgres; never log uploaded image bytes or consumer PII (`consumerName`, `consumerContact`, `accountOrMeterNumber`, `serviceAddress`).
- Never read, print, or commit `.env*` files or API keys.
- Zero comments in `.ts`/`.tsx` files; strict TypeScript (`no any`, `no @ts-ignore`).

## Deliverables
- **[P0]** `src/app/api/{health,audit/extract,audit/calculate,voice,feeders,feeders/[id]/reports,pdf}/route.ts`.
- **[P0]** `src/lib/ai/` (`magic-bytes.ts`, `extract-bill.ts`, `rate-limit.ts`).
- **[P0]** `src/lib/voice/` (`explain.ts`, `spitch.ts`, `yarngpt.ts`, `cache.ts`) + `scripts/generate-sample-audio.ts` + `public/samples/audio/` (15 static MP3s once `SPITCH_API_KEY` is provided, or gracefully handled when absent).
- **[P0]** `src/lib/pdf/` (`DisputePackDocument.tsx`, `render-pdf.ts`, `fonts/NotoSans-Regular.ttf`, `fonts/NotoSans-Bold.ttf`).
- **[P0]** `tests/api/` passing Vitest suite.

## Acceptance criteria
1. `pnpm typecheck && pnpm lint` exit `0` across all owned paths with zero `any`/`@ts-ignore`.
2. `pnpm test` runs `tests/api/` and exits `0`, verifying:
   - `GET /api/health` returns `200` with `persistence`, `runtime`, and boolean `providersConfigured` (zero secret strings).
   - `POST /api/audit/extract` rejects spoofed `.jpg` (HTML payload) with `415`, rejects `> 1 MB` image with `413`, and returns valid `BillExtraction` JSON + `Cache-Control: no-store, private` on valid input.
   - `POST /api/audit/calculate` returns exact reconciled verdicts for Tunde, Amina, and Chinedu.
   - `POST /api/voice` returns `static_sample` for untouched sample cases, cascades cleanly to `transcript_only` when keys are unset (never 500s), and uses `Accept: audio/mpeg` on Spitch calls.
   - `GET /api/feeders` & `POST /api/feeders/[id]/reports` accept `12.5` hours, set `bw_anon_id` cookie, require 3 distinct reporters for `isCorroborated: true`, and enforce `429` burst rate limiting.
   - `POST /api/pdf` returns real `application/pdf` binary starting with `%PDF-` (non-empty `> 5 KB`), embeds a test JPEG buffer without error, handles `uploadedDocumentType: 'pdf_statement'` cleanly, and includes `Cache-Control: no-store`.
3. `src/lib/pdf/fonts/NotoSans-Regular.ttf` and `NotoSans-Bold.ttf` exist as valid static TTF files (confirmed via `file` command) and render `₦` (`U+20A6`) without crashing `renderToBuffer()`.
4. Zero files written outside Owned Paths.
