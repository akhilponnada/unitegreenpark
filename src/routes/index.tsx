import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sun,
  Zap,
  Landmark,
  MapPin,
  Factory,
  Building2,
  Leaf,
  TrendingDown,
  ShieldCheck,
  BarChart3,
  PlugZap,
  CircleDollarSign,
  Globe2,
  Recycle,
  Expand,
  LandPlot,
  Mail,
  Phone,
  ArrowRight,
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { EoiForm } from "@/components/eoi/EoiForm";
import logo from "@/assets/unite-logo.png";
import heroImage from "@/assets/hero-solar.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Unite Renewable Energy Park | 200 MW Solar Park, Andhra Pradesh" },
      {
        name: "description",
        content:
          "200 MW solar energy park at Donakonda, Prakasam District, Andhra Pradesh. Government allocated land, CTU evacuation, open access power for industries & commercial consumers.",
      },
      { property: "og:title", content: "Unite Renewable Energy Park | 200 MW Solar Park" },
      {
        property: "og:description",
        content:
          "India's emerging renewable energy destination — discounted long-term green power for industries, data centers, MSMEs and commercial consumers.",
      },
    ],
  }),
  component: Index,
});

const highlights = [
  { icon: Sun, text: "Total Solar Park Capacity: 200 MW" },
  { icon: PlugZap, text: "CTU (Central Transmission Utility) Evacuation Facility Available" },
  { icon: Landmark, text: "Government Allocated Land" },
  { icon: ShieldCheck, text: "Solar Park Permissions Granted by NREDCAP" },
  { icon: MapPin, text: "Strategic Location in Andhra Pradesh" },
  { icon: Zap, text: "Open Access Power Supply Model" },
  { icon: CircleDollarSign, text: "Long-Term Power Purchase Opportunities" },
  { icon: Leaf, text: "Green Energy Compliance Support" },
  { icon: BarChart3, text: "ESG & Sustainability Benefits" },
  { icon: Recycle, text: "Carbon Footprint Reduction" },
];

const industrialUsers = [
  "Manufacturing Industries",
  "Cement Plants",
  "Steel Industries",
  "Food Processing Units",
  "Pharmaceutical Companies",
  "Textile Units",
  "Data Centers",
  "Industrial Parks",
  "Export-Oriented Units",
];

const retailUsers = [
  "Commercial Buildings",
  "Educational Institutions",
  "Hospitals",
  "Hotels & Resorts",
  "IT Companies",
  "Retail Chains",
  "Warehouses",
  "Residential Communities",
  "Corporate Offices",
];

const whyChoose = [
  {
    icon: TrendingDown,
    title: "Significant Power Cost Savings",
    text: "Reduce electricity costs through long-term discounted solar power procurement.",
  },
  {
    icon: Leaf,
    title: "Green Energy Compliance",
    text: "Meet renewable purchase obligations and sustainability commitments.",
  },
  {
    icon: BarChart3,
    title: "ESG Advantages",
    text: "Strengthen ESG reporting and environmental responsibility initiatives.",
  },
  {
    icon: ShieldCheck,
    title: "Stable Long-Term Tariffs",
    text: "Protect your organization from future utility tariff increases.",
  },
  {
    icon: PlugZap,
    title: "CTU Connectivity",
    text: "Efficient power evacuation and reliable transmission infrastructure.",
  },
  {
    icon: Landmark,
    title: "Government Supported Infrastructure",
    text: "Developed on government allocated land with approved solar park permissions.",
  },
  {
    icon: Recycle,
    title: "Carbon Emission Reduction",
    text: "Achieve sustainability targets and green certification benefits.",
  },
  {
    icon: LandPlot,
    title: "No Land Acquisition Burden",
    text: "Consumers receive power without investing in land procurement and project development.",
  },
  {
    icon: Zap,
    title: "Dedicated Renewable Energy Source",
    text: "Secure clean power for long-term operational stability.",
  },
  {
    icon: Expand,
    title: "Future Expansion Opportunities",
    text: "Additional capacity allocations may be available based on project expansion.",
  },
];

const whoCanApply = [
  "Industries",
  "Commercial Establishments",
  "Data Centers",
  "Educational Institutions",
  "Hospitals",
  "Hotels",
  "Warehouses",
  "Corporate Offices",
  "Retail Chains",
  "Industrial Clusters",
  "Business Parks",
  "Large Power Consumers",
];

// Royalty-free Unsplash imagery (free to use under the Unsplash License)
const UNSPLASH = {
  industrial:
    "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1600&q=80",
  retail:
    "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1600&q=80",
  panels:
    "https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1600&q=80",
  grid:
    "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1600&q=80",
  factory:
    "https://images.unsplash.com/photo-1518365050014-70fe7232897f?auto=format&fit=crop&w=1200&q=80",
  datacenter:
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
  warehouse:
    "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80",
  hospital:
    "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80",
  campus:
    "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=80",
  city:
    "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1200&q=80",
};

const gallery = [
  { src: UNSPLASH.factory, label: "Manufacturing" },
  { src: UNSPLASH.datacenter, label: "Data Centers" },
  { src: UNSPLASH.warehouse, label: "Warehousing" },
  { src: UNSPLASH.hospital, label: "Healthcare" },
  { src: UNSPLASH.campus, label: "Institutions" },
  { src: UNSPLASH.city, label: "Commercial" },
];

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-center" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <a href="#" className="flex items-center gap-2.5">
            <img src={logo} alt="Unite Renewable Energy Park logo" className="h-11 w-11 object-contain" width={44} height={44} />
            <div className="leading-tight">
              <span className="block font-display text-sm font-bold tracking-wide text-foreground">
                UNITE
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Renewable Energy Park
              </span>
            </div>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#about" className="transition-colors hover:text-foreground">About</a>
            <a href="#capacity" className="transition-colors hover:text-foreground">Capacity</a>
            <Link to="/layout" className="transition-colors hover:text-foreground">Layout Plan</Link>
            <a href="#why" className="transition-colors hover:text-foreground">Why Us</a>
            <a href="#contact" className="transition-colors hover:text-foreground">Contact</a>
          </nav>
          <Button asChild size="sm" variant="hero">
            <a href="#eoi">Submit Interest</a>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src={heroImage}
          alt="Aerial view of the 200 MW Unite Renewable Energy Park solar farm at Donakonda, Andhra Pradesh"
          className="absolute inset-0 h-full w-full object-cover"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="container relative mx-auto px-4 py-20 text-center md:py-28">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary-foreground backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5" />
            Donakonda, Prakasam District, Andhra Pradesh, India
          </p>
          <h1 className="mx-auto mt-6 max-w-4xl font-display text-4xl font-extrabold leading-tight text-primary-foreground md:text-6xl">
            India's Emerging Renewable Energy Destination
          </h1>
          <p className="mt-4 font-display text-2xl font-bold text-primary-foreground md:text-3xl">
            <span className="bg-gradient-energy bg-clip-text text-transparent">200 MW</span>{" "}
            Solar Energy Park
          </p>
          <p className="mt-3 text-sm font-medium text-primary-foreground/85 md:text-base">
            Government Allocated Land&ensp;|&ensp;CTU Evacuation Facility Available
          </p>
          <div className="mx-auto mt-8 flex max-w-xl flex-col items-center justify-center gap-6 text-primary-foreground/90 sm:flex-row">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-primary-foreground/60">Powered By</p>
              <p className="font-display font-semibold">SP Clean Energy Pvt Ltd</p>
            </div>
            <div className="hidden h-10 w-px bg-primary-foreground/25 sm:block" />
            <div>
              <p className="text-[11px] uppercase tracking-widest text-primary-foreground/60">Development Partner</p>
              <p className="font-display font-semibold">Unite Global Infra Projects Pvt Ltd</p>
            </div>
          </div>
          <p className="mx-auto mt-8 max-w-3xl text-sm leading-relaxed text-primary-foreground/80 md:text-base">
            A strategically developed renewable energy park offering solar power solutions for
            industries, commercial establishments, data centers, manufacturing units, MSMEs,
            warehouses, institutions, and retail power consumers seeking long-term discounted
            green energy.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild size="xl" variant="hero">
              <a href="#eoi">
                Submit Your Interest <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="xl" variant="heroOutline">
              <a href="mailto:info@unitegreenpark.com?subject=Project%20Brochure%20Request">
                Download Project Brochure
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="container mx-auto scroll-mt-20 px-4 py-20">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">About The Project</p>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
              A Future-Ready Solar Energy Ecosystem
            </h2>
            <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground">
              <p>
                Unite Renewable Energy Park is a large-scale solar energy development located at
                Donakonda in Prakasam District, Andhra Pradesh.
              </p>
              <p>
                The project has been established on Government-allocated land with Solar Park
                permissions granted through NREDCAP, Government of Andhra Pradesh.
              </p>
              <p>
                The park is designed to serve industrial and commercial consumers seeking
                reliable, cost-effective, and sustainable renewable energy solutions.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft md:p-8">
            <h3 className="font-display text-xl font-bold">Project Highlights</h3>
            <ul className="mt-5 grid gap-3.5">
              {highlights.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="pt-1 text-foreground">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Capacity Allocation */}
      <section id="capacity" className="scroll-mt-20 bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Capacity Allocation</p>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">200 MW Across Two Dedicated Parks</h2>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card-soft transition-transform hover:-translate-y-1">
              <div className="relative h-48 overflow-hidden">
                <img src={UNSPLASH.industrial} alt="Industrial solar park" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary backdrop-blur">
                  <Factory className="h-3.5 w-3.5" /> Industrial
                </span>
              </div>
              <div className="p-8 pt-6">
                <div className="flex items-baseline gap-3">
                  <h3 className="font-display text-xl font-bold">Industrial Solar Park</h3>
                  <p className="font-display text-3xl font-extrabold text-primary">120 MW</p>
                </div>
                <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Designed for</p>
                <ul className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  {industrialUsers.map((u) => (
                    <li key={u} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="group overflow-hidden rounded-2xl border border-border bg-card shadow-card-soft transition-transform hover:-translate-y-1">
              <div className="relative h-48 overflow-hidden">
                <img src={UNSPLASH.retail} alt="Commercial buildings using solar" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/40 to-transparent" />
                <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary backdrop-blur">
                  <Building2 className="h-3.5 w-3.5" /> Retail
                </span>
              </div>
              <div className="p-8 pt-6">
                <div className="flex items-baseline gap-3">
                  <h3 className="font-display text-xl font-bold">Retail Solar Park</h3>
                  <p className="font-display text-3xl font-extrabold text-primary">80 MW</p>
                </div>
                <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Designed for</p>
                <ul className="mt-3 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                  {retailUsers.map((u) => (
                    <li key={u} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {u}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats */}
      <section className="relative overflow-hidden py-20">
        <img src={UNSPLASH.panels} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="container relative mx-auto px-4">
          <div className="grid gap-8 text-center text-primary-foreground sm:grid-cols-2 lg:grid-cols-4">
            {[
              { v: "200", u: "MW", l: "Total Capacity" },
              { v: "1000+", u: "Acres", l: "Solar Park Land" },
              { v: "350K+", u: "tCO₂/yr", l: "Carbon Offset" },
              { v: "25", u: "Years", l: "PPA Horizon" },
            ].map((s) => (
              <div key={s.l} className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/5 p-6 backdrop-blur-md">
                <p className="font-display text-4xl font-extrabold md:text-5xl">
                  <span className="bg-gradient-energy bg-clip-text text-transparent">{s.v}</span>
                  <span className="ml-1 text-base font-semibold text-primary-foreground/80">{s.u}</span>
                </p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-primary-foreground/75">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Industries Gallery */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Industries We Power</p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Clean Energy For Every Sector</h2>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((g) => (
            <div key={g.label} className="group relative aspect-[4/3] overflow-hidden rounded-2xl">
              <img src={g.src} alt={g.label} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="font-display text-lg font-bold text-white">{g.label}</p>
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-white/85">
                  <Sun className="h-3.5 w-3.5" /> Solar Powered
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose */}
      <section id="why" className="container mx-auto scroll-mt-20 px-4 py-20">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Advantages</p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">
            Why Choose Unite Renewable Energy Park?
          </h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {whyChoose.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-card-soft transition-transform hover:-translate-y-1"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Who Can Apply */}
      <section className="bg-deep py-20 text-deep-foreground">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-energy">Eligibility</p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Who Can Apply?</h2>
          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-3">
            {whoCanApply.map((w) => (
              <span
                key={w}
                className="rounded-full border border-deep-foreground/20 bg-deep-foreground/10 px-4 py-2 text-sm font-medium"
              >
                {w}
              </span>
            ))}
          </div>
          <Button asChild size="xl" variant="hero" className="mt-10">
            <a href="#eoi">
              Register Your Requirement <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </section>

      {/* EOI Form */}
      <section id="eoi" className="container mx-auto scroll-mt-20 px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Expression of Interest (EOI)
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Register Your Requirement</h2>
          <p className="mt-4 text-muted-foreground">
            Submit your organization's interest to receive a customized solar power proposal and
            allocation assessment.
          </p>
        </div>
        <div className="mx-auto mt-12 max-w-4xl">
          <EoiForm />
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20 bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Contact Us</p>
            <h2 className="mt-3 font-display text-3xl font-bold md:text-4xl">Get In Touch</h2>
          </div>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
              <MapPin className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-display font-bold">SP Clean Energy Pvt Ltd</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Unite Renewable Energy Park
                <br />
                Donakonda, Prakasam District,
                <br />
                Andhra Pradesh, India
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
              <Globe2 className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-display font-bold">Website</h3>
              <p className="mt-1 text-sm text-muted-foreground">www.unitegreenpark.com</p>
              <a href="tel:+919667660773" className="mt-3 flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
                <Phone className="h-4 w-4 text-primary" /> +91 96676 60773
              </a>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
              <Mail className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-display font-bold">General Enquiries</h3>
              <a
                href="mailto:info@unitegreenpark.com"
                className="mt-1 block text-sm text-primary hover:underline"
              >
                info@unitegreenpark.com
              </a>
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card-soft">
              <Mail className="h-6 w-6 text-primary" />
              <h3 className="mt-3 font-display font-bold">Business Development</h3>
              <a
                href="mailto:projects@unitegreenpark.com"
                className="mt-1 block text-sm text-primary hover:underline"
              >
                projects@unitegreenpark.com
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-deep py-12 text-deep-foreground">
        <div className="container mx-auto px-4 text-center">
          <img
            src={logo}
            alt="Unite Renewable Energy Park"
            className="mx-auto h-20 w-20 object-contain"
            loading="lazy"
            width={80}
            height={80}
          />
          <p className="mt-4 font-display text-lg font-semibold">
            Powering Industries. Enabling Sustainability. Creating India's Renewable Future.
          </p>
          <p className="mt-4 text-xs text-deep-foreground/70">
            © 2026 Unite Renewable Energy Park | Powered by SP Clean Energy Pvt Ltd | Development
            Partner: Unite Global Infra Projects Pvt Ltd
          </p>
        </div>
      </footer>
    </div>
  );
}
