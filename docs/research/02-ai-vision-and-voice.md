# 02 — AI Vision OCR & 5-Language Nigerian Voice Tech Stack

## Summary

1. **Vercel AI SDK v7 (`ai@7.1.14`) breaks legacy v4/v5 patterns:** `generateObject` / `streamObject` are deprecated since v6 (`PR #10754`) and replaced by `generateText` + `Output.object({ schema })`. In v7, all packages are ESM-only (Node `>=22`, matching local `v26.12.1`), `zod@4.6.7` is natively supported (`^3.25.76 || ^4.1.8`), image prompt parts now use `{ type: 'file', mediaType: 'image/jpeg', data }` (`replace-image-message-part-with-file`), and `generateSpeech` is stable.
2. **Critical 2026 OCR model catch — do NOT hardcode `gemini-2.5-flash`:** Google officially deprecated `gemini-2.5-flash` and automatically reroutes its API requests to `gemini-3.5-flash-lite` (`$0.30` in / `$2.50` out per 1M tokens). For wrinkled Nigerian electricity bills, thermal prepaid receipts, SMS screenshots, and PDFs (`prd.md:40, 49-54`), use **`gemini-3.8-flash`** (primary; native PDF + 1M context + free tier; paid `$0.75/$3.75` per 1M through Dec 31, 2026) with `providerOptions.google.thinkingConfig.thinkingLevel = 'minimal'` to keep extraction under 5 seconds, backed by **`gemini-3.5-flash-lite`** (fast/cheap fallback) and **`gpt-4.1-mini`** (cross-vendor fallback via `@ai-sdk/openai@4.0.140` Responses API, `$0.40/$1.60` per 1M, native PDF + vision). Keep OCR strictly extraction-only—never let the LLM calculate Naira overcharges (`prd.md:130`).
3. **Only two TTS APIs natively support ALL FIVE PRD languages (`English`, `Nigerian Pidgin`, `Yoruba`, `Hausa`, `Igbo`):** **Spitch (`spitch@1.53.0`)** and **YarnGPT (`api.yarngpt.ai`)**. Global platforms fail the 5-language requirement (`prd.md:70, 133, 145`): **Gemini 3.8 Flash TTS** covers English, Hausa, and Igbo but omits **Yoruba** and **Nigerian Pidgin** (and outputs WAV/PCM, not MP3); **ElevenLabs Eleven v3** covers English, Yoruba, Hausa, and Igbo but omits native **Nigerian Pidgin**; **OpenAI `gpt-4o-mini-tts`** and **Azure AI Speech** cover only English (`en-NG` on Azure) natively without Yoruba, Hausa, Igbo, or Pidgin neural TTS.
4. **Recommended resilient voice architecture:** Pair (a) deterministic verdict facts → fast LLM localization into everyday non-legalistic scripts (plus Spitch `POST /v1/diacritics` Yoruba tone-marking), with (b) **Tier 0** pre-generated static MP3s for all 3 sample cases × 5 languages (15 files in `public/samples/audio/`, 0ms latency, $0 runtime cost), **Tier 1** live **Spitch** synchronous MP3 synthesis (`POST /v1/speech`), **Tier 2** live **YarnGPT** single-turn streaming failover (`POST /api/v1/streaming/conversation`, MP3), and **Tier 3** graceful transcript + optional English/browser TTS fallback. Always serve **`audio/mpeg` (MP3)** and pre-unlock/synchronous-play `<audio>` to avoid iOS Safari `NotAllowedError` after async `fetch()`.

---

## Findings

### 1. Verified npm Package Versions & Vercel AI SDK v7 API Contract

All versions below were verified directly against the npm registry via `npm view` on 2026-12-18:

| Package | Latest Stable Version | Peer Dependencies / Runtime | Notes for BandWatch AI |
| :--- | :--- | :--- | :--- |
| `ai` | **`7.1.14`** | `zod: ^3.25.76 \|\| ^4.1.8`; Node `>=22`, ESM-only | Core SDK (`generateText`, `Output.object`, `generateSpeech`) ([ai-sdk.dev/docs](https://ai-sdk.dev/docs), [v7 migration guide](https://github.com/vercel/ai/blob/main/content/docs/08-migration-guides/23-migration-guide-7-0.mdx), read 2026-12-18). |
| `@ai-sdk/google` | **`4.0.145`** | `zod: ^3.25.76 \|\| ^4.1.8` | Google Generative AI provider; supports `thinkingConfig.thinkingLevel` for Gemini 3+/4 models and native PDF/image `file` parts ([15-google.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/15-google.mdx), read 2026-12-18). |
| `@ai-sdk/openai` | **`4.0.140`** | `zod: ^3.25.76 \|\| ^4.1.8` | Defaults to OpenAI Responses API (`openai('gpt-4.1-mini')`), supporting inline image + PDF file parts and `strictJsonSchema: true` ([03-openai.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/03-openai.mdx), read 2026-12-18). |
| `zod` | **`4.6.7`** | None | Fully satisfies AI SDK v7 peer range (`^4.1.8`); single schema source for OCR contracts, domain logic, and API validation (`00-brief.md:40`). |
| `spitch` | **`1.53.0`** | Node fetch-compatible | Official TypeScript SDK for Spitch REST API (`https://api.spitch.app`), typed `SpeechGenerateParams` with all 28 voices + `toneMark` ([spitch-typescript README](https://github.com/spi-tch/spitch-typescript/blob/main/README.md), read 2026-12-18). |
| `@google/genai` | **`3.11.1`** | Node ESM/TS | Only needed if calling Gemini TTS directly (`v1beta` Interactions API); NOT required if using `@ai-sdk/google` for OCR/LLM and Spitch/YarnGPT for TTS ([speech-generation](https://ai.google.dev/gemini-api/docs/speech-generation), read 2026-12-18). |

**Structured Output & Multimodal API Changes in AI SDK v6 → v7:**
- **`generateText` + `Output.object()` replaces `generateObject`:** `generateObject` and `streamObject` were deprecated in AI SDK 6 ([PR #10754](https://github.com/vercel/ai/blob/main/content/docs/08-migration-guides/24-migration-guide-6-0.mdx), read 2026-12-18). Although still exported in `packages/ai/src/generate-object/index.ts` for backwards compatibility, official v7 core docs standardize on `generateText({ model, output: Output.object({ schema }), messages })` reading `result.output` ([10-generating-structured-data.mdx](https://github.com/vercel/ai/blob/main/content/docs/03-ai-sdk-core/10-generating-structured-data.mdx), read 2026-12-18).
- **Unified `type: 'file'` for BOTH images and PDFs:** AI SDK 7's `replace-image-message-part-with-file` migration replaces legacy `{ type: 'image', image }` message parts with `{ type: 'file', mediaType: 'image/jpeg' | 'image/png' | 'image', data: Buffer | Uint8Array | string }`, and uses `{ type: 'file', mediaType: 'application/pdf', data, filename }` for PDFs ([03-prompts.mdx](https://github.com/vercel/ai/blob/main/content/docs/02-foundations/03-prompts.mdx), [23-migration-guide-7-0.mdx](https://github.com/vercel/ai/blob/main/content/docs/08-migration-guides/23-migration-guide-7-0.mdx), read 2026-12-18).
- **Stable `generateSpeech`:** Renamed from `experimental_generateSpeech` in AI SDK 7 (`rename-experimental-generate-speech`), usable directly with `openai.speech('gpt-4o-mini-tts')` if an English fallback is ever invoked ([37-speech.mdx](https://github.com/vercel/ai/blob/main/content/docs/03-ai-sdk-core/37-speech.mdx), read 2026-12-18).

---

### 2. Multimodal Vision OCR Model Comparison (Bills, Thermal Receipts, SMS Screenshots & PDFs)

#### Critical Model Lifecycle Finding (`gemini-2.5-flash`)
Per Google's official deprecation schedule ([ai.google.dev/gemini-api/docs/deprecations](https://ai.google.dev/gemini-api/docs/deprecations), read 2026-12-18):
- **`gemini-2.5-flash` is deprecated** and removed from Google AI Studio model selection. API requests sent to `gemini-2.5-flash` **automatically route to `gemini-3.5-flash-lite`** and bill at `gemini-3.5-flash-lite` rates (`$0.30 / 1M input`, `$2.50 / 1M output`).
- Google's active production Flash models for multimodal document/image extraction as of December 2026 are **`gemini-3.8-flash`** (strongest Flash intelligence & spatial/table parsing), **`gemini-3.6-flash`** (previous-gen Flash), and **`gemini-3.5-flash-lite`** (lowest-cost/lowest-latency document parser), alongside **`gemini-4-hydrogen`** (`$1.50 / $7.50` per 1M) ([models](https://ai.google.dev/gemini-api/docs/models), [pricing](https://ai.google.dev/gemini-api/docs/pricing), read 2026-12-18).

#### Multimodal OCR Comparison Matrix

| Criterion | `gemini-3.8-flash` (Google, Recommended Primary) | `gemini-3.5-flash-lite` (Google, Auto-target of `gemini-2.5-flash`) | `gpt-4.1-mini` (OpenAI, Cross-Vendor Fallback) | `gpt-4o-mini` (OpenAI, Legacy Budget) |
| :--- | :--- | :--- | :--- | :--- |
| **Lifecycle (Dec 2026)** | Active GA flagship Flash ([gemini-3.8-flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash), read 2026-12-18) | Active GA; auto-serves deprecated `gemini-2.5-flash` ([deprecations](https://ai.google.dev/gemini-api/docs/deprecations), read 2026-12-18) | Active via Responses API ([03-openai.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/03-openai.mdx), read 2026-12-18) | Active legacy small vision model ([OpenAI docs](https://platform.openai.com/docs/models/gpt-4o-mini), read 2026-12-18) |
| **Free Tier** | **Yes** on Google AI Studio (content used to improve Google products) ([pricing](https://ai.google.dev/gemini-api/docs/pricing), read 2026-12-18) | **Yes** on Google AI Studio (same free-tier data policy) ([pricing](https://ai.google.dev/gemini-api/docs/pricing), read 2026-12-18) | No permanent free API tier | No permanent free API tier |
| **Paid Price (per 1M tokens)** | `$0.75` in / `$3.75` out through Dec 31, 2026 (`$1.50/$7.50` from Jan 1, 2027) ([pricing](https://ai.google.dev/gemini-api/docs/pricing), read 2026-12-18) | `$0.30` in / `$2.50` out (text/image/PDF) ([pricing](https://ai.google.dev/gemini-api/docs/pricing), read 2026-12-18) | `$0.40` in (`$0.10` cached) / `$1.60` out ([OpenAI docs](https://platform.openai.com/docs/models/gpt-4.1-mini), read 2026-12-18) | `$0.15` in (`$0.075` cached) / `$0.60` out ([OpenAI docs](https://platform.openai.com/docs/models/gpt-4o-mini), read 2026-12-18) |
| **Est. Cost / Bill Audit** (~1.5K in + 450 out tokens) | `~$0.0028` (~₦4.50) | `~$0.0016` (~₦2.50) | `~$0.0013` (~₦2.10) | `~$0.0005` (~₦0.80) |
| **Context / Max Output** | 1,048,576 / 65,536 ([gemini-3.8-flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash), read 2026-12-18) | 1,048,576 / 65,536 ([gemini-3.5-flash-lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite), read 2026-12-18) | 1,047,576 / 32,768 ([OpenAI docs](https://platform.openai.com/docs/models/gpt-4.1-mini), read 2026-12-18) | 128,000 / 16,384 ([OpenAI docs](https://platform.openai.com/docs/models/gpt-4o-mini), read 2026-12-18) |
| **Native PDF & Image Limits** | Up to **50 MB** & **1,000 PDF pages** (inline or Files API); renders PDF pages at 2 MP / 288 DPI (`low` ~280, `medium` ~560, `high` ~1,120 tok/pg) ([document-processing](https://ai.google.dev/gemini-api/docs/document-processing), read 2026-12-18) | Same native PDF & image pipeline (up to 50 MB / 1,000 pages) ([document-processing](https://ai.google.dev/gemini-api/docs/document-processing), read 2026-12-18) | Images up to **20 MB/image**; native inline PDF + image supported in `@ai-sdk/openai` Responses API (`passThroughUnsupportedFiles: false` allows images & PDFs) ([03-openai.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/03-openai.mdx), read 2026-12-18) | Images up to **20 MB/image** (`detail: 'high'` 512×512 tiling); weaker on dense multi-column scanned bills than `gpt-4.1-mini` |
| **Structured Output & Latency Controls** | Native JSON Schema (`structuredOutputs: true` default); set `thinkingConfig: { thinkingLevel: 'minimal' }` to avoid 2–5s reasoning overhead ([15-google.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/15-google.mdx), read 2026-12-18) | Native JSON Schema; fastest Google option for clean SMS screenshots & simple receipts (`thinkingLevel: 'minimal'`) | Strict JSON Schema (`strictJsonSchema: true` default); `providerOptions.openai.imageDetail = 'high'` for fine thermal receipt digits; `store: false` for privacy ([03-openai.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/03-openai.mdx), read 2026-12-18) | Strict JSON Schema; non-reasoning so low latency, but higher digit misreads on low-contrast wrinkled thermal receipts |

**Privacy & Data Governance Nuance (Critical for `prd.md:157`):**
- On **Google AI Studio Free Tier**, Google's terms explicitly state `"Content used to improve our products"`; on **Google Paid Tier**, `"Content not used to improve our products"` ([pricing](https://ai.google.dev/gemini-api/docs/pricing), read 2026-12-18).
- On **OpenAI Responses API** via `@ai-sdk/openai`, `store` defaults to **`true`** ([03-openai.mdx](https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/03-openai.mdx), read 2026-12-18); Role 2 **must** explicitly pass `providerOptions: { openai: { store: false } }` so uploaded consumer electricity bills (which contain customer names, addresses, and meter numbers) are not stored server-side by OpenAI.

---

### 3. Primary-Source Benchmark: 5-Language Nigerian TTS Providers

The PRD requires clear, everyday, non-legalistic spoken explanations in **all five languages**: **English**, **Nigerian Pidgin**, **Yoruba**, **Hausa**, and **Igbo** (`prd.md:70, 133, 145`). Every provider below was verified against primary vendor documentation or official SDK source code on 2026-12-18.

#### Explicit 5-Language Capability & Pricing Matrix

| Provider & Model | English (`en` / `en-NG`) | Nigerian Pidgin (`pcm`) | Yoruba (`yo`) | Hausa (`ha`) | Igbo (`ig`) | 5/5 Coverage? | Pricing & Free Tier | Output Formats & API Pattern |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **Spitch** (`POST /v1/speech`, SDK `spitch@1.53.0`) | **Yes** (Nigerian English: `john`, `lucy`, `lina`, `jude`, `henry`, `kani`, `remi`, `kingsley`) | **Yes** (Native: `ufoma`, `tega`, `justice`, `boma`) | **Yes** (Native: `sade`, `segun`, `femi`, `funmi` + `POST /v1/diacritics` tone-marking API) | **Yes** (Native: `amina`, `aliyu`, `hasan`, `zainab`) | **Yes** (Native: `ngozi`, `amara`, `obinna`, `ebuka`) | **YES (5/5)** | **$1 free API credit** (~11.9 min TTS); PAYG **`$0.0014/sec`** (`$0.084/min`); tone marking `$1 / 10K words` ([spitch.app](https://spitch.app/pricing), [speech.ts](https://github.com/spi-tch/spitch-typescript/blob/main/src/resources/speech.ts), read 2026-12-18) | **Synchronous binary audio**: `mp3`, `wav`, `ogg_opus`, `webm_opus`, `flac`, `pcm_s16le`; `speed` `0.7–1.2`; official TS SDK |
| **YarnGPT** (`api.yarngpt.ai/api/v1/*`) | **Yes** (Nigerian English; dynamic voices via `GET /api/v1/voices`) | **Yes** (Native `pcm`) | **Yes** (Native `yo`) | **Yes** (Native `ha`) | **Yes** (Native `ig`) | **YES (5/5)** | **Yarn Free: ₦0/mo** (5,000 credits ≈ 5 min); Starter ₦5,000/mo (15K credits ≈ 16 min); top-ups from ₦2,500 via Paystack ([yarngpt.ai/pricing](https://yarngpt.ai/pricing), read 2026-12-18) | **3 routes**: `/tts` async job (`202` + poll, `mp3`/`wav`); `/tts/prepare` + `/tts/stream/{ticket}`; **`/streaming/conversation`** single-turn direct audio stream (`mp3`/`wav`/`pcm`, max 5K chars, max 3 concurrent streams) ([yarngpt.ai/api-docs](https://yarngpt.ai/api-docs), read 2026-12-18) |
| **ElevenLabs** (`eleven_v3` vs `eleven_multilingual_v2`) | **Yes** | **No** (no native `pcm` locale; English/community fallback only) | **Yes** (`yo`, `eleven_v3` 70+ langs; NOT in `multilingual_v2`) | **Yes** (`ha`, `eleven_v3`; NOT in `multilingual_v2`) | **Yes** (`ibo`, `eleven_v3`; NOT in `multilingual_v2`) | **NO (4/5)** | Free: **10,000 credits/mo** (non-commercial + attribution); Paid API: **`$0.08 / 1K chars`** (`eleven_v3`), `$0.04 / 1K chars` (Flash/v3 Conv.) ([elevenlabs.io](https://elevenlabs.io/docs/models), read 2026-12-18) | Synchronous REST `POST /v1/text-to-speech/{voice_id}` or `@ai-sdk/elevenlabs`; `mp3_44100_128`, `pcm`, etc. |
| **Gemini 3.8 TTS** (`gemini-3.8-flash-tts` / `flash-lite-tts`) | **Yes** (both) | **No** (not in official 130+ language table) | **No** (not in official 130+ language table; only Hausa, Igbo, Nigerian Fulfulde listed) | **Yes** (both) | **Yes** (`flash-tts` ONLY; `flash-lite-tts` = `—`) | **NO (3/5 Flash, 2/5 Lite)** | **Free tier** on AI Studio; Paid (`flash-tts`): `$0.50` text / `$9.00` audio per 1M (`$0.00225 / 10s`) through Dec 31, 2026 (`$1.00 / $18.00` Jan 1, 2027) ([pricing](https://ai.google.dev/gemini-api/docs/pricing), [speech-generation](https://ai.google.dev/gemini-api/docs/speech-generation), read 2026-12-18) | REST `POST /v1beta/interactions` (`@google/genai` MUST pin `apiVersion: 'v1beta'`); outputs **`audio/wav` (unary)** or raw **`audio/l16`** PCM (no native MP3) |
| **Google Cloud TTS** (Standard / WaveNet / Neural2 / Chirp 3) | **Yes** (`en-US`/`en-GB`; no dedicated `en-NG` prebuilt TTS voice) | **No** | **No** (prebuilt Standard/WaveNet/Neural2 lacks native `yo-NG`) | **No** (STT V2 Chirp supports `ha-NG`, not standard TTS) | **No** (STT V2 Chirp supports `ig-NG`, not standard TTS) | **NO (1/5)** | Free: 4M Standard or 1M WaveNet/Neural2/Chirp 3 chars/mo; Paid: `$4–$30 / 1M chars` ([cloud.google.com](https://cloud.google.com/text-to-speech/pricing), read 2026-12-18) | Synchronous REST/gRPC (`MP3`, `OGG_OPUS`, `LINEAR16`) |
| **OpenAI TTS** (`gpt-4o-mini-tts`) | **Yes** (`alloy`, `coral`, `nova`, etc. + `instructions`) | **No** (Western phonetic approximation) | **No** (fails Yoruba tone diacritics) | **No** (unverified phonetic approximation) | **No** (unverified phonetic approximation) | **NO (1/5)** | No permanent free tier; **`$0.60 / 1M` text input + `$12.00 / 1M` audio output tokens**; max 2,000 input tokens ([OpenAI docs](https://platform.openai.com/docs/models/gpt-4o-mini-tts), read 2026-12-18) | Synchronous `POST /v1/audio/speech` or AI SDK v7 `generateSpeech({ model: openai.speech('gpt-4o-mini-tts') })`; `mp3`, `opus`, `wav` |
| **Azure AI Speech** (Neural TTS) | **Yes** (**`en-NG`**: `EzinneNeural`, `AbeoNeural`) | **No** | **No** (not in official prebuilt TTS table) | **No** (not in official prebuilt TTS table) | **No** (not in official prebuilt TTS table) | **NO (1/5)** | **Free Tier F0:** 500,000 neural chars/mo; Paid S0 per 1M chars ([Microsoft Learn](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts), read 2026-12-18) | Synchronous REST / SSML (`audio-24khz-48kbitrate-mono-mp3`, etc.) |

#### Deep-Dive Technical Ergonomics: Spitch vs. YarnGPT

1. **Why Spitch is Primary (`spitch@1.53.0`):**
   - **Zero-polling synchronous synthesis:** `client.speech.generate({ text, voice, language, format: 'mp3' })` calls `POST https://api.spitch.app/v1/speech` and returns a binary `Response` in a single round-trip—critical for Vercel serverless functions and `< 5s` tap-to-play UX ([speech.ts](https://github.com/spi-tch/spitch-typescript/blob/main/src/resources/speech.ts), [client.ts](https://github.com/spi-tch/spitch-typescript/blob/main/src/client.ts), read 2026-12-18).
   - **Yoruba Tone-Marking Superpower:** Yoruba is a tonal language where omitting diacritics (`ẹ`, `ọ`, `ṣ`, acute/grave tone marks) changes word meaning and degrades TTS intelligibility. LLMs frequently drop Yoruba diacritics. Spitch ships a dedicated `client.text.toneMark({ language: 'yo', text })` (`POST /v1/diacritics`, `$1 / 10,000 words`, ~`$0.01` per 100-word script) specifically for Yoruba ([text.ts](https://github.com/spi-tch/spitch-typescript/blob/main/src/resources/text.ts), read 2026-12-18).
   - **SDK Header Quirk to Watch:** In `spitch@1.53.0` (`src/resources/speech.ts:21`), `speech.generate()` sets a default header `{ Accept: 'audio/wav' }`, merged with `options?.headers`. When requesting `format: 'mp3'`, always pass `{ headers: { Accept: 'audio/mpeg' } }` as the second argument so proxies/CDN negotiation never returns WAV when MP3 was requested ([speech.ts](https://github.com/spi-tch/spitch-typescript/blob/main/src/resources/speech.ts), read 2026-12-18).
   - **Data Retention Control:** `new Spitch({ dataRetention: false })` is exposed directly in `ClientOptions` ([client.ts](https://github.com/spi-tch/spitch-typescript/blob/main/src/client.ts), read 2026-12-18), aligning cleanly with `prd.md:157` privacy safeguards.

2. **Why YarnGPT is Secondary Failover (`api.yarngpt.ai`):**
   - **All 5 Nigerian languages natively supported** (`en`, `pcm`, `yo`, `ha`, `ig`) with Paystack Naira top-ups and a free 5,000-credit monthly tier (`~5 min` audio), making it ideal as an independent failover if Spitch credits deplete or an outage hits ([yarngpt.ai/pricing](https://yarngpt.ai/pricing), read 2026-12-18).
   - **Use `/api/v1/streaming/conversation` (NOT `/api/v1/tts`) for live web playback:** `POST /api/v1/tts` is an async job queue (`202 Accepted` → poll `GET /api/v1/status/{job_id}` → fetch signed `audio_url`), which adds polling complexity and latency. By contrast, `POST https://api.yarngpt.ai/api/v1/streaming/conversation` returns raw `mp3` audio directly in the single HTTP response (1–5,000 chars, up to 60 segments), validates errors before first byte (`200` guarantees audio), and supports `Idempotency-Key` for safe retries without double billing ([yarngpt.ai/api-docs](https://yarngpt.ai/api-docs), read 2026-12-18).
   - **Operational limits to handle:** YarnGPT caps `/streaming/conversation` at **3 concurrent streams per account** (`429 RATE_LIMITED` with no `Retry-After` header), does not allow rate-limit increases even on paid plans, has no official Node/TS SDK (use raw `fetch`), and warns against hardcoding voice IDs—cache `GET /api/v1/voices` on the server or omit `voice` to use the catalogue default ([yarngpt.ai/api-docs](https://yarngpt.ai/api-docs), read 2026-12-18). Also note YarnGPT splits text packed with prices/numbers into many segments (max 60 segments per request)—keep scripts short (~80–110 words) and spell/format Naira figures cleanly.

---

### 4. Mobile Safari (iOS) & Android Chrome 1-Tap Audio Playback Reliability

Primary-source findings from MDN and Can I Use ([MDN Autoplay Guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay), [CanIUse MP3](https://caniuse.com/mpeg-audio), [CanIUse Opus](https://caniuse.com/opus), read 2026-12-18):
1. **Format Mandate — Always Serve `audio/mpeg` (MP3):**
   - **MP3 (`audio/mpeg`)** has universal native `<audio>` support across every iOS Safari and Android Chrome version.
   - **Avoid raw `.ogg` (`audio/ogg; codecs=opus`):** iOS Safari historically lacked Ogg container playback (older iOS 11–17.3 only supported Opus in `.caf`, expanding later to MP4/WebM, not reliably `.ogg`).
   - **Avoid raw `.wav` (`audio/wav`) on mobile:** A 45-second 24 kHz 16-bit mono WAV file is `~2.16 MB` (`48 KB/s`), whereas a 64 kbps MP3 of the same 45-second speech is `~360 KB` (6× smaller)—decisive on Nigerian 3G/4G mobile networks and Vercel bandwidth.
2. **The iOS Safari Async Gesture Trap (`NotAllowedError`):**
   - Calling `await fetch('/api/voice', { method: 'POST', ... })` inside a tap handler and then calling `audio.play()` after 1.5–4 seconds causes iOS Safari to expire the transient user activation and reject `audio.play()` with `NotAllowedError`.
   - **Reliable 1-Tap Pattern:**
     - **For the 3 Sample Cases (Tier 0 static MP3s):** `audio.src = '/samples/audio/amina-ha.mp3'; await audio.play();` executes synchronously inside the `onClick` handler—100% 1-tap success on iOS Safari and Android Chrome.
     - **For Live Dynamic Audits (Tier 1/2):** Maintain one reusable `<audio ref={audioRef} playsInline preload="none" />` element. Inside the user's tap handler **before** any `await`, synchronously prime/unlock the element (or point `audio.src` directly to a `GET /api/voice?token=...` streaming endpoint so `audio.play()` runs synchronously in the gesture frame!). If using `POST` → `Blob` URL, prime `audioRef.current` synchronously on tap with a tiny silent MP3 data URI (`play()` then `pause()`), then assign `audio.src = blobUrl` and `audio.play()`; always wrap `play()` in `try/catch` so if iOS still throws `NotAllowedError`, the UI seamlessly displays a ready `"Tap to Play"` state with the preloaded blob (zero lost work) while showing the localized text transcript immediately.

---

## Recommendations

### 1. Multimodal Vision OCR Stack (`POST /api/audit/extract`)

- **SDK & API:** Install `ai@7.1.14`, `@ai-sdk/google@4.0.145`, `@ai-sdk/openai@4.0.140`, `zod@4.6.7`. Use `generateText()` + `Output.object({ schema: BillExtractionSchema })` and pass uploads as `{ type: 'file', mediaType, data }` (works identically for JPEG/PNG/WebP and PDF).
- **Model Routing & Latency Budget (`< 5s` target, `prd.md:129, 164`):**
  1. **Primary:** `google('gemini-3.8-flash')` with `providerOptions: { google: { thinkingConfig: { thinkingLevel: 'minimal' }, structuredOutputs: true } }`. Best accuracy on wrinkled paper estimated bills, rotated camera photos, faded thermal prepaid receipts, and multi-column PDF statements.
  2. **Fast Fallback (on 429/5xx or timeout > 8s):** `google('gemini-3.5-flash-lite')` with `thinkingLevel: 'minimal'`.
  3. **Cross-Vendor Fallback (if `GOOGLE_GENERATIVE_AI_API_KEY` missing or Google fails):** `openai('gpt-4.1-mini')` with `providerOptions: { openai: { store: false, strictJsonSchema: true } }` and per-part `providerOptions: { openai: { imageDetail: 'high' } }` for images.
- **Payload & Compression Guardrails:**
  - Client-side Canvas resize/compress camera & gallery photos to max `1600px` longest edge, JPEG quality `0.82` (`<= 1 MB` binary, ~`1.33 MB` base64) before POSTing—preserves fine ₦/kWh digits on wrinkled receipts while staying safely under Vercel's 4.5 MB serverless body limit and cutting upload time on mobile networks.
  - Accept PDFs up to **4 MB** inline (cap pages processed to first 3 pages via prompt instruction to avoid token bloat; electricity bills are 1–2 pages).
- **Prompting & Confidence-Flagging Strategy (Strict Extraction Only):**
  - System prompt instructs the model: *"Extract ONLY printed values visible on the document. NEVER compute overcharges, caps, or differences. Normalize Nigerian Naira figures to plain decimal numbers (e.g., `₦68,000.00` -> `68000`). Distinguish DisCo name (`AEDC`, `IE`, `EKEDC`, or other), document type (`postpaid_estimated`, `postpaid_metered`, `prepaid_receipt`, `prepaid_sms`), tariff band (`A`–`E` or `unknown`), tariff class (`R2S`, `R2T`, `C1`, `A-Non-MD`, etc.), feeder/area, billing month, billed amount, printed tariff rate (₦/kWh), units (kWh), VAT (₦), and itemized debt/arrears/service deductions."*
  - Schema requires a `fieldConfidence` map (`'high' | 'medium' | 'low'`) and `extractionNotes: string[]` so Role 3 automatically highlights any `'medium'` or `'low'` field in Amber on the Step 2 Review Card (`prd.md:54-55`) and prompts manual verification before calling the deterministic calculator.

### 2. Resilient 2-Step, 5-Language Voice Explainer Stack (`POST /api/voice`)

```
Deterministic Verdict JSON (Role 1 — exact ₦, kWh, Band, Stage 1/2 remedy)
  │
  ├─► [Check Tier 0 Static Sample Hit]
  │     If sampleCaseId ∈ {tunde, amina, chinedu} && untouched overrides
  │       └─► Return `/samples/audio/${sampleCaseId}-${lang}.mp3` + pre-authored transcript (0ms, $0)
  │
  └─► [Step A: Script Localization] (gemini-3.5-flash-lite | fallback gpt-4.1-mini, ~0.8–1.5s)
        • Input: Verified verdict JSON + target language (en | pcm | yo | ha | ig)
        • Output: 75–110 words (~30–45s spoken), everyday non-legalistic Nigerian phrasing
        • Guardrail: Post-check that exact Naira figures from Verdict JSON appear verbatim
        • If lang === 'yo' && SPITCH_API_KEY set:
            └─► Optional Spitch `client.text.toneMark({ language: 'yo', text })` for exact diacritics
        │
        ▼
      [Step B: Audio Synthesis + Content-Hash Cache (SHA-256 of lang+voice+script)]
        • Tier 1 (Primary — ALL 5 langs): Spitch `client.speech.generate({ text, voice, language, format: 'mp3' }, { headers: { Accept: 'audio/mpeg' } })`
        • Tier 2 (Failover — ALL 5 langs): YarnGPT `POST /api/v1/streaming/conversation` (`output_format: 'mp3'`, `Idempotency-Key: sha256`, 10s timeout)
        • Tier 3 (Degraded Fallback):
            - If `lang === 'en'` && `OPENAI_API_KEY` set: AI SDK `generateSpeech({ model: openai.speech('gpt-4o-mini-tts'), voice: 'coral', outputFormat: 'mp3' })`
            - Otherwise: Return HTTP 200 JSON `{ mode: 'transcript_only', transcript, fallbackHint: 'browser_tts_en_only' }` so the UI still shows the localized script immediately without erroring.
```

#### Canonical 5-Language Voice Mapping (Spitch Primary + YarnGPT Failover)

| Language Code (`prd.md:70`) | UI Label | Spitch `language` | Spitch Default `voice` (Verified in `spitch@1.53.0`) | Yoruba Diacritic Pass? | YarnGPT `target_language` / Strategy |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `en` | English (Nigeria) | `en` | `lucy` (female) or `john` (male) | No | Omit `target_language` (pass localized EN text); voice from cached `GET /api/v1/voices` |
| `pcm` | Nigerian Pidgin | `pcm` | `ufoma` (female) or `tega` (male) | No | Omit `target_language` (pass localized Pidgin text; avoid double-translation drift) |
| `yo` | Yorùbá | `yo` | `sade` (female) or `femi` (male) | **Yes** (`POST /v1/diacritics`) | Omit `target_language` (pass diacritized Yoruba text) |
| `ha` | Hausa | `ha` | `amina` (female) or `aliyu` (male) | No | Omit `target_language` (pass localized Hausa text) |
| `ig` | Igbo | `ig` | `ngozi` (female) or `obinna` (male) | No | Omit `target_language` (pass localized Igbo text) |

*Note:* Always localize via Step A LLM **first** rather than relying on YarnGPT's `target_language` auto-translate so the on-screen transcript matches the spoken audio word-for-word, preserves exact Naira numbers, and works identically across Tier 1 (Spitch), Tier 2 (YarnGPT), and Tier 3 (transcript-only).

#### Pre-Cached Sample Audio Strategy (15 Static Assets for Zura Hack Judges)
- Pre-generate all **3 sample cases × 5 languages = 15 MP3 files** (`64 kbps` mono MP3, ~`250–350 KB` each, `~4.5 MB` total) in `public/samples/audio/{tunde,amina,chinedu}-{en,pcm,yo,ha,ig}.mp3` using Spitch during development (well within Spitch's `$1` free credit: 15 clips × ~35s = 525s × `$0.0014/s` = **`$0.735`** total!).
- This guarantees that when Zura Hack judges click any of the 3 sample personas and switch across all 5 languages during live judging or video recording, audio starts in **< 100ms with 100% reliability** and zero risk of external API latency or credit exhaustion.

---

## Implications per role

### Role 1 (Platform & Domain Core)
- **Shared Zod v4 Contracts (`src/contracts/`):** Pin `zod@4.6.7` and author `BillExtractionSchema`, `FieldConfidenceSchema`, `VoiceLanguageSchema = z.enum(['en', 'pcm', 'yo', 'ha', 'ig'])`, `VoiceRequestSchema`, and `VoiceResponseSchema` so Role 2's `Output.object({ schema })` and Role 3's review form share a single source of truth.
- **Strict Arithmetic Boundary:** `BillExtractionSchema` must contain ONLY raw extracted fields (`disco`, `documentType`, `tariffBand`, `tariffClass`, `feederName`, `billingMonth`, `billedAmountNaira`, `unitsKwh`, `printedRatePerKwh`, `vatAmountNaira`, `deductions[]`, `fieldConfidence`, `extractionNotes`). All overcharge, cap, VAT, and 20% compensation credit math stays 100% deterministic in `src/lib/domain/` (`prd.md:130`).
- **Sample Persona Payloads:** Provide static localized transcript strings (or structured verdict summaries) for Tunde, Amina, and Chinedu aligned with the 15 pre-cached MP3 filenames (`{sampleId}-{lang}.mp3`).

### Role 2 (AI Vision, Voice & API)
- **Install & Configure:** `ai@7.1.14`, `@ai-sdk/google@4.0.145`, `@ai-sdk/openai@4.0.140`, `spitch@1.53.0`, `zod@4.6.7`. Enforce ESM imports only; never call deprecated `generateObject()` or legacy `{ type: 'image' }` parts.
- **OCR Route (`POST /api/audit/extract`):**
  - Validate file MIME (`image/jpeg`, `image/png`, `image/webp`, `application/pdf`) and size cap (`<= 4 MB`) server-side in memory only—never write uploaded photos to disk or DB (`prd.md:157`).
  - Call `generateText({ model: google('gemini-3.8-flash'), output: Output.object({ schema: BillExtractionSchema }), providerOptions: { google: { thinkingConfig: { thinkingLevel: 'minimal' } } }, messages })` with a 12s AbortSignal, cascading to `gemini-3.5-flash-lite` and then `openai('gpt-4.1-mini')` (`store: false`, `imageDetail: 'high'`).
- **Voice Route (`POST /api/voice` + optional `GET /api/voice/stream`):**
  - Short-circuit untouched sample cases to `/samples/audio/{sampleId}-{lang}.mp3` + static transcript.
  - For live audits: (1) generate localized 75–110 word script via `gemini-3.5-flash-lite` (fallback `gpt-4.1-mini`), verifying exact Naira amounts appear in the script; (2) for `yo`, call Spitch `client.text.toneMark({ language: 'yo', text })`; (3) check in-memory LRU cache keyed by SHA-256(`lang|voice|script`); (4) synthesize MP3 via Spitch (`new Spitch({ dataRetention: false })`, passing `format: 'mp3'` AND `{ headers: { Accept: 'audio/mpeg' } }`); (5) failover to YarnGPT `POST https://api.yarngpt.ai/api/v1/streaming/conversation` (`output_format: 'mp3'`, `Idempotency-Key`); (6) final fallback to `openai.speech('gpt-4o-mini-tts')` (`en` only) or `{ mode: 'transcript_only', transcript }`.
  - Keep `POST /api/voice` response clean: return JSON `{ mode, audioUrl | audioBase64, mimeType: 'audio/mpeg', transcript, provider, cached }` OR return `audio/mpeg` binary with `X-Transcript-Base64` header (JSON with base64 MP3 ~300–400 KB is simplest to couple transcript + audio in one atomic response).

### Role 3 (Frontend & Experience)
- **Client-Side Image Pre-Processing:** Before calling `POST /api/audit/extract`, resize camera/gallery images via offscreen Canvas (`maxWidth/maxHeight = 1600px`, JPEG quality `0.82`, target `<= 1 MB`) while preserving PDFs as raw `File` (`<= 4 MB`). Show clear scanning progress copy (e.g., *"Reading DisCo, tariff band, and Naira figures..."*).
- **Low-Confidence Field Highlighting:** Read `fieldConfidence` from extraction output; visually highlight any `'medium'` or `'low'` field on the Step 2 Editable Review Card so the user can fix smudged thermal digits in 1 tap before auditing (`prd.md:54-55, 129`).
- **Bulletproof Mobile 1-Tap 5-Language Audio Player:**
  - Use a single reusable `<audio ref={audioRef} playsInline />` element consuming **`audio/mpeg` (MP3)** only (static URL for samples, `URL.createObjectURL(blob)` decoded from base64/binary for live audits—always `revokeObjectURL` on unmount/switch).
  - Inside the `"Listen to Explanation"` tap handler, synchronously prime `audioRef.current` before awaiting `POST /api/voice`, and wrap `audioRef.current.play()` in `try/catch` for `NotAllowedError` (rendering an immediate `"Tap to Play"` button if iOS Safari dropped activation after network fetch).
  - Always render a collapsible **"Read Script"** transcript alongside the player, and gracefully display the localized transcript if the API returns `mode: 'transcript_only'`.

### Role 4 (QA, Security & Release)
- **Environment & Privacy Verification:** Verify required Vercel env vars (`GOOGLE_GENERATIVE_AI_API_KEY`, `SPITCH_API_KEY`, optional failover `YARNGPT_API_KEY` and `OPENAI_API_KEY`). If deploying to real Nigerian consumers beyond hackathon demo, recommend upgrading Google AI Studio to Paid Tier so consumer bills are not used for Google product training (`ai.google.dev/gemini-api/docs/pricing`), and verify `openai: { store: false }` and `new Spitch({ dataRetention: false })` are set in code review (`prd.md:157`).
- **Rate Limiting & Cost Guardrails:** Verify `/api/audit/extract` and `/api/voice` enforce IP-based rate limits, payload size limits (`<= 4 MB`), strict MIME magic-byte checks (don't trust file extension alone), and script length caps (`<= 900 chars`) so an abuser cannot drain Spitch/YarnGPT credits.
- **E2E & Cross-Device Audio QA:** Test in Playwright (desktop + mobile viewport) that: (a) all 3 sample cases × 5 languages load static MP3s (`HTTP 200`, `Content-Type: audio/mpeg`, non-zero duration) without hitting paid TTS APIs; (b) missing `SPITCH_API_KEY` cleanly degrades to YarnGPT or `transcript_only` without crashing UI; (c) manual mobile Safari + Android Chrome smoke test verifies 1-tap playback and no `NotAllowedError` lockouts.

---

## Assumptions and open questions

1. **Empirical OCR accuracy & live latency on real Nigerian DisCo bills:** No public benchmark compares `gemini-3.8-flash`, `gemini-3.5-flash-lite`, and `gpt-4.1-mini` specifically on wrinkled AEDC/IE/EKEDC paper bills or faded thermal STS prepaid token slips. **Action during Role 2 build:** Run a quick 5-sample smoke benchmark (1 wrinkled paper bill, 1 dark thermal receipt, 1 bank/OPay token SMS screenshot, 1 DisCo PDF statement, 1 blurry edge case) measuring p50/p95 latency (`< 5s` target) and field-level digit accuracy before locking the default model.
2. **Spitch & YarnGPT live end-to-end latency from Vercel (`iad1` / `fra1`):** Neither Spitch nor YarnGPT publishes official p50/p95 TTS latency SLAs in their public docs. **Action during Role 2 build:** Measure live TTFB and total synthesis time for a 90-word script across all 5 languages on Spitch (`POST /v1/speech`) and YarnGPT (`POST /api/v1/streaming/conversation`), and tune server timeouts accordingly (default recommendation: `10s` per provider before failover).
3. **Spitch `pcm` language code vs. voice-only inference:** Spitch's TypeScript SDK (`src/resources/speech.ts`) types `language?: string` as an open ISO 639 string while explicitly listing the 4 Nigerian Pidgin voices (`ufoma`, `tega`, `justice`, `boma`). Verify during Role 2's first API test whether `language: 'pcm'` is accepted by `POST /v1/speech` or if omitting `language` with `voice: 'ufoma'` yields higher Pidgin naturalness.
4. **YarnGPT exact free-tier credit burn per character:** YarnGPT's pricing page states `5,000 credits ≈ 5 mins of voiceover` (~1,000 credits/min), while `/api-docs` notes there is no balance/rate endpoint (`yarngpt.ai/api-docs`). Verify exact credit deduction on a 100-word test clip during setup before relying on YarnGPT for high-volume failover.
5. **Account signup & API keys for hackathon:** Role 2 / team lead must create developer accounts and provision `GOOGLE_GENERATIVE_AI_API_KEY` (Google AI Studio) and `SPITCH_API_KEY` (`spitch.app/api/keys`, includes `$1` free credit—sufficient to pre-generate all 15 sample MP3s plus ~40 live hackathon demos), plus optionally `YARNGPT_API_KEY` (free 5,000 credits/mo) as failover.

---

## Sources

- `prd.md:18, 27, 40, 49-55, 69-71, 129-133, 145, 157, 164, 167` — BandWatch AI Product Requirements Document (read 2026-12-18).
- `docs/research/00-brief.md:17-23, 37-43, 66-74` — Research Brief & Planned Swarm Context (read 2026-12-18).
- Local npm registry (`npm view ai|@ai-sdk/google|@ai-sdk/openai|zod|spitch|@google/genai version`, `peerDependencies`, `homepage`) — verified `ai@7.1.14`, `@ai-sdk/google@4.0.145`, `@ai-sdk/openai@4.0.140`, `zod@4.6.7`, `spitch@1.53.0`, `@google/genai@3.11.1` (run 2026-12-18).
- Vercel AI SDK Core — Generating Structured Data (`Output.object()`): https://github.com/vercel/ai/blob/main/content/docs/03-ai-sdk-core/10-generating-structured-data.mdx (read 2026-12-18).
- Vercel AI SDK Foundations — Multimodal Prompts (`type: 'file'` for images and PDFs): https://github.com/vercel/ai/blob/main/content/docs/02-foundations/03-prompts.mdx (read 2026-12-18).
- Vercel AI SDK Core — Speech (`generateSpeech`): https://github.com/vercel/ai/blob/main/content/docs/03-ai-sdk-core/37-speech.mdx (read 2026-12-18).
- Vercel AI SDK 6.0 Migration Guide (`generateObject` / `streamObject` deprecation, PR #10754): https://github.com/vercel/ai/blob/main/content/docs/08-migration-guides/24-migration-guide-6-0.mdx (read 2026-12-18).
- Vercel AI SDK 7.0 Migration Guide (ESM-only, Node >=22, `replace-image-message-part-with-file`, `rename-experimental-generate-speech`): https://github.com/vercel/ai/blob/main/content/docs/08-migration-guides/23-migration-guide-7-0.mdx (read 2026-12-18).
- Vercel AI SDK Google Provider Docs (`thinkingConfig.thinkingLevel`, `structuredOutputs`): https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/15-google.mdx (read 2026-12-18).
- Vercel AI SDK OpenAI Provider Docs (Responses API default, inline PDF/image files, `store`, `strictJsonSchema`): https://github.com/vercel/ai/blob/main/content/providers/01-ai-sdk-providers/03-openai.mdx (read 2026-12-18).
- Google Gemini API — Models Overview: https://ai.google.dev/gemini-api/docs/models (read 2026-12-18 via `models.md.txt`).
- Google Gemini API — Deprecations (`gemini-2.5-flash` deprecated & auto-routed to `gemini-3.5-flash-lite`): https://ai.google.dev/gemini-api/docs/deprecations (read 2026-12-18 via `deprecations.md.txt`).
- Google Gemini API — Pricing (`gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`, `gemini-4-hydrogen`, `gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`, Free vs Paid data terms): https://ai.google.dev/gemini-api/docs/pricing (read 2026-12-18 via `pricing.md.txt`).
- Google Gemini API — Model Cards (`gemini-3.8-flash`, `gemini-3.6-flash`, `gemini-3.5-flash-lite`): https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash and https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite (read 2026-12-18 via `.md.txt`).
- Google Gemini API — Document Understanding (50 MB / 1,000 PDF pages inline & Files API, 288 DPI rendering): https://ai.google.dev/gemini-api/docs/document-processing (read 2026-12-18 via `document-processing.md.txt`).
- Google Gemini API — Text-to-Speech Generation (`gemini-3.8-flash-tts` 130+ languages table, `v1beta` requirement, WAV/PCM formats): https://ai.google.dev/gemini-api/docs/speech-generation (read 2026-12-18 via `speech-generation.md.txt`).
- Spitch TypeScript SDK (`spitch@1.53.0`) — Speech & Text Resources, Client Options, README: https://github.com/spi-tch/spitch-typescript/blob/main/src/resources/speech.ts , https://github.com/spi-tch/spitch-typescript/blob/main/src/resources/text.ts , https://github.com/spi-tch/spitch-typescript/blob/main/src/client.ts , https://github.com/spi-tch/spitch-typescript/blob/main/README.md (read 2026-12-18).
- Spitch Developer Portal & Pricing (`$1` free credit, `$0.0014/sec` TTS, `$1/10K words` diacritics, Pidgin voices): https://developers.spitch.app/ and https://spitch.app/pricing (read 2026-12-18).
- YarnGPT API Documentation (`/api/v1/tts`, `/api/v1/tts/prepare`, `/api/v1/streaming/conversation`, auth, rate limits, 19 language codes): https://yarngpt.ai/api-docs (read 2026-12-18).
- YarnGPT Pricing (Naira credit tiers, Paystack top-ups, 5 Nigerian languages): https://yarngpt.ai/pricing (read 2026-12-18).
- OpenAI API Documentation (`gpt-4.1-mini`, `gpt-4o-mini`, `gpt-4o-mini-tts` pricing, vision limits, `/v1/audio/speech`): https://platform.openai.com/docs/models/gpt-4.1-mini , https://platform.openai.com/docs/models/gpt-4o-mini , https://platform.openai.com/docs/models/gpt-4o-mini-tts (read 2026-12-18).
- ElevenLabs Models & API Pricing (`eleven_v3` vs `eleven_multilingual_v2`, 10K free credits, `$0.08/1K chars`): https://elevenlabs.io/docs/models and https://elevenlabs.io/pricing/api (read 2026-12-18).
- Google Cloud Text-to-Speech Voices & Pricing: https://cloud.google.com/text-to-speech/docs/voices and https://cloud.google.com/text-to-speech/pricing (read 2026-12-18).
- Microsoft Azure AI Speech — Language & Voice Support (`en-NG` `EzinneNeural` / `AbeoNeural`, F0 500K chars/mo free tier): https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=tts (read 2026-12-18).
- MDN Web Docs — Autoplay Guide for Media and Web Audio APIs (`NotAllowedError`, user activation): https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay (read 2026-12-18).
- Can I Use — MP3 (`audio/mpeg`) & Opus/Ogg iOS Safari Support: https://caniuse.com/mpeg-audio and https://caniuse.com/opus (read 2026-12-18).
