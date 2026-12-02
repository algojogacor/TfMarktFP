---
name: turso-cloudinary-patterns
description: Database and media architecture rules for Transfermarkt Flash Peak using Drizzle ORM on Turso (libSQL/SQLite) and Cloudinary for images/short admin clips. Read before writing schema, queries, API routes, or upload handlers.
---

# Turso (Drizzle) & Cloudinary Patterns

Read `docs/ARCHITECTURE.md` before designing or altering tables, migrations, or upload endpoints.

## Database Rules (Turso / libSQL + Drizzle)
1. **Strict Parameterization:** Always use Drizzle query builders or bound parameters. Never interpolate user input into raw SQL.
2. **Atomic Transfers:** Executing a player transfer MUST run inside a single DB transaction: update player's `clubId`/`isFreeAgent`, insert `transfers` ledger record, auto-insert `media_posts` announcement, and insert `audit_logs` entry atomically.
3. **No Base64 Blobs in SQLite:** Never store base64 images or videos in Turso columns. Store only validated Cloudinary URLs (`secure_url`) and `public_id` references so Turso stays fast and within free-tier limits.
4. **Server-Side Auth & Role Guards:** Admin sessions use signed HTTP-only cookies (verified on server via hashed secret/PIN in env vars — NEVER hardcoded in client bundles). Tournament committee actions verify hashed tournament/master codes server-side.
5. **Safe Migrations:** Never drop columns or wipe tables without explicit user confirmation and a documented recovery plan.

## Media Rules (Cloudinary)
1. **Client-Side Image Compression:** Compress user-uploaded avatars and club/sparring logos in-browser (target WebP/JPEG `< 300 KB`) before uploading via signed/validated upload endpoints.
2. **Video Guardrail:** Direct video file upload to Cloudinary is restricted to **Admin only** (short clips with strict size cap); public/general video highlights use validated TikTok/YouTube embed links.
3. **Cleanup:** When replacing or deleting a media asset, record or clean up the orphaned Cloudinary `public_id` cleanly.
