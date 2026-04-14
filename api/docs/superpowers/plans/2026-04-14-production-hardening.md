# Production Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restructure the single-file oshlil-api into a clean module layout and fix all production-readiness issues without changing moderation functionality.

**Architecture:** Move source into `src/` with dedicated files for types, vector client factory, text splitting utilities, and route handlers. Fix secrets leak in wrangler.toml, replace manual validation with Zod, add health endpoint, and update tsconfig for bundler mode.

**Tech Stack:** Hono, Cloudflare Workers, Wrangler, Upstash Vector, LangChain TextSplitters, Zod, TypeScript

---

## File Map

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `src/types.ts` | Environment bindings, response shape types |
| Create | `src/lib/splitter.ts` | Splitter instance + word/semantic split functions |
| Create | `src/lib/vector.ts` | `createIndex` factory |
| Create | `src/routes/health.ts` | `GET /health` handler |
| Create | `src/routes/moderate.ts` | `POST /` handler with Zod validation |
| Create | `src/index.ts` | App entry, CORS middleware, route registration |
| Modify | `wrangler.toml` | Add `main`, remove token, keep URL |
| Modify | `package.json` | Add dev/deploy/typecheck scripts |
| Modify | `tsconfig.json` | Switch to bundler moduleResolution |
| Delete | `index.ts` | Replaced by `src/index.ts` |

---

### Task 1: Update tsconfig.json for Wrangler bundler mode

`"module": "nodenext"` requires explicit `.js` extensions on all imports, which conflicts with how Wrangler/esbuild resolves modules. Switch to `Bundler` moduleResolution.

**Files:**
- Modify: `tsconfig.json`

- [ ] **Step 1: Replace tsconfig.json**

```json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "target": "ES2022",
    "sourceMap": true,
    "declaration": true,
    "declarationMap": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "strict": true,
    "jsx": "react-jsx",
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "noUncheckedSideEffectImports": true,
    "moduleDetection": "force",
    "skipLibCheck": true,
    "types": ["node"]
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add tsconfig.json
git commit -m "chore: switch tsconfig to bundler moduleResolution"
```

---

### Task 2: Create src/types.ts

Shared types consumed by route handlers and lib modules.

**Files:**
- Create: `src/types.ts`

- [ ] **Step 1: Create the file**

```typescript
export type Environment = {
  UPSTASH_VECTOR_REST_URL: string;
  UPSTASH_VECTOR_REST_TOKEN: string;
};

export type ModerateResponse =
  | { isOshlil: true; score: number; flaggedFor: string }
  | { isOshlil: false; score: number };

export type HealthResponse = { status: "ok" };
```

- [ ] **Step 2: Commit**

```bash
git add src/types.ts
git commit -m "feat: add shared types"
```

---

### Task 3: Create src/lib/splitter.ts

Extracts the `RecursiveCharacterTextSplitter` instance and helper functions out of the route handler. The splitter instance is created once at module level.

**Files:**
- Create: `src/lib/splitter.ts`

- [ ] **Step 1: Create the file**

```typescript
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const semanticSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 25,
  separators: [" "],
  chunkOverlap: 12,
});

export function splitTextIntoWords(text: string): string[] {
  return text.split(/\s/);
}

export async function splitTextIntoSemantics(text: string): Promise<string[]> {
  if (text.split(/\s/).length === 1) return [];
  const documents = await semanticSplitter.createDocuments([text]);
  return documents.map((chunk) => chunk.pageContent);
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/splitter.ts
git commit -m "feat: extract text splitting into lib/splitter"
```

---

### Task 4: Create src/lib/vector.ts

Factory function for the Upstash `Index` client. `new Index()` is pure config (no network I/O), so creating it per request is lightweight. This isolates the Upstash dependency to one place.

**Files:**
- Create: `src/lib/vector.ts`

- [ ] **Step 1: Create the file**

```typescript
import { Index } from "@upstash/vector";
import type { Environment } from "../types";

export function createIndex(env: Environment): Index {
  return new Index({
    url: env.UPSTASH_VECTOR_REST_URL,
    token: env.UPSTASH_VECTOR_REST_TOKEN,
    cache: false,
  });
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/vector.ts
git commit -m "feat: extract vector client factory into lib/vector"
```

---

### Task 5: Create src/routes/health.ts

Simple liveness endpoint. Returns `{ status: "ok" }`. Used by uptime monitors and load balancers.

**Files:**
- Create: `src/routes/health.ts`

- [ ] **Step 1: Create the file**

```typescript
import { Hono } from "hono";
import type { Environment } from "../types";
import type { HealthResponse } from "../types";

const health = new Hono<{ Bindings: Environment }>();

health.get("/", (c) => {
  return c.json<HealthResponse>({ status: "ok" });
});

export default health;
```

- [ ] **Step 2: Commit**

```bash
git add src/routes/health.ts
git commit -m "feat: add GET /health endpoint"
```

---

### Task 6: Create src/routes/moderate.ts

The core moderation handler. Key changes from original:
- Zod replaces manual `if (!message)` / length checks
- Null guards replace `!` assertions (required by `noUncheckedIndexedAccess`)
- `reduce` replaces `.sort()[0]` for finding max score (O(n) vs O(n log n))
- `createIndex` called with env vars extracted via `hono/adapter`

**Files:**
- Create: `src/routes/moderate.ts`

- [ ] **Step 1: Create the file**

```typescript
import { Hono } from "hono";
import { env } from "hono/adapter";
import { z } from "zod";
import { createIndex } from "../lib/vector";
import { splitTextIntoWords, splitTextIntoSemantics } from "../lib/splitter";
import type { Environment, ModerateResponse } from "../types";

const moderate = new Hono<{ Bindings: Environment }>();

const WHITELIST = ["swear"];
const OSHLIL_THRESHOLD = 0.86;

const messageSchema = z.object({
  message: z.string().min(1).max(1000),
});

moderate.post("/", async (c) => {
  if (c.req.header("Content-Type") !== "application/json") {
    return c.json({ error: "JSON body expected" }, 406);
  }

  try {
    const body = await c.req.json();
    const parsed = messageSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.errors[0];
      return c.json(
        { error: firstError?.message ?? "Invalid request" },
        400
      );
    }

    const { UPSTASH_VECTOR_REST_URL, UPSTASH_VECTOR_REST_TOKEN } =
      env<Environment>(c);

    const index = createIndex({ UPSTASH_VECTOR_REST_URL, UPSTASH_VECTOR_REST_TOKEN });

    const filtered = parsed.data.message
      .split(/\s/)
      .filter((word) => !WHITELIST.includes(word.toLowerCase()))
      .join(" ");

    const [semanticChunks, wordChunks] = await Promise.all([
      splitTextIntoSemantics(filtered),
      Promise.resolve(splitTextIntoWords(filtered)),
    ]);

    const flaggedFor = new Set<{ score: number; text: string }>();

    const vectorRes = await Promise.all([
      ...wordChunks.map(async (wordChunk) => {
        const [vector] = await index.query({
          topK: 1,
          data: wordChunk,
          includeMetadata: true,
        });

        if (vector && vector.score > 0.95 && vector.metadata) {
          flaggedFor.add({
            text: vector.metadata["text"] as string,
            score: vector.score,
          });
        }

        return { score: 0 };
      }),
      ...semanticChunks.map(async (semanticChunk) => {
        const [vector] = await index.query({
          topK: 1,
          data: semanticChunk,
          includeMetadata: true,
        });

        if (vector && vector.score > OSHLIL_THRESHOLD && vector.metadata) {
          flaggedFor.add({
            text: vector.metadata["text"] as string,
            score: vector.score,
          });
        }

        return { score: vector?.score ?? 0 };
      }),
    ]);

    if (flaggedFor.size > 0) {
      const sorted = Array.from(flaggedFor).sort((a, b) => b.score - a.score);
      const top = sorted[0];

      if (!top) {
        return c.json<ModerateResponse>({ isOshlil: false, score: 0 });
      }

      return c.json<ModerateResponse>({
        isOshlil: true,
        score: top.score,
        flaggedFor: top.text,
      });
    }

    const highestScore = vectorRes.reduce(
      (max, v) => (v.score > max ? v.score : max),
      0
    );

    return c.json<ModerateResponse>({ isOshlil: false, score: highestScore });
  } catch (error) {
    console.error(error);
    return c.json({ error: "Something went wrong" }, 500);
  }
});

export default moderate;
```

- [ ] **Step 2: Commit**

```bash
git add src/routes/moderate.ts
git commit -m "feat: extract moderation route with Zod validation and null safety"
```

---

### Task 7: Create src/index.ts

App entry point. Registers CORS middleware with explicit `origin` option and mounts both routes.

**Files:**
- Create: `src/index.ts`

- [ ] **Step 1: Create the file**

```typescript
import { Hono } from "hono";
import { cors } from "hono/cors";
import type { Environment } from "./types";
import moderate from "./routes/moderate";
import health from "./routes/health";

const app = new Hono<{ Bindings: Environment }>();

app.use(cors({ origin: "*" }));

app.route("/", moderate);
app.route("/health", health);

export default app;
```

- [ ] **Step 2: Commit**

```bash
git add src/index.ts
git commit -m "feat: add app entry point with cors and route registration"
```

---

### Task 8: Update wrangler.toml

Add `main` pointing to `src/index.ts`. Remove the hardcoded `UPSTASH_VECTOR_REST_TOKEN` — it's a real secret that must not live in a committed file. Keep the URL as a var (not sensitive).

**Files:**
- Modify: `wrangler.toml`

- [ ] **Step 1: Replace wrangler.toml content**

```toml
name = "oshlil-api"
main = "src/index.ts"
compatibility_date = "2025-04-11"

[vars]
UPSTASH_VECTOR_REST_URL = "https://glowing-robin-41702-eu1-vector.upstash.io"

# UPSTASH_VECTOR_REST_TOKEN is set as a secret:
# wrangler secret put UPSTASH_VECTOR_REST_TOKEN
```

- [ ] **Step 2: Commit**

```bash
git add wrangler.toml
git commit -m "security: remove secret token from wrangler.toml, add main entry"
```

> **Note:** Before deploying, run `wrangler secret put UPSTASH_VECTOR_REST_TOKEN` and paste the token value. For local dev, keep the token in `.env` (already gitignored).

---

### Task 9: Update package.json scripts and add zod as explicit dependency

`zod` is currently only a transitive dependency. Since we import it in Worker source, it must be listed explicitly. Also add `dev`, `deploy`, and `typecheck` scripts.

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Add zod as explicit dependency**

```bash
bun add zod
```

Expected: `package.json` now lists `zod` under `dependencies` and `bun.lock` is updated.

- [ ] **Step 2: Update scripts section in package.json**

Replace the existing `"scripts"` block:

```json
"scripts": {
  "dev": "wrangler dev",
  "deploy": "wrangler deploy",
  "typecheck": "tsc --noEmit"
},
```

- [ ] **Step 3: Commit**

```bash
git add package.json bun.lock
git commit -m "chore: add dev/deploy/typecheck scripts, add zod as explicit dependency"
```

---

### Task 10: Delete root index.ts and verify build

Remove the old entry point, run typecheck, and verify wrangler can build.

**Files:**
- Delete: `index.ts`

- [ ] **Step 1: Delete the old entry point**

```bash
rm index.ts
```

- [ ] **Step 2: Run typecheck**

```bash
npx tsc --noEmit
```

Expected: no errors. If you see errors about missing types or wrong module paths, verify import paths in `src/` files do not have `.js` extensions and that `tsconfig.json` has `"moduleResolution": "Bundler"`.

- [ ] **Step 3: Verify wrangler can build**

```bash
npx wrangler dev --dry-run
```

Expected: build succeeds with no errors. You should see output like:
```
✓ Building...
✓ Built oshlil-api
```

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "chore: remove root index.ts, migrate to src/ structure"
```
