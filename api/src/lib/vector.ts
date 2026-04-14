import { Index } from "@upstash/vector";
import type { Environment } from "../types";

export function createIndex(env: Environment): Index {
  return new Index({
    url: env.UPSTASH_VECTOR_REST_URL,
    token: env.UPSTASH_VECTOR_REST_TOKEN,
    cache: false,
  });
}
