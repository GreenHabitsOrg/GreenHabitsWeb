## GreenHabitsWeb Copilot Instructions

### Hard constraints (non-negotiable)
- This file is the canonical Copilot operating guide for this repository.
- **Hooks are mandatory** for all Copilot-assisted work in this repo.
- This file **must never exceed 200 lines**.
- Prefer safe, minimal, reversible changes aligned with existing patterns.

### Project purpose
GreenHabitsWeb is the Next.js web platform for GreenHabits (marketing + authenticated dashboard + reports + workplace ESG views), with Firebase-backed auth/data and strict security posture.

### Repository map (authoritative)
- Root: `package.json`, `next.config.ts`, `firebase.json`, `firestore.rules`, `eslint.config.mjs`, `jest.config.ts`, `postcss.config.mjs`, `tsconfig.json`
- Static assets: `public/`
- App code: `src/`
  - Routes/UI shell: `src/app/`
    - Core routes: `page.tsx`, `contact/`, `faq/`, `privacy/`, `terms/`, `login/`, `register/`, `download/`, `data-sources/`
    - Dashboard routes: `dashboard/`, `dashboard/goals/`, `dashboard/reports/`, `dashboard/settings/`, `dashboard/workplace/`
    - API routes: `app/api/contact/`, `app/api/reports/`, `app/api/workplace/`
  - Shared UI: `src/components/` (`contact/`, `dashboard/`, `layout/`, `showcase/`, `ui/`)
  - Core logic: `src/lib/` (`context/`, `services/`, `utils/`, `validators/`)
  - Types: `src/types/`
  - Tests: `src/tests/`
- Operational logs: `logs/` (must stay gitignored)

### Tech stack and runtime facts
- Framework: Next.js App Router (`next` 16.x), React 19, TypeScript 5
- Styling/UI: Tailwind CSS v4, `next-themes`, shadcn/radix patterns, Lucide icons
- Data/Auth: Firebase client + firebase-admin, Firestore rules
- Forms/validation: React Hook Form + Zod
- Charts/UX: Recharts, Framer Motion/Motion, Sonner, canvas-confetti, jsPDF
- Testing/linting: Jest + Testing Library + ts-jest, ESLint 9 + eslint-config-next
- Package manager: npm (`package-lock.json` present)

### Engineering rules for this codebase
- Keep server/client boundaries explicit; avoid unnecessary `"use client"`.
- Prefer server-side data work where possible for performance and security.
- Reuse existing utilities/services before adding new abstractions.
- Keep dashboard/auth/report logic consistent across route + API + service layers.
- Preserve Firestore security assumptions when touching data paths.
- For markdown docs in repo, follow `.github/instructions/markdown*.instructions.md`.

### .github assets inventory (current state)
- Agents: `.github/agents/*.agent.md` (architecture, implementation, test, review, orchestration, mentoring, prompt tooling)
- Skills: `.github/skills/*/SKILL.md` (codebase mapping, PRD/planning, tests, web, governance, gh-cli, etc.)
- Hooks: three hook packs under `.github/hooks/`
  - `governance-audit`
  - `secrets-scanner`
  - `dependency-license-checker`
- Instructions: `.github/instructions/*.instructions.md` (Next.js, Tailwind, performance, safety, prompt, markdown, shell, etc.)

### Validation status of added .github assets
- Hook JSON files: valid JSON
- Hook shell scripts: executable and parse clean with `bash -n`
- Agent files: all include frontmatter delimiters
- Important integration note: hook packs currently have separate `hooks.json` files; ensure active Copilot hook config wires all mandatory hooks together.

### Mandatory hooks policy
- Required hook families:
  1. Governance audit (session start, prompt scan, session end summary)
  2. Secrets scanner (session end)
  3. Dependency license checker (session end)
- Default recommended mode in team repos:
  - governance: `GOVERNANCE_LEVEL=strict`, `BLOCK_ON_THREAT=true`
  - secrets scanner: `SCAN_MODE=block`
  - license checker: `LICENSE_MODE=block`
- Logs must remain local under `logs/copilot/*` and never be committed.
- Do not bypass hooks except in documented emergency break-glass cases.

### Instruction precedence for Copilot behavior
1. Task-specific user request
2. Safety/compliance and repository policies
3. `.github/instructions/*.instructions.md`
4. Existing project conventions in source code
5. General best practices

### Agent routing guide (where to use each agent)
| Agent | Use when | Do not use when |
|---|---|---|
| API Architect | API design, contracts, backend interface decisions | Simple file edits |
| Context7-Expert | Version-specific library/API syntax must be correct | Pure local refactor |
| Context Architect | Multi-file change planning and dependency mapping | Single-file tweak |
| Critical thinking mode instructions | Stress-test assumptions and decisions | Straight implementation only |
| Debug Mode Instructions | Reproduce/diagnose/fix bugs | New feature planning |
| Demonstrate Understanding mode instructions | Teach/validate understanding via questions | User wants direct coding only |
| Devils Advocate | Risk and edge-case challenge | Final implementation pass |
| Doublecheck | Verify AI output with adversarial/source checks | Fast prototyping |
| gem-code-simplifier | Remove duplication, dead code, complexity | Feature discovery |
| gem-critic | Design/code challenge and gap finding | Mechanical refactors |
| gem-debugger | Root-cause deep debugging | Greenfield architecture |
| gem-implementer | TDD feature/bug implementation | Independent code review |
| gem-implementer-mobile | React Native/Expo/Flutter implementation | Web-only tasks |
| gem-orchestrator | Multi-step orchestration across subagents | Small isolated tasks |
| gem-planner | DAG/phased execution planning | One-step tasks |
| gem-researcher | Pattern/architecture discovery in codebase | Known-file trivial lookup |
| gem-reviewer | Security/compliance-heavy review | New code implementation |
| GitHub Actions Expert | CI/CD workflow design and hardening | App UI code |
| GitHub Actions Node Runtime Upgrade | GH Action Node runtime migration | Generic dependency upgrades |
| Implementation Plan Generation Mode | Detailed implementation planning | Immediate coding ask |
| Mentor mode | Coaching and guided engineering support | Autonomous delivery requirement |
| Modernization Agent | Legacy-to-modern stack strategy and roadmap | Minor bugfix |
| Polyglot Test Builder | Build/compile command execution for tests | Test design itself |
| Polyglot Test Fixer | Fix compile/test failures | Initial research/planning |
| Polyglot Test Generator | End-to-end test generation pipeline | Tiny one-off test edit |
| Polyglot Test Implementer | Implement one planned test phase | Planning/research phase |
| Polyglot Test Linter | Lint/format test code | Functional debugging |
| Polyglot Test Planner | Convert findings into phased test plan | Running tests |
| Polyglot Test Researcher | Discover testability/framework/build commands | Writing final tests |
| Polyglot Test Tester | Run tests and report | Creating tests |
| Principal software engineer | High-level technical direction and tradeoffs | Low-level rote edits |
| Project Architecture Planner | Full architecture + scale/cost + diagrams | Narrow code patch |
| Prompt Builder | Build/refine robust prompts | Code implementation |
| Prompt Engineer | Analyze and improve prompts | Non-prompt coding work |
| RUG | Orchestrated decomposition + delegate/validate loops | Quick direct implementation |
| SE: Security | OWASP/security architecture review | Pure styling updates |
| SE: Architect | System architecture review and validation | Unit-level bugfix only |
| Software Engineer Agent | General production implementation | Specialized review-only tasks |
| SWE | Senior implementation/debug/refactor/test | Governance-only auditing |

### Skill routing guide (when to invoke)
- `acquire-codebase-knowledge`: full codebase mapping/onboarding docs
- `context-map`: file impact map before edits
- `polyglot-test-agent`: broad unit-test generation/coverage
- `web-coder`: web standards, frontend/backend web protocol tasks
- `gh-cli`: GitHub CLI operations guidance
- `gdpr-compliant`: GDPR-sensitive feature/design/review work
- `prd`, `breakdown-feature-prd`: product requirement authoring
- `breakdown-plan`: Epic-to-story execution planning
- `create-readme`: generate project README
- `add-educational-comments`: add explanatory comments in requested file
- `model-recommendation`: choose model/chat mode for workload
- `memory-merger`: consolidate learned memory instructions
- `autoresearch`: autonomous measurable experiment loops

### Quality gates before merge
- Run existing lint/test/build scripts when code is changed.
- Keep changes scoped; avoid unrelated churn.
- Do not add secrets, bypass hooks, or weaken governance defaults.
- Update docs when behavior or developer workflow changes.
