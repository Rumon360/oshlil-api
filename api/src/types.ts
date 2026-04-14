export type Environment = {
  UPSTASH_VECTOR_REST_URL: string;
  UPSTASH_VECTOR_REST_TOKEN: string;
};

export type ModerateResponse =
  | { isOshlil: true; score: number; flaggedFor: string }
  | { isOshlil: false; score: number };

export type HealthResponse = { status: "ok" };
