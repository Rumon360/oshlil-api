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
  if (!c.req.header("Content-Type")?.includes("application/json")) {
    return c.json({ error: "JSON body expected" }, 406);
  }

  try {
    const body = await c.req.json();
    const parsed = messageSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return c.json({ error: firstError?.message ?? "Invalid request" }, 400);
    }

    const { UPSTASH_VECTOR_REST_URL, UPSTASH_VECTOR_REST_TOKEN } =
      env<Environment>(c);

    const index = createIndex({
      UPSTASH_VECTOR_REST_URL,
      UPSTASH_VECTOR_REST_TOKEN,
    });

    const filtered = parsed.data.message
      .split(/\s/)
      .filter((word) => !WHITELIST.includes(word.toLowerCase()))
      .join(" ");

    const wordChunks = splitTextIntoWords(filtered);
    const semanticChunks = await splitTextIntoSemantics(filtered);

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
