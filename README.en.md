# muse-spaces-ui-workbench

[日本語](./README.md) | English

**An agent-agnostic local UI workbench for building and verifying Meta Muse–native mini-app UIs with any capable coding agent or agent harness, then porting cleanly to Meta Muse Spaces (`spaces-sdk`).**

## Concept: Bring Your Own Coding Agent + Muse Division of Labor

Meta Muse Spaces makes it easy to connect persistent storage, background sync, and home-screen widgets from chat—but dialing in responsive layouts, Japanese typography, Light/Dark contrast, and full UI states inside a single conversational loop often leads to repeated rework.

This workbench draws a clean architectural boundary between **local UI engineering** and **Muse Spaces runtime integration**:

- **Why build the UI with any capable coding agent or harness:**
  - Bring whichever high-capability coding model, IDE agent, CLI agent, or autonomous harness works best for you—and iterate rapidly on component structure, visual polish, and micro-interactions with full local tooling.
  - Pair agent generation with deterministic local verification (TypeScript, ESLint boundary rules, `DESIGN.md` lint/export, and headless Playwright 4-pattern audits) so the UI is proven before it ever reaches Muse.
  - Built on open conventions (`AGENTS.md`, `DESIGN.md`, and standard Agent Skills `SKILL.md`) with zero lock-in to any specific agent system—making it easy to adopt stronger models and harnesses as they evolve.
- **Let Muse focus on what Muse does best:**
  - All data access sits behind the async `SpaceRepository` contract. During Phase B, Muse leaves the verified UI untouched and focuses strictly on swapping `src/data/repository.ts` to `spaces-sdk`, wiring background sync and `WidgetView.tsx`, and building the classic script bundle.

```mermaid
flowchart LR
  subgraph Local["Phase A: Local UI Engineering (Any Coding Agent / Harness)"]
    S0["Step 0: Finalize SPEC.md\n(space-spec)"] --> S1["Step 1-2: Plan Gate & Build\n(space-build)"]
    S1 --> S2["Step 3: Static + 4-Pattern Audit\n(space-verify / npm run verify)"]
    S2 --> S3["Step 4: Generate Handoff\n(space-handoff / npm run handoff)"]
  end
  subgraph Muse["Phase B: Meta Muse Spaces"]
    M1["Provide Portable Src + MUSE_HANDOFF.md"] --> M2["Swap repository.ts to spaces-sdk"]
    M2 --> M3["Classic Script Bundle & Widget Hookup"]
  end
  S3 --> M1
```

## Highlights

- **Deterministic Runnable Scaffold:** Pre-configured React 19 + TypeScript + Tailwind CSS v4 + TanStack Query + pinned `@google/design.md@0.5.0`.
- **Single Source of Truth Design Tokens:** `DESIGN.md` (32 Light/Dark components passing WCAG AA with 0 lint errors/warnings) exports directly into `src/styles/tokens.generated.css` via `npm run design:export`, mapped to automatic Light/Dark semantic `--muse-*` variables in `src/styles/tokens.css`.
- **Muse Host CSS Interference Defense:** `src/styles/tokens.css` scopes both an unlayered reset and unlayered Tailwind v4 utilities inside `.space-app-root`, preventing Muse host stylesheets from breaking button padding/sizing while leaking zero styles outside the app.
- **Local-Only `DevHarness`:** Interactive toolbar during `npm run dev` (and URL-query driven for Playwright) to switch Light/Dark, Normal/Loading/Empty/Error, `MainView`/`WidgetView`, and a live **Muse Host CSS Interference Simulator**—fully excluded from Muse handoff.
- **Stage-Gate Agent Skills (Multi-Harness Compatible):** Includes 4 standard `SKILL.md` workflows (`space-spec`, `space-build`, `space-verify`, `space-handoff`) with a `status: draft` guard in `SPEC.md` so agents never code before requirements are finalized.
- **Automated Quality Gates (`npm run verify`):** Runs `designmd lint`, token sync verification, skill sync verification, `tsc`, ESLint boundary rules (blocking `localStorage` / `repository.mock` inside `src/components/`), static `DESIGN.md` Don'ts checks, and Playwright 4-pattern + state + host-CSS + CRUD persistence tests.

## Quick Start

### 1. Setup

Create a repository from this template (or clone it) and install dependencies:

```bash
npm install
# First-time only if running Playwright visual audits (verify:ui)
npx playwright install chromium
```

Verify the baseline template:

```bash
npm run dev       # Start local preview with DevHarness
npm run verify    # Run static checks + Playwright 4-pattern UI verification
```

### 2. Phase A: Build UI Locally with Your Coding Agent / Harness

1. **Step 0 (`space-spec`):** Describe the mini-app you want to build. While `SPEC.md` is `status: draft`, the agent interviews you and updates `SPEC.md` to `status: ready` without touching `src/`.
2. **Step 1–2 (`space-build`):** The agent presents a `375px` & `1280px` layout plan for approval, then implements `src/types.ts`, `src/data/`, and `src/components/`.
3. **Step 3 (`space-verify`):** Run `npm run verify` and inspect the screenshots written to `artifacts/verify/`.
4. **Step 4 (`space-handoff`):** Run `npm run handoff` to generate `handoff/MUSE_HANDOFF.md`.

### 3. Phase B: Port into Meta Muse Spaces

Hand over the portable source files together with the generated `handoff/MUSE_HANDOFF.md` prompt to Meta Muse:

- **Include:** `DESIGN.md`, `SPEC.md`, `src/App.tsx`, `src/types.ts`, `src/styles/*`, `src/data/*`, `src/components/*`
- **Exclude:** `src/dev/DevHarness.tsx`, `src/main.tsx`, `scripts/`, `artifacts/`, `handoff/`

## Multi-Harness Convention Support

Both major agent instruction and skill directory conventions are supported out of the box:

| Convention | Rules Entry | Skills Directory | Notes |
| :--- | :--- | :--- | :--- |
| **`AGENTS.md` / `.agents/` convention** | `AGENTS.md` | `.agents/skills/*/SKILL.md` | Canonical source (standard Agent Skills frontmatter only) |
| **`CLAUDE.md` / `.claude/` convention** | `CLAUDE.md` (`@AGENTS.md`) | `.claude/skills/*/SKILL.md` | Synced real copies (avoids Windows git symlink issues) |

> After editing `.agents/skills/`, run `npm run skills:sync`. Drift is automatically caught by `npm run verify:static`.

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server with `DevHarness` |
| `npm run build` | Run `tsc --noEmit` and Vite production build |
| `npm run design:lint` | Validate `DESIGN.md` schema, token references, and WCAG contrast |
| `npm run design:export` | Regenerate `src/styles/tokens.generated.css` from `DESIGN.md` |
| `npm run design:check` | Fail if `tokens.generated.css` is out of sync with `DESIGN.md` |
| `npm run verify:static` | Run `design:lint`, `design:check`, `skills:check`, `typecheck`, `lint`, `verify:boundaries`, and `build` |
| `npm run verify:ui` | Run Playwright 4-pattern, 3-state, `WidgetView`, host-CSS-defense, and CRUD persistence audits; save screenshots to `artifacts/verify/` |
| `npm run verify` | Run `verify:static` followed by `verify:ui` |
| `npm run handoff` | Generate `handoff/MUSE_HANDOFF.md` for Phase B porting |
| `npm run skills:sync` | Sync `.agents/skills/` into `.claude/skills/` |

## Repository Structure

```text
muse-spaces-ui-workbench/
├─ README.md / README.en.md
├─ LICENSE
├─ DESIGN.md                        # Canonical design system (@google/design.md)
├─ AGENTS.md                        # Immutable agent rules, precedence, stop gates
├─ CLAUDE.md                        # Compatibility entry (@AGENTS.md)
├─ SPEC.md                          # App spec template (with `status: draft` guard)
├─ .agents/skills/                  # Canonical stage skills (space-spec / build / verify / handoff)
├─ .claude/skills/                  # Synced compatibility skill copies
├─ prompts/
│  └─ muse-handoff.template.md      # Phase B Muse porting prompt template
├─ scripts/
│  ├─ export-design-tokens.mjs      # DESIGN.md -> tokens.generated.css generator & checker
│  ├─ verify-boundaries.mjs         # Architectural boundary, Don'ts, and no-CDN checks
│  ├─ verify-ui.mjs                 # Playwright 4-pattern visual & functional verifier
│  ├─ generate-handoff.mjs          # Generates handoff/MUSE_HANDOFF.md
│  └─ sync-skills.mjs               # Syncs & verifies .agents/skills <-> .claude/skills
└─ src/
   ├─ App.tsx                       # Pure Muse entry component (no dev dependencies)
   ├─ main.tsx                      # Local Vite entry mounting DevHarness
   ├─ types.ts                      # Domain types
   ├─ styles/
   │  ├─ tokens.generated.css       # Auto-generated (do not edit manually)
   │  └─ tokens.css                 # Light/Dark semantic tokens & host CSS defense
   ├─ data/
   │  ├─ repository.ts              # SpaceRepository interface & single swap point
   │  ├─ repository.mock.ts         # Async localStorage mock (with in-memory fallback)
   │  └─ useSpaceData.ts            # TanStack Query hooks
   ├─ components/
   │  ├─ AppShell.tsx               # .space-app-root & QueryClientProvider wrapper
   │  ├─ MainView.tsx               # Main screen (Loading / Empty / Error included)
   │  └─ WidgetView.tsx             # Compact Muse home widget
   └─ dev/
      └─ DevHarness.tsx             # Local preview toolbar (excluded from Muse port)
```

## Disclaimer & Compatibility Notes

- **Unofficial Community Project:** This repository is an independent, unofficial community project and is not affiliated with or endorsed by Meta (Muse) or any third-party tool or platform vendor.
- **Platform Evolution (Last verified: 2026-12-31):** Both Meta Muse Spaces and `@google/design.md` (`alpha`, pinned to `0.5.0` here) are actively evolving. Classic script requirements, host CSS behavior, and `spaces-sdk` APIs may change in future platform updates.
- **License:** [MIT License](./LICENSE)
