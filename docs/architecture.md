# Decisions
- Modular monolith (one FastAPI service). Split only when load requires it.
- Deterministic rules produce findings and scores. AI (Phase 4) may extract and explain, never mark anything "verified".
- Weights are heuristic priorities, not fraud probabilities. Each investigation stores its ruleset version.
- Supabase Auth will own identities; `owner_id` holds its user id.
- URL fetching is not built yet. It needs SSRF protection before it ships.

# Not done yet
Migrations (Alembic), auth, rate limiting, Docker, shadcn/ui, router, charts, frontend tests.
