# MiniShop

A deliberately small demo electronics store. It exists to generate real HTTP traffic
for **Sentinel**, a machine-learning web threat detection dashboard. There are no real
orders, payments or accounts.

## Routes

| Route | Type | Purpose |
|---|---|---|
| `/` | page | Home |
| `/products` | page | Catalogue |
| `/products/[id]` | page | Product detail (ids 1–8) |
| `/search` | page | Search UI, calls `GET /api/search?q=` |
| `/contact` | page | Contact form, calls `POST /api/contact` (validated, not stored) |
| `/login` | page | Dummy login (`demo` / `demo1234`), calls `POST /api/login` |

The catalogue is static (`lib/catalogue.ts`). There is no database.

## Monitoring agent (`lib/sentinel-agent/`)

Server-side only. Nothing is shipped to the browser.

- `proxy.ts` observes every request that reaches the app (pages and unknown paths such as
  scanner probes), except build assets, static files and router prefetches. The proxy
  can't see the final response, so `status_code` and `response_time_ms` are `null`.
- `withSentinel()` wraps the API Route Handlers and also reports status code and
  response time. The proxy skips these routes so no request is reported twice.
- Each event contains only: method, raw path, **redacted** query string, body size,
  content-type category, status, timing, a UUID and a timestamp (contract v1.0).
  Cookies, authorization and other headers, and request bodies are never read or sent.
  Query parameters with sensitive names (`password`, `token`, `email`, …) are replaced
  by `[REDACTED]`.
- Delivery is signed with HMAC-SHA256 (`X-Sentinel-Timestamp`, `X-Sentinel-Signature`
  over `timestamp + "." + body`). It is sent after the response (`after()` /
  `waitUntil`), makes one attempt with a 1.5 s timeout, and never throws.
  **If Sentinel is down, MiniShop keeps working.**
- It refuses to send to a non-HTTPS URL unless the host is localhost.

### Known limitations
- Requests served entirely from the CDN cache or rejected before the app runs are not seen.
- POST bodies are not inspected (only their byte size), so attacks inside form bodies are
  not visible to Sentinel.

## Environment variables

See `.env.example`. All are server-only. Never prefix them with `NEXT_PUBLIC_`.

| Variable | Meaning |
|---|---|
| `SENTINEL_ENABLED` | `true` to send telemetry |
| `SENTINEL_API_URL` | Sentinel API base URL (HTTPS) |
| `SENTINEL_INGEST_SECRET` | Shared HMAC secret, same value as on the API |
| `SENTINEL_DEBUG` | `true` prints each event to the server console |

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # agent unit tests
npm run build
```
