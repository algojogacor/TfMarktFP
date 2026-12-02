---
name: manual-qa-checklist
description: Mandatory QA split policy for Transfermarkt Flash Peak. Agents run all non-visual code tests automatically, and generate a structured manual browser/visual QA checklist for the developer (Arya) instead of running Playwright/browser visual automation.
---

# Manual Browser & Visual QA Checklist Policy

## Strict Division of QA Responsibility
1. **Agent Owns All Non-Visual Verification (Automated by Code):**
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (ESLint)
   - `npm test` (Vitest unit tests for domain formulas, schedules, tournament engine, Zod schemas, and API route handlers)
   - `npm run build` (Next.js production build check)
2. **Developer (Arya) Owns Browser & Visual QA:**
   - Do **NOT** launch automated Playwright/browser testing sessions to visually judge layouts, 3D rendering, or UI flows unless Arya explicitly overrides this rule for a specific task.
   - Instead, after completing any UI, 3D, or user-facing feature, ALWAYS deliver a concise, concrete **Manual QA Checklist** following `docs/QA_CHECKLIST_TEMPLATE.md`.

## Checklist Requirements
Every manual checklist presented to Arya MUST include:
- Exact local URL/route to open (e.g. `http://localhost:3000/players`)
- Step-by-step interactive actions to try (desktop + mobile viewport)
- Expected visual/behavioral outcome for each check (including loading, empty, error, and 2D/3D fallback states)
- Any specific edge cases or mobile/in-app browser behaviors to watch for
