# 03 — Core Full-Stack Architecture, Persistence & PDF Generation

## Summary

BandWatch AI should ship as a single **Next.js `16.5.3` (App Router) + React `19.3.1` + Tailwind CSS `4.3.5` + Zod `4.6.7`** monorepo deployed to **Vercel on Node.js `26.x`** (matching local Node `v26.12.1` and pnpm `11.4.0`), with `typescript@^5.9.3` pinned instead of `7.1.2` to avoid breaking `eslint-config-next@16.5.3` (`typescript: ">=4.8.4 <6.1.0"`). For the 20-Hour Band A Feeder Supply Tracker (`prd.md:77-96, 132, 158`), **Neon Postgres + Drizzle ORM (`drizzle-orm/neon-http`)** is the fastest zero-ops persistence stack: it provisions via 1-click Vercel Marketplace, uses stateless HTTP queries (eliminating serverless TCP pool exhaustion), never requires manual unpausing after 7 days (unlike Supabase Free), and pairs with a strict two-table schema (`feeder_baselines` vs `supply_reports`) plus a `SupplyTrackerRepository` in-memory fallback when `DATABASE_URL` is unset. For the Official PDF Dispute Pack (`prd.md:119, 134, 146, 156`), **`@react-pdf/renderer@4.9.2`** running server-side in `POST /api/pdf` (`runtime = 'nodejs'`) with bundled static `NotoSans` `.ttf` fonts (for the Nigerian Naira glyph `₦`, `U+20A6`) decisively beats `pdf-lib` (unmaintained since 2022, zero layout/table engine) and `jsPDF` (client-heavy, imperative layout), while keeping the serverless bundle under ~15 MB (well below Vercel's 250 MB limit). Finally, privacy-by-design (`prd.md:157`) is enforced by a client-side `createImageBitmap` + HTML5 Canvas pipeline that strips all EXIF metadata and compresses bill photos to `<= 1 MB` JPEG before ephemeral in-memory server processing with zero disk, object-storage, or database persistence.

---

## Findings

### 1. Package Versions, Runtime Compatibility & Laptop Build Guardrails

All package versions, engine constraints, peer dependencies, and unpacked sizes below were queried directly from the npm registry via `npm view` on `2026-12-18` (registry source: `https://registry.npmjs.org`, read 2026-12-18):

| Package | Latest Stable (`2026-12-18`) | Node Engine / Key PeerDeps | Unpacked Size | Status & Compatibility Note |
| :--- | :--- | :--- | :--- | :--- |
| `next` | `16.5.3` | `node >=20.9.0`; `react ^18.2 \|\| ^19.0` | 198.9 MB (dev/CLI) | Turbopack default for `dev` & `build` (`https://nextjs.org/docs/app/guides/upgrading/version-16`, read 2026-12-18). |
| `react` / `react-dom` | `19.3.1` | `node >=0.10.0` | 0.18 MB / 8.07 MB | Full compatibility with Next `16.5.3` and `@react-pdf/renderer@4.9.2`. |
| `tailwindcss` / `@tailwindcss/postcss` | `4.3.5` | PostCSS v4 CSS-first `@theme` | 0.79 MB / 0.10 MB | Zero JS config needed; native Tailwind v4 tokens (`docs/research/00-brief.md:89`). |
| `zod` | `4.6.7` | Runtime-agnostic ESM/CJS | 6.15 MB | Shared contract validation for domain, OCR, and API routes. |
| `drizzle-orm` / `drizzle-kit` | `0.45.4` / `0.31.11` | `@neondatabase/serverless >=0.10.0`, `@libsql/client >=0.10.0` | 10.52 MB / 10.27 MB | `drizzle-kit` depends on `tsx ^4.21.0` & `esbuild ^0.25.4`. |
| `@neondatabase/serverless` | `1.2.2` | `node >=19.0.0` | 0.44 MB | Stateless HTTP (`neon()`) & WebSocket Postgres driver. |
| `@libsql/client` | `0.18.0` | HTTP / SQLite | 0.16 MB | Turso/libSQL HTTP driver; also supports local `file:` URLs. |
| `@upstash/redis` / `@upstash/ratelimit` | `1.41.1` / `2.2.4` | HTTP REST (`@upstash/redis ^1.41.1`) | 2.19 MB / 0.62 MB | Serverless REST Redis + sliding-window rate limiter. |
| `@supabase/supabase-js` | `2.120.1` | `node >=22.0.0` | 0.71 MB | REST/PostgREST SDK; Drizzle over Postgres still needs Supavisor pooling. |
| `@react-pdf/renderer` | `4.9.2` | `react ^16.8 \|\| ^17 \|\| ^18 \|\| ^19` | 0.32 MB (+ ~7.0 MB core deps) | Modified `2026-11-26`; official React 19 support; Node `renderToBuffer`. |
| `pdf-lib` / `@pdf-lib/fontkit` | `1.17.1` / `1.1.1` | None declared | 19.46 MB / 4.30 MB | **Stale:** `pdf-lib` last modified `2022-05-12` (unmaintained >4 years). |
| `jspdf` / `jspdf-autotable` | `4.2.1` / `5.0.9` | `jspdf ^2 \|\| ^3 \|\| ^4` | 30.19 MB / 0.23 MB | Modified `2026-03-17`; primarily client-side API. |
| `vitest` / `@vitejs/plugin-react` | `5.1.2` / `6.3.1` | `node ^22.12 \|\| ^24 \|\| >=26.0`; `vite ^6.4 \|\| ^7 \|\| ^8` | 2.90 MB / — | Native Node `26.x` support confirmed. |
| `@playwright/test` | `1.66.1` | `node >=20` | 0.03 MB (+ browsers) | Matches `next@16.5.3` optional peer (`^1.51.1`). |
| `typescript` | `7.1.2` (latest) / `5.9.3` (5.x) / `6.0.3` (6.x) | `node >=16.20.0` | 4.30 MB | **Gotcha:** `eslint-config-next@16.5.3` requires `typescript: ">=4.8.4 <6.1.0"`! |
| `@types/node` / `@types/react` | `26.6.12` / `19.3.4` | Matches Node 26 & React 19 | — | Keep aligned with runtime and React minor version. |

#### Critical Runtime & Toolchain Findings
1. **Node.js `26.x` Parity on Vercel:** Vercel officially supports **Node.js `26.x`** and sets it as the **default major version** for builds and Vercel Functions on new projects (`https://vercel.com/docs/functions/runtimes/node-js`, read 2026-12-18). Our local machine runs Node `v26.12.1` (`docs/research/00-brief.md:37`), giving 1:1 major-version parity when pinned with `"engines": { "node": "26.x" }` in `package.json`.
2. **pnpm `11.4.0` Parity on Vercel:** Vercel natively supports pnpm versions `6` through `12` via `pnpm-lock.yaml` inference (`https://vercel.com/docs/builds/configure-a-build#package-managers`, read 2026-12-18). Declaring `"packageManager": "pnpm@11.4.0"` in `package.json` works cleanly; setting `ENABLE_EXPERIMENTAL_COREPACK=1` in Vercel project settings enforces the exact minor version if ever needed (`https://vercel.com/docs/deployments/configure-a-build#corepack`, read 2026-12-18).
3. **TypeScript Version Trap (`7.1.2` vs `5.9.3`):** Although `typescript@latest` on npm is `7.1.2` and Next.js 16 supports TS 7 via project-local `tsc` CLI (`https://nextjs.org/docs/app/api-reference/config/typescript`, read 2026-12-18), `eslint-config-next@16.5.3` explicitly restricts `peerDependencies.typescript` to `">=4.8.4 <6.1.0"` (`npm view eslint-config-next peerDependencies`, read 2026-12-18), and TypeScript 7 drops the legacy JS Compiler API that many tooling plugins still assume. Pinning **`typescript@^5.9.3`** satisfies Next.js 16's `>=5.1.0` minimum, `eslint-config-next@16.5.3`, `drizzle-kit@0.31.11`, and `vitest@5.1.2` with zero peer-dependency conflicts.
4. **Vercel Function Hard Limits:** Default request body payload limit is **4.5 MB** (`413: FUNCTION_PAYLOAD_TOO_LARGE`) and default uncompressed deployment bundle limit is **250 MB** (`https://vercel.com/docs/functions/limitations`, read 2026-12-18). (Public beta opt-ins exist for Fluid Compute Large Functions up to 5 GB / 20 MiB payloads, but staying comfortably under the standard 4.5 MB payload and 250 MB bundle limits guarantees zero Hobby-tier surprises.)
5. **14 GB RAM / 4-Core Laptop Build Safety (`next.config.ts`):** Next.js `next build` spawns parallel build workers across all host threads (12 threads on our Ryzen 5 5500U laptop, `docs/research/00-brief.md:38`), which can cause OOM freezes. Setting `experimental: { cpus: 4, workerThreads: false }` restricts build worker concurrency, and `productionBrowserSourceMaps: false` avoids production source map memory spikes (`https://nextjs.org/docs/app/guides/memory-usage`, `https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps`, read 2026-12-18). Additionally, `serverExternalPackages: ['@react-pdf/renderer']` (top-level stable config since Next.js 15, `https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages`, read 2026-12-18) and `outputFileTracingIncludes` (`https://nextjs.org/docs/app/api-reference/config/next-config-js/outputFileTracingIncludes`, read 2026-12-18) are mandatory for server-side PDF rendering with bundled TTF fonts.

---

### 2. Zero-Ops Persistence Comparison (20-Hour Band A Feeder Supply Tracker)

#### Domain & Trust Requirements (`prd.md:77-96, 132, 158`)
- Store searchable DisCo + Band A feeders (AEDC, IE, EKEDC) and their pre-loaded **Sample Baseline Data** (`prd.md:132, 158`).
- Accept anonymous, no-login daily supply reports (`0–24` hours) (`prd.md:88, 142`).
- Compute the **"Community-Corroborated"** badge **strictly** from live user reports when `>= 3` independent consistent reports on the same feeder confirm a shortfall (`< 20` hours) (`prd.md:89, 132`). Pre-loaded baseline rows must **never** inflate live corroboration counts.
- Prevent single-user ballot-stuffing (anonymous duplicate/rate-limit mitigation without login or PII storage).
- Provide a clean local/CI fallback when database environment variables are unset so tests, previews, and local dev never crash.

#### Provider Matrix (Verified 2026-12-18)

| Criterion | **Neon Postgres + Drizzle** (`drizzle-orm/neon-http`) | **Turso (libSQL) + Drizzle** (`drizzle-orm/libsql`) | **Upstash Redis** (`@upstash/redis`) | **Supabase** (Postgres + Supavisor) |
| :--- | :--- | :--- | :--- | :--- |
| **Free Tier Limits ($0/mo)** | **1 GB** storage/project (20 GB acct), **100 CU-hours/mo** (~400h @ 0.25 CU), **5 GB** egress, 100 projects, 10 branches (`https://neon.com/docs/introduction/plans`, read 2026-12-18). | **5 GB** total storage, **500M** row reads/mo, **10M** row writes/mo, 100 DBs (`https://turso.tech/pricing`, read 2026-12-18). | **500,000** commands/mo, **250 MB** storage, **10 GB** bandwidth (`https://upstash.com/pricing/redis`, read 2026-12-18). | **500 MB** DB storage, **5 GB** egress, max **2** active free projects (`https://supabase.com/pricing`, read 2026-12-18). |
| **Inactivity / Pause Behavior** | Scales to zero after 5 min idle; **auto-wakes transparently** on first HTTP query (~300–600 ms cold wake). | Always-on serverless HTTP; no 7-day manual pause. | Always-on HTTP REST; no pause. | **CRITICAL RISK:** Auto-pauses after **7 days** of low/zero activity; requests **fail** until manually resumed in dashboard (`https://supabase.com/docs/guides/platform/migrating-and-upgrading-projects#pausing`, read 2026-12-18). |
| **Vercel Serverless Pooling** | **Zero pooling needed** via `@neondatabase/serverless` HTTP fetch (`drizzle-orm/neon-http`) (`https://orm.drizzle.team/docs/get-started/neon-new`, read 2026-12-18). | **Zero pooling needed** via `@libsql/client` SQL-over-HTTP (`https://orm.drizzle.team/docs/get-started/turso-new`, read 2026-12-18). | **Zero pooling needed** (stateless HTTP REST) (`https://upstash.com/docs/redis/overall/getstarted`, read 2026-12-18). | Requires **Supavisor Transaction Pooler** (`port 6543`, `pgbouncer=true`) + `max: 1` per serverless invocation to avoid connection exhaustion (`https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler`, read 2026-12-18). |
| **Vercel Marketplace Setup Speed** | **~2 min:** 1-click native Vercel Marketplace integration injects `DATABASE_URL` automatically (`https://vercel.com/marketplace/neon`, read 2026-12-18). | **~3 min:** Native Vercel Marketplace integration injects `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` (`https://vercel.com/marketplace/turso`, read 2026-12-18). | **~2 min:** Native Vercel Marketplace integration injects `UPSTASH_REDIS_REST_URL` + `TOKEN` (`https://vercel.com/marketplace/upstash`, read 2026-12-18). | **~4 min:** Vercel integration injects keys, plus manual pooler/direct URL separation for migrations vs runtime. |
| **Corroboration & Dedupe Ergonomics** | **Best:** Native SQL `UNIQUE(feeder_id, report_date_wat, reporter_hash)`, `ON CONFLICT DO UPDATE`, `CHECK(hours BETWEEN 0 AND 24)`, `COUNT(DISTINCT reporter_hash)`. | **Very Good:** SQLite supports `UNIQUE`, `CHECK`, `COUNT(DISTINCT ...)`; slightly weaker date/type enforcement than Postgres. | **Poor for relational reporting:** Requires custom key schemas (Hashes + Sets + Sorted Sets + multi-command pipelines) for multi-day feeder rollups and baseline joins. | **Good** (standard Postgres), but heavier platform surface (Auth/Storage/RLS unused in Phase 1 no-login MVP). |
| **Hackathon Verdict (56h)** | **PRIMARY CHOICE** | Strong runner-up | Optional add-on only (if external rate-limit needed) | **Rejected** (7-day pause risk for post-submission judging + Supavisor setup overhead) |

---

### 3. Official PDF Dispute Pack Benchmark (`@react-pdf/renderer` vs `pdf-lib` vs `jsPDF`)

Every generated Official PDF Pack (`prd.md:119, 134, 146, 156`) must render:
1. Formal Stage 1 (DisCo CCU) or Stage 2 (State Electricity Regulatory Commission / Federal NERC Forum Office) letterhead, date, reference/ticket ID, consumer details, and multi-paragraph regulatory prose.
2. Itemized Naira (`₦`, Unicode `U+20A6`) calculation table (Tariff Band, Billed Amount, Regulated Energy Cap / Rate, 7.5% VAT, Arrears/Service Deductions, Estimated Overcharge / 20% Shortfall Credit).
3. Embedded copy of the user's uploaded bill/receipt image (Page 2 / Appendix A).
4. Persistent consumer-support administrative disclaimer on every page (`prd.md:156`).

#### Benchmark Matrix

| Evaluation Dimension | **`@react-pdf/renderer@4.9.2`** | **`pdf-lib@1.17.1` + `@pdf-lib/fontkit@1.1.1`** | **`jspdf@4.2.1` + `jspdf-autotable@5.0.9`** |
| :--- | :--- | :--- | :--- |
| **Maintenance & React 19 / Next 16 Fit** | Actively maintained (updated `2026-11-26`); explicit `react ^19.0.0` peer support; runs cleanly in App Router Route Handlers (`runtime = 'nodejs'`) with `serverExternalPackages` (`https://react-pdf.org/node`, read 2026-12-18). | **Unmaintained** (`2022-05-12`). Works in Node.js without React, but zero modern layout ecosystem. | Maintained (`2026-03-17`), but browser/DOM-oriented; App Router usage expects `'use client'` execution, pushing multi-MB assets to mobile clients (`https://github.com/parallax/jsPDF`, read 2026-12-18). |
| **Serverless Bundle Impact (vs 250 MB limit)** | **~7.3 MB** core (`@react-pdf/*` + `pdfkit@0.21.0` `4.83 MB` + `fontkit@3.1.1` `1.03 MB` + `yoga-layout@3.2.1` `0.22 MB`) + ~0.8 MB static TTF fonts ≈ **~10–15 MB** total (<6% of 250 MB limit). | **~24.6 MB** unpacked (`pdf-lib` `19.46 MB` + `@pdf-lib/fontkit` `4.30 MB` + `@pdf-lib/standard-fonts` `0.82 MB`). | **~30.4 MB** unpacked (`jspdf` `30.19 MB` + `jspdf-autotable` `0.23 MB`); client-side ships heavy JS + base64 fonts over mobile networks. |
| **Layout, Tables & Auto-Pagination** | **Declarative React + Yoga Flexbox:** Automatic text wrapping, multi-page flow (`wrap`), `fixed` running headers/footers/disclaimers, crisp CSS-like borders and right-aligned tabular Naira columns. | **None:** Manual `(x, y)` bottom-left coordinate math; manual word-wrapping via `font.widthOfTextAtSize()`; manual page-break tracking. High risk of overlapping text in a 56h sprint. | `jspdf-autotable` handles tables well, but formal letterhead + multi-paragraph legal prose + image appendix still require brittle manual `y` cursor arithmetic. |
| **Naira Symbol (`₦`, `U+20A6`) Support** | Standard Helvetica corrupts `₦` into `¦`/blank (`https://github.com/diegomura/react-pdf/issues`, read 2026-12-18). **Clean fix:** `Font.register()` with local static `NotoSans-Regular.ttf` & `NotoSans-Bold.ttf` via `path.join(process.cwd(), ...)` (`https://react-pdf.org/fonts`, read 2026-12-18). | Standard fonts **throw runtime crash** `Error: WinAnsi cannot encode "₦"` (`https://github.com/Hopding/pdf-lib/issues`, read 2026-12-18). Requires `registerFontkit()` + custom TTF embedding. | Standard fonts corrupt `₦`. Requires converting TTF to base64 and calling `addFileToVFS()` + `addFont()` + passing `styles: { font }` into `autoTable`. |
| **Embedded Uploaded Bill Photo** | Native `<Image src={{ data: jpegBuffer, format: 'jpg' }} style={{ maxHeight: 480, objectFit: 'contain' }} />` accepts raw Node.js `Buffer` directly (`https://react-pdf.org/components#image`, read 2026-12-18). | `pdfDoc.embedJpg(bytes)` / `embedPng(bytes)` works well, but manual aspect-ratio & page-fit placement required. | `doc.addImage(base64, 'JPEG', x, y, w, h)` requires manual aspect-ratio calculation and browser memory overhead. |
| **Mobile Download Reliability (iOS Safari & Android Chrome)** | Server returns `application/pdf` binary (`renderToBuffer`); client downloads via gesture-bound `Blob` + `<a download>` on Android/Desktop and Web Share API (`navigator.share({ files })`) / inline preview fallback on iOS Safari. | Same server delivery if run in Route Handler. | `doc.save()` frequently triggers inline blob tab opening on iOS Safari without saving to Files. |
| **Verdict** | **WINNER (Server-Side in `POST /api/pdf`)** | **Rejected** (unmaintained + no layout engine) | **Rejected** (client bundle weight + imperative prose layout) |

#### Critical `@react-pdf/renderer` Engineering Findings
1. **Static TTF Fonts Only (Never Variable Fonts, Never Runtime CDN Fetch):** `@react-pdf/renderer` supports static `.ttf` and `.woff` fonts only—variable fonts are unsupported due to PDF spec limits (`https://react-pdf.org/fonts`, read 2026-12-18). Commit static `NotoSans-Regular.ttf` and `NotoSans-Bold.ttf` (SIL OFL, confirmed `U+20A6` `₦` glyph coverage) in `src/lib/pdf/fonts/` and include them in `outputFileTracingIncludes` so Vercel serverless functions never depend on outbound CDN requests or fail offline.
2. **Never Mix Client-Only Exports Into Server Code:** Never import `PDFViewer` or `PDFDownloadLink` inside Route Handlers or Server Components; use strictly headless `renderToBuffer()` inside `src/app/api/pdf/route.ts` with `export const runtime = 'nodejs'`.
3. **Mobile Browser PDF Download Quirks (iOS Safari vs Android Chrome):** iOS Safari frequently ignores `Content-Disposition: attachment` and `<a download>` on `blob:` URLs for natively viewable MIME types like `application/pdf`, opening the PDF inline instead (`https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition`, read 2026-12-18). The client download helper must execute inside the direct button `onClick` handler (user gesture), prefer `navigator.share({ files: [pdfFile] })` on iOS when `navigator.canShare` returns `true` (opening the native iOS "Save to Files / Mail / WhatsApp" sheet), and fall back cleanly to `<a download>` (Android Chrome / Desktop) or `window.open(blobUrl, '_blank')` + a subtle *"Tap Share → Save to Files"* banner on iOS Safari, revoking the `blob:` URL after `60_000 ms` (never immediately).

---

### 4. Privacy-by-Design Ephemeral Image Flow (`prd.md:157`)

1. **Client-Side EXIF Normalization, Metadata Stripping & `<= 1 MB` Compression:** Using `createImageBitmap(file, { imageOrientation: 'from-image' })` followed by drawing onto a resized HTML5 `<canvas>` and exporting via `canvas.toBlob(..., 'image/jpeg', quality)` natively rotates smartphone photos according to EXIF orientation AND **strips 100% of container metadata (EXIF GPS coordinates, camera model/serial, timestamps, XMP/IPTC)** because the browser encodes a brand-new JPEG container from raw raster pixels (`https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap`, read 2026-12-18). Always call `bitmap.close()` immediately after `ctx.drawImage()` to free mobile GPU memory.
2. **Staying Under Vercel's 4.5 MB Payload Limit:** Modern Nigerian smartphone cameras (e.g., Tecno/Infinix/iPhone 12–48 MP) routinely produce 4–12 MB photos that would immediately trigger Vercel's `413: FUNCTION_PAYLOAD_TOO_LARGE` (`https://vercel.com/docs/functions/limitations`, read 2026-12-18). Client-side downscaling to `maxDimension = 1600 px` and iterative JPEG quality (`0.82 -> 0.72 -> 0.60 -> 0.50`) guarantees `<= 1.0 MB` JPEG (`~1.33 MB` if base64-encoded), leaving `> 3 MB` headroom under Vercel's 4.5 MB ceiling while preserving crisp OCR legibility on small printed Naira/kWh digits and thermal receipts.
3. **Zero Persistence & Strict Magic-Byte Validation:** Neither `POST /api/audit/extract` nor `POST /api/pdf` writes uploaded files to `/tmp`, S3, Vercel Blob, or Postgres. Both endpoints validate raw file magic bytes (`FF D8 FF` for JPEG, `89 50 4E 47 0D 0A 1A 0A` for PNG, `25 50 44 46 2D` for `%PDF-` on OCR upload only), process the `Buffer` strictly in request-scoped RAM, return `Cache-Control: no-store, private`, and allow immediate garbage collection. Consumer PII entered in Flow 4 (name, phone, email, meter/account number) is never stored in Postgres and never logged by server routes.

---

## Recommendations

### 1. Canonical Stack & Safe `next.config.ts`

Pin these exact compatible baselines in `package.json`:

```json
{
  "engines": { "node": "26.x" },
  "packageManager": "pnpm@11.4.0",
  "dependencies": {
    "next": "16.5.3",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "zod": "4.6.7",
    "drizzle-orm": "0.45.4",
    "@neondatabase/serverless": "1.2.2",
    "@react-pdf/renderer": "4.9.2"
  },
  "devDependencies": {
    "typescript": "5.9.3",
    "@types/node": "26.6.12",
    "@types/react": "19.3.4",
    "@types/react-dom": "19.3.4",
    "tailwindcss": "4.3.5",
    "@tailwindcss/postcss": "4.3.5",
    "drizzle-kit": "0.31.11",
    "vitest": "5.1.2",
    "@playwright/test": "1.66.1",
    "eslint": "10.17.0",
    "eslint-config-next": "16.5.3"
  }
}
```

Use this exact `next.config.ts` to protect our 14 GB RAM / 4-core laptop and guarantee Vercel serverless PDF font tracing:

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Laptop RAM/CPU guardrail: prevent source map OOM & 12-thread saturation
  productionBrowserSourceMaps: false,
  experimental: {
    cpus: 4,
    workerThreads: false,
  },

  // Mandatory for @react-pdf/renderer (Yoga layout + pdfkit + React reconciler) in App Router
  serverExternalPackages: ['@react-pdf/renderer'],

  // Trace static NotoSans TTF fonts (for ₦ U+20A6 glyph) into the /api/pdf serverless bundle
  outputFileTracingIncludes: {
    '/api/pdf': ['./src/lib/pdf/fonts/**/*'],
  },

  // Ephemeral client blobs + static sample assets do not need Vercel Image Optimization
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

### 2. Persistence Schema, Corroboration Rules & Fallback Architecture

Adopt **Neon Postgres + Drizzle ORM (`drizzle-orm/neon-http`)** with **structural separation** of Sample Baseline Data from live community reports:

```ts
// src/db/schema.ts (conceptual Drizzle pgTable blueprint)
// 1. feeders: id (slug PK), disco_code ('AEDC'|'IE'|'EKEDC'), name, state, band ('A'..'E'), promised_hours (int, default 20)
// 2. feeder_baselines: id (serial PK), feeder_id (FK -> feeders.id), day_offset (int -6..0), baseline_hours (numeric 4,1), source_label (text, default 'Sample Baseline Data')
//    -> Strictly read-only demonstration baseline; NEVER queried for corroboration counts.
// 3. supply_reports:
//    - id: uuid PK defaultRandom()
//    - feeder_id: text FK -> feeders.id NOT NULL
//    - report_date_wat: text NOT NULL  // 'YYYY-MM-DD' computed in Africa/Lagos (UTC+1)
//    - hours_supplied: integer NOT NULL CHECK (hours_supplied >= 0 AND hours_supplied <= 24)
//    - reporter_hash: text NOT NULL    // HMAC-SHA256(REPORT_HASH_SECRET, `${ipPrefix}|${deviceId}`)
//    - ip_hash: text NOT NULL          // HMAC-SHA256(REPORT_HASH_SECRET, ip) for burst rate-limit check
//    - created_at: timestamp with time zone DEFAULT now() NOT NULL
//    - updated_at: timestamp with time zone DEFAULT now() NOT NULL
//    - UNIQUE (feeder_id, report_date_wat, reporter_hash)
```

#### Concrete Corroboration & Anti-Abuse Specification
- **Timezone Standardization:** Compute `report_date_wat` server-side using `Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' })` (`YYYY-MM-DD`, UTC+1) so Nigerian midnight rollovers are exact.
- **Anonymous Identity (No Login, No PII):** Issue a random UUID cookie `bw_anon_id` (`HttpOnly; SameSite=Lax; Secure; Path=/; Max-Age=2592000`) on first submission; derive `reporter_hash = HMAC-SHA256(secret, "${clientIp}|${bw_anon_id}")`. Never store raw IP addresses.
- **Idempotent 1-Report-Per-Feeder-Per-Day Upsert:** `INSERT INTO supply_reports ... ON CONFLICT (feeder_id, report_date_wat, reporter_hash) DO UPDATE SET hours_supplied = EXCLUDED.hours_supplied, updated_at = now()`. A user who corrects their slider today updates their own row rather than creating a second vote.
- **Coarse Burst Rate Limit (No Extra Infra Required):** Before insert, run a lightweight indexed count on `supply_reports` for `ip_hash` within the last 15 minutes (`LIMIT 10`); return HTTP `429` with `Retry-After: 900` if exceeded. (If traffic scales post-MVP, drop in `@upstash/ratelimit` behind the same guard function.)
- **Community-Corroborated Badge Rule (`prd.md:89, 132`):** Evaluate live reports over the active reporting window (same WAT day, or rolling 7-day feeder window):
  - `shortfallReporters = COUNT(DISTINCT reporter_hash) WHERE hours_supplied < 20` (for Band A feeders).
  - `isCorroboratedShortfall = shortfallReporters >= 3`.
  - API response always returns **two separate typed objects**: `baselineSeries` (with `dataLabel: "Sample Baseline Data"`) and `liveCommunity` (`{ reportCount, distinctReporters, avgHours, shortfallReporters, isCorroborated, windowDays }`).
- **Zero-Crash Local / Demo Fallback (`src/db/repository.ts`):**
  - Export `getSupplyTrackerRepository(): SupplyTrackerRepository`.
  - When `process.env.DATABASE_URL` is present -> returns `NeonSupplyTrackerRepository` using `drizzle(neon(process.env.DATABASE_URL))`.
  - When `process.env.DATABASE_URL` is absent -> returns `InMemorySupplyTrackerRepository` stored on `globalThis` (so Next.js dev HMR preserves reports within a session), pre-seeded with the same deterministic AEDC/IE/EKEDC baseline feeders, implementing identical upsert, rate-limit, and `>= 3` corroboration logic. Surface `persistence: 'neon' | 'memory'` in `GET /api/health` (and log a single startup warning if running in memory mode in production).

### 3. Official PDF Dispute Pack Architecture (`POST /api/pdf`)

- **Route Handler:** `src/app/api/pdf/route.ts` with `export const runtime = 'nodejs'` and `export const dynamic = 'force-dynamic'`.
- **Input:** `multipart/form-data` (preferred over JSON+base64 to avoid the 33% base64 size inflation):
  - `payload`: JSON string validated strictly by Zod (`DisputePackInputSchema`: stage `1 | 2`, jurisdiction target, consumer name/contact, optional DisCo CCU ticket number/date, deterministic audit math breakdown, optional corroborated feeder shortfall summary).
  - `billImage` (optional `File`): `<= 1_048_576` bytes, validated by magic bytes (`JPEG` or `PNG`), read once via `Buffer.from(await file.arrayBuffer())`.
- **Document Template (`src/lib/pdf/DisputePackDocument.tsx`):**
  - **Page 1 (Formal Dispute / Escalation Letter + Itemized Naira Math Table):**
    - Official letterhead bar (BandWatch AI Administrative Support Pack + Document Reference ID + WAT date).
    - Dynamic Recipient Block: Stage 1 → DisCo CCU (AEDC / IE / EKEDC); Stage 2 → State Electricity Regulatory Commission (for the 16 transferred states) or Federal NERC Forum Office, referencing the Stage 1 ticket number/date.
    - Structured consumer details & formal dispute body (auto-wrapping Yoga Flexbox prose).
    - **Itemized Naira (`₦`) Audit Table** using `NotoSans` (`U+20A6` verified), right-aligned numeric columns showing exact billed amount, regulated tariff / NERC Monthly Energy Cap, 7.5% VAT, deductions/arrears, and calculated overcharge or 20% Band A shortfall credit.
    - `fixed` footer on **every page**: *"Administrative Support Notice: BandWatch AI provides an automated calculation worksheet and correspondence template to help consumers exercise Nigerian electricity regulatory rights. It does not constitute formal legal representation or regulatory adjudication."* (`prd.md:156`) + page number (`Page X of Y`).
  - **Page 2 (Appendix A — Submitted Bill / Prepaid Receipt Copy, rendered when `billImage` is present):**
    - Clean framed `<Image src={{ data: imageBuffer, format }} style={{ maxHeight: 520, objectFit: 'contain' }} />` with caption noting that the image was embedded transiently and is not retained by BandWatch AI.
- **Response Headers:**
  ```ts
  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${safeFilename}"`,
      'Cache-Control': 'no-store, no-cache, must-revalidate, private',
      'X-Content-Type-Options': 'nosniff',
    },
  });
  ```

### 4. End-to-End Ephemeral Image Pipeline Specification

```text
[Mobile Camera / Gallery]
   │  (4–12 MB raw photo with GPS/EXIF)
   ▼
[Client: src/lib/client/image-compress.ts]
   │  1. createImageBitmap(file, { imageOrientation: 'from-image' })
   │  2. Scale longest side <= 1600px on <canvas>; call bitmap.close()
   │  3. canvas.toBlob('image/jpeg', q) stepping q: 0.82 → 0.72 → 0.60 → 0.50 until <= 1.0 MB
   │  4. EXIF/GPS/XMP automatically stripped; hold Blob ONLY in React state (never localStorage)
   ├──────────────────────────────────────────────┐
   ▼ (Flow 2: multipart FormData <= 1 MB)         ▼ (Flow 4: multipart FormData <= 1 MB + JSON)
[POST /api/audit/extract]                     [POST /api/pdf]
   │  - Magic-byte check (JPEG/PNG/PDF)          │  - Zod validate payload + magic-byte check
   │  - In-memory Buffer -> Vision OCR           │  - In-memory Buffer -> @react-pdf/renderer
   │  - Zero disk / DB / S3 writes               │  - Return PDF binary (Cache-Control: no-store)
   │  - Return extracted JSON only               │  - Drop Buffer from RAM immediately
```

---

## Implications per role

- **Role 1 (Platform & Domain Core):**
  - Scaffold Next.js `16.5.3` + React `19.3.1` + Tailwind `4.3.5` + Zod `4.6.7` + Drizzle `0.45.4` + `@neondatabase/serverless@1.2.2`, pinning **`typescript@5.9.3`** (not `7.1.2`) and `"engines": { "node": "26.x" }` + `"packageManager": "pnpm@11.4.0"`.
  - Apply the exact `next.config.ts` guardrails (`experimental: { cpus: 4, workerThreads: false }`, `productionBrowserSourceMaps: false`, `serverExternalPackages: ['@react-pdf/renderer']`, `outputFileTracingIncludes` for `/api/pdf` fonts).
  - Author `src/db/schema.ts` with separate `feeder_baselines` and `supply_reports` tables (enforcing `UNIQUE(feeder_id, report_date_wat, reporter_hash)` and `CHECK(hours_supplied BETWEEN 0 AND 24)`), plus `src/db/repository.ts` providing both `NeonSupplyTrackerRepository` (`drizzle-orm/neon-http`) and `InMemorySupplyTrackerRepository` fallback when `DATABASE_URL` is unset.
  - Define shared Zod contracts in `src/contracts/` for `FeederSupplyResponse` (strictly separating `baselineSeries` vs `liveCommunity`), `SupplyReportInput`, and `DisputePackInput` so Roles 2 and 3 build against identical types.

- **Role 2 (AI Vision, Voice & API):**
  - Implement `POST /api/pdf` (`runtime = 'nodejs'`) using `@react-pdf/renderer@4.9.2` `renderToBuffer()`, committing static `NotoSans-Regular.ttf` and `NotoSans-Bold.ttf` into `src/lib/pdf/fonts/` and registering them via `Font.register()` with `path.join(process.cwd(), ...)` so `₦` (`U+20A6`) renders crisply without external network calls.
  - Enforce magic-byte validation (`JPEG`/`PNG` on `/api/pdf`; `JPEG`/`PNG`/`PDF` on `/api/audit/extract`) and strict size ceilings (`<= 1 MB` image, `<= 3.5 MB` PDF) in all upload Route Handlers; never write uploads to `/tmp`, S3, or DB, and never log request bodies containing bill photos or consumer PII.
  - Implement `GET /api/feeders` and `POST /api/feeders/[id]/reports` on top of Role 1's `SupplyTrackerRepository`, computing `report_date_wat` in `Africa/Lagos` (UTC+1), issuing the `bw_anon_id` `HttpOnly` cookie, hashing `reporter_hash` via HMAC-SHA256 with `REPORT_HASH_SECRET` (with a safe dev fallback when unset), and enforcing the 15-minute IP burst cap (`429`).
  - Expose `GET /api/health` reporting `{ ok: true, persistence: 'neon' | 'memory', runtime: process.version }`.

- **Role 3 (Frontend & Experience):**
  - Implement `src/lib/client/image-compress.ts` using `createImageBitmap(..., { imageOrientation: 'from-image' })` + `<canvas>` resize (`<= 1600 px`) + iterative JPEG `toBlob()` compression (`<= 1.0 MB`), calling `bitmap.close()` immediately to protect low-RAM Android phones; keep the compressed `Blob` strictly in React state (never `localStorage`) and clear it on "Audit Another Bill".
  - For Flow 2 file picker, support both camera capture and gallery/PDF selection cleanly, and reject raw PDFs `> 3.5 MB` client-side with a clear message before hitting Vercel's 4.5 MB limit.
  - For Flow 3 (`prd.md:77-96`), render `baselineSeries` with an unmistakable *"Sample Baseline Data"* badge visually distinct from the live community corroboration indicator (*"Community-Corroborated — N independent reports"* only when `liveCommunity.isCorroborated === true`).
  - For Flow 4 PDF download (`prd.md:119`), trigger `POST /api/pdf` directly from the button `onClick` handler (user gesture), use `navigator.share({ files: [pdfFile] })` on iOS Safari when supported (falling back to `window.open(blobUrl, '_blank')` + *"Tap Share → Save to Files"* guidance), use `<a download>` on Android Chrome / Desktop, and revoke object URLs after `60_000 ms`.

- **Role 4 (QA, Security & Release):**
  - Verify `next build` respects the 4-core/4 GB memory cap locally and confirms `NotoSans-*.ttf` files are present inside the traced `.next/server` output for `/api/pdf`.
  - Write automated Vitest + Playwright tests covering: (a) PDF binary starts with `%PDF-`, renders `₦` (`U+20A6`) without crashing, and embeds a test JPEG buffer; (b) `POST /api/feeders/[id]/reports` enforces `>= 3` **distinct** `reporter_hash` values before flipping `isCorroborated: true`, ignores baseline rows in corroboration counts, upserts duplicate same-day submissions from the same reporter, and returns `429` on burst spam; (c) magic-byte rejection of spoofed `.jpg` payloads (e.g., HTML/SVG renamed to `.jpg`).
  - Provision Neon via Vercel Marketplace (`DATABASE_URL`), set `REPORT_HASH_SECRET` (32+ random bytes) in Vercel Environment Variables, verify `GET /api/health` returns `persistence: 'neon'` on production, and verify live mobile PDF download on both Android Chrome and iOS Safari viewports/devices.

---

## Assumptions and open questions

1. **Exact Vercel Serverless Cold-Start & Render Latency for `@react-pdf/renderer@4.9.2` with a 1 MB Embedded JPEG:** Package sizes (~10–15 MB total) and React 19 / Node 26 compatibility are verified from npm metadata and official docs, but exact cold-start + `renderToBuffer()` wall-clock latency (estimated ~300–900 ms on Vercel Node 26) must be measured empirically by Role 2/4 once `/api/pdf` is built.
2. **`experimental.cpus` Behavior Under Next.js 16 Turbopack Default:** Next.js 16 defaults to Turbopack for `next build`, whereas `experimental.cpus` and `experimental.workerThreads` historically governed Webpack/Jest-Worker static generation pools. Keeping both in `next.config.ts` alongside our OS-level `safebuild` 4-core/4 GB shim is safe, but Role 1 should confirm during initial scaffold that `next build` emits no deprecation/schema error on `next@16.5.3` (and inspect `experimental.turbopackPluginRuntimeStrategy` if Turbopack spawns excessive workers).
3. **PDF Upload Preview in Appendix A (`prd.md:40, 119`):** When a user uploads a JPEG/PNG photo of a paper bill or prepaid SMS screenshot, the compressed JPEG embeds directly into Page 2 of the PDF Dispute Pack. If a user uploads a **PDF statement** (`application/pdf`), `@react-pdf/renderer`'s `<Image>` cannot embed a PDF page directly; Phase 1 should either (a) note *"Original PDF statement submitted separately by consumer"* in Appendix A (zero extra dependencies, recommended for 56h MVP) or (b) render page 1 to JPEG on the client with `pdfjs-dist` if judges specifically test PDF-statement-in-PDF-pack embedding.
4. **Shared Wi-Fi / Office NAT Edge Case for `reporter_hash`:** Hashing `${clientIp}|${bw_anon_id}` allows multiple distinct smartphones on the same Nigerian office/estate Wi-Fi (same public IP, different `bw_anon_id` cookies) to corroborate a feeder outage while blocking a single browser from voting twice. However, a sophisticated abuser clearing cookies in incognito mode could still bypass cookie-based uniqueness; adding an optional secondary cap (e.g., max 2 distinct `reporter_hash` contributions per `/24` or exact IP per feeder per day toward the `>= 3` badge) is a simple trade-off Role 1/4 can toggle if demo testing runs from a single router.
5. **Neon Compute Cold Wake on Demo Day:** Neon's free tier scales compute to zero after 5 minutes of inactivity, adding a ~300–600 ms wake latency on the first query after an idle period. This is seamless for HTTP requests and far safer than Supabase's 7-day hard pause, but Role 4 should hit `/api/feeders` once before recording the 2-minute demo video.

---

## Sources

- `prd.md:1-167` — BandWatch AI Product Requirements Document (local repo, read 2026-12-18).
- `docs/research/00-brief.md:1-104` — BandWatch AI Research Brief, toolchain versions & 4-role plan (local repo, read 2026-12-18).
- npm Registry (`npm view` queries against `https://registry.npmjs.org`, read 2026-12-18) — verified versions, `engines`, `peerDependencies`, `dist.unpackedSize`, and `time.modified` for `next@16.5.3`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`, `@neondatabase/serverless@1.2.2`, `@libsql/client@0.18.0`, `@upstash/redis@1.41.1`, `@upstash/ratelimit@2.2.4`, `@supabase/supabase-js@2.120.1`, `@react-pdf/renderer@4.9.2`, `@react-pdf/layout@5.2.2`, `@react-pdf/render@4.7.2`, `@react-pdf/reconciler@2.0.0`, `@react-pdf/font@4.2.0`, `pdfkit@0.21.0`, `fontkit@3.1.1`, `yoga-layout@3.2.1`, `pdf-lib@1.17.1`, `@pdf-lib/fontkit@1.1.1`, `@pdf-lib/standard-fonts@1.0.0`, `jspdf@4.2.1`, `jspdf-autotable@5.0.9`, `zod@4.6.7`, `vitest@5.1.2`, `@vitejs/plugin-react@6.3.1`, `@playwright/test@1.66.1`, `typescript@7.1.2` / `5.9.3`, `eslint@10.17.0`, `eslint-config-next@16.5.3`, `@types/node@26.6.12`, `@types/react@19.3.4`.
- Vercel Node.js Runtime Documentation — `https://vercel.com/docs/functions/runtimes/node-js` (read 2026-12-18).
- Vercel Functions Limitations (4.5 MB payload & 250 MB uncompressed bundle limits) — `https://vercel.com/docs/functions/limitations` (read 2026-12-18).
- Vercel Build Configuration & Supported Package Managers (pnpm 6–12, Corepack) — `https://vercel.com/docs/builds/configure-a-build` (read 2026-12-18).
- Vercel Storage Marketplace Integrations (Neon, Turso, Upstash, Supabase) — `https://vercel.com/marketplace` (read 2026-12-18).
- Next.js 16 Upgrade Guide (Turbopack default, Node 20.9+, TypeScript 5.1+) — `https://nextjs.org/docs/app/guides/upgrading/version-16` (read 2026-12-18).
- Next.js Configuration Reference: `serverExternalPackages`, `productionBrowserSourceMaps`, `outputFileTracingIncludes`, TypeScript 7 CLI & Memory Usage Guide — `https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages`, `https://nextjs.org/docs/app/api-reference/config/next-config-js/productionBrowserSourceMaps`, `https://nextjs.org/docs/app/api-reference/config/next-config-js/outputFileTracingIncludes`, `https://nextjs.org/docs/app/guides/memory-usage` (read 2026-12-18).
- Neon Free Plan Limits, Serverless Driver & Vercel Integration — `https://neon.com/docs/introduction/plans`, `https://neon.com/docs/serverless/serverless-driver` (read 2026-12-18).
- Drizzle ORM Serverless Drivers (Neon HTTP & Turso/libSQL) — `https://orm.drizzle.team/docs/get-started/neon-new`, `https://orm.drizzle.team/docs/get-started/turso-new` (read 2026-12-18).
- Turso Free Tier Pricing & Vercel Integration — `https://turso.tech/pricing`, `https://docs.turso.tech` (read 2026-12-18).
- Upstash Redis Free Tier Pricing & Vercel Integration — `https://upstash.com/pricing/redis`, `https://upstash.com/docs/redis/overall/getstarted` (read 2026-12-18).
- Supabase Free Plan Inactivity Pausing & Supavisor Connection Pooling — `https://supabase.com/docs/guides/platform/migrating-and-upgrading-projects#pausing`, `https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler` (read 2026-12-18).
- React-PDF Documentation (`renderToBuffer`, `Font.register`, `<Image>` Buffer support, React 19 compatibility) — `https://react-pdf.org/node`, `https://react-pdf.org/fonts`, `https://react-pdf.org/components#image`, `https://github.com/diegomura/react-pdf` (read 2026-12-18).
- `pdf-lib` WinAnsi Encoding / Fontkit Custom Font Reference — `https://pdf-lib.js.org/`, `https://github.com/Hopding/pdf-lib` (read 2026-12-18).
- `jsPDF` & `jspdf-autotable` Custom UTF-8 VFS Font Reference — `https://github.com/parallax/jsPDF`, `https://simonbengtsson.github.io/jsPDF-AutoTable` (read 2026-12-18).
- MDN Web Docs: `createImageBitmap()` (`imageOrientation: 'from-image'`) & `Content-Disposition` Header — `https://developer.mozilla.org/en-US/docs/Web/API/Window/createImageBitmap`, `https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Disposition` (read 2026-12-18).
