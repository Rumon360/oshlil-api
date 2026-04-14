# Oshlil Api

A semantic content moderation API built with [Hono](https://hono.dev/) and deployed on Cloudflare Workers. Uses [Upstash Vector](https://upstash.com/docs/vector/overall/getstarted) to detect offensive content via semantic similarity.

## How it works

Splits incoming text into word-level and semantic chunks, then queries a vector index for similarity. Returns a flag if any chunk exceeds the similarity threshold.

## Endpoints

### `POST /`

**Body:**

```json
{ "message": "your text here" }
```

**Response (flagged):**

```json
{ "isOshlil": true, "score": 0.97, "flaggedFor": "matched phrase" }
```

**Response (clean):**

```json
{ "isOshlil": false, "score": 0.42 }
```

## Setup

1. Install dependencies:

   ```bash
   bun install
   ```

2. Set environment variables in `wrangler.toml`:

   ```
   UPSTASH_VECTOR_REST_URL
   UPSTASH_VECTOR_REST_TOKEN
   ```

3. Seed the vector index:

   ```bash
   npx tsx seed.ts
   ```

4. Run locally:

   ```bash
   bun run wrangler dev
   ```

5. Deploy:
   ```bash
   bun run wrangler deploy
   ```
