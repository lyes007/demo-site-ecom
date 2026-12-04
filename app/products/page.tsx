import type { Metadata } from "next";
import { ProductGrid } from "@/components/ProductCard";
import { products } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">All products</h1>
      <ProductGrid products={products} />
    </div>
  );
}
