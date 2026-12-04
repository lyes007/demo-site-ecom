"use client";

import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/lib/catalogue";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "done"; query: string; results: Product[] };

export function SearchForm() {
  const [q, setQ] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState({ kind: "loading" });
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!res.ok) setState({ kind: "error", message: data.error ?? "Search failed." });
      else setState({ kind: "done", query: data.query, results: data.results });
    } catch {
      setState({ kind: "error", message: "Search failed. Please try again." });
    }
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Try “laptop” or “audio”"
          className="flex-1 rounded-lg border border-stone-300 bg-white px-4 py-2.5 outline-none focus:border-stone-600"
        />
        <button
          type="submit"
          disabled={state.kind === "loading"}
          className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:opacity-50"
        >
          {state.kind === "loading" ? "Searching…" : "Search"}
        </button>
      </form>

      <div className="mt-8">
        {state.kind === "error" && <p className="text-red-600">{state.message}</p>}
        {state.kind === "done" &&
          (state.results.length === 0 ? (
            <p className="text-stone-600">No products match “{state.query}”.</p>
          ) : (
            <>
              <p className="mb-4 text-sm text-stone-500">
                {state.results.length} result{state.results.length === 1 ? "" : "s"} for “
                {state.query}”
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {state.results.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </>
          ))}
      </div>
    </div>
  );
}
