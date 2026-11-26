import "dotenv/config";
import { z } from "zod";

const env = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  HOST: z.string().default("0.0.0.0"),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  TWITCH_CLIENT_ID: z.string().optional(),
  TWITCH_CLIENT_SECRET: z.string().optional(),
  TWITCH_REDIRECT_URI: z.string().url().default("http://localhost:3000/auth/twitch/callback"),
  API_KEY: z.string().min(24).default("replace-with-a-long-random-secret-at-least-24-characters"),
  CORS_ORIGIN: z.string().default("*")
}).parse(process.env);

export const config = env;
export const twitchConfigured = Boolean(env.TWITCH_CLIENT_ID && env.TWITCH_CLIENT_SECRET);