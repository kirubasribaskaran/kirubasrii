import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-obsidian/95 text-white/75">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <p className="font-display text-lg font-extrabold tracking-[0.18em] text-white">
              FORTUNER <span className="text-acid">MOTORS</span>
            </p>
            <p className="text-xs leading-relaxed text-white/60">
              Luxury SUV showroom specializing in the Land Rover Defender (L663) and the
              complete Toyota Fortuner lineage across Telangana &amp; Kerala.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-cobalt/40 bg-cobalt/10 px-3 py-1 font-mono text-[11px] text-cobalt">
              <span className="h-2 w-2 rounded-full bg-acid" />
              Verified Specifications &amp; Indian Pricing
            </div>
          </div>

          <div>
            <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-acid">
              Showroom
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/new-cars" className="hover:text-white">New Cars</Link></li>
              <li><Link href="/pre-owned" className="hover:text-white">Pre-Owned Cars</Link></li>
              <li><Link href="/virtual-showroom" className="hover:text-white">3D Virtual Showroom</Link></li>
              <li><Link href="/compare" className="hover:text-white">Model Comparison</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-acid">
              Ownership
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/services" className="hover:text-white">Service &amp; Maintenance</Link></li>
              <li><Link href="/finance" className="hover:text-white">Finance &amp; EMI</Link></li>
              <li><Link href="/insurance" className="hover:text-white">Motor Insurance</Link></li>
              <li><Link href="/branches" className="hover:text-white">Showroom Branches</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-acid">
              Company
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="hover:text-white">About Fortuner Motors</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact &amp; Concierge</Link></li>
              <li><Link href="/admin" className="hover:text-white">Admin Dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Fortuner Motors. All specifications &amp; ex-showroom prices verified for India.</p>
          <p className="font-mono">Midnight Black #050608 · Electric Cobalt #0047FF · Acid Lime #C6FF00</p>
        </div>
      </div>
    </footer>
  );
}
