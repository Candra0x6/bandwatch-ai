# 05 — Skills & MCP Tooling Candidates Audit

## Summary

A full inventory of this machine's local skills, agents, and cached Claude Code plugins reveals that **~75% of BandWatch AI's implementation coverage is already installed locally**—including the official Vercel plugin (`ai-sdk`, `react-best-practices`, `deployments-cicd`, `env-vars`, `client-side-security`, `verification`, `ai-architect`, `deployment-expert`), Next.js 16 / React 19 / TypeScript / Motion 13 / OWASP 2025 security skills under `~/.claude/skills/work/skills/`, `me-frontend`, `frontend-design`, `design-review` (WCAG 2.1 AA), `mattpocock-skills` (`tdd`, `domain-modeling`), and `supabase-postgres-best-practices`. Reinstalling duplicates would bloat context windows and risk conflicting rules.

The **four genuine tooling gaps** for the 4-role implementation swarm are: (1) live Next.js 16 runtime verification (`vercel/next-devtools-mcp` + `vercel/next.js` `next-dev-loop`), (2) browser E2E and mobile-viewport automation (`microsoft/playwright-mcp` and/or `microsoft/playwright-cli`), (3) version-accurate library documentation lookup via MCP (`upstash/context7`) to cover libraries without official skill repos (`drizzle-orm` 0.x, Tailwind v4, Zod, Vitest, `@react-pdf/renderer`), and (4) stack-conditional vendor skills (`neondatabase/agent-skills`, `google-gemini/gemini-skills`, `shadcn-ui/ui`, and `vercel-labs/agent-skills` `web-design-guidelines`). **Zero installs have been executed during this audit**; all recommended Step 5 commands are strictly project-scoped (`.claude/skills/` and `.mcp.json`, never global `-g`) and require **no paid accounts** and **zero mandatory secrets** for the core set.

---

## Findings

### 1. Local Already-Installed Inventory (Do Not Duplicate)

Inspected `~/.claude/skills/`, `~/.gemini/skills/`, `~/.gemini/config/agents/`, `~/.claude/agents/`, `~/.agents/skills/`, and `~/.claude/plugins/cache/` on 2026-12-18.

#### 1.1 Directly Reusable Local Skills & Agents

| Local Asset | Exact Path (`file:line`) | Coverage for BandWatch AI | Mapped Role(s) |
| --- | --- | --- | --- |
| `nextjs-app-router` | `~/.claude/skills/work/skills/nextjs-app-router/SKILL.md:1-10` | Next.js 16 App Router, RSC vs client boundaries, Route Handlers, Cache Components, hydration checks | Roles 1, 2, 3 |
| `typescript-types` | `~/.claude/skills/work/skills/typescript-types/SKILL.md:1-10` | Strict TS, deriving types from single source of truth, boundary validation, React 19 typing | Roles 1, 2, 3 |
| `react-components` | `~/.claude/skills/work/skills/react-components/SKILL.md:1-10` | Compound components, React 19 `ref` as prop, accessible headless primitives, state placement | Role 3 |
| `react-performance` | `~/.claude/skills/work/skills/react-performance/SKILL.md:1-10` | LCP/INP/CLS tuning, code splitting, request waterfall elimination, bundle trimming | Roles 3, 4 |
| `motion-react` & `animation-qa` | `~/.claude/skills/work/skills/motion-react/SKILL.md:1-12`; `.../animation-qa/SKILL.md:1-12` | `motion/react` v13, `MotionConfig reducedMotion`, `LazyMotion`, 60fps mobile QA checklist | Roles 3, 4 |
| `security-review` & `work-security` | `~/.claude/skills/work/skills/security-review/SKILL.md:1-12`; `~/.gemini/config/agents/work-security.md:1-6` | Diff-scoped security audit citing OWASP Top 10:2025, ASVS 5.0, OWASP API Top 10:2023, CWE; extra checks for AI-authored code | Role 4 |
| `code-review` & `review-edge-case-hunter` | `~/.claude/skills/code-review/SKILL.md:1-10`; `~/.claude/skills/review-edge-case-hunter/SKILL.md:1-10` | Adversarial multi-layer review + pure path-tracing boundary hunter (ideal for NERC billing/VAT/cap edge cases) | Roles 1, 4 |
| `me-frontend` & `stack-detect` | `~/.claude/skills/me/agents/frontend.md:1-75`; `~/.claude/skills/me/skills/stack-detect/SKILL.md:54-83` | Personal-project frontend workflow (no `monkies-brain` gate), strict English, zero raw hex literals, strict TS, reduced-motion enforcement | Role 3 |
| `awwwards-hero`, `awwwards-sections`, `awwwards-motion` | `~/.claude/skills/awwwards-hero/SKILL.md:1-10`; `.../awwwards-sections/SKILL.md:1-11`; `.../awwwards-motion/SKILL.md:1-9` | Non-generic high-craft editorial layouts (bans AI-purple slop & generic 3-card grids) | Role 3 |
| `create-ux-design` & `create-architecture` | `~/.claude/skills/create-ux-design/SKILL.md:1-10`; `.../create-architecture/SKILL.md:1-10` | UX spec and architecture consistency planning | Roles 1, 3 |
| `claude-vision` | `~/.claude/skills/claude-vision/SKILL.md:1-20` | Local screenshot/PDF visual inspection via `agyx` (zero external API keys; useful for QA inspecting rendered PDFs and mobile screenshots) | Role 4 |
| `investigate` | `~/.claude/skills/investigate/SKILL.md:1-20` | Evidence-graded forensic debugging if an integration bug appears | Roles 2, 4 |

#### 1.2 Already-Cached Official Claude Code Plugins (`~/.claude/plugins/cache/`)

These official plugins are already cached on disk for Claude Code (note: they are **not** symlinked into `~/.gemini/skills/`, so Antigravity-only subagents cannot see them unless explicitly referenced or installed project-scoped):

| Cached Plugin | Exact Path (`file:line`) | Relevant Bundled Skills / Agents | Caveat / Scope Note |
| --- | --- | --- | --- |
| `vercel` `0.56.0` | `~/.claude/plugins/cache/claude-plugins-official/vercel/0.56.0/skills/` | `ai-sdk` (incl. `upstream/SKILL.md`), `react-best-practices` (70 rules / 8 categories), `vercel-cli`, `deployments-cicd`, `env-vars`, `vercel-functions`, `vercel-storage`, `client-side-security`, `verification`; exported agents `ai-architect`, `deployment-expert`, `performance-optimizer` (`~/.gemini/config/agents/ai-architect.md:1-8`; `deployment-expert.md:1-8`) | `ai-sdk/SKILL.md:106-108` recommends Vercel AI Gateway (`AI_GATEWAY_API_KEY`); if Role 2 uses direct `@ai-sdk/google` or `@ai-sdk/openai` keys instead, explicitly override that warning. Also lacks a `shadcn` skill despite `stack-detect/SKILL.md:60` referencing `vercel:shadcn`. |
| `mattpocock-skills` `1.3.1` | `~/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/1.3.1/skills/engineering/` | `tdd`, `domain-modeling`, `code-review`, `diagnosing-bugs`, `codebase-design` | Immediately covers Role 1's TDD and deterministic domain-modeling workflow. |
| `frontend-design` `1.1.1` | `~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/` | `frontend-design` | Already satisfies `anthropics/skills` `frontend-design` — do not reinstall. |
| `modern-web-guidance` `1.0.3` | `~/.claude/plugins/cache/claude-plugins-official/modern-web-guidance/1.0.3/skills/modern-web-guidance/` | `modern-web-guidance` | Current web-platform standards (mobile Safari/Chrome audio, forms, media). |
| `design-review` `3.8.0` | `~/.claude/plugins/cache/claude-skills/design-review/3.8.0/skills/design-review/SKILL.md:1-20` | `design-review` (7-phase WCAG 2.1 AA, responsive, contrast, focus audit) | Directly serves Role 3 & Role 4 accessibility/design QA. |
| `supabase` `0.1.16` | `~/.claude/plugins/cache/claude-plugins-official/supabase/0.1.16/skills/` | `supabase`, `supabase-postgres-best-practices` | Ready if Track 03 picks Supabase; irrelevant if Track 03 picks Neon. |

#### 1.3 Local Agents With Workflow Conflicts (Do Not Invoke Blindly)

- **`work-backend`** (`~/.gemini/config/agents/work-backend.md:17-20`) enforces a mandatory `monkies-brain` Step 0 gate designed for Candra's work repositories. Use its underlying standalone skills (`work/skills/nextjs-app-router`, `typescript-types`, `security-review`) directly instead of invoking `work-backend` on this hackathon repo.
- **`monk-review`** (`~/.gemini/config/agents/monk-review.md:1-8`) checks conflicts against `monkies-brain` and ships commits/branches automatically under a specific work author convention. Do not use on BandWatch AI; use `code-review` + `work-security` instead.

#### 1.4 Already-Installed Local CLIs (Zero MCP Duplication Needed)

From `docs/research/00-brief.md:37`: `node v26.12.1`, `pnpm 11.4.0`, `npm 12.2.1`, `git 2.56.0`, `gh 2.102.1`, `vercel 59.7.0`. Local `gh` and `vercel` CLIs eliminate any need for GitHub MCP or Vercel Remote MCP during a 56-hour hackathon.

---

### 2. Upstream Skills & MCP Candidates Vetted from Primary Sources

All GitHub metadata, npm versions, `SKILL.md` contents, and MCP Registry entries were verified directly on `2026-12-18`.

#### 2.1 Project-Scoped Skill Candidates (`skills` CLI `1.11.0`)

| Candidate Repo & Skill | Vendor & Activity (read 2026-12-18) | Security Audit of `SKILL.md` | Verdict & Rationale |
| --- | --- | --- | --- |
| `vercel-labs/agent-skills` → `web-design-guidelines` | Official Vercel (`36,079` stars, pushed `2026-12-11`, `https://github.com/vercel-labs/agent-skills`) | Clean. Reads bundled `references/command.md`; optional doc-update curl points only to pinned `raw.githubusercontent.com/vercel-labs/web-interface-guidelines/<SHA>/command.md`. No env/credential reads. | **RECOMMEND (Core)** — Roles 3 & 4 UI/accessibility/form/contrast audit. |
| `vercel/next.js` → `next-dev-loop` | Official Next.js monorepo (`144,086` stars, pushed `2026-12-18`, `https://github.com/vercel/next.js/tree/canary/skills/next-dev-loop`) | Clean. Probes only local `http://localhost:<port>/_next/mcp` and browser; links strictly to `nextjs.org/docs`. | **RECOMMEND (Core)** — Replaces deprecated `vercel-labs/next-skills`; gives Roles 1–4 a verified Next.js 16 edit-and-runtime-check loop. |
| `microsoft/playwright-cli` → `playwright-cli` | Official Microsoft (`16,095` stars, pushed `2026-12-17`, npm `@playwright/cli@0.1.27`, `https://github.com/microsoft/playwright-cli`) | Clean. `allowed-tools` strictly scoped to `Bash(playwright-cli:*)`, `Bash(npx playwright:*)`, `Bash(npx --no-install playwright:*)`. No credential reads or external telemetry. | **RECOMMEND (Core)** — Token-efficient accessibility-tree browser verification for Roles 3 & 4 without flooding LLM context with MCP schemas. |
| `neondatabase/agent-skills` → `neon-postgres` | Official Neon (`128` stars, pushed `2026-12-18`, `https://github.com/neondatabase/agent-skills`) | Clean with 1 guardrail: line 53 mentions storing `DATABASE_URL` in `.env` and reading it first. Agents must respect the repo rule never to read/print `.env*` secrets. | **CONDITIONAL (if Track 03 picks Neon)** — Covers `@neondatabase/serverless` HTTP vs WS pooling, Drizzle + Neon migrations, and Free-plan suspend/quota errors (`SQLSTATE 53000`). |
| `google-gemini/gemini-skills` → `gemini-api-dev` | Official Google Gemini (`6,392` stars, pushed `2026-12-18`, `https://github.com/google-gemini/gemini-skills`) | Clean. Pure SDK guidance (`@google/genai`), zero curl/wget/env exfiltration. | **CONDITIONAL (if Track 02 uses `@google/genai` directly)** — Current model IDs, multimodal image/PDF understanding, structured output, and Gemini TTS in TypeScript. |
| `shadcn-ui/ui` → `shadcn` | Official shadcn (`130,947` stars, pushed `2026-12-17`, `https://github.com/shadcn-ui/ui/tree/main/skills/shadcn`) | Clean. `allowed-tools` restricted to `npx/pnpm dlx/bunx shadcn@latest *`. Runs `npx shadcn@latest info --json` for project context. | **CONDITIONAL (if Track 04 / Role 3 uses shadcn/ui)** — Fills the missing `vercel:shadcn` skill referenced in local `stack-detect`. |
| `drizzle-kit skills` (bundled CLI) | Official Drizzle Team (`https://orm.drizzle.team/agent-setup/prompt.md`, `drizzle-team/drizzle-orm` `36,579` stars, pushed `2026-12-18`) | Clean; local-only, explicitly refuses to touch app schema or user-level config without permission. | **CONDITIONAL (only if Track 03 adopts `drizzle-orm@rc` / `drizzle-kit@rc` `1.0.0-rc.*`)** — Official prompt explicitly states `drizzle-kit skills` targets `1.0.0-rc.*` only and is **unavailable** on stable `drizzle-kit@0.31.11`. Use Context7 MCP for stable `0.x`. |
| `vercel-labs/agent-skills` → `vercel-composition-patterns` | Official Vercel (`36,079` stars, pushed `2026-12-11`) | Clean. Pure React 19 compound-component markdown rules. | **OPTIONAL / SKIP** — Largely overlapped by already-installed `~/.claude/skills/work/skills/react-components/SKILL.md`. |

*Note on libraries without official skill repos (verified via GitHub API on 2026-12-18):* `vitest-dev/vitest` (`17,630` stars), `tailwindlabs/tailwindcss` (`99,224` stars), and `colinhacks/zod` (`44,596` stars) return HTTP 404 on `/contents/skills`. Do **not** install third-party `skills.sh` clones for them; use **Context7 MCP** instead.

#### 2.2 Project-Scoped MCP Server Candidates (`.mcp.json`)

| Candidate MCP Server | Official Source, Registry ID & Version (read 2026-12-18) | Transport & Auth / Secrets | Security & Resource Profile | Verdict & Mapped Role(s) |
| --- | --- | --- | --- | --- |
| **Context7 MCP** | `https://github.com/upstash/context7` (`66,605` stars, pushed `2026-12-18`); MCP Registry `io.github.upstash/context7`; npm `@upstash/context7-mcp@4.9.15` | Remote HTTP (`https://mcp.context7.com/mcp`) or local stdio (`npx -y @upstash/context7-mcp`). Works without key; free API key optional for higher rate limits (`CONTEXT7_API_KEY`). | Read-only documentation retrieval; zero write access to repo or DB; zero local RAM overhead when using HTTP transport. | **RECOMMEND (Core)** — Roles 1, 2, 3 (live docs for Next.js 16, Drizzle 0.x, Zod, Tailwind v4, `@react-pdf/renderer`, Vitest, AI SDK). |
| **Next.js DevTools MCP** | `https://github.com/vercel/next-devtools-mcp` (`836` stars, pushed `2026-11-28`); MCP Registry `io.github.vercel/next-devtools-mcp`; npm `next-devtools-mcp@0.4.2` | Local stdio (`npx -y next-devtools-mcp@latest`). Zero secrets, zero OAuth. | Thin localhost connector proxying Next.js 16's `/_next/mcp` endpoint; strictly local. | **RECOMMEND (Core)** — Roles 1, 2, 3, 4 (inspect live Next.js runtime/hydration/Route Handler errors and routes). |
| **Playwright MCP** | `https://github.com/microsoft/playwright-mcp` (`41,206` stars, pushed `2026-12-17`); npm `@playwright/mcp@0.0.88` | Local stdio (`npx -y @playwright/mcp@latest --headless`). Zero secrets, zero OAuth. | Accessibility-tree browser control; runs locally. Watch RAM on 14 GB laptop — pass `--headless` and never run concurrently with a heavy build. | **RECOMMEND (Core for Role 4)** — Interactive E2E debugging, 375px mobile layout & audio-player inspection. (Can be replaced by `playwright-cli` alone if strict token economy is preferred.) |
| **Neon MCP** | `https://github.com/neondatabase/mcp-server-neon` (`674` stars, pushed `2026-12-18`); MCP Registry `com.neon/mcp`; npm `@neondatabase/mcp-server-neon@0.6.5` | Remote HTTP (`https://mcp.neon.tech/mcp`, OAuth) or local stdio (`NEON_API_KEY`). | **Vendor security warning** (`neondatabase/mcp-server-neon` README): grants powerful DDL/branching via natural language; dev/IDE only, never production without explicit human confirmation. | **CONDITIONAL (if Track 03 picks Neon)** — Role 1 dev-branch provisioning, schema verification, and seed-row inspection. |
| **Supabase MCP** | `https://github.com/supabase-community/supabase-mcp`; npm `@supabase/mcp-server-supabase@0.22.0` | Local stdio (`--read-only --project-ref=<ref>`) or remote OAuth. Requires `SUPABASE_ACCESS_TOKEN` / OAuth. | Restrict with `--read-only` and `--project-ref` to prevent accidental cross-project mutations. | **CONDITIONAL (only if Track 03 picks Supabase)** — Role 1 schema & table inspection. |

#### 2.3 Rejected Candidates & Reasons

| Candidate | Type | Rejection Reason (Evidence, read 2026-12-18) |
| --- | --- | --- |
| `vercel-labs/next-skills` | Skill repo | **Deprecated/migrated** (last pushed `2026-09-16`; README states *"Next.js Agent Skills have moved"* to `vercel/next.js/tree/canary/skills`). |
| `vercel-labs/agent-skills` → `vercel-react-best-practices` | Skill | **Already installed locally** in `~/.claude/plugins/cache/claude-plugins-official/vercel/0.56.0/skills/react-best-practices/SKILL.md:1-25` (same 70 rules). |
| `vercel/ai` → `ai-sdk` | Skill | **Already installed locally** in `~/.claude/plugins/cache/claude-plugins-official/vercel/0.56.0/skills/ai-sdk/SKILL.md` + `upstream/SKILL.md` (only add project-scoped if an Antigravity-only subagent without Claude plugin cache access runs Role 2). |
| `anthropics/skills` → `frontend-design` | Skill | **Already installed locally** in `~/.claude/plugins/cache/claude-plugins-official/frontend-design/1.1.1/skills/frontend-design/`. |
| `anthropics/skills` → `pdf` | Skill | **Wrong runtime stack**: `anthropics/skills/skills/pdf/SKILL.md` is Python-centric (`pypdf`, `pdfplumber`). BandWatch AI generates PDFs in Node.js/TypeScript on Vercel serverless (`@react-pdf/renderer` / `pdf-lib`). |
| `anthropics/skills` → `webapp-testing` | Skill | **Wrong runtime stack**: `anthropics/skills/skills/webapp-testing/SKILL.md` writes Python Playwright scripts (`scripts/with_server.py`). BandWatch AI uses TypeScript `@playwright/test` + `microsoft/playwright-cli` / `@playwright/mcp`. |
| `ChromeDevTools/chrome-devtools-mcp` (`1.17.0`) | MCP | **Redundant & RAM-heavy**: overlaps `@playwright/mcp`, adds a second browser control plane and extra Chromium memory pressure on the 14 GB RAM laptop (`00-brief.md:38`). |
| **Vercel Remote MCP** (`https://mcp.vercel.com`) | MCP | **Unnecessary for MVP**: local `vercel 59.7.0` CLI + cached `deployment-expert` agent and `vercel-cli`/`deployments-cicd`/`env-vars` skills already cover deployment without OAuth friction or extra MCP tool-schema tokens. |
| **GitHub MCP** (`github/github-mcp-server`) | MCP | **Redundant**: local `gh 2.102.1` CLI handles repo/PR/release tasks with zero MCP token overhead. |
| Community forks on MCP Registry & `skills.sh` (e.g., `ai.smithery/renCosta2025-context7fork`, `com.clauxel.context7docs/context7docs-mcp`, `com.clauxel.playwrightselectorguard/playwrightselectorguard-mcp`, `com.pagespool/playwright`, `ai.smithery/pinion05-supabase-mcp-lite`, third-party `drizzle-orm` / `nextjs-best-practices` skills) | Skills & MCP | **Supply-chain & security rejection**: non-vendor forks, paid proxy wrappers, or unvetted remote endpoints where official first-party vendor packages or Context7 exist. |

---

## Recommendations

### 1. Keep Project Installs Minimal (3 Core Skills + 3 Core MCPs, Plus Stack-Conditional Add-ons)

Install **only** project-scoped tooling in Step 5—never pass `-g` / `--global`—so everything stays isolated to `/home/cn/Projects/Competition/Web2/Zure` (`.claude/skills/` and `.mcp.json`). Keep `.mcp.json` free of hardcoded secrets (use env-var references or OAuth only).

> **Multi-harness note (`vercel-labs/skills` `docs/agents.md`, read 2026-12-18):** `-a claude-code` installs to `.claude/skills/`. If Antigravity subagents will also run inside this repo, pass `-a claude-code antigravity` so skills are linked into both `.claude/skills/` and `.agents/skills/`.

### 2. Exact Step 5 Preview Commands (Run First — Read-Only Inspection)

```bash
# Preview available skills without installing (run from repo root)
npx skills add vercel-labs/agent-skills --list
npx skills add vercel/next.js --list
npx skills add microsoft/playwright-cli --list

# Conditional previews (run only for stacks selected by Tracks 02–04)
npx skills add neondatabase/agent-skills --list
npx skills add google-gemini/gemini-skills --list
npx skills add shadcn-ui/ui --list
```

### 3. Exact Step 5 Project-Scoped Skill Install Commands (NO `-g`)

```bash
# Core skills (unconditional — covers Roles 1–4 gaps)
npx skills add vercel-labs/agent-skills -s web-design-guidelines -a claude-code -y
npx skills add vercel/next.js -s next-dev-loop -a claude-code -y
npx skills add microsoft/playwright-cli -s playwright-cli -a claude-code -y

# Conditional — ONLY if Track 03 selects Neon Postgres
npx skills add neondatabase/agent-skills -s neon-postgres -a claude-code -y

# Conditional — ONLY if Track 02 calls @google/genai directly (e.g., Gemini Native Audio / Vision)
npx skills add google-gemini/gemini-skills -s gemini-api-dev -a claude-code -y

# Conditional — ONLY if Track 04 / Role 3 adopts shadcn/ui components
npx skills add shadcn-ui/ui -s shadcn -a claude-code -y

# Conditional — ONLY if Track 03 installs drizzle-orm@rc & drizzle-kit@rc (1.0.0-rc.*)
# (Do NOT run on stable drizzle-kit@0.31.11; use Context7 MCP instead)
# pnpm exec drizzle-kit skills
```

*(Append `antigravity` after `claude-code` — e.g. `-a claude-code antigravity` — if Antigravity workers will execute alongside Claude Code workers. If Role 2 runs purely on Antigravity without access to `~/.claude/plugins/cache/claude-plugins-official/vercel/0.56.0`, also add `npx skills add vercel/ai -s ai-sdk -a antigravity -y`.)*

### 4. Exact Step 5 Project-Scoped MCP Commands (`--scope project` → `.mcp.json`)

```bash
# 1. Context7 — live version-matched docs (remote HTTP, zero local RAM, no key required)
claude mcp add --scope project --transport http context7 https://mcp.context7.com/mcp
# (If user supplies optional free CONTEXT7_API_KEY in shell env, prefer header with env interpolation in .mcp.json rather than hardcoding the key.)

# 2. Next.js DevTools MCP — live Next.js 16 /_next/mcp errors, routes & logs (local stdio, zero secrets)
claude mcp add --scope project next-devtools -- npx -y next-devtools-mcp@latest

# 3. Playwright MCP — headless browser accessibility-tree inspection for E2E QA (local stdio, zero secrets)
claude mcp add --scope project playwright -- npx -y @playwright/mcp@latest --headless

# 4. Conditional — ONLY if Track 03 selects Neon Postgres (remote OAuth; never commit NEON_API_KEY to .mcp.json)
claude mcp add --scope project --transport http neon https://mcp.neon.tech/mcp
```

*(Never commit raw API keys to `.mcp.json`. If a public hackathon repo is pushed to GitHub (`00-brief.md:32`), audit `.mcp.json` before `git add` to confirm zero secrets and zero personal paths.)*

### 5. Secrets & OAuth Required from User Before Step 5

| Tool / Service | Required for Core Step 5? | Credential / OAuth Needed | Security Handling |
| --- | --- | --- | --- |
| `web-design-guidelines`, `next-dev-loop`, `playwright-cli` | Yes (Core) | **None** | Public GitHub repos via `npx skills add`. |
| `next-devtools-mcp` & `@playwright/mcp` | Yes (Core) | **None** | Local stdio servers only. |
| `context7` MCP (`https://mcp.context7.com/mcp`) | Yes (Core) | **None required** (optional free `CONTEXT7_API_KEY` from `context7.com/dashboard` for higher rate limits) | If added, pass via env variable, never hardcoded in `.mcp.json`. |
| `neon` MCP (`https://mcp.neon.tech/mcp`) | Conditional (Track 03 = Neon) | **Neon OAuth approval** via `/mcp` in Claude Code (or `NEON_API_KEY` in shell env, never in `.mcp.json`) | Dev branch only; review every DDL/SQL tool call before approving. |
| `supabase` MCP (if Supabase chosen instead) | Conditional (Track 03 = Supabase) | **Supabase OAuth / `SUPABASE_ACCESS_TOKEN`** + target `--project-ref` | Always pass `--read-only` for agent inspection. |

---

## Implications per role

- **Role 1 (Platform & Domain Core)**
  - **Use already-installed local tooling:** `work/skills/nextjs-app-router` (Next.js 16 scaffold & `next.config.ts`), `work/skills/typescript-types` (strict Zod-derived contracts in `src/contracts/`), `mattpocock-skills` `tdd` + `domain-modeling` (deterministic Naira/VAT/NERC Monthly Energy Cap/Prepaid deduction/dual-jurisdiction routing engine in `src/lib/domain/`), and `review-edge-case-hunter` (boundary audit on rounding, 0 kWh, Band A–E thresholds, `>= 3` corroboration counts). Do **not** invoke `work-backend` (triggers `monkies-brain` gate).
  - **Use newly installed Step 5 tooling:** **Context7 MCP** (for exact Zod v4, Vitest, and Drizzle `0.x` APIs), **Next.js DevTools MCP** + `next-dev-loop` (verify scaffolded routes & zero startup warnings), and—if Track 03 selects Neon—**`neon-postgres` skill** + **Neon MCP** (branch setup, `@neondatabase/serverless` pooling, seed verification for AEDC/IE/EKEDC feeders and sample baselines). If Track 03 selects Supabase instead, rely on already-cached `supabase-postgres-best-practices`.

- **Role 2 (AI Vision, Voice & API)**
  - **Use already-installed local tooling:** Cached `vercel/0.56.0` **`ai-sdk`** skill (always verify against installed `node_modules/ai/docs/` per `upstream/SKILL.md:21-26`; override the AI Gateway lint rule if using direct `@ai-sdk/google` or `@ai-sdk/openai` keys), **`ai-architect`** agent (streaming/structured extraction architecture), `work/skills/nextjs-app-router` (Route Handlers under `src/app/api/`), and `work/skills/typescript-types`.
  - **Use newly installed Step 5 tooling:** **Context7 MCP** (exact `@react-pdf/renderer` / `pdf-lib` serverless PDF generation APIs, Vercel AI SDK `generateText` + `Output.object()`, and TTS SDK docs), **Next.js DevTools MCP** + `next-dev-loop` (live Route Handler error & payload debugging), and—if Track 02 uses `@google/genai` directly for Gemini Vision OCR or Gemini Native Audio TTS—**`google-gemini/gemini-skills` `gemini-api-dev`**. Do **not** install `anthropics/skills` `pdf` (Python-only).

- **Role 3 (Frontend & Experience)**
  - **Use already-installed local tooling:** **`me-frontend`** agent (personal-project Next.js workflow, strict design-token discipline), cached `vercel/0.56.0` **`react-best-practices`**, cached **`frontend-design`**, cached **`modern-web-guidance`**, cached **`design-review`** (WCAG 2.1 AA), `work/skills/nextjs-app-router`, `work/skills/react-components`, `work/skills/react-performance`, `work/skills/motion-react`, `work/skills/animation-qa`, plus `awwwards-hero` / `awwwards-sections` / `awwwards-motion` for non-generic Nigerian civic-fintech craft across all 4 PRD flows.
  - **Use newly installed Step 5 tooling:** **`vercel-labs/agent-skills` `web-design-guidelines`** (automated UI/contrast/form/focus audit), **Context7 MCP** (Tailwind CSS v4 `@theme` tokens & `next/font/google`), **`next-dev-loop`** + **Next.js DevTools MCP** (hydration-mismatch verification), **`playwright-cli`** (fast 375px mobile viewport checks), and—only if Track 04 adopts shadcn primitives—**`shadcn-ui/ui` `shadcn`**.

- **Role 4 (QA, Security & Release)**
  - **Use already-installed local tooling:** **`work-security`** agent + **`work/skills/security-review`** (OWASP Top 10:2025, ASVS 5.0, OWASP API Top 10:2023, CWE — specifically auditing ephemeral bill-photo handling, upload size/MIME validation, rate-limiting/spam hashing on feeder reports, and zero PII/secret leaks), **`code-review`** + **`review-edge-case-hunter`**, **`design-review`** (WCAG 2.1 AA), **`work/skills/animation-qa`**, **`claude-vision`** (visual verification of mobile screenshots and exported Official PDF Packs without external API keys), and **`deployment-expert`** + `vercel/0.56.0` (`deployments-cicd`, `env-vars`, `client-side-security`, `verification`) with local `vercel 59.7.0` CLI. Do **not** invoke `monk-review`.
  - **Use newly installed Step 5 tooling:** **`microsoft/playwright-cli`** (token-efficient scripted browser checks) and **`@playwright/mcp` (`--headless`)** (interactive E2E debugging for all 3 1-tap sample flows, real bill upload flow, 5-language audio player, 20-hour supply slider/corroboration badge, and Stage 1/2 PDF export), **`next-dev-loop`** + **Next.js DevTools MCP** (zero console/server errors during live demo verification), and **`web-design-guidelines`** (final UI polish pass before Vercel production deploy). Enforce 14 GB RAM safety (`00-brief.md:38`): never run Playwright Chromium simultaneously with `pnpm build`.

---

## Assumptions and open questions

1. **Active Claude Code Plugin Enablement Not Verified:** Because reading `~/.claude.json` and running `claude mcp list` are prohibited by safety rules, this audit verified cached plugin files on disk under `~/.claude/plugins/cache/` (e.g., `vercel/0.56.0`, `mattpocock-skills/1.3.1`, `frontend-design/1.1.1`, `design-review/3.8.0`) rather than live runtime plugin activation flags. Confirm in Step 5 that the `vercel` and `frontend-design` plugins are enabled in Claude Code; if any role runs exclusively inside Antigravity (which does not read `~/.claude/plugins/cache/`), pass `-a claude-code antigravity` and add `vercel/ai` (`ai-sdk`) + `vercel-labs/agent-skills` (`vercel-react-best-practices`) project-scoped for Antigravity parity.
2. **Conditional Tooling Depends on Tracks 02–04 Decisions:**
   - Whether to install `neondatabase/agent-skills` (`neon-postgres`) + Neon MCP vs reuse cached `supabase` plugin depends on Track 03's database selection.
   - Whether to run `pnpm exec drizzle-kit skills` depends on whether Track 03 picks `drizzle-orm@rc` (`1.0.0-rc.*`) vs stable `0.x` (`drizzle-kit@0.31.11`).
   - Whether to install `google-gemini/gemini-skills` (`gemini-api-dev`) depends on whether Track 02 calls `@google/genai` directly or routes everything through Vercel AI SDK (`@ai-sdk/google`).
   - Whether to install `shadcn-ui/ui` (`shadcn`) depends on whether Track 04 adopts shadcn/ui primitives or bespoke Tailwind v4 components.
3. **Playwright MCP vs `playwright-cli` Overlap:** Both are official Microsoft packages; installing both gives Role 4 interactive MCP debugging plus token-efficient CLI checks, but if Claude Code context budget is tight during E2E authoring, Role 4 can drop `@playwright/mcp` from `.mcp.json` and rely solely on `playwright-cli` + `@playwright/test`.
4. **Public Repo Hygiene for `.mcp.json`:** Because Zura Hack requires a **public** code repository (`00-brief.md:32`), confirm before committing whether `.mcp.json` and `.claude/skills/` should be committed (clean, secret-free) or `.gitignore`d (note `npx skills add --gitignore` is supported by `skills@1.11.0`).

---

## Sources

### Local Files & Toolchain Verified (2026-12-18)
- Project PRD & Research Brief: `/home/cn/Projects/Competition/Web2/Zure/prd.md:1-167`; `/home/cn/Projects/Competition/Web2/Zure/docs/research/00-brief.md:1-104`
- Local Agents & Skills:
  - `~/.claude/skills/me/agents/frontend.md:1-75` and `~/.claude/skills/me/skills/stack-detect/SKILL.md:1-85`
  - `~/.claude/skills/work/skills/nextjs-app-router/SKILL.md:1-10`, `react-components/SKILL.md:1-10`, `react-performance/SKILL.md:1-10`, `typescript-types/SKILL.md:1-10`, `security-review/SKILL.md:1-12`, `motion-react/SKILL.md:1-12`, `animation-qa/SKILL.md:1-12`
  - `~/.gemini/config/agents/work-backend.md:1-20`, `work-security.md:1-9`, `monk-review.md:1-9`, `ai-architect.md:1-9`, `deployment-expert.md:1-9`, `me-frontend.md:1-10`
  - `~/.claude/skills/code-review/SKILL.md:1-10`, `review-edge-case-hunter/SKILL.md:1-10`, `claude-vision/SKILL.md:1-20`, `investigate/SKILL.md:1-20`, `awwwards-hero/SKILL.md:1-10`, `awwwards-sections/SKILL.md:1-11`, `awwwards-motion/SKILL.md:1-9`
  - `~/.claude/plugins/cache/claude-plugins-official/vercel/0.56.0/skills/ai-sdk/SKILL.md:1-155`, `ai-sdk/upstream/SKILL.md:1-40`, `react-best-practices/SKILL.md:1-25`, `verification/SKILL.md:1-20`
  - `~/.claude/plugins/cache/claude-plugins-official/mattpocock-skills/1.3.1/skills/engineering/`, `frontend-design/1.1.1/skills/`, `modern-web-guidance/1.0.3/skills/`, `supabase/0.1.16/skills/`
  - `~/.claude/plugins/cache/claude-skills/design-review/3.8.0/skills/design-review/SKILL.md:1-20`

### Primary External Sources (all read 2026-12-18)
- Vercel Agent Skills repo & `web-design-guidelines` / `composition-patterns` / `react-best-practices` `SKILL.md`: `https://github.com/vercel-labs/agent-skills` (read 2026-12-18)
- Vercel `skills` CLI (`npm view skills version` → `1.11.0`) & CLI reference (`docs/commands.md`, `docs/agents.md`): `https://github.com/vercel-labs/skills` (read 2026-12-18)
- Deprecated `vercel-labs/next-skills` migration notice: `https://github.com/vercel-labs/next-skills` (read 2026-12-18)
- Official Next.js skills (`next-dev-loop`, `next-performance`, etc.): `https://github.com/vercel/next.js/tree/canary/skills` (read 2026-12-18)
- Official Next.js DevTools MCP (`npm view next-devtools-mcp version` → `0.4.2`): `https://github.com/vercel/next-devtools-mcp` (read 2026-12-18)
- Official Vercel AI SDK repo & `skills/ai-sdk/SKILL.md`: `https://github.com/vercel/ai` (read 2026-12-18)
- Official Microsoft Playwright MCP (`npm view @playwright/mcp version` → `0.0.88`): `https://github.com/microsoft/playwright-mcp` (read 2026-12-18)
- Official Microsoft Playwright CLI & Skill (`npm view @playwright/cli version` → `0.1.27`): `https://github.com/microsoft/playwright-cli` (read 2026-12-18)
- Official Upstash Context7 MCP (`npm view @upstash/context7-mcp version` → `4.9.15`): `https://github.com/upstash/context7` (read 2026-12-18)
- Official Neon Agent Skills (`neon-postgres`) & Neon MCP Server (`npm view @neondatabase/mcp-server-neon version` → `0.6.5`): `https://github.com/neondatabase/agent-skills` and `https://github.com/neondatabase/mcp-server-neon` (read 2026-12-18)
- Official Drizzle Agent Setup & Skills (`npm view drizzle-kit version` → `0.31.11`, rc requirement verified): `https://orm.drizzle.team/agent-setup/prompt.md` and `https://github.com/drizzle-team/drizzle-orm` (read 2026-12-18)
- Official Google Gemini Skills (`gemini-api-dev`): `https://github.com/google-gemini/gemini-skills` (read 2026-12-18)
- Official shadcn/ui Skill (`skills/shadcn/SKILL.md`): `https://github.com/shadcn-ui/ui` (read 2026-12-18)
- Official Anthropic Skills (`pdf`, `webapp-testing`, `frontend-design` audited & runtime-vetted): `https://github.com/anthropics/skills` (read 2026-12-18)
- Official Supabase Agent Skills & MCP (`npm view @supabase/mcp-server-supabase version` → `0.22.0`): `https://github.com/supabase/agent-skills` (read 2026-12-18)
- Official MCP Registry API queries (`io.github.upstash/context7`, `io.github.vercel/next-devtools-mcp`, `com.neon/mcp`, third-party forks vetted): `https://registry.modelcontextprotocol.io/v0/servers` (read 2026-12-18)
- Chrome DevTools MCP (`npm view chrome-devtools-mcp version` → `1.17.0`): `https://github.com/ChromeDevTools/chrome-devtools-mcp` (read 2026-12-18)
- GitHub MCP Server: `https://github.com/github/github-mcp-server` (read 2026-12-18)
- Skills ecosystem directory & Claude Code project-scoped MCP (`--scope project` / `.mcp.json`): `https://skills.sh` and `https://code.claude.com/docs/en/mcp` (read 2026-12-18)
- Repos verified to have no official `/skills` directory (`vitest-dev/vitest`, `tailwindlabs/tailwindcss`, `colinhacks/zod`): `https://github.com/vitest-dev/vitest`, `https://github.com/tailwindlabs/tailwindcss`, `https://github.com/colinhacks/zod` (read 2026-12-18)
