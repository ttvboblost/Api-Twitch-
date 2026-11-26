import { config } from "./config.js";

const HELIX = "https://api.twitch.tv/helix";
const OAUTH = "https://id.twitch.tv/oauth2";
const SCOPE = "clips:edit";

type Session = { accessToken: string; refreshToken: string; expiresAt: number; userId: string; login?: string };
let session: Session | null = null;

function credentials() {
  if (!config.TWITCH_CLIENT_ID || !config.TWITCH_CLIENT_SECRET) throw new Error("Configure TWITCH_CLIENT_ID e TWITCH_CLIENT_SECRET.");
  return { clientId: config.TWITCH_CLIENT_ID, clientSecret: config.TWITCH_CLIENT_SECRET };
}

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = (body as { message?: string }).message ?? `Twitch HTTP ${response.status}`;
    throw Object.assign(new Error(message), { status: response.status });
  }
  return body as T;
}

export function authorizationUrl(state: string) {
  const { clientId } = credentials();
  const query = new URLSearchParams({
    client_id: clientId, redirect_uri: config.TWITCH_REDIRECT_URI,
    response_type: "code", scope: SCOPE, state
  });
  return `${OAUTH}/authorize?${query.toString()}`;
}

export async function authorize(code: string) {
  const { clientId, clientSecret } = credentials();
  const form = new URLSearchParams({
    client_id: clientId, client_secret: clientSecret, code,
    grant_type: "authorization_code", redirect_uri: config.TWITCH_REDIRECT_URI
  });
  const token = await request<{access_token:string;refresh_token:string;expires_in:number;scope:string[]}>(`${OAUTH}/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form
  });
  if (!token.scope.includes(SCOPE)) throw new Error(`Permissão ${SCOPE} não concedida.`);
  const identity = await request<{user_id:string;login?:string}>(`${OAUTH}/validate`, {
    headers: { Authorization: `OAuth ${token.access_token}` }
  });
  session = {
    accessToken: token.access_token, refreshToken: token.refresh_token,
    expiresAt: Date.now() + token.expires_in * 1000, userId: identity.user_id, login: identity.login
  };
  return { userId: identity.user_id, login: identity.login ?? null };
}

async function validSession(): Promise<Session> {
  if (!session) throw Object.assign(new Error("Twitch não conectada. Abra /auth/twitch."), { status: 401 });
  if (session.expiresAt - Date.now() > 60_000) return session;
  const { clientId, clientSecret } = credentials();
  const form = new URLSearchParams({
    grant_type: "refresh_token", refresh_token: session.refreshToken,
    client_id: clientId, client_secret: clientSecret
  });
  const token = await request<{access_token:string;refresh_token:string;expires_in:number}>(`${OAUTH}/token`, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form
  });
  session = { ...session, accessToken: token.access_token, refreshToken: token.refresh_token, expiresAt: Date.now() + token.expires_in * 1000 };
  return session;
}

export function connectionStatus() {
  return session ? { connected: true, broadcasterId: session.userId, login: session.login ?? null } : { connected: false };
}

export async function createClip(title?: string) {
  const current = await validSession();
  const query = new URLSearchParams({ broadcaster_id: current.userId });
  if (title) query.set("title", title);
  return request<{data:Array<{id:string;edit_url:string}>}>(`${HELIX}/clips?${query}`, {
    method: "POST",
    headers: { "Client-Id": config.TWITCH_CLIENT_ID!, Authorization: `Bearer ${current.accessToken}` }
  });
}

export async function findClip(id: string) {
  const current = await validSession();
  return request<{data:Array<Record<string,unknown>>}>(`${HELIX}/clips?id=${encodeURIComponent(id)}`, {
    headers: { "Client-Id": config.TWITCH_CLIENT_ID!, Authorization: `Bearer ${current.accessToken}` }
  });
}