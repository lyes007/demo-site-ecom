import type { SentinelEvent } from "./capture";

const TIMEOUT_MS = 1500;
const encoder = new TextEncoder();

type Config = { url: string; secret: string; debug: boolean };

/** Reads config on each call so tests and env changes are picked up. Server-only env vars. */
export function readConfig(): Config | null {
  const debug = process.env.SENTINEL_DEBUG === "true";
  if (process.env.SENTINEL_ENABLED !== "true") return debug ? { url: "", secret: "", debug } : null;

  const base = process.env.SENTINEL_API_URL?.trim();
  const secret = process.env.SENTINEL_INGEST_SECRET;
  if (!base || !secret) return debug ? { url: "", secret: "", debug } : null;

  let parsed: URL;
  try {
    parsed = new URL(base);
  } catch {
    return null;
  }
  const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  // The secret-signed request must never travel over plain HTTP outside local development.
  if (parsed.protocol !== "https:" && !isLocal) return null;

  return { url: new URL("/api/v1/events", parsed).toString(), secret, debug };
}

export async function sign(secret: string, timestamp: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`${timestamp}.${body}`));
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Best-effort delivery: one attempt, a short timeout, and it never throws.
 * MiniShop's responses must not depend on Sentinel being reachable.
 */
export async function sendEvent(event: SentinelEvent): Promise<void> {
  try {
    const config = readConfig();
    if (!config) return;
    if (config.debug) console.info("[sentinel] event", JSON.stringify(event));
    if (!config.url) return;

    const body = JSON.stringify(event);
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = await sign(config.secret, timestamp, body);

    const res = await fetch(config.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Sentinel-Timestamp": timestamp,
        "X-Sentinel-Signature": signature,
      },
      body,
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) console.warn(`[sentinel] delivery rejected: HTTP ${res.status}`);
  } catch (err) {
    const reason = err instanceof Error ? err.name : "unknown";
    console.warn(`[sentinel] delivery failed: ${reason}`);
  }
}
