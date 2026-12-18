export const UNAUTHORIZED_EVENT = "dz-unauthorized";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Fetch wrapper for the Cloudflare Worker API (cookie session + CSRF header on writes). */
export async function api<T = unknown>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, headers, ...rest } = init;
  const method = (rest.method || (json !== undefined ? "POST" : "GET")).toUpperCase();
  const finalHeaders = new Headers(headers);
  if (method !== "GET") finalHeaders.set("X-DZ-Admin", "1");
  if (json !== undefined) finalHeaders.set("Content-Type", "application/json");

  let res: Response;
  try {
    res = await fetch(path, {
      ...rest,
      method,
      headers: finalHeaders,
      credentials: "same-origin",
      body: json !== undefined ? JSON.stringify(json) : rest.body,
    });
  } catch {
    throw new ApiError("Could not reach the server. Check your connection.", 0);
  }

  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    if (res.status === 401 && path !== "/api/login") {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const message =
      (data && typeof data === "object" && "error" in data && String((data as { error: unknown }).error)) ||
      (res.status >= 500 && !isJson
        ? "Worker unreachable on port 8787. Stop and restart `npm run dev`."
        : res.status === 404 && !isJson
          ? "API not found. Run the site with `npm run dev`."
          : `Request failed (${res.status})`);
    throw new ApiError(message, res.status);
  }
  return data as T;
}
