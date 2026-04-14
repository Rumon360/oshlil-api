# Oshlil API

Semantic profanity/toxic content detection for Bangla and English language using vector similarity search.

## Stack

- **API** — Hono on Cloudflare Workers, Upstash Vector, LangChain text splitters
- **Web** — Next.js, Tailwind CSS

## How it works

Splits incoming text into word and semantic chunks, queries an Upstash Vector index for similarity, and flags content above a threshold (`0.86` semantic, `0.95` word-level).

## API

### `POST /`

**Request**

```json
{ "message": "text to check" }
```

**Response (flagged)**

```json
{ "isOshlil": true, "score": 0.94, "flaggedFor": "matched phrase" }
```

**Response (clean)**

```json
{ "isOshlil": false, "score": 0.42 }
```

Limits: max 1000 characters. Content-Type must be `application/json`.

## Setup

```bash
# API
cd api
bun install
bun run wrangler dev

# Web
cd www
npm install
npm run dev
```

## Deploy

```bash
cd api
bun run wrangler deploy
```
