import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Download } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import layoutAsset from "@/assets/layout-plan.png.asset.json";

export const Route = createFileRoute("/layout")({
  head: () => ({
    meta: [
      { title: "Site Layout Plan | Unite Renewable Energy Park" },
      {
        name: "description",
        content:
          "Detailed 200 MW solar park layout plan showing PV blocks, CTU substation, admin facilities and green belt at Donakonda, Andhra Pradesh.",
      },
    ],
  }),
  component: LayoutPage,
});

function LayoutPage() {
  const [zoom, setZoom] = useState(false);

  return (
    <div className="min-h-screen bg-deep text-deep-foreground">
      <header className="sticky top-0 z-50 border-b border-deep-foreground/10 bg-deep/90 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-deep-foreground/80 hover:text-deep-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </Link>
          <div className="text-center">
            <p className="font-display text-sm font-bold">Site Layout Plan</p>
            <p className="text-[10px] uppercase tracking-widest text-deep-foreground/60">200 MW Solar Park · Donakonda</p>
          </div>
          <Button asChild size="sm" variant="hero">
            <a href={layoutAsset.url} download="unite-layout-plan.png">
              <Download className="h-4 w-4" /> Download
            </a>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-2 py-6 md:px-4 md:py-10">
        <button
          type="button"
          onClick={() => setZoom(true)}
          className="block w-full overflow-hidden rounded-2xl border border-deep-foreground/10 bg-black/30 shadow-card-soft transition-transform hover:scale-[1.01]"
          aria-label="View layout plan full screen"
        >
          <img
            src={layoutAsset.url}
            alt="Unite Renewable Energy Park - 200 MW solar park master site layout plan showing 12 PV blocks, central facility, CTU substation 400/220 kV, admin building, entry gate, green belt and water body"
            className="h-auto w-full object-contain"
            width={1500}
            height={1050}
          />
        </button>
        <p className="mt-4 text-center text-sm text-deep-foreground/70">
          Tap or click the layout above to view full screen.
        </p>
      </main>

      {zoom && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-2"
          onClick={() => setZoom(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur hover:bg-white/20"
            onClick={() => setZoom(false)}
          >
            Close ✕
          </button>
          <img
            src={layoutAsset.url}
            alt="Full screen solar park layout plan"
            className="max-h-full max-w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
