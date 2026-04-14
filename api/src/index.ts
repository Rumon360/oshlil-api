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
