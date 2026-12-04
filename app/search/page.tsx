import type { Metadata } from "next";
import { SearchForm } from "./SearchForm";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Search the catalogue</h1>
      <SearchForm />
    </div>
  );
}
