import crypto from "node:crypto";
import path from "node:path";
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import { z } from "zod";
import { config, twitchConfigured } from "./config.js";
import { authorizationUrl, authorize, connectionStatus, createClip, findClip } from "./twitch.js";

const app = express();
app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGIN === "*" ? true : config.CORS_ORIGIN.split(",").map(v => v.trim()) }));
app.use(express.json({ limit: "24kb" }));
app.use(express.static(path.resolve("public")));
const states = new Map<string, number>();

function apiKey(req: Request, res: Response, next: NextFunction) {
  const value = req.header("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const expected = config.API_KEY;
  const a = Buffer.from(value), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: "unauthorized" });
  next();
}

app.get("/", (_req, res) => res.sendFile(path.resolve("public/index.html")));
app.get("/health", (_req, res) => res.json({ status: "ok", time: new Date().toISOString() }));
app.get("/docs", (_req, res) => res.type("text").send([
  "GET /health", "GET /auth/twitch", "GET /auth/twitch/callback",
  "GET /api/auth/status (Bearer API_KEY)", "POST /api/clips (Bearer API_KEY; { hasDelay? })",
  "GET /api/clips/:id (Bearer API_KEY)", "",
  "POST /api/clips cria um clip da transmissão ao vivo da conta autorizada.",
  "A Twitch processa clips de forma assíncrona; consulte GET /api/clips/:id."
].join("\n")));

app.get("/auth/twitch", (_req, res, next) => {
  try {
    if (!twitchConfigured) return res.status(503).json({ error: "twitch_not_configured", message: "Configure as credenciais Twitch no ambiente." });
    const state = crypto.randomBytes(32).toString("hex");
    states.set(state, Date.now() + 600_000);
    res.redirect(authorizationUrl(state));
  } catch (e) { next(e); }
});

app.get("/auth/twitch/callback", async (req, res, next) => {
  try {
    if (req.query.error) return res.status(400).json({ error: "authorization_denied", detail: req.query.error_description ?? req.query.error });
    const state = String(req.query.state ?? "");
    const expiry = states.get(state);
    states.delete(state);
    for (const [key, time] of states) if (time < Date.now()) states.delete(key);
    if (!expiry || expiry < Date.now()) return res.status(400).json({ error: "invalid_state", message: "OAuth state ausente, inválido ou expirado." });
    const code = String(req.query.code ?? "");
    if (!code) return res.status(400).json({ error: "missing_code" });
    const user = await authorize(code);
    res.json({ connected: true, user, message: "Twitch conectada." });
  } catch (e) { next(e); }
});

app.get("/api/auth/status", apiKey, (_req, res) => res.json(connectionStatus()));
const schema = z.object({ hasDelay: z.boolean().optional() }).strict();

app.post("/api/clips", apiKey, async (req, res, next) => {
  try {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) return res.status(400).json({ error: "validation_error", details: parsed.error.flatten() });
    const result = await createClip(parsed.data.hasDelay ?? false);
    return res.status(202).json({ status: "processing", clip: result.data[0] ?? null, message: "A Twitch está processando o clip. Use o ID retornado para consultar." });
  } catch (e) { next(e); }
});

app.get("/api/clips/:id", apiKey, async (req, res, next) => {
  try {
    const result = await findClip(req.params.id);
    return res.json({ ready: result.data.length > 0, clips: result.data });
  } catch (e) { next(e); }
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const err = error as { message?: string; status?: number };
  res.status(err.status && err.status >= 400 && err.status < 600 ? err.status : 500).json({ error: "request_failed", message: err.message ?? "Erro interno." });
});

app.listen(config.PORT, config.HOST, () => console.log(`API Twitch Clips em http://${config.HOST}:${config.PORT}`));