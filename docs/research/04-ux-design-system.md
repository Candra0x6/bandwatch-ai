# 04 — Mobile-First UX & Design System Blueprint

## Summary

This document is the binding **Design System & Mobile-First UX Contract** for **BandWatch AI** (Zura Hack: Beta Edition, where Design carries **25% of the total score** alongside the **Best Design** special award; `docs/research/00-brief.md:29-30`). Because this repository is greenfield (`docs/research/00-brief.md:48-49`), Role 3 (`me-frontend`) must implement these tokens, typographic rules, layout geometries, component architectures, and interaction states verbatim against the shared Zod contracts.

- **Visual Identity ("The Civic Utility Audit Sheet"):** A high-trust **Nigerian Civic-Fintech daylight aesthetic** grounded in warm alabaster paper (`#F7F6F2`), crisp pure-white audit cards (`#FFFFFF`), razor-sharp hairline rules (`#E2DFD7`), Deep Civic Forest Green (`#0B5D41`), Ledger Ink (`#11181C`), and Naira Warm Ochre (`#9A5208`). Generic AI-purple gradients, dark-mode neon, and glassmorphism are strictly banned.
- **Verified Accessibility & Mobile Ergonomics:** Every text token clears **WCAG 2.2 AA (`>= 4.5:1`)** — with primary copy at **`16.58:1`–`17.93:1`** for outdoor readability on mid-range Nigerian Android phones (~69.5% mobile Chrome share; StatCounter, read 2026-12-18) — and every interactive border/control clears **WCAG 2.2 1.4.11 (`>= 3.0:1`)**. Primary touch targets enforce **`>= 48×48px`** (Material Design 3 / Apple HIG 44pt / WCAG 2.2 AAA 44px) anchored inside the mobile thumb zone (`375px` baseline).
- **Typography & Localization Integrity:** **`Plus Jakarta Sans`** (display) + **`Inter`** (UI/body) + **`IBM Plex Mono`** (Naira figures, kWh, tariff rates, hours, meter/ticket IDs) via `next/font/google` and Tailwind CSS v4 (`4.3.5`) `@theme inline`. All three families support the Naira symbol (`₦`, `U+20A6`), `latin-ext` diacritics for **Yoruba, Igbo, and Hausa** (`ẹ, ọ, ṣ, ị, ụ, ṅ, ɓ, ɗ, ƙ, ƴ`), and strict `tabular-nums` alignment.
- **4-Flow Coverage & Consumer Trust Guardrails:** Complete wire-level component specs cover Flow 1 (Landing + 3 Sample Persona Cards), Flow 2 (Camera/PDF Dropzone + Editable Review/Tariff Override + Unmetered Appliance Checklist + Red/Amber/Green Verdict + Naira Math Ledger + 1-Tap 5-Language Audio Player), Flow 3 (Searchable DisCo/Feeder Picker + 20h Band A Supply Scorecard + 0–24h Slider + *Sample Baseline Data* vs *Community-Corroborated (3+ reports)* badges + Remedy Cards), and Flow 4 (GOV.UK-style Stage 1/2 Escalation Builder + Automatic State-vs-Federal Jurisdiction Badge + PDF/Email CTAs + persistent Administrative-Support Disclaimer).

---

## Findings

### 1. Mobile Usage Context & Ergonomics (Nigeria & Global Primary Sources)
- **Nigerian Mobile Browser Reality:** StatCounter Global Stats for Nigeria reports **Google Chrome at ~69.5% of mobile browser share** (with Chrome for Android representing ~50–55% of all combined web traffic), followed by Opera (~14–18%) and iOS Safari (~7–9.5%) (`https://gs.statcounter.com/browser-market-share/mobile/nigeria`, read 2026-12-18). Consumers commonly photograph paper estimated bills or prepaid meter receipts in bright daylight at shops, salons, or meter boxes (`prd.md:26-28, 49-50`). A crisp daylight palette with high-luminance surfaces and deep ink is measurably more legible under screen glare than dark-mode UI.
- **Mobile Thumb-Zone Ergonomics:** Steven Hoober's observational field research across 1,333 mobile users in *UXmatters* ("How Do Users Really Hold Mobile Devices?") found **49% hold devices one-handed**, **36% cradle**, and **15% use two hands**, with ~75% of interactions driven by the thumb (`https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php`, read 2026-12-18). Placing primary flow progression CTAs (*Audit My Bill*, *Calculate Verdict*, *Log Today's Power*, *Download Official PDF Pack*) in a bottom thumb-zone action bar on `< 768px` viewports eliminates top-corner thumb strain.
- **Touch Target Standards:**
  - **Material Design 3 (Android):** Minimum **`48×48 dp`** touch target (with transparent hit-area expansion allowed around smaller 24px visual icons) (`https://m3.material.io/foundations/accessible-design/accessibility-basics`, read 2026-12-18).
  - **Apple Human Interface Guidelines (iOS):** Minimum **`44×44 pt`** hit region (`https://developer.apple.com/design/human-interface-guidelines/accessibility`, read 2026-12-18).
  - **WCAG 2.2 W3C Recommendation:** Success Criterion **2.5.8 Target Size (Minimum, AA)** mandates `>= 24×24 CSS px`, while **2.5.5 Target Size (Enhanced, AAA)** mandates `>= 44×44 CSS px` (`https://www.w3.org/TR/WCAG22/`, read 2026-12-18). Adopting `48px` for primary controls and `44px` minimum for all interactive elements satisfies all three standards simultaneously.

### 2. Accessibility, Color & Motion Standards (WCAG 2.2, WAI-ARIA APG, MDN, GOV.UK)
- **WCAG 2.2 Contrast & Non-Color Encoding (`https://www.w3.org/TR/WCAG22/`, read 2026-12-18):**
  - **1.4.1 Use of Color (Level A):** Red/Amber/Green verdict cards (`prd.md:60-63`) must NEVER rely on hue alone; every verdict must pair color with a distinct geometric icon (`OctagonAlert` / `TriangleAlert` / `CircleCheck`) AND an explicit uppercase status stamp.
  - **1.4.3 Contrast (Minimum, AA):** Normal text requires `>= 4.5:1`; large text (`>= 24px` regular or `>= 18.66px` bold) requires `>= 3.0:1`.
  - **1.4.11 Non-text Contrast (AA):** Interactive borders (inputs, checkboxes, radio cards, slider tracks, focus rings) and chart bars require `>= 3.0:1` against adjacent backgrounds.
  - **2.4.7 Focus Visible (AA):** Every keyboard-operable control must expose a clear `:focus-visible` indicator.
  - **2.3.3 Animation from Interactions (AAA) & MDN `prefers-reduced-motion`:** Non-essential motion must disable cleanly when `@media (prefers-reduced-motion: reduce)` matches (`https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion`, read 2026-12-18).
- **WAI-ARIA Authoring Practices Guide (APG) Patterns (`https://www.w3.org/WAI/ARIA/apg/`, read 2026-12-18):**
  - **Slider Pattern** (`https://www.w3.org/WAI/ARIA/apg/patterns/slider/`): The 0–24h Band A power slider requires `aria-valuemin="0"`, `aria-valuemax="24"`, `aria-valuenow`, and human-readable `aria-valuetext` (e.g., `"12.5 hours of power in the last 24 hours"`).
  - **Combobox Pattern** (`https://www.w3.org/WAI/ARIA/apg/patterns/combobox/`): The searchable DisCo/Feeder dropdown requires `role="combobox"`, `aria-expanded`, `aria-controls`, and keyboard navigation (`ArrowDown`/`ArrowUp`/`Enter`/`Escape`).
  - **Radio Group Pattern** (`https://www.w3.org/WAI/ARIA/apg/patterns/radiogroup/`): Used for both the 5-language audio selector and the Stage 1 vs Stage 2 DisCo CCU gate.
  - **Live Regions:** `aria-live="polite"` / `role="status"` for OCR scan steps and audio loading states; `role="alert"` for form errors and failed uploads.
- **GOV.UK Civic Form Patterns (`https://design-system.service.gov.uk/components/error-summary/`, read 2026-12-18):** Civic dispute workflows reduce user mistakes by combining (a) an **Error Summary** at the top of the form on submit failure that moves focus to the summary and links directly to invalid fields, (b) **un-preselected radio cards** for high-consequence binary forks (Stage 1 DisCo CCU vs Stage 2 Regulator), and (c) an explicit **Check & Edit Answers** review step before final calculation/export (`prd.md:53-55, 107-111`).
- **Native Mobile Capture & Audio Unlock (MDN Web Docs, read 2026-12-18):**
  - `<input type="file" accept="image/*" capture="environment">` launches the rear camera directly on mobile browsers (`https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture`), while a paired standard `<input type="file" accept="image/*,application/pdf">` allows selecting existing screenshots or PDF statements (`prd.md:40`).
  - `HTMLAudioElement` (`https://developer.mozilla.org/en-US/docs/Web/API/HTMLAudioElement`) on mobile Safari/Chrome requires `.play()` to initiate inside a direct user tap event handler to satisfy autoplay policies; pre-cached sample MP3/OGG URLs and synchronous audio unlocking are essential for true 1-tap playback (`prd.md:70, 133`).

### 3. Tailwind CSS v4, Next.js `next/font/google`, and Nigerian Typography Verification
- **Installed/Latest Ecosystem Versions (`npm view`, checked 2026-12-18):**
  - `next`: `16.5.3`
  - `tailwindcss`: `4.3.5`
  - `lucide-react`: `1.94.0`
- **Tailwind CSS v4 CSS-First Tokens & `@theme inline` (`https://tailwindcss.com/docs/theme`, read 2026-12-18):** Tailwind v4 replaces `tailwind.config.js` with `@import "tailwindcss";` and `@theme` / `@theme inline` blocks in `globals.css`. When referencing runtime CSS variables injected by `next/font/google` (e.g., `var(--font-inter)`), **`@theme inline`** MUST be used so Tailwind emits the raw `var(--font-inter)` expression directly inside utility rules rather than resolving statically at build time.
- **Next.js Font Optimization (`https://nextjs.org/docs/app/getting-started/fonts`, read 2026-12-18):** `next/font/google` downloads and self-hosts Google Fonts at build time with zero external runtime network requests and zero Cumulative Layout Shift (CLS).
- **Verified Nigerian Script, Naira Sign (`₦`), and `tabular-nums` Support:**
  - **Plus Jakarta Sans** (`https://fonts.google.com/specimen/Plus+Jakarta+Sans`, `github.com/tokotype/PlusJakartaSans`, read 2026-12-18), **Inter** (`https://fonts.google.com/specimen/Inter`, `github.com/rsms/inter`, read 2026-12-18), and **IBM Plex Mono** (`https://fonts.google.com/specimen/IBM+Plex+Mono`, `github.com/IBM/plex`, read 2026-12-18) are all available on `next/font/google` with `subsets: ["latin", "latin-ext"]`.
  - All three include the **Naira glyph (`₦`, `U+20A6`)** and support OpenType tabular numerals (`font-variant-numeric: tabular-nums` — Tailwind utility `tabular-nums`; `https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric`, `https://tailwindcss.com/docs/font-variant-numeric`, read 2026-12-18). `IBM Plex Mono` is intrinsically monospaced, ensuring pixel-exact vertical column alignment across multi-row Naira math breakdowns. Including `latin-ext` plus system `Noto Sans` fallback ensures Yoruba underdot/tone diacritics (`ẹ, ọ, ṣ`), Igbo underdots (`ị, ụ, ṅ`), and Hausa hooked consonants (`ɓ, ɗ, ƙ, ƴ`) render cleanly in the localized voice transcript panel without tofu boxes.

---

## Recommendations

### 1. Brand & Visual Identity ("The Civic Utility Audit Sheet")

BandWatch AI must look and feel like an **independent Nigerian civic-fintech audit instrument** — authoritative enough that a DisCo Customer Complaints Unit officer or NERC Forum Officer takes its PDF seriously, yet warm, transparent, and legible enough that a salon owner in Kano or shop owner in Abuja trusts it in 10 seconds on a sunlit Android screen.

- **Aesthetic Pillar:** *Tactile Editorial Ledger*. Warm daylight paper canvas (`#F7F6F2`), crisp white specimen cards (`#FFFFFF`), thin `1px` architectural borders (`#E2DFD7`), and restrained Deep Civic Forest Green (`#0B5D41`) as the sole primary brand hue.
- **Strict Visual Prohibitions (Zero AI-Slop Policy):**
  - **NO** purple, indigo, violet, or magenta gradients anywhere in backgrounds, buttons, badges, or illustrations.
  - **NO** dark-mode default, neon glow effects, or blurred glassmorphism panels.
  - **NO** emoji characters (`⚡`, `🚨`, `💰`) as functional UI icons — use `lucide-react` (`1.94.0`) exclusively with uniform `strokeWidth={1.75}` and `aria-hidden="true"` on decorative icons.
  - **NO** decorative 3-card SaaS marketing fluff above the fold; the landing viewport goes straight into the PRD question, dual actions, and the 3 interactive persona audit cards.
- **Signature Visual Motifs (Best Design Differentiators):**
  1. **Forensic Ledger Table:** Naira math rows use dotted/dashed hairline dividers, right-aligned `IBM Plex Mono` `tabular-nums`, and a receipt-style highlighted delta row.
  2. **20-Hour Benchmark Ruler:** A precision horizontal/vertical supply chart with a stark `20h NERC Band A Threshold` callout line so any shortfall jumps out in < 1 second.
  3. **Official Verification Stamps:** Compact tracked-uppercase pill badges with crisp icons distinguishing Verdict Severity, Data Provenance (*Sample Baseline Data* vs *Community-Corroborated*), and Regulatory Jurisdiction (*State Commission* vs *Federal NERC*).

---

### 2. Complete Exact Color Tokens (CSS Variables + Tailwind v4 `@theme`)

All token pairs below were mathematically verified against **WCAG 2.2** relative luminance formulas (`node` verification, 2026-12-18). Role 3 must copy this exact CSS contract into `src/app/globals.css`.

#### Contrast Verification Matrix (Verified 2026-12-18)

| Token Pairing | Foreground | Background | Ratio | WCAG 2.2 Grade |
| --- | --- | --- | --- | --- |
| Primary Ink on Daylight Canvas | `#11181C` | `#F7F6F2` | **16.58:1** | AAA |
| Primary Ink on White Surface | `#11181C` | `#FFFFFF` | **17.93:1** | AAA |
| Secondary Ink on Daylight Canvas | `#4A5560` | `#F7F6F2` | **7.04:1** | AAA |
| Muted Ink on Daylight Canvas | `#5C6773` | `#F7F6F2` | **5.33:1** | AA |
| White Text on Primary Civic Green | `#FFFFFF` | `#0B5D41` | **7.91:1** | AAA |
| Primary Civic Green on White Surface | `#0B5D41` | `#FFFFFF` | **7.91:1** | AAA |
| Primary Civic Green on Soft Tint | `#0B5D41` | `#E7F4EE` | **6.99:1** | AA+ / AAA large |
| Interactive Control Border on Canvas (1.4.11) | `#7D8790` | `#F7F6F2` | **3.38:1** | AA Non-Text |
| Interactive Control Border on White (1.4.11) | `#7D8790` | `#FFFFFF` | **3.66:1** | AA Non-Text |
| Red Verdict Text on Red Surface | `#991B1B` | `#FEF2F2` | **7.60:1** | AAA |
| Red Verdict Badge (White on Solid Red) | `#FFFFFF` | `#B91C1C` | **6.47:1** | AA+ |
| Red Verdict Border on Red Surface (1.4.11) | `#DC2626` | `#FEF2F2` | **4.41:1** | AA Non-Text |
| Amber Verdict Text on Amber Surface | `#7C2D12` | `#FFFBEB` | **9.04:1** | AAA |
| Amber Verdict Badge (White on Solid Amber) | `#FFFFFF` | `#B45309` | **5.02:1** | AA |
| Amber Low-Confidence Ring on White (1.4.11) | `#C2630A` | `#FFFFFF` | **4.13:1** | AA Non-Text |
| Green Verdict Text on Green Surface | `#065F46` | `#ECFDF5` | **7.29:1** | AAA |
| Green Verdict Badge (White on Solid Green) | `#FFFFFF` | `#047857` | **5.48:1** | AA |
| Green Verdict Border on Green Surface (1.4.11) | `#059669` | `#ECFDF5` | **3.58:1** | AA Non-Text |
| Naira Warm Gold Text on Cream Pill | `#9A5208` | `#FEF7E6` | **5.49:1** | AA |
| Jurisdiction Info Blue on Blue Tint | `#1E40AF` | `#EFF6FF` | **8.01:1** | AAA |
| Sample Baseline Slate on Slate Tint | `#334155` | `#F1F5F9` | **9.45:1** | AAA |

#### Binding `src/app/globals.css` Token Contract (Tailwind CSS v4.3.5)

```css
@import "tailwindcss";

:root {
  /* === Surfaces (Daylight Civic Ledger) === */
  --bw-canvas: #F7F6F2;          /* Warm daylight alabaster page background */
  --bw-surface: #FFFFFF;         /* Pure white primary card / audit sheet */
  --bw-surface-subtle: #F1EFE9;  /* Recessed input / ledger alternating band */
  --bw-surface-slate: #F1F5F9;   /* Sample baseline & administrative disclaimer fill */

  /* === Ink (Typography) === */
  --bw-ink-primary: #11181C;     /* Headings, primary body, ledger totals */
  --bw-ink-secondary: #4A5560;   /* Supporting copy, field descriptions */
  --bw-ink-muted: #5C6773;       /* Captions, metadata, timestamps (5.33:1 on canvas) */
  --bw-ink-inverse: #FFFFFF;     /* Text on dark/solid semantic badges & buttons */

  /* === Borders === */
  --bw-border-hairline: #E2DFD7; /* Structural card & table dividers */
  --bw-border-control: #7D8790;  /* WCAG 1.4.11 >= 3.38:1 inputs, radios, checkboxes */
  --bw-border-strong: #334155;   /* Active selection outline & threshold ruler */

  /* === Primary Civic Brand (Nigerian Civic Forest Green) === */
  --bw-civic-700: #084732;       /* Hover / active primary CTA */
  --bw-civic-600: #0B5D41;       /* Primary brand CTA, focus ring, verified accent */
  --bw-civic-100: #E7F4EE;       /* Soft civic wash for active tabs & pills */
  --bw-civic-200: #BFE2D1;       /* Civic pill border */

  /* === Naira Accent & Highlight === */
  --bw-naira-ink: #9A5208;       /* Warm sovereign ochre for Naira callouts (5.86:1 on white) */
  --bw-naira-bg: #FEF7E6;        /* Soft cream wash for Naira highlight strips */
  --bw-naira-border: #D99B38;    /* Subtle gold border on Naira math callout */

  /* === Semantic Verdict: RED (Overcharge / Shortfall Detected) === */
  --bw-red-bg: #FEF2F2;
  --bw-red-border: #DC2626;
  --bw-red-solid: #B91C1C;
  --bw-red-ink: #991B1B;

  /* === Semantic Verdict: AMBER (Hidden Deduction / Review / Low-Confidence OCR) === */
  --bw-amber-bg: #FFFBEB;
  --bw-amber-border: #C2630A;
  --bw-amber-solid: #B45309;
  --bw-amber-ink: #7C2D12;

  /* === Semantic Verdict: GREEN (Aligned / Community-Corroborated) === */
  --bw-green-bg: #ECFDF5;
  --bw-green-border: #059669;
  --bw-green-solid: #047857;
  --bw-green-ink: #065F46;

  /* === Semantic Jurisdiction & Data Provenance === */
  --bw-state-bg: #EFF6FF;        /* State Electricity Regulatory Commission badge */
  --bw-state-border: #2563EB;
  --bw-state-ink: #1E40AF;
  --bw-baseline-bg: #F1F5F9;     /* Sample Baseline Data badge */
  --bw-baseline-border: #64748B;
  --bw-baseline-ink: #334155;

  /* === Spacing, Radii & Elevation === */
  --bw-radius-sm: 6px;
  --bw-radius-md: 10px;
  --bw-radius-lg: 14px;
  --bw-radius-xl: 20px;
  --bw-radius-pill: 9999px;
  --bw-shadow-card: 0 1px 2px rgba(17, 24, 28, 0.05), 0 1px 1px rgba(17, 24, 28, 0.03);
  --bw-shadow-elevated: 0 6px 20px -4px rgba(17, 24, 28, 0.09), 0 2px 6px -2px rgba(17, 24, 28, 0.05);
}

@theme inline {
  /* Fonts bridged dynamically from next/font/google on <html> */
  --font-display: var(--font-plus-jakarta), ui-sans-serif, system-ui, "Noto Sans", sans-serif;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, "Noto Sans", sans-serif;
  --font-mono: var(--font-ibm-plex-mono), ui-monospace, SFMono-Regular, Menlo, monospace;

  /* Color Utilities */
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

  /* Radii & Shadows */
  --radius-sm: var(--bw-radius-sm);
  --radius-md: var(--bw-radius-md);
  --radius-lg: var(--bw-radius-lg);
  --radius-xl: var(--bw-radius-xl);
  --shadow-card: var(--bw-shadow-card);
  --shadow-elevated: var(--bw-shadow-elevated);
}

/* Mandatory global tabular numerals utility for all financial/utility measurements */
.bw-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums lining-nums;
}

/* Visible WCAG 2.4.7 keyboard focus ring */
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--bw-civic-600);
  outline-offset: 2px;
}

/* Strict WCAG 2.3.3 reduced-motion guard */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

### 3. Typography Pairing (`next/font/google`) & Responsive Scale

#### Root Layout Setup (`src/app/layout.tsx`)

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

// Apply to <html lang="en-NG" className={`${plusJakarta.variable} ${inter.variable} ${ibmPlexMono.variable}`}>
```

#### Complete Typography Scale

| Role | Font Family | Mobile (`375px`) | Desktop (`>= 1024px`) | Weight | Line Height | Tracking | Mandatory Rules |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Hero Display (`h1`)** | `font-display` | `1.875rem` (30px) | `2.75rem` (44px) | `800` | `1.12` | `-0.025em` | Max 2–3 lines; `text-balance` |
| **Page / Flow Title (`h2`)** | `font-display` | `1.375rem` (22px) | `1.75rem` (28px) | `700` | `1.20` | `-0.02em` | Paired with step eyebrow |
| **Section Heading (`h3`)** | `font-display` | `1.125rem` (18px) | `1.25rem` (20px) | `700` | `1.25` | `-0.015em` | Card header / ledger section |
| **Card Title (`h4`)** | `font-sans` | `1rem` (16px) | `1.0625rem` (17px) | `600` | `1.35` | `-0.01em` | Persona cards, remedy cards |
| **Body Primary** | `font-sans` | `1rem` (16px) | `1rem` (16px) | `400` | `1.55` | `0` | Never `< 16px` on form inputs (prevents iOS Safari zoom) |
| **Body Secondary** | `font-sans` | `0.875rem` (14px) | `0.9375rem` (15px) | `400` | `1.50` | `0` | Helper hints, explanations |
| **Label / Control** | `font-sans` | `0.875rem` (14px) | `0.875rem` (14px) | `600` | `1.30` | `0` | Form labels, buttons |
| **Stamp / Eyebrow Badge** | `font-sans` | `0.75rem` (12px) | `0.75rem` (12px) | `700` | `1.20` | `+0.06em` | Uppercase semantic badges (`>= 12px` floor) |
| **Hero Naira Delta** | `font-mono` (`bw-num`) | `1.75rem` (28px) | `2.25rem` (36px) | `600` | `1.10` | `-0.02em` | Strict `tabular-nums`; always prefixes `₦` (`U+20A6`) |
| **Ledger Figure (`₦` / `kWh` / `h`)** | `font-mono` (`bw-num`) | `0.9375rem` (15px) | `1rem` (16px) | `500`–`600` | `1.35` | `0` | Right-aligned in tables; explicit `2` decimals for `₦/kWh`, integer or `.00` for totals |
| **Meter / Ticket Reference** | `font-mono` (`bw-num`) | `0.8125rem` (13px) | `0.875rem` (14px) | `500` | `1.30` | `+0.02em` | Slashed zero (`slashed-zero`) where helpful |

---

### 4. Spacing Rhythm, Radii, Elevation, Grid (`375px`–`1280px`) & Mobile Thumb-Zone Rules

- **Spacing Scale (4px micro / 8px structural rhythm):**
  - Tight internal pairing (label ↔ input, icon ↔ text): `4px`–`8px` (`gap-1` / `gap-2`).
  - Card internal padding: `16px` on mobile (`p-4`), `24px` on `md:`+ (`md:p-6`).
  - Vertical stack between sibling cards: `16px` mobile (`space-y-4`), `24px` desktop (`lg:space-y-6`).
  - Major flow section separation: `32px` mobile (`py-8`), `48px` desktop (`lg:py-12`).
- **Border-First Hierarchy (No Shadow Soup):**
  - Default cards use `bg-surface border border-border-hairline rounded-[14px] shadow-card`.
  - Elevated sticky bars (mobile bottom CTA bar, audio player) use `border-t border-border-hairline shadow-elevated`.
  - Verdict cards use a `4px` left accent bar (`border-l-4`) + `1px` tinted perimeter border for unmistakable forensic framing.
- **Responsive Grid & Breakpoints (`375px` → `1280px`):**
  - **`375px`–`639px` (Mobile Default):** Single-column fluid stack, `16px` horizontal viewport padding (`px-4`), `0` horizontal page overflow (`overflow-x-clip`), `88px` bottom safe-area clearance (`pb-24`) whenever a sticky bottom CTA bar is mounted.
  - **`640px`–`767px` (`sm`):** `24px` padding (`sm:px-6`); 2-column grids allowed for appliance checklist chips and compact metric pairs.
  - **`768px`–`1023px` (`md`):** `32px` padding (`md:px-8`); sticky mobile bottom bar promotes to inline form footer buttons; 2-column form layouts in Flow 2 and Flow 4.
  - **`1024px`–`1280px+` (`lg` / `xl`):** Centered container `max-w-6xl` (`1152px`) for Landing & 3-Persona grid; `max-w-5xl` (`1024px`) 12-column asymmetric split (`7 cols` primary interactive audit/form + `5 cols` sticky Verdict / Naira Math / Supply context panel) for Flows 2–4.
- **Mobile Thumb-Zone & Touch Target Rules:**
  - Every primary action button: `min-h-[48px]` (`h-12` or `h-[52px]`), full-width (`w-full`) on `< 640px`, auto-width (`sm:w-auto px-6`) on desktop.
  - Every secondary button, radio pill, checkbox row, language pill, appliance `+/-` stepper, and close icon: `min-h-[44px] min-w-[44px]` hit target with `>= 8px` (`gap-2`) gap between adjacent targets.
  - On `< 768px`, the current flow's primary progression CTA lives in a fixed bottom bar (`fixed inset-x-0 bottom-0 z-30 bg-surface/95 backdrop-blur-xs border-t border-border-hairline px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]`) — directly inside Hoober's natural thumb arc.

---

### 5. Complete Component & Screen Architecture (All 4 PRD Flows)

#### Shared App Shell & Persistent Navigation
- **Top Header (`56px` mobile / `64px` desktop, sticky `top-0 z-40 bg-canvas/95 border-b border-border-hairline`):**
  - Left: **BandWatch AI** wordmark (`Plus Jakarta Sans` 800, `#11181C` + subtle `#0B5D41` geometric meter-bar emblem SVG `24×24px`). Clicking resets/returns to Landing.
  - Center (hidden on Landing, visible in Flows 2–4): Compact **4-Step Progress Bar** (`1. Bill`, `2. Verdict`, `3. 20h Supply`, `4. Escalate`) with current step highlighted in `#0B5D41` pill and completed steps showing a `Check` icon. On `375px`, displays concise `"Step 2 of 4 · Audit Verdict"` + 4-segment `4px` progress rail.
  - Right: Subtle privacy badge (`Lock` `14px` + `"No Login"` on mobile / `"No Login · Private"` on `sm:+`).

---

#### Flow 1: Zero-Friction Entry & Instant Sample Mode (`prd.md:34-43`)

1. **Landing Hero Section (Above the Fold on `375×812` & `1280×800`):**
   - **Civic Eyebrow Pill:** `bg-civic-100 text-civic-600 border border-civic-200` — `"NIGERIA ELECTRICITY AUDIT · AEDC · IE · EKEDC + ALL 11 DISCOS"`.
   - **Headline (`h1`):** *"Overcharged on power or getting less than 20 hours on Band A? Audit your bill in 60 seconds."* (`prd.md:38`).
   - **Subheadline:** Plain 2-line explanation: *"Snap your estimated bill or prepaid token receipt. See exact Naira overcharges, hear it in 5 Nigerian languages, and download a ready-to-send DisCo or regulator complaint."*
   - **Dual CTA Pair:**
     - **Primary (`Audit My Bill`):** `bg-civic-600 hover:bg-civic-700 text-white min-h-[52px] rounded-[10px] font-semibold` with `Camera` icon → navigates directly to Flow 2 Scanner (or triggers camera/upload drawer).
     - **Secondary (`Try a Sample Case`):** `bg-surface hover:bg-surface-subtle text-ink-primary border border-border-control min-h-[52px] rounded-[10px] font-semibold` with `Sparkles` replaced by `FileSearch` icon → smooth-scrolls to / focuses the 3 Persona Cards below.
   - **Trust Strip:** Inline horizontal micro-list (`text-xs text-ink-muted`): `No account needed` · `Photos never stored` · `Deterministic NERC math` · `Pidgin, Yorùbá, Hausa, Igbo & English audio`.
2. **3 Sample Persona Cards (`id="sample-cases"`, `grid-cols-1 lg:grid-cols-3 gap-4`):**
   - Designed so judges and cautious users experience the complete audit verdict in `< 10 seconds` (`prd.md:36, 41`).
   - Each card is a single full-card `<button>` (or card with prominent `48px` CTA) with `min-h-[180px]`, white surface, subtle left semantic stripe (`border-l-4`), and exact anatomy:
     - **Header row:** Scenario tag (`Band A Outage Shortfall` / `Unmetered Overbilling` / `Prepaid Hidden Deduction`) + DisCo/Location chip (`EKEDC · Lagos` / `AEDC · Abuja/Kano` / `AEDC · Abuja`).
     - **Persona Identity:** Bold title (`Tunde — Band A Household` / `Amina — Unmetered Salon` / `Chinedu — Prepaid Retail Shop`) (`prd.md:24-28`).
     - **Hero Preview Figure (`bw-num`):**
       - Tunde: `12.5h / 20h daily` + `₦209.50/kWh` (Red stripe)
       - Amina: `₦68,000 billed` → `~₦43,500 over cap` (Red stripe)
       - Chinedu: `₦20,000 paid` → `₦6,500 deducted` (Amber stripe)
     - **Footer Affordance:** `"Inspect full audit & audio →"` in `#0B5D41` `font-semibold`.
   - Clicking any card loads pre-verified deterministic fixture data + pre-cached 5-language audio immediately into Flow 2 Verdict Dashboard (with a top pill showing `"Sample Case: Amina's Salon — Audit your own bill anytime"`).

---

#### Flow 2: Bill & Prepaid Receipt Audit (`prd.md:47-73`)

1. **Step 2A — Smart Bill & Token Scanner Dropzone:**
   - **Mobile-First Dual Input Bar:**
     - Button 1 (Primary on mobile): **`Take Photo of Bill`** (`Camera` icon, `min-h-[52px]`, wired to hidden `<input type="file" accept="image/*" capture="environment">`).
     - Button 2 (Secondary): **`Upload Photo or PDF`** (`Upload` icon, `min-h-[52px]`, wired to `<input type="file" accept="image/*,application/pdf">`).
   - **Desktop Drag-and-Drop Zone (`md:+`):** Dashed `2px` border (`border-border-control`), `#FFFFFF` fill, drag-over switches to `bg-civic-100 border-civic-600`, displays supported formats (`JPG, PNG, WEBP, PDF · Auto-compressed <= 1 MB in browser`).
   - **Uploaded Preview Card:** Shows compressed thumbnail (`max-h-[200px] object-contain bg-surface-subtle rounded-[10px]`), file size badge (e.g. `Compressed: 380 KB`), `Retake / Replace` button (`44px`), and privacy assurance strip (`Shield` icon: *"Processed in memory only — never stored on our servers"*).
   - **Escape Hatch:** Text button (`min-h-[44px]`): `"Don't have a photo handy? Enter bill numbers manually"` → opens Step 2B form blank.

2. **Step 2B — Editable Extraction Review Card & Tariff Override (`prd.md:53-56`):**
   - **Form Structure:** Grouped cleanly into 2-column desktop / 1-column mobile fields, every input `min-h-[48px] text-base` (`16px` prevents iOS Safari auto-zoom), `border border-border-control rounded-[8px] px-3`.
   - **Fields Extracted & Editable:**
     - `DisCo Name` (Select: `AEDC (Abuja)`, `Ikeja Electric (IE)`, `Eko Electric (EKEDC)`, plus all other 8 DisCos + `Other`).
     - `Feeder / Area` (Text / searchable autocomplete).
     - `Bill Type` (2-option segmented control `min-h-[48px]`: `Estimated Paper Bill` | `Prepaid Token Receipt`).
     - `Tariff Band` (5-pill segmented selector `min-h-[44px]`: `Band A` · `Band B` · `Band C` · `Band D` · `Band E`, showing hour commitment micro-label under active pill e.g. `20h+ daily`).
     - `Billed / Paid Amount (₦)` (`inputMode="decimal"`, `bw-num`, fixed `₦` prefix adornment).
     - `Units Received / Billed (kWh)` (`inputMode="decimal"`, `bw-num`, `kWh` suffix; optional for unmetered estimated bills).
     - `Deductions / Arrears Shown (₦)` (shown prominently when `Bill Type === Prepaid`, `bw-num`).
     - `Billing Month` (Month picker / dropdown).
   - **Inline Editable Per-kWh Tariff Override (`prd.md:55`):**
     - Sits directly beneath `Tariff Band` in a recessed `#F1EFE9` box (`p-3 rounded-[10px]`).
     - Default state: `"Verified rate for [DisCo] Band [X]: ₦209.50/kWh"` + `44px` button `"Override rate"`.
     - Override state: Numeric input (`inputMode="decimal"`, `bw-num`) pre-filled with the default rate + `"Reset to default"` link + helper text *"Match the exact ₦/kWh printed on your receipt if a newer state tariff order applies."*
   - **OCR Low-Confidence Highlighting:** Any field returned by Role 2 with `confidence < 0.80` renders with `bg-verdict-amber-bg border-verdict-amber-border border-l-4`, an `AlertTriangle` icon, and inline text *"Verify against your printed bill"* linked via `aria-describedby`.
   - **Optional Unmetered Appliance Checklist (`prd.md:56`):**
     - Automatically expanded (or 1-tap expandable accordion) when `Bill Type === 'estimated'`.
     - Compact 2-column grid of common Nigerian home/SME appliances: `LED Bulbs`, `Ceiling / Standing Fans`, `Fridge / Freezer`, `Clippers / Salon Dryer`, `Television`, `Air Conditioner`, `Water Dispenser / Iron`.
     - Each tile shows appliance name, watt class micro-label, and `-` / `count` / `+` stepper buttons (`min-h-[44px] min-w-[44px]`, `bw-num`).
     - Footer bar live-displays: `"Estimated realistic usage: ~115–145 kWh/month"` vs billed estimate.
   - **Primary Sticky CTA:** **`Calculate Audit Verdict`** (`bg-civic-600 text-white min-h-[52px]`).

3. **Step 2C — Audit Verdict Dashboard & Side-by-Side Naira Math (`prd.md:59-67`):**
   - **Color-Coded Verdict Banner (WCAG 1.4.1 Triple-Encoded):**
     - **RED (`overcharge` / `shortfall`):** `bg-verdict-red-bg border border-verdict-red-border border-l-4 text-verdict-red-ink` · Icon `OctagonAlert` · Solid pill `#B91C1C` `"POTENTIAL OVERCHARGE / SHORTFALL DETECTED"`.
     - **AMBER (`deduction_review`):** `bg-verdict-amber-bg border border-verdict-amber-border border-l-4 text-verdict-amber-ink` · Icon `TriangleAlert` · Solid pill `#B45309` `"HIDDEN DEDUCTION OR REVIEW NEEDED"`.
     - **GREEN (`aligned`):** `bg-verdict-green-bg border border-verdict-green-border border-l-4 text-verdict-green-ink` · Icon `CircleCheck` · Solid pill `#047857` `"BILL ALIGNS WITH REGULATED TARIFF & CAP"`.
     - Headline inside banner: Single plain-language verdict sentence (e.g., *"Your ₦68,000 estimated bill exceeds the regulated monthly energy cap for your area by ₦43,500."*).
   - **"The Money Summary" — Side-by-Side Naira Comparison Strip (`prd.md:66`):**
     - 3-column horizontal grid on `sm:+`, stacked 3-row receipt block with arrow indicators on `375px`:
       1. `Amount Billed / Paid`: `₦68,000` (`bw-num text-ink-primary`)
       2. `Regulated Cap / Fair Energy Value`: `₦24,500` (`bw-num text-civic-600`)
       3. `Estimated Overcharge / Unexplained Deduction`: `₦43,500` (`bw-num text-verdict-red-solid` or `text-verdict-amber-solid`, highlighted on tinted callout tile).
   - **Itemized Calculation Breakdown Ledger (Deterministic Math Proof, `prd.md:130-131`):**
     - Crisp audit table with `border-dashed border-border-hairline` rows:
       - Regulated Tariff Rate (`₦/kWh`) + source note (Default vs Manual Override)
       - Base Energy Cost (`kWh × Rate`)
       - VAT (`7.5%`)
       - Debt / Arrears / Service Deductions (flagged with amber pill on prepaid receipts if deduction > regulatory threshold or unexplained)
       - Effective Paid Rate (`₦/kWh`) vs Regulated Rate (`₦/kWh`)
       - Net Variance (`₦` and `%`)

4. **Step 2D — 1-Tap 5-Language Audio Player (`prd.md:69-72, 133`):**
   - Positioned **immediately below The Money Summary** so mobile users can tap Play within 1 scroll.
   - **Card Container:** `bg-surface border border-border-hairline rounded-[14px] p-4 shadow-card`.
   - **Header:** `Volume2` icon + `"Listen to Explanation"` + micro-tag `"Plain everyday language"`.
   - **5-Language Selector (`role="radiogroup"`, `aria-label="Select explanation language"`):**
     - Wrapping or horizontally scrollable pills (`min-h-[44px] px-3.5 rounded-full text-sm font-semibold gap-2`):
       `English` · `Pidgin` · `Yorùbá` · `Hausa` · `Igbo`
     - Active pill: `bg-civic-600 text-white`. Inactive pill: `bg-surface-subtle text-ink-primary border border-border-hairline`.
   - **Player Controls Row:**
     - **Play / Pause Button:** `52×52px` circular `bg-civic-600 text-white` button (`aria-label="Play explanation in Pidgin"`). Calls `audio.play()` synchronously inside the `onClick` gesture handler.
     - **Progress Scrub Track & Time:** Interactive seek bar (`min-h-[44px]` hit area around `6px` visual track, `#0B5D41` fill) + `bw-num text-xs text-ink-muted` (`0:14 / 0:38`).
     - **Subtle Playback Indicator:** 4 compact `3px` vertical CSS bars animated gently while playing; strictly static under `prefers-reduced-motion`.
   - **Collapsible Transcript Drawer:** `"Read text summary"` toggle (`min-h-[44px]`) revealing the localized non-legalistic script with proper `<p lang="yo|ha|ig|pcm|en-NG">` attributes.
   - **Next-Step Branching CTAs beneath Verdict:**
     - If Band A (or user wants supply check): **`Check 20-Hour Band A Supply`** (links to Flow 3 with DisCo/Feeder pre-filled).
     - Primary action when Red/Amber: **`Build Official Complaint Letter →`** (links to Flow 4 with audit math & bill photo carried over in state).

---

#### Flow 3: "20-Hour Promise vs. Feeder Reality" Check (Band A Users) (`prd.md:77-96`)

1. **Step 3A — Searchable DisCo & Feeder Picker (`prd.md:79-80`):**
   - Two coordinated controls:
     - `DisCo` quick-filter pills (`All`, `AEDC`, `Ikeja Electric`, `Eko Electric`, `Other`).
     - **Searchable Feeder Combobox (`role="combobox"`, `min-h-[48px]`):** Searches by neighborhood or feeder name (e.g., `"Lekki"`, `"Wuse II"`, `"Ikeja GRA"`), shows DisCo + Band badge per option, pre-populates automatically if extracted in Flow 2.

2. **Step 3B — Visual 20-Hour Supply Scorecard & Trust Badges (`prd.md:83-85, 89, 132, 158`):**
   - **Data Provenance Header (Mandatory Consumer Trust Guardrail):**
     - Displays ONE unmistakable provenance badge at the top of the scorecard:
       - **`Sample Baseline Data`:** `bg-baseline-bg text-baseline-ink border border-dashed border-baseline-border` + `Database` icon + caption *"Pre-loaded historical/baseline reference for demonstration. Add live reports below."*
       - **`Live Reports (1–2 logged)`:** `bg-verdict-amber-bg text-verdict-amber-ink border border-verdict-amber-border` + `Clock` icon + caption *"Needs 3 independent reports on this feeder to unlock Community-Corroborated status."*
       - **`Community-Corroborated (N reports)`:** `bg-verdict-green-solid text-white` + `ShieldCheck` icon — rendered ONLY when `corroborated === true` (`independentReports >= 3` showing consistent shortfall patterns; `prd.md:89`).
   - **Headline Supply Comparison Strip:**
     - `Promised (Band A):` `20.0h / day` (`bw-num`)
     - `Logged Feeder Avg:` `12.4h / day` (`bw-num text-verdict-red-solid`)
     - `Daily Shortfall:` `-7.6h / day` (`bw-num`)
   - **20-Hour Benchmark Bar Chart (Accessible SVG/CSS — zero heavy chart library required):**
     - Displays recent daily bars (e.g., last 7 days, each scaled `0` to `24h`, width `>= 28px`, contrast `>= 4.3:1`).
     - Bars `>= 20h` render in `#047857` (Green); bars `< 20h` render in `#B91C1C` (Red) or `#B45309` (Amber if `18–19.9h`); baseline demo bars use a subtle diagonal hatch or muted slate `#475569` so users visually distinguish simulated baseline from solid live user logs.
     - **Bold Horizontal Reference Line at `20h` (`83.3%` height):** `2px dashed #11181C` with pill label `"20h Band A Minimum"`.
     - Includes visually hidden accessible summary table (`sr-only`) for screen readers.

3. **Step 3C — Interactive 0–24h Daily Power Logger (`prd.md:87-90`):**
   - **Live Value Display:** Centered large `bw-num text-3xl font-semibold` readout (`12.5 hours`) paired with instant status pill (`Below 20h threshold` in red vs `Meets 20h Band A` in green).
   - **Slider Control:** Native `<input type="range" min="0" max="24" step="0.5">` styled with a `10px` track (`#E2DFD7` / active `#0B5D41` fill), **`44×44px` tactile circular thumb** (`border-2 border-civic-600 bg-white shadow-md`), tick labels at `0h`, `6h`, `12h`, `18h`, **`20h` (bolded)**, `24h`, and `aria-valuetext`.
   - **Quick-Tap Hour Presets (`min-h-[44px]`):** `0h` · `6h` · `12h` · `16h` · `20h` · `24h` pills for 1-tap logging without precision dragging.
   - **Submit Button:** **`Log Today's Power Hours`** (`min-h-[48px] bg-civic-600 text-white`). After submission, updates the scorecard live and displays a confirmation toast (`role="status"`): *"Logged 12.5h for [Feeder]. [X] of 3 reports toward Community-Corroborated status."*

4. **Step 3D — Remedy Eligibility Summary Cards (`prd.md:92-96`):**
   - Shown whenever logged average falls below `20h/day`; two side-by-side (`md:grid-cols-2`) structured cards:
     - **Card 1 — Band Downgrade Eligibility:** Explains potential downgrade from Band A to Band B/C matching actual delivered hours, showing estimated tariff drop (`₦209.50/kWh → ~₦68.00/kWh`) in `bw-num` + caveat tag *"Verify against active NERC / State order at submission."*
     - **Card 2 — Shortfall Compensation Credit:** Modeled on NERC's 20% compensation precedent for sustained Band A under-delivery (`prd.md:95`), displaying estimated monthly credit in `₦` (`bw-num`) + calculation basis line.
   - **Action CTA:** **`Include Supply Proof in Complaint Letter →`** (carries feeder scorecard + corroboration status directly into Flow 4).

---

#### Flow 4: Smart Complaint & Regulatory Escalation Builder (`prd.md:103-120`)

1. **Step 4A — DisCo CCU Check Stepper (GOV.UK Radio Card Pattern, `prd.md:107-111`):**
   - Question (`legend` styled as `h3`): *"Have you already reported this bill to your DisCo Customer Complaints Unit (CCU)?"*
   - Two large radio cards (`min-h-[64px] p-4 rounded-[12px] border`, un-preselected by default unless user revisits):
     - **Option 1 — `No, not yet`:** Subtitle *"Generate a **Stage 1 Formal DisCo Dispute Letter** to your DisCo CCU so you get an official complaint tracking ticket."*
     - **Option 2 — `Yes, still unresolved`:** Subtitle *"Generate a **Stage 2 Regulatory Escalation Pack** addressed to your State Regulator or Federal NERC Forum Office."*
   - **Conditional Stage 2 Fields (revealed smoothly on Option 2):**
     - `DisCo Complaint Ticket Number` (Text input, `min-h-[48px]`, `bw-num`, optional fallback if user only has date).
     - `Date Reported to DisCo` (Date input, `min-h-[48px]`).

2. **Step 4B — Automatic State vs. Federal Jurisdiction Routing Card (`prd.md:113-115`):**
   - `Your State` searchable select (36 states + FCT Abuja; pre-selected from DisCo/Feeder when known).
   - **Live Jurisdiction Routing Box:**
     - **State-Regulated (16 states with active State Electricity Regulatory Commissions):** `bg-state-bg border border-state-border border-l-4 text-state-ink` · `Landmark` icon · Badge `"STATE REGULATOR JURISDICTION"` · Displays exact Commission Name (e.g., *Lagos State Electricity Regulatory Commission*), routing reason, and target address/email.
     - **Federal NERC Forum Office (remaining states + FCT):** `bg-civic-100 border border-civic-600 border-l-4 text-civic-700` · `Scale` icon · Badge `"FEDERAL NERC FORUM JURISDICTION"` · Displays assigned NERC Forum Office city & contact.
     - *(When Stage 1 is selected, displays `"TARGET: [DisCo] Customer Complaints Unit (CCU)"` plus a muted preview of which regulator handles Stage 2 if unresolved after the statutory window).*

3. **Step 4C — Consumer Contact Details & Document Preview (`prd.md:117-120`):**
   - Compact privacy-framed form (`"Used only to populate your PDF & email — not stored permanently"`):
     - `Full Name` (required), `Phone or Email` (required), `Account / Meter Number` (pre-filled from OCR), `Service Address` (optional/recommended).
   - **Compact Letter Preview Card:** Shows live formatted `TO:`, `SUBJECT:`, `STAGE:`, and itemized Naira claim summary (`bw-num`) so the consumer trusts the exact document before downloading.
   - **Dual Export CTAs (Sticky Bottom on Mobile `< 768px`):**
     - **Primary:** **`Download Official PDF Pack`** (`FileDown` icon, `bg-civic-600 text-white min-h-[52px]`, shows `"Generating PDF…"` spinner state then `"PDF Downloaded"` confirmation).
     - **Secondary:** **`Send via Email`** (`Mail` icon, `bg-surface border border-border-control min-h-[52px]`, opens pre-filled `mailto:` with recipient, subject, and concise claim summary).
     - **Utility Fallback Link (`min-h-[44px]`):** **`Copy email address & letter text`** (`Copy` / `Check` icon) for Android/iOS users whose mobile browser lacks a configured default mail app.

4. **Persistent Administrative-Support Disclaimer (`prd.md:156`):**
   - Rendered cleanly at the bottom of **Flow 2 Verdict**, **Flow 3 Remedies**, and **Flow 4 Escalation** (and embedded in the PDF footer):
   - Styling: `bg-surface-slate border border-border-hairline border-l-4 border-l-border-strong rounded-[10px] p-3.5 text-xs leading-relaxed text-ink-secondary`.
   - Exact framing: *"Administrative Support Notice: BandWatch AI provides an independent calculation worksheet and consumer-rights letter template based on published tariff orders and the figures you confirm. It does not constitute formal legal representation or binding regulatory adjudication."*

---

### 6. Interaction States, Loading, Error Recovery & Reduced Motion

| State Category | Exact UI & Accessibility Behavior |
| --- | --- |
| **OCR Scanning Progress** | Replaces dropzone with an elevated progress card containing a blurred/dimmed thumbnail preview, a 3-step checklist (`1. Compressing photo in browser` → `2. Reading DisCo, band & Naira figures` → `3. Preparing editable review card`), and `aria-live="polite"` status announcements. Target total time `< 5s` (`prd.md:164`). |
| **Card Loading Skeletons** | Exact-height gray-stone blocks (`bg-surface-subtle rounded-[8px] animate-pulse motion-reduce:animate-none`) mirroring Money Summary and Scorecard heights to maintain **CLS `= 0`**. |
| **Low-Confidence OCR Field (`< 0.80`)** | Field wrapper switches to `bg-verdict-amber-bg border-verdict-amber-border border-l-4`; top banner summarizes `"2 fields had low scan clarity — please check highlighted boxes"` (GOV.UK pattern) with jump-to-field anchors. |
| **Unreadable / Blurry Image Error** | `role="alert"` red card with concrete remediation: `"We couldn't read the Naira total clearly."` + two `48px` buttons: **`Retake clearer photo`** (tip: *"Flat surface, good light, full receipt in frame"*) and **`Enter figures manually`** (preserves any partial fields already extracted). |
| **Form Validation Errors** | Follows GOV.UK Error Summary: top `role="alert"` summary box (`tabIndex={-1}`, auto-focused on failed submit) listing clickable links to each invalid input + inline field error text (`text-verdict-red-ink`) bound via `aria-invalid="true"` and `aria-describedby`. |
| **Audio Loading / Synthesis Failure** | Play button shows subtle spinner + `"Preparing [Language] audio…"` (`aria-live="polite"`). If live TTS fails or rate-limits, never break the screen: display amber inline notice `"Audio temporarily unavailable — read the [Language] summary below"`, auto-open the localized transcript drawer, and offer a `44px` **`Retry audio`** button. |
| **Empty / Unlisted Feeder State** | When a user picks a feeder with zero live reports, display a clear empty-state scorecard (`Sample Baseline Data` if seeded, or `"No live reports logged yet for [Feeder]"` with prominent CTA pointing directly to the 0–24h slider: *"Be the first of 3 neighbors to log today's power"*). |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** | All CSS transitions, skeleton pulse animations, audio equalizer bars, and smooth scroll behaviors collapse to instant state changes (`0.01ms`) per the global `@media` rule in `globals.css`. |

---

## Implications per role

### Role 1 (Platform & Domain Core)
- **Contract Alignment for UI States:** Shared Zod response schemas in `src/contracts/` MUST expose:
  - `verdictSeverity: "red" | "amber" | "green"` (maps 1:1 to semantic verdict tokens) plus `verdictHeadline` and itemized `mathBreakdown[]` rows (`label`, `amountNaira`, `unitDetail`, `isFlagged`).
  - `tariffSource: "verified_default" | "manual_override"` so Flow 2 and Flow 4 badges visibly indicate whether the user overrode the per-kWh rate.
  - `feederProvenance: "sample_baseline" | "live_uncorroborated" | "community_corroborated"` alongside `independentReportCount: number` (with `community_corroborated` strictly requiring `>= 3`; `prd.md:89, 132, 158`).
  - `jurisdiction: { level: "disco_ccu" | "state_regulator" | "federal_nerc"; authorityName: string; email?: string; address?: string; stage: 1 | 2 }` so Flow 4 renders exact routing badges without frontend string parsing.
- **Sample Persona Fixtures:** Seed the 3 sample personas (*Tunde*, *Amina*, *Chinedu*) with authentic deterministic math matching `prd.md:24-28, 41` so Role 3's Landing Persona Cards display exact real figures (never hardcoded placeholder numbers that diverge from the calculator).

### Role 2 (AI Vision, Voice & API)
- **Field-Level OCR Confidence:** `/api/scan` MUST return per-field confidence scores (`0.0`–`1.0`) for `disco`, `feeder`, `tariffBand`, `billType`, `billedAmountNaira`, `unitsKwh`, `deductionsNaira`, and `billingMonth` so Role 3 can trigger the amber low-confidence highlight on any field `< 0.80`.
- **Voice Endpoint Contract & Diacritics:** `/api/voice` MUST return `{ audioUrl | audioBase64, mimeType, durationSec, transcript, languageCode }` where `transcript` preserves valid UTF-8 Yoruba/Igbo/Hausa diacritics (`ẹ, ọ, ṣ, ị, ụ, ṅ, ɓ, ɗ, ƙ, ƴ`) and always returns `transcript` even if audio synthesis falls back or fails, enabling graceful transcript-first degradation.
- **PDF Visual Cohesion:** The Official PDF Pack generated by `/api/pdf` should mirror the same Nigerian Civic-Fintech daylight palette (`#0B5D41` header bar, `#11181C` typography, tabular right-aligned Naira ledger rows, and identical Administrative-Support Disclaimer footer text) so the web UI and downloaded PDF feel like one cohesive product during the 2-minute demo video.

### Role 3 (Frontend & Experience)
- **Binding Implementation Mandate:** Implement `src/app/globals.css` (`@theme inline` + `:root` tokens) and `src/app/layout.tsx` (`Plus_Jakarta_Sans`, `Inter`, `IBM_Plex_Mono` via `next/font/google`) verbatim from Section `Recommendations` above.
- **Strict Visual & Ergonomic Gates:**
  - Apply `.bw-num` (`font-mono tabular-nums`) to **every** `₦`, `kWh`, `₦/kWh`, `h/day`, `%`, and meter/ticket string.
  - Enforce `min-h-[48px]` on primary buttons/inputs (`text-base` `16px` on inputs to prevent iOS zoom), `min-h-[44px]` on all secondary interactive targets, and bottom sticky CTA bars on `< 768px`.
  - Never render AI-purple gradients, emojis as icons, or color-only verdict badges.
  - Wire iOS/Android 1-tap audio unlock (`audio.play()` inside direct tap handler) and client-side image compression (`<= 1 MB`) before upload.

### Role 4 (QA, Security & Release)
- **Automated Visual & Accessibility Playwright Assertions:**
  - Test all 4 flows at **`375×812`** (mobile) and **`1280×800`** (desktop) with zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`).
  - Assert touch-target bounding boxes (`height >= 44px` for all interactive controls, `>= 48px` for primary CTAs).
  - Run automated `axe-core` / WCAG 2.2 AA contrast & ARIA checks across Landing, Editable Review (including low-confidence state), Red/Amber/Green Verdict cards, 20h Supply Scorecard (Sample Baseline vs Community-Corroborated), and Escalation Builder (Stage 1 & Stage 2 error summary).
  - Test `emulateMedia({ reducedMotion: 'reduce' })` to verify zero active CSS animations under reduced motion.
  - Verify `Administrative Support Notice` disclaimer is present on Verdict, Remedies, Escalation, and PDF flows, and verify no uploaded bill image persists after page reload/navigation.

---

## Assumptions and open questions

1. **Sample Persona Exact Baseline Numbers:** `prd.md:26-28, 66` specifies exact illustrative numbers for Amina (`₦68,000` billed → `₦24,500` cap → `₦43,500` overcharge), Chinedu (`₦20,000` token → `₦13,500` electricity units / `₦6,500` deductions), and Tunde (`₦209.50/kWh`, `12–13h` daily supply). Final exact feeder names, tariff order citations, and exact NERC cap figures for all 3 personas depend on **Track 01 (`01-hackathon-and-domain.md`)** and Role 1's seeded fixtures; Role 3 should read card preview metrics directly from the shared sample fixtures rather than hardcoding text.
2. **Pre-Cached Sample Audio Format:** Assuming Track 02 (`02-ai-vision-and-voice.md`) provides pre-cached MP3 (AAC/MP3 is universally playable across Android Chrome, Opera, and iOS Safari without codec fallback issues). If OGG/Opus is emitted instead, iOS Safari requires an MP3/M4A fallback for 1-tap playback.
3. **Desktop Two-Column Split vs. Single-Column Stepper:** This blueprint specifies a 12-column (`7/5`) desktop split for Flows 2–4 so judges viewing the 2-minute demo on laptop screens see the live math/verdict alongside controls without excessive scrolling, while collapsing cleanly to single-column with a thumb-zone CTA bar at `375px`. Role 3 may simplify Flow 4 to a centered `max-w-3xl` column if time-boxed, provided the live letter preview remains visible above the PDF/Email CTAs.
4. **Opera Mini Extreme Mode (Nigeria ~14–18% Opera Share):** Opera Mini's server-side Extreme Data Savings mode strips some client-side JavaScript interactivity. Supporting full Opera Mini Extreme mode is out of scope for Phase 1 MVP; standard Chrome for Android, Opera Mobile (non-Extreme), and iOS Safari are the primary supported mobile browsers.

---

## Sources

1. **BandWatch AI Product Requirements Document:** `/home/cn/Projects/Competition/Web2/Zure/prd.md` (`prd.md:1-167`, read 2026-12-18).
2. **BandWatch AI Research Brief & Zura Hack Facts:** `/home/cn/Projects/Competition/Web2/Zure/docs/research/00-brief.md` (`00-brief.md:1-104`, read 2026-12-18); Zura Hack Beta Edition (`https://www.zura.com.ng/hackathon/beta-edition`, cited via brief, read 2026-12-18).
3. **W3C — Web Content Accessibility Guidelines (WCAG) 2.2 (W3C Recommendation):** `https://www.w3.org/TR/WCAG22/` — Success Criteria 1.4.1, 1.4.3, 1.4.11, 2.3.3, 2.4.7, 2.5.5, 2.5.8 (read 2026-12-18).
4. **W3C WAI-ARIA Authoring Practices Guide (APG):**
   - Slider Pattern: `https://www.w3.org/WAI/ARIA/apg/patterns/slider/` (read 2026-12-18).
   - Combobox Pattern: `https://www.w3.org/WAI/ARIA/apg/patterns/combobox/` (read 2026-12-18).
   - Radio Group Pattern: `https://www.w3.org/WAI/ARIA/apg/patterns/radiogroup/` (read 2026-12-18).
5. **Apple Human Interface Guidelines — Accessibility (44×44pt Touch Targets):** `https://developer.apple.com/design/human-interface-guidelines/accessibility` (read 2026-12-18).
6. **Google Material Design 3 — Accessibility Basics (48×48dp Touch Targets & Sliders):** `https://m3.material.io/foundations/accessible-design/accessibility-basics` (read 2026-12-18).
7. **GOV.UK Design System — Error Summary, Radios & Check Answers Patterns:** `https://design-system.service.gov.uk/components/error-summary/` (read 2026-12-18).
8. **UXmatters — Steven Hoober, "How Do Users Really Hold Mobile Devices?" (49% One-Handed / Thumb Zone):** `https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php` (read 2026-12-18).
9. **StatCounter Global Stats — Mobile Browser Market Share Nigeria:** `https://gs.statcounter.com/browser-market-share/mobile/nigeria` (read 2026-12-18).
10. **Tailwind CSS v4 Official Docs — Theme Variables (`@theme` & `@theme inline`) & `font-variant-numeric`:** `https://tailwindcss.com/docs/theme` and `https://tailwindcss.com/docs/font-variant-numeric` (read 2026-12-18); package version `tailwindcss@4.3.5` verified via `npm view tailwindcss version` (2026-12-18).
11. **Next.js Official Docs — Font Optimization (`next/font/google`):** `https://nextjs.org/docs/app/getting-started/fonts` (read 2026-12-18); package versions `next@16.5.3` and `lucide-react@1.94.0` verified via `npm view` (2026-12-18).
12. **Google Fonts & Official Typeface Repositories (Naira `U+20A6`, `latin-ext`, `tnum`):**
    - Plus Jakarta Sans: `https://fonts.google.com/specimen/Plus+Jakarta+Sans` & `https://github.com/tokotype/PlusJakartaSans` (read 2026-12-18).
    - Inter: `https://fonts.google.com/specimen/Inter` & `https://github.com/rsms/inter` (read 2026-12-18).
    - IBM Plex Mono: `https://fonts.google.com/specimen/IBM+Plex+Mono` & `https://github.com/IBM/plex` (read 2026-12-18).
13. **MDN Web Docs:**
    - `prefers-reduced-motion`: `https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion` (read 2026-12-18).
    - `font-variant-numeric`: `https://developer.mozilla.org/en-US/docs/Web/CSS/font-variant-numeric` (read 2026-12-18).
    - HTML `capture` attribute: `https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture` (read 2026-12-18).
    - `HTMLAudioElement`: `https://developer.mozilla.org/en-US/docs/Web/API/HTMLAudioElement` (read 2026-12-18).
