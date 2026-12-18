# 03 — Frontend & Experience Engineer (Wave 2 — Parallel Swarm, Dispatched to `me-frontend`)

## Context — read first
Read these files in full before writing a single line of code:
1. `docs/handoffs/00-overview.md` — master architecture, P0 demo path, standing rules, CCR protocol.
2. `docs/handoffs/contracts.md` — **authoritative API & pure domain export contracts** (`src/contracts/`, `src/lib/domain/`).
3. `docs/research/04-ux-design-system.md` — **COMPLETE BINDING DESIGN SYSTEM & COMPONENT CONTRACT** (implement tokens, typography, spacing, ARIA patterns, and 4-flow screens verbatim!).
4. `docs/research/05-synthesis.md` — resolved contradictions (`17` transitioned states, dynamic sample figures from `src/lib/domain/samples.ts`, categorical confidence `confidence !== 'high'`, MP3 audio, bespoke Tailwind v4 without `shadcn/ui`).
5. `docs/research/01-hackathon-and-domain.md` — Nigerian bill/receipt vocabulary, `LASERC` vs `NERC Abuja Forum`, 15-working-day CCU rule, and anti-debt-offset notice.
6. `docs/research/02-ai-vision-and-voice.md` — Section 4 (iOS Safari synchronous `<audio>` unlock & `NotAllowedError` recovery).
7. `docs/research/03-core-architecture.md` — Section 4 (client Canvas `createImageBitmap` EXIF-stripping `<= 1 MB` compression & mobile PDF download via `navigator.share` / `<a download>`).
8. `docs/research/06-tooling.md` — installed skills and MCP servers.

> **Important Note for `me-frontend`:** You cannot ask the user questions during autonomous Wave 2 execution—every design token, breakpoint, component layout, and API contract is already locked in this handoff, `contracts.md`, and `04-ux-design-system.md`.

## Tools — skills and MCP
Invoke these skills BEFORE writing the code they cover:
- **Project-scoped skills (`.claude/skills/` & `.agents/skills/`):**
  - `web-design-guidelines` — UI, contrast, form, and accessibility audit.
  - `next-dev-loop` — verify zero hydration mismatches or console errors in Next.js `16.5.3`.
  - `playwright-cli` — quick `375×812` mobile viewport & touch-target self-check.
- **Local installed skills:**
  - `work/skills/nextjs-app-router` — Server Components default; `'use client'` on interactive leaves only.
  - `work/skills/react-components` — accessible compound components & React 19 patterns.
  - `work/skills/react-performance` — zero CLS skeletons, fast LCP, zero render waterfalls.
  - `work/skills/typescript-types` — strict types derived from `src/contracts/`.
  - `awwwards-hero` / `awwwards-sections` — high-craft editorial civic-fintech polish (zero AI-purple slop).
- **MCP servers (`.mcp.json`, when loaded in session):**
  - `context7` — Tailwind CSS v4 `@theme inline` & `next/font/google` docs.
  - `next-devtools` — inspect live client/server hydration errors.

## Owned paths
You have **exclusive write ownership** of:
- `src/app/layout.tsx`
- `src/app/globals.css`
- `src/app/page.tsx`
- `src/app/**/page.tsx` (excluding `src/app/api/**`)
- `src/components/**`
- `src/hooks/**`
- `src/lib/client/**`
- `public/samples/images/**`

Do **NOT** write inside `package.json`, `next.config.ts`, `src/contracts/**`, `src/lib/domain/**`, `src/db/**`, `src/app/api/**`, `src/lib/ai/**`, `src/lib/voice/**`, `src/lib/pdf/**`, `public/samples/audio/**`, or `e2e/**`. If you need a contract or package change, post a `[CCR]` to the Coordinator.

---

## Binding Design System Inventory (Embedded Verbatim from `docs/research/04-ux-design-system.md`)

Do NOT invent raw hex values, do NOT substitute fonts, do NOT add AI-purple gradients, and do NOT use emojis as UI icons (`lucide-react@1.94.0` with `strokeWidth={1.75}` exclusively).

### Verbatim `src/app/globals.css` Token Contract (Tailwind CSS v4.3.5)
```css
@import "tailwindcss";

:root {
  --bw-canvas: #F7F6F2;
  --bw-surface: #FFFFFF;
  --bw-surface-subtle: #F1EFE9;
  --bw-surface-slate: #F1F5F9;

  --bw-ink-primary: #11181C;
  --bw-ink-secondary: #4A5560;
  --bw-ink-muted: #5C6773;
  --bw-ink-inverse: #FFFFFF;

  --bw-border-hairline: #E2DFD7;
  --bw-border-control: #7D8790;
  --bw-border-strong: #334155;

  --bw-civic-700: #084732;
  --bw-civic-600: #0B5D41;
  --bw-civic-100: #E7F4EE;
  --bw-civic-200: #BFE2D1;

  --bw-naira-ink: #9A5208;
  --bw-naira-bg: #FEF7E6;
  --bw-naira-border: #D99B38;

  --bw-red-bg: #FEF2F2;
  --bw-red-border: #DC2626;
  --bw-red-solid: #B91C1C;
  --bw-red-ink: #991B1B;

  --bw-amber-bg: #FFFBEB;
  --bw-amber-border: #C2630A;
  --bw-amber-solid: #B45309;
  --bw-amber-ink: #7C2D12;

  --bw-green-bg: #ECFDF5;
  --bw-green-border: #059669;
  --bw-green-solid: #047857;
  --bw-green-ink: #065F46;

  --bw-state-bg: #EFF6FF;
  --bw-state-border: #2563EB;
  --bw-state-ink: #1E40AF;
  --bw-baseline-bg: #F1F5F9;
  --bw-baseline-border: #64748B;
  --bw-baseline-ink: #334155;

  --bw-radius-sm: 6px;
  --bw-radius-md: 10px;
  --bw-radius-lg: 14px;
  --bw-radius-xl: 20px;
  --bw-radius-pill: 9999px;
  --bw-shadow-card: 0 1px 2px rgba(17, 24, 28, 0.05), 0 1px 1px rgba(17, 24, 28, 0.03);
  --bw-shadow-elevated: 0 6px 20px -4px rgba(17, 24, 28, 0.09), 0 2px 6px -2px rgba(17, 24, 28, 0.05);
}

@theme inline {
  --font-display: var(--font-plus-jakarta), ui-sans-serif, system-ui, "Noto Sans", sans-serif;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, "Noto Sans", sans-serif;
  --font-mono: var(--font-ibm-plex-mono), ui-monospace, SFMono-Regular, Menlo, monospace;

  --color-canvas: var(--bw-canvas);
  --color-surface: var(--bw-surface);
  --color-surface-subtle: var(--bw-surface-subtle);
  --color-surface-slate: var(--bw-surface-slate);

  --color-ink-primary: var(--bw-ink-primary);
  --color-ink-secondary: var(--bw-ink-secondary);
  --color-ink-muted: var(--bw-ink-muted);

  --color-border-hairline: var(--bw-border-hairline);
  --color-border-control: var(--bw-border-control);
  --color-border-strong: var(--bw-border-strong);

  --color-civic-700: var(--bw-civic-700);
  --color-civic-600: var(--bw-civic-600);
  --color-civic-200: var(--bw-civic-200);
  --color-civic-100: var(--bw-civic-100);

  --color-naira-ink: var(--bw-naira-ink);
  --color-naira-bg: var(--bw-naira-bg);
  --color-naira-border: var(--bw-naira-border);

  --color-verdict-red-bg: var(--bw-red-bg);
  --color-verdict-red-border: var(--bw-red-border);
  --color-verdict-red-solid: var(--bw-red-solid);
  --color-verdict-red-ink: var(--bw-red-ink);

  --color-verdict-amber-bg: var(--bw-amber-bg);
  --color-verdict-amber-border: var(--bw-amber-border);
  --color-verdict-amber-solid: var(--bw-amber-solid);
  --color-verdict-amber-ink: var(--bw-amber-ink);

  --color-verdict-green-bg: var(--bw-green-bg);
  --color-verdict-green-border: var(--bw-green-border);
  --color-verdict-green-solid: var(--bw-green-solid);
  --color-verdict-green-ink: var(--bw-green-ink);

  --color-state-bg: var(--bw-state-bg);
  --color-state-border: var(--bw-state-border);
  --color-state-ink: var(--bw-state-ink);

  --color-baseline-bg: var(--bw-baseline-bg);
  --color-baseline-border: var(--bw-baseline-border);
  --color-baseline-ink: var(--bw-baseline-ink);

  --radius-sm: var(--bw-radius-sm);
  --radius-md: var(--bw-radius-md);
  --radius-lg: var(--bw-radius-lg);
  --radius-xl: var(--bw-radius-xl);
  --shadow-card: var(--bw-shadow-card);
  --shadow-elevated: var(--bw-shadow-elevated);
}

.bw-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums lining-nums;
}

:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--bw-civic-600);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

### Verbatim `src/app/layout.tsx` Font Setup
```tsx
import { Plus_Jakarta_Sans, Inter, IBM_Plex_Mono } from "next/font/google";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});
```
Apply `<html lang="en-NG" className={`${plusJakarta.variable} ${inter.variable} ${ibmPlexMono.variable}`}>` and `body` class `bg-canvas text-ink-primary font-sans antialiased overflow-x-clip`.

---

## Responsibilities
1. Implement the complete mobile-first (`375px` → `1280px`) **BandWatch AI** web experience across all 4 PRD flows with award-caliber **Nigerian Civic-Fintech** craft ("The Civic Utility Audit Sheet").
2. Wire all screens cleanly to `src/contracts/`, `src/lib/domain/` (for instant sample cards, reactive previews, and `mailto:` building), and Role 2's 7 API endpoints (`/api/audit/extract`, `/api/audit/calculate`, `/api/voice`, `/api/feeders`, `/api/feeders/[id]/reports`, `/api/pdf`).
3. Implement client-side privacy-by-design image compression (`src/lib/client/image-compress.ts`), iOS Safari-safe 1-tap 5-language audio playback (`src/hooks/useVoicePlayer.ts`), and cross-browser mobile PDF download (`src/lib/client/download-pdf.ts`).

## Scope
### In scope
- **Shared App Shell (`src/components/AppShell.tsx`):** Sticky top header (`56px` mobile / `64px` desktop) with geometric `24×24px` meter-bar SVG + **BandWatch AI** wordmark, compact 4-step progress indicator (`1. Bill`, `2. Verdict`, `3. 20h Supply`, `4. Escalate`) during active flows, and `"No Login · Private"` badge.
- **Flow 1 — Landing & 3 Instant Sample Mode (`src/components/LandingHero.tsx`, `SampleCaseCards.tsx`):**
  - PRD headline verbatim (`prd.md:38`), dual CTAs (*Audit My Bill* + *Try a Sample Case*), trust strip, and 3 interactive Persona Cards (**Tunde**, **Amina**, **Chinedu**) whose figures, DisCos (`IE · Lagos`, `AEDC · Abuja`), and routing badges (`LASERC` vs `NERC Abuja Forum`) read dynamically from `SAMPLE_CASES` (NEVER hardcode numbers!).
- **Flow 2 — Bill/Receipt Scanner, Editable Review & Verdict Dashboard:**
  - `BillScanner.tsx`: Mobile dual buttons (`Take Photo of Bill` with `capture="environment"` + `Upload Photo or PDF` accepting `image/*,application/pdf`), desktop drag-drop zone, compressed preview + size badge, privacy strip, scanning 3-step progress card (`aria-live="polite"`), blurry-photo recovery card, and `"Enter bill numbers manually"` escape hatch.
  - `src/lib/client/image-compress.ts`: `createImageBitmap(file, { imageOrientation: 'from-image' })` → `<canvas>` `<= 1600px` → `bitmap.close()` → iterative JPEG `toBlob` (`0.82 -> 0.72 -> 0.60 -> 0.50`) until `<= 1.0 MB` (stripping EXIF/GPS). Rejects PDFs `> 3.5 MB` cleanly client-side. Holds `Blob` ONLY in React state (never `localStorage`).
  - `AuditReviewForm.tsx`: Editable review card with `min-h-[48px] text-base` inputs, DisCo selector (AEDC, IE, EKEDC + all other Nigerian DisCos), Bill Type toggle, 5-pill Tariff Band selector, **Editable Per-kWh Tariff Override** (inline recessed box showing verified ex-VAT rate + 7.5% VAT + state-order hint e.g. Enugu `₦160.40`), Amber low-confidence highlight on any field where `confidence !== 'high'`, and **Optional Unmetered Appliance Checklist** with `44×44px` `+/-` steppers & live kWh estimate.
  - `VerdictDashboard.tsx`: WCAG 1.4.1 triple-encoded Red/Amber/Green banner (`OctagonAlert` / `TriangleAlert` / `CircleCheck` + uppercase stamp + headline), **The Money Summary** 3-column comparison strip (`bw-num`), **Forensic Ledger Table** with dashed dividers and flagged rows (prepaid debt/Reg 29(3) & band misclassification), and persistent `ADMINISTRATIVE_DISCLAIMER`.
  - `VoiceExplainerPlayer.tsx` + `src/hooks/useVoicePlayer.ts`: `role="radiogroup"` 5-language pills (`English`, `Pidgin`, `Yorùbá`, `Hausa`, `Igbo`, `min-h-[44px]`), `52×52px` circular Play/Pause button, single reusable `<audio playsInline />` with synchronous tap prime + `NotAllowedError` `"Tap to Play"` graceful recovery, seek bar, CSS playback bars (static under `prefers-reduced-motion`), collapsible `<p lang="...">` transcript drawer, and automatic transcript-open on `mode === 'transcript_only'`.
- **Flow 3 — 20-Hour Band A Supply Tracker (`src/components/FeederSupplyTracker.tsx`):**
  - DisCo quick-filter pills + accessible searchable `role="combobox"` Feeder Picker (all 30 NERC feeders).
  - Unmistakable Data Provenance badge (**Sample Baseline Data** vs **Live Reports (1–2 logged)** vs **Community-Corroborated (N reports)** — green solid ONLY when `isCorroborated === true`).
  - Accessible pure SVG/CSS 7-day bar chart with `20h Band A Minimum` dashed reference line, `18h` compensation note, visually distinct baseline vs live bars, and `sr-only` data table.
  - Interactive `0–24h` (`step="0.5"`) slider (`44×44px` thumb, `aria-valuetext`), quick-tap presets (`0h`, `6h`, `12h`, `16h`, `20h`, `24h`), **Log Today's Power Hours** submit button wired to `POST /api/feeders/[id]/reports`, and **Remedy Eligibility Cards** (Band Downgrade tariff drop + 20% Shortfall Credit citing `Directive No. NERC/2026/002` & anti-debt-offset rule).
- **Flow 4 — Smart Complaint & Escalation Builder (`src/components/EscalationBuilder.tsx` + `src/lib/client/download-pdf.ts`):**
  - GOV.UK un-preselected radio cards for Stage 1 (DisCo CCU, 15 working days) vs Stage 2 (Regulator Escalation + conditional ticket # / date submitted).
  - Searchable 36-State + FCT Abuja selector + live Jurisdiction Badge (**State Regulator — 17 Transitioned States** in `--bw-state-*` vs **Federal NERC Forum Office** in `--bw-civic-*`), editable email field when `emailEditableReason` is present.
  - Privacy-framed contact form (`Full Name`, `Phone or Email`, `Account / Meter Number`, `Service Address`) + GOV.UK Error Summary (`role="alert"`, `tabIndex={-1}`, auto-focused on invalid submit) + live compact letter preview card.
  - Dual Export CTAs: **Download Official PDF Pack** (calls `POST /api/pdf` with `multipart/form-data` including compressed `billImage` if present; uses `navigator.share({ files })` on iOS when supported, `<a download>` on Android/Desktop, or `window.open` + Save-to-Files hint, revoking object URL after 60s), **Send via Email** (`buildMailtoHref`), and **Copy email & letter text** fallback button.

### Out of scope
- Any API route implementation, AI/TTS SDK calls, or server PDF code (Role 2).
- Modifying `package.json`, `src/contracts/**`, `src/lib/domain/**`, or `src/db/**` (Role 1).
- Playwright E2E test authoring or Vercel deploy (Role 4).

## Objectives
1. Deliver a mobile-first, zero-overflow, WCAG 2.2 AA+ civic-fintech interface that feels genuinely crafted for Nigerian electricity consumers and stands out for Zura Hack's **25% Design** rubric & **Best Design** award.
2. Enable judges to complete the entire 6-step P0 Demo Path effortlessly on both `375×812` mobile and `1280×800` desktop with zero console or hydration errors.

## Requirements
- **[P0]** Copy verbatim `globals.css` tokens (`:root` + `@theme inline` + `.bw-num` + `prefers-reduced-motion`) and `layout.tsx` `next/font/google` setup.
- **[P0]** All 4 PRD flows (`Landing + 3 Samples`, `Scanner + Review + Tariff Override + Verdict + 5-Language Audio`, `20h Band A Tracker + 0–24h Slider + Corroboration`, `Stage 1/2 Escalation + Auto State/Federal Routing + PDF & Email Export`) wired end-to-end.
- **[P0]** Client-side EXIF-stripping `<= 1 MB` JPEG compressor (`src/lib/client/image-compress.ts`) and mobile-safe PDF download helper (`src/lib/client/download-pdf.ts`).
- **[P0]** iOS Safari-safe 1-tap `<audio>` player supporting static MP3 URLs, base64 MP3 blobs, and `transcript_only` degradation across all 5 languages.
- **[P0]** Strict visual & accessibility compliance: zero raw hex literals in components, zero AI-purple gradients, zero emoji icons, `min-h-[48px]` primary CTAs/inputs (`text-base` `16px`), `min-h-[44px]` secondary targets, mobile `< 768px` sticky bottom thumb-zone CTA bar, `bw-num` on all `₦`/`kWh`/`h` figures, persistent `ADMINISTRATIVE_DISCLAIMER`.
- **[P1]** Smooth desktop 12-column (`7/5`) asymmetric split on Flows 2–4 keeping live Verdict / Naira Math / Letter Preview visible alongside controls, plus crisp zero-CLS loading skeletons.
- **[P1]** Printable/clean visual sample bill thumbnails or cards for the 3 sample cases so users immediately see what kind of document each sample represents.

## Dependencies
- **Blocked by:** Role 1 (`01-platform-domain.md`) completing Wave 1.
- **Parallel with:** Role 2 (`02-ai-voice-api.md`) — build against `docs/handoffs/contracts.md` immediately; sync on the `/swarm` board when Role 2 posts `[READY]` per endpoint.

## Constraints
- Follow all `me-frontend` and `00-overview.md` standing rules: zero comments in `.ts`/`.tsx` files, English UI (except localized Nigerian language transcripts), strict TypeScript (no `any`, no `@ts-ignore`), Server Components default (`'use client'` only on interactive leaf components), zero raw hex/spacing literals where tokens exist, zero new dependencies without PM `[CCR]`.
- Never persist uploaded bill images or consumer contact details to `localStorage` or `sessionStorage`.

## Deliverables
- **[P0]** `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (and route pages if multi-route, or clean URL-synced workspace views).
- **[P0]** `src/components/` (`AppShell.tsx`, `LandingHero.tsx`, `SampleCaseCards.tsx`, `BillScanner.tsx`, `AuditReviewForm.tsx`, `ApplianceChecklist.tsx`, `VerdictDashboard.tsx`, `VoiceExplainerPlayer.tsx`, `FeederSupplyTracker.tsx`, `SupplyBenchmarkChart.tsx`, `EscalationBuilder.tsx`, `AdministrativeDisclaimer.tsx`).
- **[P0]** `src/hooks/useVoicePlayer.ts`, `src/lib/client/image-compress.ts`, `src/lib/client/download-pdf.ts`.

## Acceptance criteria
1. `pnpm typecheck && pnpm lint` exit `0` across all owned files with zero `any`/`@ts-ignore`.
2. Zero hardcoded hex color strings or emoji icons inside `src/components/**` or `src/app/**/*.tsx` (`grep -rnE "#[0-9a-fA-F]{3,6}" src/components/ src/app/page.tsx` returns empty; all colors use `@theme` utilities).
3. All 3 sample persona cards render dynamic kobo-reconciled figures directly from `SAMPLE_CASES` (Tunde `IE · Lagos`, Amina `₦55,974.36` overcharge, Chinedu `₦6,500.00` deduction).
4. Manual/Playwright check at `375×812` and `1280×800` confirms: zero horizontal overflow (`scrollWidth <= innerWidth`), zero console/hydration errors, every primary button `height >= 48px`, every interactive control `height >= 44px`, and every flow reaches completion cleanly.
5. `Administrative Support Notice` renders visibly on Verdict, Remedies, and Escalation screens.
6. Zero files written outside Owned Paths.
