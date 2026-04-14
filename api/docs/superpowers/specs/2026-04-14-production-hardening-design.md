# Production Hardening Design — oshlil-api

**Date:** 2026-04-14  
**Status:** Approved  
**Scope:** Restructure and harden existing single-file Hono/Cloudflare Workers API without changing functionality

---

## Overview

The oshlil-api is a semantic content moderation API built with Hono on Cloudflare Workers. It uses Upstash Vector to detect offensive content via semantic similarity. Currently all logic lives in a single `index.ts`. This design moves it to a clean module structure and fixes production-readiness issues.

---

## Architecture

```
src/
  index.ts          — app entry, cors middleware, route registration
  types.ts          — Environment type, request/response shapes
  lib/
    vector.ts       — Index singleton factory (initialized once per worker instance)
    splitter.ts     — RecursiveCharacterTextSplitter instance + splitTextIntoWords/Semantics
  routes/
    moderate.ts     — POST / handler (all moderation logic)
    health.ts       — GET /health handler
wrangler.toml       — UPSTASH_VECTOR_REST_URL as var, token moved to secret
package.json        — add dev/deploy/typecheck scripts
```

---

## Components

### `src/types.ts`
- `Environment` type with `UPSTASH_VECTOR_REST_URL` and `UPSTASH_VECTOR_REST_TOKEN`
- `ModerateResponse` type for POST / response shape
- `HealthResponse` type for GET /health response shape

### `src/lib/vector.ts`
- Exports `createIndex(env: Environment): Index` — creates the Upstash Index client
- Called once per request inside the handler (Hono's `env(c)` is only accessible inside handlers, so module-level init is not possible)
- `new Index()` is pure config with no network I/O, so per-request creation is lightweight and correct

### `src/lib/splitter.ts`
- Exports the `semanticSplitter` instance (created once at module level)
- Exports `splitTextIntoWords(text: string): string[]`
- Exports `splitTextIntoSemantics(text: string): Promise<string[]>`

### `src/routes/moderate.ts`
- POST / handler
- Uses Zod to validate request body: `z.object({ message: z.string().min(1).max(1000) })`
- Filters whitelist words before splitting
- Calls `createIndex(env)` to get the vector client
- Returns `ModerateResponse`

### `src/routes/health.ts`
- GET /health handler
- Returns `{ status: "ok" }`

### `src/index.ts`
- Creates Hono app
- Registers `cors()` middleware with explicit `origin` option
- Mounts routes
- Exports default app

---

## Key Changes

### Secrets management
- Remove hardcoded `UPSTASH_VECTOR_REST_TOKEN` from `wrangler.toml`
- Move token to Wrangler secret via `wrangler secret put UPSTASH_VECTOR_REST_TOKEN`
- Keep `UPSTASH_VECTOR_REST_URL` as a `[vars]` entry (not sensitive)

### Index instantiation
- Current code creates `new Index({...})` on every request — wasteful
- Move to `src/lib/vector.ts`, create once and reuse within the request scope
- Cloudflare Workers isolate is long-lived within a single instance; module-level singletons work

### Input validation
- Replace manual `if (!message)` and length checks with Zod
- `z.object({ message: z.string().min(1).max(1000) })`
- Returns structured validation errors on bad input

### CORS
- Replace `app.use(cors())` wildcard with explicit origin config
- Default to `*` with a note to restrict in production if needed — but make it explicit, not implicit

### Null safety
- Remove `!` non-null assertions on `vector.metadata`, `vectorRes[0]`
- Add proper null guards: check `vector` exists before accessing `.metadata`
- Fix `mostOshlilChunk` access which can be undefined

### Scripts
- `"dev": "wrangler dev"`
- `"deploy": "wrangler deploy"`
- `"typecheck": "tsc --noEmit"`

---

## Out of Scope
- Rate limiting
- API key authentication
- Tests
- Changing moderation logic (thresholds, whitelist, scoring)
