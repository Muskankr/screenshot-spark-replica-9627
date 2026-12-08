import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Download,
  EyeOff,
  ImageUp,
  Lock,
  ScanSearch,
  ScanText,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CATEGORY_META } from "@/lib/sharesafe/categories";
import type { Category } from "@/lib/sharesafe/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ShareSafe AI — Think Before You Share" },
      {
        name: "description",
        content:
          "ShareSafe AI scans screenshots for emails, phone numbers, addresses and IDs, then lets you permanently redact them — all in your browser.",
      },
      { property: "og:title", content: "ShareSafe AI — Your Privacy Deserves a Second Look" },
      {
        property: "og:description",
        content:
          "Find and permanently redact sensitive details in screenshots before you share them. Processed locally in your browser.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: ScanSearch,
    title: "Smart Detection",
    body: "Real OCR reads the text in your screenshot, then pattern checks flag emails, phone numbers, links, long ID numbers and address-like lines.",
  },
  {
    icon: EyeOff,
    title: "Instant Redaction",
    body: "Pick what to hide, draw your own boxes, and export a PNG where the covered pixels are replaced for good — not just hidden behind an overlay.",
  },
  {
    icon: Lock,
    title: "Privacy-First Processing",
    body: "Scanning and redaction run in your browser. Your image is not uploaded, and nothing is kept once you reset or close the tab.",
  },
];

const STEPS = [
  {
    icon: ImageUp,
    title: "Upload a screenshot",
    body: "Drop in a PNG, JPG or WEBP — or load the fictional demo screenshot.",
  },
  {
    icon: ScanText,
    title: "Scan and review",
    body: "See every detected item highlighted on the image with its category and OCR confidence.",
  },
  {
    icon: Download,
    title: "Redact and export",
    body: "Mask what should stay private, compare before and after, and download the protected PNG.",
  },
];

const PREVIEW_ROWS: { label: string; value: string; category?: Category }[] = [
  { label: "Name", value: "Aarav Mehta" },
  { label: "Phone", value: "+91 98765 43210", category: "phone" },
  { label: "Email", value: "aarav.mehta@example.com", category: "email" },
  { label: "Address", value: "42 Lakeview Road, Indiranagar", category: "address" },
  { label: "Student ID", value: "2026 0481 7735", category: "id" },
];

function ProductPreview() {
  return (
    <div className="rounded-2xl border border-navy-border bg-navy-raised p-3 shadow-elevated">
      <div className="flex items-center justify-between px-2 pb-3 pt-1">
        <span className="font-mono text-xs text-navy-muted">demo-screenshot.png</span>
        <span className="rounded-full border border-navy-border px-2 py-0.5 text-[11px] font-medium text-navy-muted">
          Illustration · demo data
        </span>
      </div>
      <div className="rounded-xl bg-card p-5 text-card-foreground">
        <p className="font-display text-base font-bold">Student Profile</p>
        <dl className="mt-4 space-y-2.5 text-sm">
          {PREVIEW_ROWS.map((row) => {
            const meta = row.category ? CATEGORY_META[row.category] : null;
            return (
              <div key={row.label} className="flex items-center gap-3">
                <dt className="w-20 shrink-0 text-muted-foreground">{row.label}</dt>
                <dd
                  className={cn(
                    "min-w-0 truncate rounded-sm px-1.5 py-0.5 font-mono text-[13px]",
                    meta && cn("border-2", meta.box, meta.boxSelected),
                  )}
                >
                  {row.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {PREVIEW_ROWS.filter((r) => r.category).map((row) => {
          const meta = CATEGORY_META[row.category as Category];
          const Icon = meta.icon;
          return (
            <div
              key={row.label}
              className="flex items-center gap-2 rounded-lg border border-navy-border bg-navy px-3 py-2 text-xs text-navy-foreground"
            >
              <Icon className="size-3.5 shrink-0 text-emerald" />
              <span className="truncate">{meta.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Landing() {
  return (
    <>
      <section className="hero-backdrop bg-navy text-navy-foreground">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-navy-border bg-navy-raised px-3 py-1 text-xs font-medium text-navy-muted">
              <Sparkles className="size-3.5 text-emerald" />
              Think Before You Share.
            </p>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
              Your Privacy Deserves a <span className="text-brand-gradient">Second Look.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-muted">
              A quick screenshot can carry a phone number, an email, a home address or an ID you
              never meant to post. ShareSafe AI checks your image for these details and helps you
              mask them before it goes anywhere.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild variant="hero" size="xl">
                <Link to="/scanner">
                  <ScanSearch />
                  Scan an Image
                </Link>
              </Button>
              <Button asChild variant="onNavy" size="xl">
                <a href="#how-it-works">
                  See How It Works
                  <ArrowRight />
                </a>
              </Button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-sm text-navy-muted">
              <Lock className="size-4 text-emerald" />
              No account. No upload. Your image stays in your browser.
            </p>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">
          Catch what you'd miss at a glance.
        </h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {FEATURES.map((f) => (
            <article
              key={f.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-accent text-accent-foreground">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Three steps to a safer share.</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative border-t-2 border-primary pt-6">
                <span className="font-mono text-sm text-muted-foreground">0{i + 1}</span>
                <h3 className="mt-2 flex items-center gap-2 text-lg font-semibold">
                  <step.icon className="size-5 text-primary" />
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy p-6 text-navy-foreground sm:p-8">
            <div>
              <h3 className="text-xl font-semibold">Try it with the demo screenshot.</h3>
              <p className="mt-1 text-sm text-navy-muted">
                Fictional details, a real scan. Detection can miss things, so always take a final
                look yourself.
              </p>
            </div>
            <Button asChild variant="hero" size="lg">
              <Link to="/scanner">
                Open the scanner
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
