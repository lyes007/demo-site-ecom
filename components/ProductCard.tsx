import Link from "next/link";
import { formatPrice, type Product } from "@/lib/catalogue";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col rounded-xl border border-stone-200 bg-white p-5 transition hover:border-stone-400 hover:shadow-sm"
    >
      <div className="mb-4 flex h-24 items-center justify-center rounded-lg bg-stone-100 text-5xl">
        {product.icon}
      </div>
      <p className="text-xs uppercase tracking-wide text-stone-500">{product.category}</p>
      <h3 className="mt-1 font-medium group-hover:underline">{product.name}</h3>
      <p className="mt-auto pt-3 font-semibold">{formatPrice(product.price)}</p>
    </Link>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
