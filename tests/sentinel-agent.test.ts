import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const afterCallbacks: Array<() => unknown> = [];
vi.mock("next/server", () => ({ after: (cb: () => unknown) => afterCallbacks.push(cb) }));

import { buildEvent, contentTypeCategory, splitRawUrl } from "../lib/sentinel-agent/capture";
import { REDACTED, redactQuery } from "../lib/sentinel-agent/redact";
import { readConfig, sendEvent, sign } from "../lib/sentinel-agent/send";
import { withSentinel } from "../lib/sentinel-agent/withSentinel";

const ENV_KEYS = ["SENTINEL_ENABLED", "SENTINEL_API_URL", "SENTINEL_INGEST_SECRET", "SENTINEL_DEBUG"];

beforeEach(() => {
  for (const k of ENV_KEYS) delete process.env[k];
  afterCallbacks.length = 0;
});
afterEach(() => vi.unstubAllGlobals());

function enable(url = "https://sentinel.example.com") {
  process.env.SENTINEL_ENABLED = "true";
  process.env.SENTINEL_API_URL = url;
  process.env.SENTINEL_INGEST_SECRET = "test-secret";
}

describe("redactQuery", () => {
  it("redacts sensitive parameter values and keeps others raw", () => {
    expect(redactQuery("q=phone&password=hunter2&Api_Key=abc")).toBe(
      `q=phone&password=${REDACTED}&Api_Key=${REDACTED}`,
    );
  });

  it("keeps attack encodings intact for analysis", () => {
    const q = "id=1%27%20OR%20%271%27%3D%271&x=<script>";
    expect(redactQuery(q)).toBe(q);
  });

  it("detects encoded sensitive names", () => {
    expect(redactQuery("pass%77ord=x")).toBe(`pass%77ord=${REDACTED}`);
  });

  it("truncates long queries", () => {
    expect(redactQuery("q=" + "a".repeat(5000))).toHaveLength(2048);
  });
});

describe("capture", () => {
  it("splits raw URLs without normalizing them", () => {
    expect(splitRawUrl("https://shop.test/a/../../etc/passwd?x=%2e%2e#frag")).toEqual({
      path: "/a/../../etc/passwd",
      query: "x=%2e%2e",
    });
    expect(splitRawUrl("https://shop.test")).toEqual({ path: "/", query: "" });
  });

  it("maps content types to allowlisted categories", () => {
    expect(contentTypeCategory(null)).toBe("none");
    expect(contentTypeCategory("application/json; charset=utf-8")).toBe("json");
    expect(contentTypeCategory("application/x-www-form-urlencoded")).toBe("form");
    expect(contentTypeCategory("multipart/form-data; boundary=x")).toBe("multipart");
    expect(contentTypeCategory("application/xml")).toBe("other");
  });

  it("never includes cookies, authorization or other headers", () => {
    const headers = new Headers({
      cookie: "session=SECRET_COOKIE",
      authorization: "Bearer SECRET_TOKEN",
      "content-type": "application/json",
      "content-length": "42",
    });
    const event = buildEvent({ source: "route", method: "post", path: "/api/login", query: "", headers });
    const json = JSON.stringify(event);
    expect(json).not.toContain("SECRET_COOKIE");
    expect(json).not.toContain("SECRET_TOKEN");
    expect(Object.keys(event).sort()).toEqual(
      [
        "content_type_category",
        "event_id",
        "method",
        "path",
        "query",
        "request_body_size",
        "response_time_ms",
        "schema_version",
        "source",
        "status_code",
        "timestamp",
      ].sort(),
    );
    expect(event).toMatchObject({ method: "POST", request_body_size: 42, content_type_category: "json" });
  });

  it("generates a unique event_id per event", () => {
    const h = new Headers();
    const a = buildEvent({ source: "proxy", method: "GET", path: "/", query: "", headers: h });
    const b = buildEvent({ source: "proxy", method: "GET", path: "/", query: "", headers: h });
    expect(a.event_id).not.toBe(b.event_id);
  });
});

describe("send", () => {
  const event = buildEvent({ source: "proxy", method: "GET", path: "/", query: "", headers: new Headers() });

  it("does nothing when disabled", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await sendEvent(event);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses to send the signed request over plain HTTP to a remote host", () => {
    enable("http://sentinel.example.com");
    expect(readConfig()).toBeNull();
    enable("http://localhost:8000");
    expect(readConfig()?.url).toBe("http://localhost:8000/api/v1/events");
  });

  it("signs the body with HMAC-SHA256 over `timestamp.body`", async () => {
    const expected = createHmac("sha256", "k").update("123.{}").digest("hex");
    expect(await sign("k", "123", "{}")).toBe(expected);
  });

  it("posts a signed event to the ingestion endpoint", async () => {
    enable();
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendEvent(event);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://sentinel.example.com/api/v1/events");
    const ts = init.headers["X-Sentinel-Timestamp"];
    const expected = createHmac("sha256", "test-secret").update(`${ts}.${init.body}`).digest("hex");
    expect(init.headers["X-Sentinel-Signature"]).toBe(expected);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("never throws when Sentinel is unreachable", async () => {
    enable();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(sendEvent(event)).resolves.toBeUndefined();
    expect(warn.mock.calls[0][0]).not.toContain("test-secret");
    warn.mockRestore();
  });
});

describe("withSentinel", () => {
  it("returns the handler's response and reports status after it", async () => {
    const handler = withSentinel(async () => Response.json({ ok: true }, { status: 201 }));
    const res = await handler(new Request("https://shop.test/api/search?q=phone"), undefined);
    expect(res.status).toBe(201);
    expect(afterCallbacks).toHaveLength(1);
  });

  it("still reports when the handler throws, and rethrows", async () => {
    const handler = withSentinel(async () => {
      throw new Error("boom");
    });
    await expect(handler(new Request("https://shop.test/api/search"), undefined)).rejects.toThrow("boom");
    expect(afterCallbacks).toHaveLength(1);
  });
});
