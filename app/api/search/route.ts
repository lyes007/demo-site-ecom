import { searchProducts } from "@/lib/catalogue";
import { withSentinel } from "@/lib/sentinel-agent";

const MAX_QUERY = 100;

export const GET = withSentinel(async (request: Request) => {
  const q = new URL(request.url).searchParams.get("q") ?? "";

  if (!q.trim()) {
    return Response.json({ error: "Enter a search term." }, { status: 400 });
  }
  if (q.length > MAX_QUERY) {
    return Response.json(
      { error: `Search terms are limited to ${MAX_QUERY} characters.` },
      { status: 400 },
    );
  }

  const results = searchProducts(q);
  return Response.json({ query: q, count: results.length, results });
});
