import { Hono } from "hono";
import type { Environment, HealthResponse } from "../types";

const health = new Hono<{ Bindings: Environment }>();

health.get("/", (c) => {
  return c.json<HealthResponse>({ status: "ok" });
});

export default health;
