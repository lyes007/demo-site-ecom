import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { buildEvent, splitRawUrl } from "./lib/sentinel-agent/capture";
import { sendEvent } from "./lib/sentinel-agent/send";
import { INSTRUMENTED_ROUTES } from "./lib/sentinel-agent/withSentinel";

/**
 * Observes every request that reaches MiniShop's server code (pages and unknown
 * paths such as scanner probes). The proxy cannot see the final response, so
 * status_code and response_time_ms are null here. Instrumented API routes report
 * those themselves through withSentinel() and are skipped.
 */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const { path, query } = splitRawUrl(request.url);

  if (!(INSTRUMENTED_ROUTES as readonly string[]).includes(request.nextUrl.pathname)) {
    const telemetry = buildEvent({
      source: "proxy",
      method: request.method,
      path,
      query,
      headers: request.headers,
    });
    event.waitUntil(sendEvent(telemetry));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    {
      // Everything except build assets, metadata files and static files by extension.
      source:
        "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?)$).*)",
      // Router prefetches are not visits, so they are not reported.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "next-router-segment-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
        { type: "header", key: "sec-purpose", value: "prefetch" },
      ],
    },
  ],
};
