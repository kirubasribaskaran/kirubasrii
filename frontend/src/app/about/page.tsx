import Link from "next/link";
import { Award, Compass, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="glass-panel rounded-3xl p-8 sm:p-12 space-y-5">
        <p className="font-mono text-xs uppercase tracking-widest text-acid">
          About Fortuner Motors
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-white max-w-3xl">
          Engineering Trust Across India&apos;s Most Iconic 4x4 Flagships.
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-white/75">
          Fortuner Motors brings together two benchmarks of global off-road and executive
          engineering: the British Land Rover Defender (L663) and the complete Indian
          Toyota Fortuner dynasty from the 2009 3.0L D-4D to today&apos;s Legender and GR-S.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/new-cars" className="btn-acid">
            Explore New Cars
          </Link>
          <Link href="/branches" className="btn-cobalt">
            View Verified Branches
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Zero Fabricated Data",
            body: "Every ex-showroom price, technical specification, and branch address is verified—with pre-owned inventory and offers strictly admin-controlled.",
          },
          {
            icon: Compass,
            title: "3D Studio Immersion",
            body: "Explore Defender and Fortuner proportions, finishes, and cockpit architecture in our real-time WebGL 360° studio before visiting a showroom.",
          },
          {
            icon: Award,
            title: "End-to-End Ownership",
            body: "From tailored corporate finance and zero-depreciation insurance to authorized mechanical care across Telangana and Kerala.",
          },
        ].map((item) => (
          <div key={item.title} className="glass-panel rounded-3xl p-7 space-y-3">
            <item.icon className="h-8 w-8 text-acid" />
            <h2 className="font-display text-xl font-bold text-white">{item.title}</h2>
            <p className="text-sm text-white/65 leading-relaxed">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
