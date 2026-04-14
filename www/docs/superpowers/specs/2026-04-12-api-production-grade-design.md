# API Production Grade — Design Spec

**Date:** 2026-04-12  
**Scope:** `api/` (Hono + Cloudflare Workers)  
**Approach:** Option A — Minimal hardening

---

## Problem

Three concrete production blockers exist in the current API:

1. `UPSTASH_VECTOR_REST_TOKEN` is committed in plaintext in `wrangler.toml`
2. No rate limiting — any IP can make unlimited requests
3. `new Index({...})` is reconstructed on every request

---

## Changes

### 1. Secret Management

**File:** `api/wrangler.toml`

- Remove `UPSTASH_VECTOR_REST_TOKEN` from `[vars]`
- Keep `UPSTASH_VECTOR_REST_URL` in `[vars]` (not sensitive)
- Token is stored via `wrangler secret put UPSTASH_VECTOR_REST_TOKEN`

**File:** `api/index.ts`

- Extend `Environment` type with `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (for rate limiter)

### 2. Rate Limiting

**Package:** `@upstash/ratelimit` + `@upstash/redis`

- Identifier: `CF-Connecting-IP` header, fallback `"anonymous"`
- Algorithm: fixed window — 10 requests per 86400 seconds (1 day)
- Placement: first check inside `POST /` handler, before any processing
- Response on exceeded: `429` with `{ error: "Rate limit exceeded" }`
- `Ratelimit` and `Redis` clients instantiated at module scope (lazy init on first request)

### 3. Index Client Caching

**File:** `api/index.ts`

- Move `new Index({...})` outside the request handler to module scope
- Use lazy initialization: clients are created once on first request using `env` values, then reused across requests in the same isolate

---

## Architecture

```
POST /
  │
  ├─ [1] Check Content-Type → 406 if not JSON
  ├─ [2] Rate limit check (IP-based) → 429 if exceeded   ← NEW
  ├─ [3] Parse + validate body → 400 / 413
  ├─ [4] Strip whitelist words
  ├─ [5] Split into word + semantic chunks
  ├─ [6] Query Upstash Vector (reused client)             ← CHANGED
  └─ [7] Return verdict
```

---

## Environment Variables

| Variable | Storage | Sensitive |
|---|---|---|
| `UPSTASH_VECTOR_REST_URL` | `wrangler.toml` `[vars]` | No |
| `UPSTASH_VECTOR_REST_TOKEN` | Cloudflare Worker secret | **Yes** |
| `UPSTASH_REDIS_REST_URL` | `wrangler.toml` `[vars]` | No |
| `UPSTASH_REDIS_REST_TOKEN` | Cloudflare Worker secret | **Yes** |

---

## Files Changed

- `api/index.ts` — rate limiting, lazy client init
- `api/wrangler.toml` — remove token, add Redis URL var
- `api/package.json` — add `@upstash/ratelimit`, `@upstash/redis`

---

## Out of Scope

- Auth / API keys (public API)
- Structured logging / request IDs
- Input Unicode normalization
- Rate limit headers (`X-RateLimit-Remaining`)
- Frontend (`www/`)
