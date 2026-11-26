import "dotenv/config";
import { z } from "zod";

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
}).parse(process.env);

export const config = env;
export const twitchConfigStatus = {
  clientIdPresent: Boolean(env.TWITCH_CLIENT_ID),
  clientSecretPresent: Boolean(env.TWITCH_CLIENT_SECRET),
  redirectUriPresent: Boolean(env.TWITCH_REDIRECT_URI)
};
export const twitchConfigured = twitchConfigStatus.clientIdPresent && twitchConfigStatus.clientSecretPresent;
