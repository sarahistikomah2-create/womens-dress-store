"use client";

import { useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Produk", href: "#produk" },
  { label: "Tambah Produk", href: "#tambah-produk" },
  { label: "Review", href: "#review" },
  { label: "Kontak", href: "#kontak" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100/80 bg-[#fffbf7]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <a
          href="#home"
          className="group flex items-center gap-2.5 focus:outline-none"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#7A1C33] to-[#B94A67] text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block font-serif text-lg font-bold tracking-tight text-[#5E1629] sm:text-xl">
              Women&apos;s Dress Store
            </span>
            <span className="block text-[11px] font-medium tracking-wider text-rose-500 uppercase">
              Boutique &amp; Collection
            </span>
          </div>
        </a>

        {/* Navigasi Desktop */}
        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-[#4A2530] transition-colors hover:bg-rose-50 hover:text-[#7A1C33]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Tombol Mobile */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu navigasi"
          className="inline-flex items-center justify-center rounded-xl border border-rose-200 p-2 text-[#5E1629] transition hover:bg-rose-50 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Menu Mobile */}
      {mobileOpen && (
        <nav className="border-t border-rose-100 bg-[#fffbf7] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#4A2530] transition hover:bg-rose-50 hover:text-[#7A1C33]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
