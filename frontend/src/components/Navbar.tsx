"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, ShieldCheck, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/new-cars", label: "New Cars" },
  { href: "/pre-owned", label: "Pre-Owned" },
  { href: "/virtual-showroom", label: "Virtual Showroom" },
  { href: "/compare", label: "Compare" },
  { href: "/services", label: "Services" },
  { href: "/finance", label: "Finance" },
  { href: "/insurance", label: "Insurance" },
  { href: "/branches", label: "Branches" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) return;
    router.push(`/new-cars?q=${encodeURIComponent(q)}`);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-white/10 bg-midnight/85 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cobalt/60 bg-cobalt/15 shadow-cobalt">
            <span className="font-display text-lg font-extrabold tracking-tighter text-acid">
              FM
            </span>
          </div>
          <div>
            <p className="font-display text-base font-extrabold tracking-[0.18em] text-white">
              FORTUNER <span className="text-acid">MOTORS</span>
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
              Defender &amp; Fortuner Studio
            </p>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-5">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs font-semibold uppercase tracking-wider transition-colors ${active ? "text-acid" : "text-white/75 hover:text-white"
                  }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/45" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Defender, Legender..."
              className="w-44 rounded-full border border-white/15 bg-obsidian pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-white/40 focus:border-cobalt focus:outline-none"
            />
          </form>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 hover:border-cobalt hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-cobalt" />
            Admin
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/80 hover:border-acid hover:text-acid"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-full bg-acid px-3 py-1.5 text-xs font-bold text-midnight hover:opacity-90"
          >
            Register
          </Link>
          <Link
            href="/virtual-showroom"
            className="rounded-full bg-acid px-4 py-2 text-xs font-bold uppercase tracking-wider text-midnight hover:shadow-acid transition"
          >
            3D Studio
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="xl:hidden rounded-lg border border-white/15 p-2 text-white/80 hover:border-acid hover:text-acid"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="xl:hidden border-t border-white/10 bg-obsidian px-4 py-5 space-y-4">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search vehicles, generations..."
              className="w-full rounded-full border border-white/15 bg-midnight pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:border-cobalt focus:outline-none"
            />
          </form>
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider ${pathname === item.href
                  ? "bg-cobalt/20 text-acid border border-cobalt/50"
                  : "bg-white/5 text-white/80"
                  }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-cobalt"
            >
              Admin Console
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-white/5 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-white/80"
            >
              Login
            </Link>

            <Link
              href="/register"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg bg-acid px-3 py-2 text-xs font-bold uppercase tracking-wider text-midnight"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
