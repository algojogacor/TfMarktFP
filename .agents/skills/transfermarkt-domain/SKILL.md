---
name: transfermarkt-domain
description: Authoritative business rules for Transfermarkt Flash Peak (Aturan A-E pricing formulas, 72/22/6 and 77/23 transfer splits, 12 game characters, multi-positions, sparring board, 3-mode tournament engine, and admin open/close schedules). Read before implementing or testing any domain calculation or workflow.
---

# Transfermarkt Flash Peak Domain Rules

Read `docs/DOMAIN_RULES.md` as the Single Source of Truth before touching any pricing, transfer, sparring, schedule, or tournament code.

## Mandatory Engineering Constraints
1. **Pure Domain Functions First:** All pricing (`tierOf`, `marketValue`, `achievementBonus`, `transferValue`, `transferSplit`), schedule checks (`isFeatureOpen`), and tournament calculations (standings, round-robin generator, knockout bracket progression, RR-KO group-to-semifinal seeding) MUST live as pure TypeScript functions under `src/lib/domain/` with zero React/DOM/DB imports.
2. **Server-Side Authority:** Never trust client-computed transfer values, splits, or admin/committee permissions. Recompute and validate all values on the server before writing to Turso.
3. **100% Formula Parity with Tests:** Every formula in `docs/DOMAIN_RULES.md` (including the official LEOZEO GAMING club and free-agent reference examples) MUST be locked with deterministic Vitest unit tests before shipping.
4. **No Silent Fallbacks:** Ratings outside `5.9–9.9` or invalid contact digits (`10–15` digits when provided) must fail validation explicitly via Zod, never silently default to `0` or coerce corrupt data.
