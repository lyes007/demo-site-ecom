import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPrice, getProduct, products } from "@/lib/catalogue";

export function generateStaticParams() {
  return products.map((p) => ({ id: String(p.id) }));
}

function findProduct(id: string) {
  return /^\d{1,6}$/.test(id) ? getProduct(Number(id)) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const product = findProduct((await params).id);
  return { title: product?.name ?? "Product not found" };
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const product = findProduct((await params).id);
  if (!product) notFound();

  return (
    <div>
      <Link href="/products" className="text-sm text-stone-500 hover:text-stone-900">
        ← All products
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="flex h-72 items-center justify-center rounded-2xl bg-stone-100 text-8xl">
          {product.icon}
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-stone-500">{product.category}</p>
          <h1 className="mt-1 text-3xl font-semibold">{product.name}</h1>
          <p className="mt-4 text-stone-600">{product.description}</p>
          <p className="mt-6 text-2xl font-semibold">{formatPrice(product.price)}</p>
          <p className="mt-6 text-sm text-stone-500">
            Demo store: products can&apos;t be purchased.
          </p>
        </div>
      </div>
    </div>
  );
}
