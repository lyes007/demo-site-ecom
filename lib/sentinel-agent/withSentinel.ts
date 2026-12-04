import { after } from "next/server";
import { buildEvent, splitRawUrl } from "./capture";
import { sendEvent } from "./send";

/** API routes instrumented here; proxy.ts skips them so nothing is reported twice. */
export const INSTRUMENTED_ROUTES = ["/api/search", "/api/contact", "/api/login"] as const;

type Handler<C> = (request: Request, context: C) => Promise<Response> | Response;

/**
 * Wraps a Route Handler to report status code and response time.
 * Telemetry is sent after the response, so it adds no latency for the visitor.
 */
export function withSentinel<C>(handler: Handler<C>): Handler<C> {
  return async (request, context) => {
    const start = performance.now();
    let status = 500;
    try {
      const response = await handler(request, context);
      status = response.status;
      return response;
    } finally {
      const elapsed = performance.now() - start;
      const { path, query } = splitRawUrl(request.url);
      const event = buildEvent({
        source: "route",
        method: request.method,
        path,
        query,
        headers: request.headers,
        statusCode: status,
        responseTimeMs: elapsed,
      });
      after(() => sendEvent(event));
    }
  };
}
