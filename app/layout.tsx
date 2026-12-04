import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "MiniShop", template: "%s · MiniShop" },
  description: "A small demo electronics store.",
};

const nav = [
  { href: "/products", label: "Products" },
  { href: "/search", label: "Search" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Login" },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              🛒 MiniShop
            </Link>
            <nav className="flex gap-5 text-sm text-stone-600">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="hover:text-stone-900">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
        <footer className="border-t border-stone-200 py-6 text-center text-xs text-stone-500">
          MiniShop is a demo store for a security monitoring project. No real orders, payments or
          accounts.
        </footer>
      </body>
    </html>
  );
}
