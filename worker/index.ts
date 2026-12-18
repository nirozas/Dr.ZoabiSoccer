/**
 * Dr.Zoabi Cloudflare Worker
 *  - Static site is served by Workers Assets (see wrangler.jsonc)
 *  - This Worker only runs first for /api/* and /media/*
 *  - Storage: a single R2 bucket (binding MEDIA)
 *      site/content.json            live site content
 *      site/history/<ts>.json       previous versions (last 25)
 *      media/<file>                 uploaded images / GIFs / videos
 *  - Auth: ADMIN_PASSWORD secret, HMAC signed HttpOnly cookie
 */

interface R2ObjectLike {
  key: string;
  size: number;
  etag: string;
  httpEtag: string;
  uploaded: Date;
  httpMetadata?: { contentType?: string };
  range?: { offset?: number; length?: number; suffix?: number };
  body?: ReadableStream;
  writeHttpMetadata(headers: Headers): void;
  text(): Promise<string>;
}

interface R2BucketLike {
  get(key: string, options?: Record<string, unknown>): Promise<R2ObjectLike | null>;
  put(
    key: string,
    value: ReadableStream | string | ArrayBuffer | null,
    options?: Record<string, unknown>,
  ): Promise<R2ObjectLike>;
  delete(keys: string | string[]): Promise<void>;
  list(options?: Record<string, unknown>): Promise<{
    objects: R2ObjectLike[];
    truncated: boolean;
    cursor?: string;
  }>;
}

export interface Env {
  MEDIA: R2BucketLike;
  ADMIN_PASSWORD?: string;
  ADMIN_EMAIL?: string;
  SESSION_SECRET?: string;
}

const CONTENT_KEY = "site/content.json";
const HISTORY_PREFIX = "site/history/";
const MEDIA_PREFIX = "media/";
const MAX_HISTORY = 25;
const MAX_CONTENT_BYTES = 2 * 1024 * 1024;
const MAX_MEDIA_BYTES = 95 * 1024 * 1024;
const COOKIE_NAME = "dz_session";
const DEFAULT_EMAIL = "hamoody.2001@gmail.com";

const MIME_TO_EXT: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const REQUIRED_SECTIONS = [
  "seo",
  "header",
  "hero",
  "about",
  "coachCard",
  "players",
  "services",
  "gallery",
  "analysis",
  "testimonials",
  "contact",
  "footer",
];

function json(data: unknown, status = 200, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extra,
    },
  });
}

const enc = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmac(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toHex(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function sessionSecret(env: Env): string {
  return env.SESSION_SECRET || `session:${env.ADMIN_PASSWORD ?? ""}`;
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=");
  }
  return null;
}

async function issueSession(env: Env, ttlSeconds: number): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const sig = await hmac(sessionSecret(env), `v1.${exp}`);
  return `${exp}.${sig}`;
}

async function isAuthed(request: Request, env: Env): Promise<boolean> {
  if (!env.ADMIN_PASSWORD) return false;
  const token = readCookie(request, COOKIE_NAME);
  if (!token) return false;
  const [expRaw, sig] = token.split(".");
  const exp = Number(expRaw);
  if (!exp || !sig || exp < Math.floor(Date.now() / 1000)) return false;
  const expected = await hmac(sessionSecret(env), `v1.${exp}`);
  return safeEqual(sig, expected);
}

function cookieHeader(request: Request, value: string, maxAge: number | null): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const age = maxAge === null ? "" : `; Max-Age=${maxAge}`;
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Strict${secure}${age}`;
}

function slugify(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "media"
  );
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  if (!env.ADMIN_PASSWORD) {
    return json(
      { ok: false, error: "ADMIN_PASSWORD secret is not configured on the Worker." },
      503,
    );
  }
  let body: { email?: string; password?: string; remember?: boolean } = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request." }, 400);
  }
  const email = (env.ADMIN_EMAIL || DEFAULT_EMAIL).trim().toLowerCase();
  const emailOk = safeEqual((body.email || "").trim().toLowerCase(), email);
  const passOk = safeEqual(
    await hmac("pw", body.password || ""),
    await hmac("pw", env.ADMIN_PASSWORD),
  );
  if (!emailOk || !passOk) {
    await new Promise((r) => setTimeout(r, 700));
    return json({ ok: false, error: "Invalid username or password." }, 401);
  }
  const ttl = body.remember === false ? 60 * 60 * 12 : 60 * 60 * 24 * 30;
  const token = await issueSession(env, ttl);
  return json({ ok: true, email }, 200, {
    "Set-Cookie": cookieHeader(request, token, body.remember === false ? null : ttl),
  });
}

function validateContent(value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return "Content must be a JSON object.";
  }
  const obj = value as Record<string, unknown>;
  for (const key of REQUIRED_SECTIONS) {
    if (!obj[key] || typeof obj[key] !== "object") return `Missing section: ${key}`;
  }
  return null;
}

async function pruneHistory(env: Env) {
  const listed = await env.MEDIA.list({ prefix: HISTORY_PREFIX });
  const keys = listed.objects.map((o) => o.key).sort();
  const extra = keys.slice(0, Math.max(0, keys.length - MAX_HISTORY));
  if (extra.length) await env.MEDIA.delete(extra);
}

async function handleApi(request: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/session" && method === "GET") {
    const authed = await isAuthed(request, env);
    return json({
      authenticated: authed,
      email: authed ? env.ADMIN_EMAIL || DEFAULT_EMAIL : null,
      configured: Boolean(env.ADMIN_PASSWORD),
    });
  }

  if (path === "/api/content" && method === "GET") {
    const obj = await env.MEDIA.get(CONTENT_KEY);
    if (!obj) return json({ content: null }, 200, { "Cache-Control": "no-cache" });
    const etag = obj.httpEtag;
    if (request.headers.get("If-None-Match") === etag) {
      return new Response(null, { status: 304, headers: { ETag: etag } });
    }
    const content = JSON.parse(await obj.text());
    return json({ content, updatedAt: obj.uploaded.toISOString() }, 200, {
      "Cache-Control": "no-cache",
      ETag: etag,
    });
  }

  if (path === "/api/login" && method === "POST") return handleLogin(request, env);

  // ---- Everything below requires an authenticated admin ----
  if (!(await isAuthed(request, env))) return json({ ok: false, error: "Unauthorized" }, 401);

  if (method !== "GET" && request.headers.get("X-DZ-Admin") !== "1") {
    return json({ ok: false, error: "Missing CSRF header." }, 403);
  }

  if (path === "/api/logout" && method === "POST") {
    return json({ ok: true }, 200, { "Set-Cookie": cookieHeader(request, "", 0) });
  }

  if (path === "/api/content" && method === "PUT") {
    const raw = await request.text();
    if (raw.length > MAX_CONTENT_BYTES) return json({ ok: false, error: "Content too large." }, 413);
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return json({ ok: false, error: "Invalid JSON." }, 400);
    }
    const problem = validateContent(parsed);
    if (problem) return json({ ok: false, error: problem }, 400);

    const previous = await env.MEDIA.get(CONTENT_KEY);
    if (previous) {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      await env.MEDIA.put(`${HISTORY_PREFIX}${stamp}.json`, await previous.text(), {
        httpMetadata: { contentType: "application/json" },
      });
      await pruneHistory(env);
    }
    await env.MEDIA.put(CONTENT_KEY, raw, {
      httpMetadata: { contentType: "application/json" },
    });
    return json({ ok: true, savedAt: new Date().toISOString() });
  }

  if (path === "/api/history" && method === "GET") {
    const listed = await env.MEDIA.list({ prefix: HISTORY_PREFIX });
    const items = listed.objects
      .map((o) => ({ key: o.key, size: o.size, savedAt: o.uploaded.toISOString() }))
      .sort((a, b) => (a.key < b.key ? 1 : -1));
    return json({ items });
  }

  if (path === "/api/history/restore" && method === "POST") {
    const { key } = (await request.json()) as { key?: string };
    if (!key || !key.startsWith(HISTORY_PREFIX)) return json({ ok: false, error: "Bad key." }, 400);
    const version = await env.MEDIA.get(key);
    if (!version) return json({ ok: false, error: "Version not found." }, 404);
    const raw = await version.text();
    const current = await env.MEDIA.get(CONTENT_KEY);
    if (current) {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      await env.MEDIA.put(`${HISTORY_PREFIX}${stamp}.json`, await current.text(), {
        httpMetadata: { contentType: "application/json" },
      });
      await pruneHistory(env);
    }
    await env.MEDIA.put(CONTENT_KEY, raw, { httpMetadata: { contentType: "application/json" } });
    return json({ ok: true, content: JSON.parse(raw) });
  }

  if (path === "/api/media" && method === "GET") {
    const cursor = url.searchParams.get("cursor") || undefined;
    const listed = await env.MEDIA.list({
      prefix: MEDIA_PREFIX,
      cursor,
      limit: 100,
      include: ["httpMetadata"],
    });
    const items = listed.objects
      .map((o) => ({
        key: o.key,
        url: `/${o.key}`,
        size: o.size,
        type: o.httpMetadata?.contentType || "",
        uploaded: o.uploaded.toISOString(),
      }))
      .sort((a, b) => (a.uploaded < b.uploaded ? 1 : -1));
    return json({ items, cursor: listed.truncated ? listed.cursor : null });
  }

  if (path === "/api/media" && method === "POST") {
    const type = (request.headers.get("Content-Type") || "").split(";")[0].trim().toLowerCase();
    const ext = MIME_TO_EXT[type];
    if (!ext) return json({ ok: false, error: `Unsupported file type: ${type || "unknown"}` }, 415);
    const length = Number(request.headers.get("Content-Length") || 0);
    if (!length || !request.body) return json({ ok: false, error: "Empty upload." }, 400);
    if (length > MAX_MEDIA_BYTES) {
      return json({ ok: false, error: "File is larger than 95 MB." }, 413);
    }
    const slug = slugify(url.searchParams.get("name") || "media");
    const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
    const key = `${MEDIA_PREFIX}${slug}-${rand}.${ext}`;
    await env.MEDIA.put(key, request.body, { httpMetadata: { contentType: type } });
    return json({ ok: true, key, url: `/${key}`, size: length, type });
  }

  if (path === "/api/media" && method === "DELETE") {
    const key = url.searchParams.get("key") || "";
    if (!key.startsWith(MEDIA_PREFIX) || key.includes("..")) {
      return json({ ok: false, error: "Bad key." }, 400);
    }
    await env.MEDIA.delete(key);
    return json({ ok: true });
  }

  return json({ ok: false, error: "Not found" }, 404);
}

async function handleMedia(request: Request, env: Env, url: URL): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405 });
  }
  const key = decodeURIComponent(url.pathname.slice(1));
  if (!key.startsWith(MEDIA_PREFIX) || key.includes("..")) {
    return new Response("Not found", { status: 404 });
  }
  const hasRange = request.headers.has("Range");
  const object = await env.MEDIA.get(key, {
    range: hasRange ? request.headers : undefined,
    onlyIf: request.headers,
  });
  if (!object) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Cache-Control", "public, max-age=31536000, immutable");
  headers.set("Accept-Ranges", "bytes");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; sandbox");

  if (!object.body) return new Response(null, { status: 304, headers });

  let status = 200;
  if (hasRange && object.range) {
    const r = object.range;
    const offset = r.offset ?? (r.suffix !== undefined ? object.size - r.suffix : 0);
    const length = r.length ?? (r.suffix !== undefined ? r.suffix : object.size - offset);
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    headers.set("Content-Length", String(length));
    status = 206;
  } else {
    headers.set("Content-Length", String(object.size));
  }
  return new Response(request.method === "HEAD" ? null : object.body, { status, headers });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await handleApi(request, env, url);
      if (url.pathname.startsWith("/media/")) return await handleMedia(request, env, url);
    } catch (err) {
      console.error(err);
      return json({ ok: false, error: "Server error." }, 500);
    }
    return new Response("Not found", { status: 404 });
  },
};
