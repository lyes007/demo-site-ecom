import { MAX_PATH_LENGTH, redactQuery } from "./redact";

export const SCHEMA_VERSION = "1.0";

export type ContentTypeCategory = "none" | "json" | "form" | "multipart" | "text" | "other";

/** Event contract v1.0 (see PLAN.md §4). Nothing else ever leaves MiniShop. */
export type SentinelEvent = {
  schema_version: typeof SCHEMA_VERSION;
  event_id: string;
  timestamp: string;
  source: "proxy" | "route";
  method: string;
  path: string;
  query: string;
  request_body_size: number;
  content_type_category: ContentTypeCategory;
  status_code: number | null;
  response_time_ms: number | null;
};

export function contentTypeCategory(contentType: string | null): ContentTypeCategory {
  if (!contentType) return "none";
  const ct = contentType.toLowerCase();
  if (ct.includes("application/json") || ct.includes("+json")) return "json";
  if (ct.includes("application/x-www-form-urlencoded")) return "form";
  if (ct.includes("multipart/form-data")) return "multipart";
  if (ct.startsWith("text/")) return "text";
  return "other";
}

export function bodySize(contentLength: string | null): number {
  if (!contentLength) return 0;
  const n = Number.parseInt(contentLength, 10);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, 10_000_000) : 0;
}

/**
 * Splits a URL string into its raw path and raw query without re-encoding them.
 * `new URL()` would normalize "/../" segments and percent-encoding, which would
 * hide exactly the patterns Sentinel is meant to see.
 */
export function splitRawUrl(url: string): { path: string; query: string } {
  let rest = url;
  const scheme = rest.indexOf("://");
  if (scheme !== -1) {
    const slash = rest.indexOf("/", scheme + 3);
    rest = slash === -1 ? "/" : rest.slice(slash);
  }
  const hash = rest.indexOf("#");
  if (hash !== -1) rest = rest.slice(0, hash);
  const q = rest.indexOf("?");
  return q === -1
    ? { path: rest || "/", query: "" }
    : { path: rest.slice(0, q) || "/", query: rest.slice(q + 1) };
}

type CaptureInput = {
  source: SentinelEvent["source"];
  method: string;
  path: string;
  query: string;
  headers: Headers;
  statusCode?: number | null;
  responseTimeMs?: number | null;
};

/**
 * Builds a telemetry event. Only `content-type` and `content-length` are read
 * from the headers; cookies, authorization and all other headers are never touched.
 */
export function buildEvent(input: CaptureInput): SentinelEvent {
  return {
    schema_version: SCHEMA_VERSION,
    event_id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    source: input.source,
    method: input.method.toUpperCase(),
    path: (input.path || "/").slice(0, MAX_PATH_LENGTH),
    query: redactQuery(input.query),
    request_body_size: bodySize(input.headers.get("content-length")),
    content_type_category: contentTypeCategory(input.headers.get("content-type")),
    status_code: input.statusCode ?? null,
    response_time_ms:
      input.responseTimeMs == null ? null : Math.round(input.responseTimeMs * 10) / 10,
  };
}
