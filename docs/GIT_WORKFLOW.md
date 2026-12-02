# Git Workflow & Safe Rollback Playbook

> Every logical milestone must be an atomic, verified commit so Arya can roll back cleanly at any time without losing unrelated work.

---

## 1. Branch Strategy

- `main` — Always buildable, tested, deployable to Vercel.
- Feature branches per vertical slice:
  - `chore/workspace-setup`
  - `feat/core-scaffold-db`
  - `feat/domain-pricing-engine`
  - `feat/players-and-clubs`
  - `feat/transfers-and-media-poster`
  - `feat/3d-character-showcase`
  - `feat/sparring-and-schedules`
  - `feat/tournaments-3mode`
  - `feat/telegram-bot-notifier`

Merge feature branches into `main` only after automated code verification (`typecheck`, `lint`, `test`, `build`) passes cleanly.

---

## 2. Conventional Commit Format

```text
<type>(<scope>): <concise imperative summary>
```

Allowed types:
- `feat`: New user-facing feature or API capability
- `fix`: Bug fix with regression test
- `test`: Adding or updating automated tests
- `refactor`: Behavior-preserving code cleanup or modularization
- `perf`: Measurable performance improvement (3D, DB query, bundle)
- `docs`: Documentation (`AGENTS.md`, `WORKLOG.md`, `docs/*`)
- `chore`: Tooling, dependencies, pre-commit hooks, config

Examples:
- `feat(domain): implement Aturan A-E pricing and split calculator with tests`
- `feat(3d): add lazy-loaded 360 character inspector with 2D fallback`
- `fix(tournaments): handle odd team BYE assignment in knockout round 1`

---

## 3. Pre-Commit Guardrails (To Wire on App Scaffold)

Once `package.json` is initialized, configure Husky + `lint-staged` (using `.agents/skills/setup-pre-commit/SKILL.md`) so every commit runs:
1. ESLint / Prettier on staged files
2. `npm run typecheck`
3. Fast unit test suite (`npm test`)

---

## 4. Safe Rollback Commands

- **Undo last commit safely (keeps history clean on shared branches):**
  `git revert <commit-hash>`
- **Inspect recent checkpoints:**
  `git log --oneline -n 15`
- **Compare changes before committing:**
  `git diff --stat`
- **Never run** `git push --force` or `git reset --hard` without explicit confirmation from Arya.
