export type Product = {
  id: number;
  name: string;
  category: "Phones" | "Computers" | "Audio" | "Accessories" | "Displays";
  price: number;
  icon: string;
  description: string;
};

export const products: Product[] = [
  {
    id: 1,
    name: "Smartphone X1",
    category: "Phones",
    price: 499,
    icon: "📱",
    description: "6.1-inch display, 128 GB storage and an all-day battery.",
  },
  {
    id: 2,
    name: "Laptop Pro 14",
    category: "Computers",
    price: 1299,
    icon: "💻",
    description: "14-inch laptop with 16 GB RAM and a 512 GB SSD.",
  },
  {
    id: 3,
    name: "Wireless Headphones",
    category: "Audio",
    price: 149,
    icon: "🎧",
    description: "Over-ear headphones with noise cancelling and 30 h battery.",
  },
  {
    id: 4,
    name: "Mechanical Keyboard",
    category: "Accessories",
    price: 89,
    icon: "⌨️",
    description: "Compact 75% layout with hot-swappable switches.",
  },
  {
    id: 5,
    name: "Wireless Mouse",
    category: "Accessories",
    price: 39,
    icon: "🖱️",
    description: "Ergonomic mouse with silent clicks and USB-C charging.",
  },
  {
    id: 6,
    name: "27-inch Monitor",
    category: "Displays",
    price: 279,
    icon: "🖥️",
    description: "QHD IPS panel, 144 Hz refresh rate, height-adjustable stand.",
  },
  {
    id: 7,
    name: "Bluetooth Speaker",
    category: "Audio",
    price: 69,
    icon: "🔊",
    description: "Portable waterproof speaker with 12 h playtime.",
  },
  {
    id: 8,
    name: "USB-C Hub",
    category: "Accessories",
    price: 49,
    icon: "🔌",
    description: "7-in-1 hub with HDMI, SD card reader and 100 W pass-through.",
  },
];

export function getProduct(id: number): Product | undefined {
  return products.find((p) => p.id === id);
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q),
  );
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(price);
}
