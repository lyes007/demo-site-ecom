import Link from "next/link";
import { ProductGrid } from "@/components/ProductCard";
import { products } from "@/lib/catalogue";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-stone-900 px-8 py-14 text-white">
        <h1 className="text-4xl font-semibold tracking-tight">Electronics, simply.</h1>
        <p className="mt-3 max-w-lg text-stone-300">
          Phones, laptops, audio and accessories. A small catalogue of things that just work.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-stone-900 hover:bg-stone-200"
        >
          Browse products
        </Link>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-semibold">Featured</h2>
        <ProductGrid products={products.slice(0, 4)} />
      </section>
    </div>
  );
}
