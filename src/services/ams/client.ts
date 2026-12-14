import "server-only";

/** Keys a store uses to talk to its AMS backend. */
export interface AmsCredentials {
  /** e.g. "https://software.akaarserver.xyz/api/v5" (no trailing slash needed) */
  baseUrl: string;
  publicKey: string;
  /** Only needed for private endpoints (orders, payments, ...) */
  privateKey?: string;
}

export interface AmsRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Sends the AmsPrivateKey header. Never use from client-facing code paths. */
  usePrivateKey?: boolean;
  /** Content language, e.g. "en" or "bn" */
  lang?: string;
  timeoutMs?: number;
}

export class AmsError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "AmsError";
  }
}

/**
 * Calls an AMS endpoint and returns the parsed JSON body.
 * AMS responses have the shape `{ data, ... }`.
 */
export async function amsFetch<T = unknown>(
  creds: AmsCredentials,
  path: string,
  { method = "GET", body, usePrivateKey, lang, timeoutMs = 15_000 }: AmsRequestOptions = {},
): Promise<T> {
  const url = `${creds.baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
    AmsPublicKey: creds.publicKey,
  };
  if (lang) headers.lang = lang;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (usePrivateKey) {
    if (!creds.privateKey) throw new AmsError("AMS private key is not set");
    headers.AmsPrivateKey = creds.privateKey;
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch (err) {
    const reason = err instanceof Error && err.name === "TimeoutError" ? "timed out" : "failed";
    throw new AmsError(`Request to AMS ${reason}`);
  }

  if (!res.ok) throw new AmsError(`AMS responded with ${res.status}`, res.status);

  try {
    return (await res.json()) as T;
  } catch {
    throw new AmsError("AMS returned invalid JSON", res.status);
  }
}
