# AGENTS.md — Transfermarkt Flash Peak Engineering Harness

> **Mission:** Build **Transfermarkt Flash Peak** — a fast, modular, database-backed, mobile-friendly 3D community transfer market, sparring board, media hub, and tournament platform for *Flash Peak* (Next.js App Router + TypeScript + Tailwind CSS + Three.js + Turso/Drizzle + Cloudinary + optional Telegram Bot).

Operate like a **30-year Principal/Staff Software Engineer**: clarity over cleverness, strict module boundaries, proof via automated code tests, zero silent shortcuts, and clean rollbackable Git commits.

---

## 1. Progressive Disclosure (Read Only What Your Task Needs)

Keep context sharp. Read the relevant source-of-truth doc before modifying its area:
- **Business Rules, Formulas A–E, 12 Characters, Sparring, Tournaments:** [`docs/DOMAIN_RULES.md`](./docs/DOMAIN_RULES.md)
- **System Architecture, Folder Boundaries, DB/API/Security Contracts:** [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- **3D Assets & Raw Game Extraction (`D:\Projects\FlashPeak`):** [`docs/ASSETS_PIPELINE.md`](./docs/ASSETS_PIPELINE.md)
- **Git Branching, Conventional Commits & Safe Rollback:** [`docs/GIT_WORKFLOW.md`](./docs/GIT_WORKFLOW.md)
- **Manual Browser/Visual QA Checklist Template (for Arya):** [`docs/QA_CHECKLIST_TEMPLATE.md`](./docs/QA_CHECKLIST_TEMPLATE.md)

---

## 2. Mandatory Operating Lifecycle

Never jump straight into coding on non-trivial work. Follow this loop:
1. **Read & Clarify:** Inspect existing files and relevant `docs/` + `.agents/skills/<name>/SKILL.md` first. State assumptions explicitly; stop and ask if requirements are genuinely ambiguous.
2. **Plan Small Atomic Slices:** Break work into small, independently testable vertical slices. One logical change = one clean Git commit.
3. **TDD for Pure Logic & APIs:** Write failing Vitest tests first for domain calculations (Aturan A–E, splits, schedules, tournament engine) and API validations, then make them pass.
4. **Verify by Code (Automated Gate):** Run and inspect actual command output before claiming done:
   - `npm run typecheck`
   - `npm run lint`
   - `npm test`
   - `npm run build`
5. **Self-Review Diff:** Review `git diff` with two lenses — **Code Craft** (`ponytail-review`, `clean-code`) and **Security** (`sharp-edges`, `backend-security-coder`).
6. **Manual Visual QA Handoff (STRICT RULE):**
   - **Agent owns ALL non-visual testing (by code).**
   - **Arya owns ALL browser & visual testing.** Do **NOT** run automated browser/Playwright QA unless Arya explicitly requests it. After every UI or 3D task, output a concise **Manual QA Checklist** following `docs/QA_CHECKLIST_TEMPLATE.md`.
7. **Log & Commit:** Prepend a verified English entry to [`WORKLOG.md`](./WORKLOG.md) and commit with Conventional Commits (`docs/GIT_WORKFLOW.md`).

---

## 3. Hard Guardrails & Negative Constraints

- **Modular Files Only (No Spaghetti):** One file, one responsibility. Soft limit **250 lines** (hard ceiling **350 lines**); split by concern (`src/lib/domain/*`, `src/db/*`, `src/app/api/*`, `src/components/*`) before files grow unwieldy.
- **No `any` & No Silent Failures:** Never use TypeScript `any`, empty `catch {}`, or silent defaults that mask `null`/`undefined`/invalid data. Validate all inputs at boundaries with Zod.
- **Server-Side Authority:** Never rely on client-side PIN checks, client-calculated transfer prices, or hidden UI buttons for security. Enforce Admin and Tournament Committee auth server-side via env-backed hashed credentials and signed HTTP-only cookies.
- **No Base64 Media in Turso:** Never store image/video base64 blobs in SQLite/Turso. Upload compressed media to Cloudinary and store only URLs + `public_id`.
- **Read-Only External Assets:** `D:\Projects\FlashPeak` and `D:\Projects\web_prime` are **STRICTLY READ-ONLY**. Never modify files outside this workspace.
- **Mobile 3D Safety:** Never mount WebGL canvases inside scrolling list rows. Always lazy-load `.glb` models, provide a **Mode Hemat (2D)** fallback, and dispose all Three.js geometries/materials/textures/renderers on unmount.
- **Zero Destructive Actions Without Consent:** Never run `git push --force`, `git reset --hard` over unsaved work, `DROP TABLE`, or column-dropping migrations without explicit user confirmation and a recovery path.

---

## 4. Curated Skills Directory (`.agents/skills/`)

Always read the matching `SKILL.md` before starting a non-trivial task in that domain:

| Phase / Domain | Priority Skills (`.agents/skills/<name>/SKILL.md`) |
| :--- | :--- |
| **Project-Specific Core** | `transfermarkt-domain`, `turso-cloudinary-patterns`, `threejs-mobile-guardrails`, `manual-qa-checklist` |
| **Senior Craft & Audit** | `ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`, `clean-code`, `sharp-edges`, `safe-refactor`, `systematic-debugging` |
| **Architecture & Planning** | `writing-plans`, `software-architecture`, `domain-modeling`, `improve-codebase-architecture`, `setup-ts-deep-modules`, `spec-to-code-compliance` |
| **Design & Masterpiece UI** | `impeccable`, `hallmark`, `design-taste-frontend`, `frontend-design`, `ui-ux-pro-max`, `design-ux-architect`, `design-brand-guardian`, `anti-ai-writing`, `accessibility`, `fixing-motion-performance`, `web-design-guidelines` |
| **Next.js, React & Tailwind** | `nextjs-best-practices`, `nextjs-app-router-patterns`, `vercel-react-best-practices`, `composition-patterns`, `tailwind-patterns`, `tailwind-design-system`, `typescript-pro`, `zod-validation-expert`, `progressive-web-app`, `core-web-vitals`, `seo-audit`, `favicon` |
| **3D / Three.js** | `3d-web-experience`, `threejs-fundamentals`, `threejs-loaders`, `threejs-interaction`, `threejs-animation`, `threejs-lighting` |
| **DB, API & Security** | `drizzle-orm-expert`, `database-design`, `api-design-principles`, `auth-implementation-patterns`, `backend-security-coder`, `frontend-security-coder`, `security-audit`, `accidental-data-loss-prevention` |
| **Code Testing & Delivery** | `test-driven-development`, `javascript-testing-patterns`, `verification-before-completion`, `code-review-excellence`, `git-advanced-workflows`, `setup-pre-commit`, `finishing-a-development-branch`, `deploy-to-vercel`, `vercel-optimize`, `telegram-bot-builder` |

---

## 5. Mandatory Worklog Policy (`WORKLOG.md`)

Every completed task, decision, fix, or config update MUST be logged in [`WORKLOG.md`](./WORKLOG.md):
1. **Newest on Top:** Always prepend immediately under `## Log Entries`.
2. **English Only:** Clear, concise engineering English.
3. **Receipt Format:** Include Summary, Changes, Skills Used, Verification commands + exact results, Manual QA Checklist (if UI/3D), and Open Risks / Next Steps.
