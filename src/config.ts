import "dotenv/config";
import { z } from "zod";

// Render/Linux trata nomes de variáveis como sensíveis a maiúsculas e espaços.
// Normalizamos apenas os NOMES (nunca os valores) para aceitar variações acidentais.
const normalizedProcessEnv = Object.fromEntries(
  Object.entries(process.env).map(([key, value]) => [key.trim().toUpperCase(), value])
);
const runtimeEnv = {
  ...process.env,
  TWITCH_CLIENT_ID: normalizedProcessEnv.TWITCH_CLIENT_ID ?? normalizedProcessEnv.TWITCH_CLIENTID,
  TWITCH_CLIENT_SECRET: normalizedProcessEnv.TWITCH_CLIENT_SECRET ?? normalizedProcessEnv.TWITCH_CLIENTSECRET,
  TWITCH_REDIRECT_URI: normalizedProcessEnv.TWITCH_REDIRECT_URI
};

const optionalCredential = z.preprocess(
  value => typeof value === "string" && value.trim() === "" ? undefined : value,
  z.string().trim().optional()
);

const env = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL é obrigatório"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET precisa ter pelo menos 32 caracteres"),
  TOKEN_ENCRYPTION_KEY: z.string().min(32, "TOKEN_ENCRYPTION_KEY precisa ter pelo menos 32 caracteres"),
  TWITCH_CLIENT_ID: optionalCredential,
  TWITCH_CLIENT_SECRET: optionalCredential,
  TWITCH_REDIRECT_URI: z.string().trim().url().default("http://localhost:3000/auth/twitch/callback"),
  CORS_ORIGIN: z.string().default("*")
}).parse(runtimeEnv);

export const config = env;
export const twitchConfigStatus = {
  clientIdPresent: Boolean(env.TWITCH_CLIENT_ID),
  clientSecretPresent: Boolean(env.TWITCH_CLIENT_SECRET),
  redirectUriPresent: Boolean(env.TWITCH_REDIRECT_URI),
  clientIdEnvKey: Object.keys(process.env).find(key => ["TWITCH_CLIENT_ID", "TWITCH_CLIENTID"].includes(key.trim().toUpperCase())) ?? null,
  clientSecretEnvKey: Object.keys(process.env).find(key => ["TWITCH_CLIENT_SECRET", "TWITCH_CLIENTSECRET"].includes(key.trim().toUpperCase())) ?? null
};
export const twitchConfigured = twitchConfigStatus.clientIdPresent && twitchConfigStatus.clientSecretPresent;
