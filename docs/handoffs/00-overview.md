# 00 — Master Handoff Overview: BandWatch AI

## 1. Project & Hackathon Mission
- **Product:** **BandWatch AI** — Consumer Electricity Bill Auditor & Supply Accountability Assistant for Nigeria (`prd.md:1-167`).
- **Hackathon:** **Zura Hack: Beta Edition** (`https://www.zura.com.ng/hackathon/beta-edition`), **Track 01: AI and agents**.
- **Hard Deadline:** **Sun, 20 Dec 2026, 11:59 pm WAT** (`Mon, 21 Dec 2026, 05:59 am WIB`).
- **Judging Rubric (Equal 4 × 25%):** Impact (25%), Execution (25% — *"A working demo beats a perfect deck"*), Design (25% — plus *Best design* special award), Pitch (25%).
- **Mandatory Submission Rules:** Public code repository (credit all open-source libs, public APIs, and AI tools in `README.md` and submission write-up), public `<= 2 min` (`<= 115s` target) demo video on X using `#zurahack` and tagging `@zura_hack`, and clicking the official event-page `Connect Discord` button (`Builder` role) before submitting.

---

## 2. Role Map & Strict Disjoint File Ownership

Every path in `/home/cn/Projects/Competition/Web2/Zure` belongs to **exactly one role**. No agent may write outside its owned paths; shared root files (`package.json`, `pnpm-lock.yaml`, `next.config.ts`, `src/contracts/**`) are owned exclusively by **Role 1** and updated only via PM-routed Contract Change Requests (`CCR`).

| Wave | Role | Swarm Roster / Agent | Exclusive Owned Paths | Handoff File |
| :---: | :--- | :--- | :--- | :--- |
| **Control Plane** | **PM / Coordinator** | `hackathon-pm` | `docs/research/**`, `docs/handoffs/**` (except `QA-REPORT.md`) | `00-overview.md`, `contracts.md`, `STATUS.md` |
| **Wave 1** | **Role 1 — Platform & Domain Core** | `platform-domain` (fresh worker; **never** `work-backend`) | `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `drizzle.config.ts`, `.env.example`, `.gitignore`, `src/contracts/**`, `src/lib/domain/**`, `src/db/**`, `tests/domain/**` | `docs/handoffs/01-platform-domain.md` |
| **Wave 2 (Parallel)** | **Role 2 — AI Vision, Voice & API** | `ai-voice-api` (`ai-architect` patterns) | `src/app/api/**`, `src/lib/ai/**`, `src/lib/voice/**`, `src/lib/pdf/**`, `scripts/generate-sample-audio.ts`, `public/samples/audio/**`, `tests/api/**` | `docs/handoffs/02-ai-voice-api.md` |
| **Wave 2 (Parallel)** | **Role 3 — Frontend & Experience** | `frontend-ux` (`me-frontend`) | `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`, `src/app/**/page.tsx` (excl. `src/app/api/**`), `src/components/**`, `src/hooks/**`, `src/lib/client/**`, `public/samples/images/**` | `docs/handoffs/03-frontend-ux.md` |
| **Wave 3** | **Role 4 — QA, Security & Release** | `qa-security-release` (`deployment-expert` + read-only `code-review` & `work-security`; **never** `monk-review`) | `e2e/**`, `playwright.config.ts`, `vercel.json`, `docs/handoffs/QA-REPORT.md`, `README.md`, `PITCH.md` | `docs/handoffs/04-qa-security-release.md` |

---

## 3. Dependency Graph & Swarm Dispatch Order

```mermaid
flowchart TD
    GATE["Step 8: Human Approval Gate\nUser replies 'yes' + confirms API keys"] --> W1["Wave 1: Role 1 (platform-domain)\nScaffold Next 16.5.3 + Zod contracts + TDD Domain Engine + Drizzle/Memory Repo"]
    W1 -->|"pnpm typecheck && pnpm test green"| W2A["Wave 2 (Parallel /swarm share): Role 2 (ai-voice-api)\nOCR + 5-Lang Voice + 15 Static MP3s + Feeder API + PDF Pack"]
    W1 -->|"pnpm typecheck && pnpm test green"| W2B["Wave 2 (Parallel /swarm share): Role 3 (frontend-ux)\nCivic Utility Audit Sheet UI + All 4 Flows + Client Compression"]
    W2A <-->|"Shared /swarm board + CCR via @coordinator"| W2B
    W2A --> P0G{"P0 Demo-Path Gate\nPM verifies all 6 demo steps end-to-end\nNO P1 work until every P0 is green"}
    W2B --> P0G
    P0G --> W3["Wave 3: Role 4 (qa-security-release)\nPlaywright 375px/1280px E2E + code-review + work-security + Vercel Deploy + README/PITCH"]
```

### Swarm Shared-Context & Contract Change Request (CCR) Protocol
1. **Layer 1 — Disk Context Bus:** All roles read `docs/handoffs/contracts.md`, their own role handoff (`01..04-*.md`), and their assigned `docs/research/*.md` files before writing code.
2. **Layer 2 — Live Swarm Board Tags:** During Wave 2 inside Antigravity `/swarm` (`workspace: "share"`), workers post structured updates on the shared board:
   - `[READY]` — interface/endpoint/component verified with test command output.
   - `[BLOCKED]` — dependency or missing env/contract blocker naming the owner.
   - `[CCR]` — Contract Change Request proposing a schema, route, or dependency change (NEVER edit `contracts.md`, `src/contracts/`, or `package.json` directly from Roles 2–4). Coordinator updates `contracts.md`, routes the change to Role 1, and broadcasts the exact diff to all consumers.
   - `[HANDOFF]` — completion report with `typecheck`, `lint`, and `test` outputs plus exact changed paths.

---

## 4. The Click-by-Click P0 Demo Path (Defines P0 Scope)

Judges will experience this exact 6-step flow in under 2 minutes (and first-time visitors see value in `< 10 seconds`, real audit verdict in `< 60 seconds`):

1. **Step 1 — Zero-Friction Landing (`/`):** Opens instantly with no login on mobile (`375×812`) and desktop (`1280×800`). Shows the PRD headline, dual CTAs (*Audit My Bill* + *Try a Sample Case*), and 3 persona cards (**Tunde**, **Amina**, **Chinedu**) hydrated dynamically from `src/lib/domain/samples.ts`.
2. **Step 2 — 1-Tap Instant Verdict (Amina — Unmetered Salon):** Tapping **Amina** opens a **RED Verdict** in `< 1s` showing `₦68,000.00` billed vs `₦12,025.64` NERC Lugbe Band C cap (`216 kWh × ₦51.79 × 1.075`) = **`₦55,974.36` Estimated Overcharge**, itemized 7.5% VAT ledger, and `~65 kWh/mo` salon appliance cross-check.
3. **Step 3 — 1-Tap 5-Language Nigerian Voice Summary:** Tapping **Hausa** or **Pidgin** (or Yorùbá / Igbo / English) and tapping **Play** plays the pre-cached MP3 in `< 100ms` on mobile & desktop, with collapsible localized transcript matching the exact Naira figures.
4. **Step 4 — Live Bill/Receipt Scan & Editable Tariff Override:** Tapping **Audit My Bill**, uploading/snapping a real bill or prepaid receipt (client-compressed `<= 1 MB` JPEG, EXIF-stripped) or entering figures manually, shows the **Editable Review Card** with Amber highlights on any non-`'high'` confidence OCR field, **Editable Per-kWh Tariff Override** (e.g., testing Enugu's `₦160.40/kWh`), and recalculates deterministic Naira math (including **Chinedu**'s `₦20,000` prepaid vend → `₦13,500` energy / `₦6,500` arrears deduction with **AMBER** `CPR 2023 Reg 29(3)` flag).
5. **Step 5 — 20-Hour Band A Supply Tracker (Tunde — Lagos):** Viewing **Tunde** (`11-NEW ALAUSAINJ-T4-ALLEN`, Ikeja Electric, Band A) displays the 20h threshold chart clearly separating **Sample Baseline Data** from live user reports; dragging the `0–24h` (`step="0.5"`) slider to `12.5h` and tapping **Log Today's Power Hours** persists the report, updates the live corroboration count (unlocking **Community-Corroborated** strictly at `>= 3` distinct reporters), and shows **Band Downgrade** (`₦209.50` → `₦45.80/kWh`) + **20% Shortfall Compensation Credit** (`₦13,512.75`, `Directive No. NERC/2026/002`, non-offsettable against debt).
6. **Step 6 — Dual-Jurisdiction Complaint & Official PDF Pack:** Selecting **Stage 1 (DisCo CCU)** vs **Stage 2 (Escalation + ticket #)** demonstrates live State-vs-Federal routing across all **17 transitioned states** vs **19 federal states + FCT Abuja** (contrasting **Lagos → `LASERC` `consumeraffairs@laserc.com.ng`** vs **FCT Abuja → `NERC Abuja Forum` `abujaforum@nerc.gov.ng`**), downloads a crisp **Official PDF Pack** (with Nigerian Naira `₦` glyph, itemized table, Page 2 bill image copy, and Administrative Support Notice), and launches a pre-filled `mailto:` email (plus 1-tap copy fallback).

**Priority Rule:** No role begins any **P1** or **P2** item while any **P0** item on this 6-step path is unfinished or failing.

---

## 5. Locked Technology Summary & Research Index

| Research File | Key Conclusion Locked in `05-synthesis.md` | Must Be Read By |
| :--- | :--- | :--- |
| `docs/research/00-brief.md` | Project facts, Zura Hack rules, 56h sprint scope & 4-role plan | All Roles (1–4) |
| `docs/research/01-hackathon-and-domain.md` | Verified NERC MYTO ex-VAT tariffs + 7.5% VAT, 30 real Order 307/2022 feeder caps, Directive `NERC/2026/002` 20% credit, **17** transitioned state regulators vs Federal NERC Forum Offices, CCU emails, kobo-reconciled Tunde/Amina/Chinedu fixtures | Roles 1, 2, 3, 4 |
| `docs/research/02-ai-vision-and-voice.md` | Vercel AI SDK v7 (`ai@7.1.14`, `generateText` + `Output.object`, `type: 'file'`), `gemini-3.8-flash` (`thinkingLevel: 'minimal'`) + `gemini-3.5-flash-lite` + `gpt-4.1-mini` (`store: false`), **Spitch** (`spitch@1.53.0`, `Accept: audio/mpeg`, Yoruba `/v1/diacritics`) + **YarnGPT** failover + 15 static sample MP3s + iOS Safari unlock | Roles 1, 2, 3, 4 |
| `docs/research/03-core-architecture.md` | Next.js `16.5.3` + React `19.3.1` + Tailwind `4.3.5` + Zod `4.6.7` + `typescript@5.9.3` on Node `26.x`; Neon Postgres + Drizzle (`neon-http`) + in-memory fallback (`hours_supplied numeric(4,1)`); `@react-pdf/renderer@4.9.2` + NotoSans TTF (`₦`); client Canvas EXIF-stripping `<= 1 MB` JPEG | Roles 1, 2, 3, 4 |
| `docs/research/04-ux-design-system.md` | Binding **"Civic Utility Audit Sheet"** design system (`#F7F6F2` / `#FFFFFF` / `#0B5D41` / `#11181C` / `#9A5208`), WCAG 2.2 AA/AAA contrast, Plus Jakarta Sans / Inter / IBM Plex Mono (`tabular-nums`, `₦`, diacritics), `>= 48px`/`44px` mobile thumb-zone targets, all 4 flows + ARIA + reduced-motion specs | Roles 2 (PDF visual cohesion), 3 (verbatim), 4 (E2E/a11y QA) |
| `docs/research/05-synthesis.md` | Master decision log, all 7 resolved contradictions, pinned package manifest, canonical env vars | All Roles (1–4) |
| `docs/research/06-tooling.md` | Vetted project-scoped skills (`.claude/skills/`, `.agents/skills/`) and zero-secret MCP servers (`.mcp.json`) mapped per role | All Roles (1–4) |

---

## 6. Standing Rules (Mandatory for Every Role)

1. **English everywhere:** Identifiers, copy (except localized Nigerian language audio transcripts in `pcm`, `yo`, `ha`, `ig`), docs, and replies.
2. **Zero comments in code:** No block comments, no single-line comments, no JSDoc. Sole exception: user-sanctioned temporary scaffolding using exactly one line: `// TEMPORARY — <what it is>; delete with <what to remove>`.
3. **Strict TypeScript:** `strict: true`, no `any`, no `@ts-ignore`, no non-null assertions (`!`) silencing real nullables.
4. **No unapproved dependencies:** Use only packages pinned in `05-synthesis.md`; request any addition via PM `[CCR]`.
5. **Use installed project & local skills:** Invoke the skills named in each role's `Tools — skills and MCP` section before writing covered code.
6. **Next.js App Router discipline:** Server Components are default; `'use client'` belongs only on interactive leaf components, never on root layouts or full pages just to power one button.
7. **Accessibility & Motion:** Every animation respects `prefers-reduced-motion`; every financial/utility number uses `.bw-num` (`tabular-nums`); no emoji characters as UI icons (`lucide-react` only); no AI-purple gradients.
8. **Hardware Safety (14 GB RAM / 4-Core Cap):** Never run concurrent `pnpm build` processes or run Playwright Chromium alongside `pnpm build`.
9. **Secrets & Git Safety:** Never read, write, or print `.env*` files or secrets. Never run `git commit`, `git push`, `git add -A`, or `git add .` unless the user explicitly asks; stage explicit paths only.
10. **Personal Hackathon Repo Override:** Do **not** run `monkies-brain` gates (`work:brain-pull` / `work:brain-write`) on this repository.
