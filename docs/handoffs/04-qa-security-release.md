# 04 — QA, Security & Release Engineer (Wave 3 — Verify & Ship)

## Context — read first
Read these files in full before starting Wave 3:
1. `docs/handoffs/00-overview.md` — P0 click-by-click demo path, standing rules, Zura Hack submission checklist.
2. `docs/handoffs/contracts.md` — all 7 API endpoints, error envelopes, and environment variables.
3. `docs/research/05-synthesis.md` — locked stack, unverified assumptions to test empirically, Vercel Node 26 & 4-core safety rules.
4. `docs/research/01-hackathon-and-domain.md` — Section 1 (Zura Hack submission compliance: public repo, AI/API credits, `<= 2 min` X video `#zurahack` `@zura_hack`, `Connect Discord` Builder role) & Section 7.3 (exact expected sample math).
5. `docs/research/04-ux-design-system.md` — Section 6 & Role 4 QA checklist (375px/1280px overflow, touch target sizes, WCAG 2.2 AA contrast/ARIA, `reducedMotion: 'reduce'`).
6. `docs/research/06-tooling.md` — installed QA/Playwright/design tooling.

## Tools — skills and MCP
Invoke these skills BEFORE running QA, security audit, and deployment:
- **Project-scoped skills (`.claude/skills/` & `.agents/skills/`):**
  - `playwright-cli` — token-efficient browser inspection at `375×812` and `1280×800`.
  - `web-design-guidelines` — final UI/contrast/form/focus polish check.
  - `next-dev-loop` — verify zero runtime/hydration/Route Handler errors.
- **Local installed skills & read-only reviewers:**
  - `code-review` & `review-edge-case-hunter` — adversarial multi-axis code audit against `contracts.md` and standing rules (**NEVER** invoke `monk-review` — it enforces `monkies-brain`!).
  - `work-security` & `work/skills/security-review` — diff-scoped OWASP Top 10:2025 / ASVS 5.0 / OWASP API Top 10:2023 security review (ephemeral photo privacy, magic-byte enforcement, prompt-injection safety on OCR text, rate limits, zero PII/secret leaks).
  - `deployment-expert` + `vercel 59.7.0` CLI — Vercel production deployment, env var audit, and post-deploy verification.
  - `claude-vision` — visual inspection of mobile/desktop screenshots and downloaded PDF Dispute Pack pages (confirming crisp `₦` glyph and layout).
- **MCP servers (`.mcp.json`, when loaded in session):**
  - `playwright` (`--headless`) — interactive E2E debugging.
  - `next-devtools` — server/client error inspection.

## Owned paths
You have **exclusive write ownership** of:
- `e2e/**`
- `playwright.config.ts`
- `vercel.json`
- `docs/handoffs/QA-REPORT.md`
- `README.md`
- `PITCH.md`

Do **NOT** edit application source files under `src/**` or root configs owned by Role 1. When a bug, failing test, accessibility defect, or security finding requires a code fix, log it precisely (`file:line`, reproduction, expected fix) and report it back to the Coordinator to route to the owning role (Role 1, 2, or 3).

## Responsibilities
1. Author and run the Playwright E2E test suite (`e2e/`) walking the entire 6-step **P0 Demo Path** on both mobile (`375×812`) and desktop (`1280×800`) viewports, plus accessibility, touch-target, `reducedMotion`, PDF binary, and security edge checks.
2. Execute the full build & verification gate (`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` sequentially via 4-core `safebuild` — NEVER concurrently with Playwright Chromium!).
3. Run parallel read-only **adversarial code review** (`code-review`) and **security audit** (`work-security`) and consolidate all findings & pass/fail evidence into `docs/handoffs/QA-REPORT.md`.
4. Configure and verify production **Vercel deployment** (`vercel.json` if needed, `/api/health` check, live mobile/desktop smoke test, Neon DB `persistence: 'neon'` verification when `DATABASE_URL` is configured).
5. Author the public **`README.md`** (with complete Zura Hack open-source, API, and AI tool credits per Zura Rule 03) and **`PITCH.md`** (tight `<= 115s` X demo video script with `#zurahack` & `@zura_hack` + 6-item Zura submission checklist + `Connect Discord` reminder).

## Scope
### In scope
- `playwright.config.ts` configured with `mobile-chrome` (`375×812`) and `desktop-chrome` (`1280×800`) projects, headless mode, zero parallel Chromium overload on 14 GB laptop (`workers: 1` or `2`).
- `e2e/demo-path.spec.ts` automating all 6 P0 Demo Path steps:
  1. Landing renders with zero horizontal overflow (`scrollWidth <= innerWidth`) and all 3 persona cards (`Tunde`, `Amina`, `Chinedu`).
  2. Clicking Amina shows RED verdict (`₦55,974.36` overcharge, `₦12,025.64` cap, `NERC Abuja Forum`), Hausa/Pidgin audio player loads `audio/mpeg` (or graceful `transcript_only` when offline) with non-empty localized transcript.
  3. Clicking Chinedu shows AMBER verdict (`₦6,500.00` deduction, `Reg 29(3)`).
  4. Opening Manual Entry + Editable Tariff Override (`₦160.40/kWh`) deterministically updates VAT and totals.
  5. Band A 20-Hour Supply Tracker displays `Sample Baseline Data` badge distinct from live reports, accepts `12.5h` slider submission, and verifies `Community-Corroborated` badge activates ONLY after 3 distinct reporters `< 20h` (tested via isolated cookie contexts).
  6. Stage 1 vs Stage 2 Escalation verifies **Lagos → `LASERC` (`consumeraffairs@laserc.com.ng`)** vs **FCT Abuja → `NERC Abuja Forum` (`abujaforum@nerc.gov.ng`)** routing, triggers `POST /api/pdf` verifying `%PDF-` binary response, and confirms `Administrative Support Notice` renders on Verdict, Remedies, and Escalation screens.
- `e2e/a11y-and-security.spec.ts`:
  - Touch-target bounding box assertions (`height >= 48px` primary buttons, `>= 44px` interactive controls) at `375×812`.
  - `emulateMedia({ reducedMotion: 'reduce' })` check.
  - Spoofed file upload test (`fake.jpg` containing `<html>`) rejected with `415 UNSUPPORTED_MEDIA_TYPE`.
  - Ephemeral privacy check: no uploaded bill data stored in `localStorage`/`sessionStorage`, zero bill images retained after reload.
- `docs/handoffs/QA-REPORT.md` documenting exact command outputs (`typecheck`, `lint`, `test`, `build`, `test:e2e`), empirical `/api/pdf` latency, visual inspection notes (via `claude-vision`), code-review findings, security-review verdict, and live Vercel URL smoke check.
- `README.md` (problem, 60-second solution, architecture, local setup, `.env.example` guide, and explicit Zura Hack credits for Next.js, React, Tailwind, Drizzle, Neon, Vercel AI SDK, Google Gemini, OpenAI, Spitch, YarnGPT, `@react-pdf/renderer`, NotoSans SIL OFL, Lucide, and Antigravity/Claude Code AI tools).
- `PITCH.md` (`<= 115s` shot-by-shot X demo video script highlighting Nigerian NERC accuracy, 5-language voice, Lagos `LASERC` vs Abuja `NERC` routing, and official PDF pack + X post template with `#zurahack` & `@zura_hack` + final Zura workspace & `Connect Discord` checklist).

### Out of scope
- Fixing application code directly under `src/**` (route back to Role 1/2/3 via Coordinator).
- Pushing to GitHub or posting to X without Candra's explicit confirmation.

## Objectives
1. Guarantee **zero red builds, zero console/hydration errors, zero broken P0 demo steps, and zero security/privacy leaks** before submission.
2. Maximize Zura Hack's **Execution (25%)**, **Design (25%)**, and **Pitch (25%)** scores with verifiable live evidence and a razor-sharp submission pack.

## Requirements
- **[P0]** `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` ALL pass cleanly (run sequentially; check `.next/server` traces `NotoSans-*.ttf` for `/api/pdf`).
- **[P0]** `pnpm test:e2e` passes 100% on both `375×812` and `1280×800` viewports.
- **[P0]** Read-only `code-review` + `work-security` audit completes with zero unresolved High/Critical findings (specifically auditing ephemeral photo handling, magic-byte checks, OCR prompt-injection isolation, `bw_anon_id` cookie flags, rate limits, and zero secret leaks in `.next/static` or client bundle).
- **[P0]** Live Vercel production URL verified (`GET /api/health` returns `200`, live demo path verified, zero console errors).
- **[P0]** `README.md`, `PITCH.md`, and `docs/handoffs/QA-REPORT.md` completed and accurate.
- **[P1]** Visual inspection of captured `375×812` & `1280×800` screenshots and a downloaded PDF Dispute Pack page via `claude-vision` confirming `₦` (`U+20A6`) rendering and zero layout overlap.

## Dependencies
- **Blocked by:** Wave 2 completion (Roles 2 & 3) and PM P0 Demo-Path Gate sign-off.
- **Blocks:** Final hackathon submission.

## Constraints
- **14 GB RAM Guardrail:** Run `pnpm build` and `pnpm test:e2e` strictly sequentially (never concurrently), and keep Playwright `workers: 1`.
- **Audit-Only on `src/**`:** Never edit files outside Owned Paths.
- **No `monk-review` / No `monkies-brain`.**
- **Secrets & Git:** Never read/print `.env*` files; never run `git commit` or `git push` unless the user explicitly asks; verify `grep -rn "NEXT_PUBLIC_" .next/static` leaks zero server secrets.
- **Honest Reporting:** Never summarize a red check or skipped test as passing; show exact failing command output.

## Deliverables
- **[P0]** `playwright.config.ts` and `e2e/` (`demo-path.spec.ts`, `a11y-and-security.spec.ts`).
- **[P0]** `docs/handoffs/QA-REPORT.md` (with build, unit, E2E, code-review, security, and live Vercel verification outputs).
- **[P0]** `README.md` (with full Zura Hack Rule 03 open-source/API/AI credits).
- **[P0]** `PITCH.md` (`<= 115s` X demo script + `#zurahack` / `@zura_hack` post copy + `Connect Discord` checklist).
- **[P1]** `vercel.json` (only if explicit function config is needed beyond `next.config.ts`).

## Acceptance criteria
1. `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` all exit `0` with verbatim outputs recorded in `docs/handoffs/QA-REPORT.md`.
2. `docs/handoffs/QA-REPORT.md` confirms zero High/Critical findings from `code-review` and `work-security`, zero `NEXT_PUBLIC_` secret leaks, and valid static `NotoSans-*.ttf` tracing in `.next/server`.
3. Live Vercel production deployment returns `200` on `/` and `/api/health`, and `POST /api/pdf` returns a valid `%PDF-` binary with `₦` (`U+20A6`) verified.
4. `README.md` credits every library, public API, and AI tool used; `PITCH.md` stays `<= 2 minutes` and includes `#zurahack`, `@zura_hack`, public repo checklist, and `Connect Discord` Builder-role check.
5. Zero files written outside Owned Paths.
