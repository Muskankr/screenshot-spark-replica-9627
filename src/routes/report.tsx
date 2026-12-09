import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AlertTriangle, ArrowLeft, Eye, ShieldCheck, Trash2 } from "lucide-react";

import { EmptyState } from "@/components/sharesafe/EmptyState";
import { WorkflowBar } from "@/components/sharesafe/WorkflowBar";
import { Button } from "@/components/ui/button";
import { CATEGORY_META, CATEGORY_ORDER } from "@/lib/sharesafe/categories";
import { useSession } from "@/lib/sharesafe/session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/report")({
  head: () => ({
    meta: [
      { title: "Privacy Report — ShareSafe AI" },
      {
        name: "description",
        content:
          "A plain summary of what was detected in your screenshot, what was redacted, and what to check before sharing.",
      },
      { property: "og:title", content: "Privacy Report — ShareSafe AI" },
      {
        property: "og:description",
        content: "See what was detected and redacted in your screenshot, with recommended actions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportPage,
});

function Stat({ label, value, note }: { label: string; value: number; note?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 font-display text-4xl font-bold">{value}</p>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

function ReportPage() {
  const { image, scan, detections, selectedIds, manual, exported, clearSession } = useSession();
  const navigate = useNavigate();

  const ready = image && scan.status === "done";
  const redactedIds = exported?.detectionIds ?? [];
  const redactedDetections = redactedIds.length;
  const leftVisible = detections.length - redactedDetections;
  const present = CATEGORY_ORDER.filter((c) => detections.some((d) => d.category === c));
  const max = Math.max(1, ...present.map((c) => detections.filter((d) => d.category === c).length));

  return (
    <>
      <WorkflowBar current={2} />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold">Privacy Report</h1>
          <p className="mt-2 text-muted-foreground">
            What the scan found, what you redacted, and what to check before you share.
          </p>
        </header>

        {!ready ? (
          <EmptyState
            title="No report yet"
            body="Scan an image first. The report is built from that scan and is cleared when you reset."
          />
        ) : (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <Stat label="Items detected" value={detections.length} />
              <Stat
                label="Detected items redacted"
                value={redactedDetections}
                note={
                  exported
                    ? `In the exported file · ${exported.style === "solid" ? "solid mask" : "blur"}`
                    : `Not exported yet · ${selectedIds.length} currently selected`
                }
              />
              <Stat
                label="Manual redactions"
                value={exported ? exported.manualCount : 0}
                note={exported ? "In the exported file" : `Not exported yet · ${manual.length} drawn`}
              />
            </div>

            {!exported && (
              <p className="flex items-start gap-2 rounded-xl bg-warning-surface px-4 py-3 text-sm text-warning">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <span>
                  You haven't exported a protected image yet, so nothing has been redacted.{" "}
                  <Link to="/redact" className="font-semibold underline">
                    Go to the redaction workspace
                  </Link>
                  .
                </span>
              </p>
            )}
            {exported && leftVisible > 0 && (
              <p className="flex items-start gap-2 rounded-xl bg-warning-surface px-4 py-3 text-sm text-warning">
                <Eye className="mt-0.5 size-4 shrink-0" />
                {leftVisible} detected {leftVisible === 1 ? "item was" : "items were"} left visible
                in the exported file by your choice.
              </p>
            )}

            <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="text-lg font-semibold">Breakdown by category</h2>
              {present.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  No emails, phone numbers, URLs, long numbers or address-like text were matched in
                  this image.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {present.map((c) => {
                    const meta = CATEGORY_META[c];
                    const items = detections.filter((d) => d.category === c);
                    const redacted = items.filter((d) => redactedIds.includes(d.id)).length;
                    return (
                      <li key={c}>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="flex items-center gap-2 font-medium">
                            <meta.icon className="size-4 text-muted-foreground" />
                            {meta.plural}
                          </span>
                          <span className="text-muted-foreground">
                            {items.length} found · {redacted} redacted
                          </span>
                        </div>
                        <div className="mt-2 h-2 rounded-full bg-muted">
                          <div
                            className={cn("h-2 rounded-full", meta.bar)}
                            style={{ width: `${(items.length / max) * 100}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {present.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <h2 className="text-lg font-semibold">Potential exposure and what to do</h2>
                <ul className="mt-4 divide-y divide-border">
                  {present.map((c) => {
                    const meta = CATEGORY_META[c];
                    return (
                      <li key={c} className="grid gap-2 py-4 md:grid-cols-[11rem_1fr_1fr] md:gap-6">
                        <span
                          className={cn(
                            "inline-flex h-fit w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold",
                            meta.chip,
                          )}
                        >
                          <meta.icon className="size-3" />
                          {meta.label}
                        </span>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {meta.exposure}
                        </p>
                        <p className="text-sm leading-relaxed">
                          <span className="font-semibold">Recommended: </span>
                          {meta.action}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            <section className="rounded-2xl bg-navy p-6 text-navy-foreground sm:p-8">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ShieldCheck className="size-5 text-emerald" />
                Final review reminder
              </h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-navy-muted">
                <li>Open the exported image and read it once more before sharing.</li>
                <li>
                  Automatic detection can miss information. Names, faces, photos, QR codes and
                  handwriting are not detected.
                </li>
                <li>Use a solid mask rather than blur for anything truly sensitive.</li>
                <li>This report is a guide, not a guarantee that the image is safe to share.</li>
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button asChild variant="onNavy">
                  <Link to="/redact">
                    <ArrowLeft />
                    Back to redaction
                  </Link>
                </Button>
                <Button
                  variant="hero"
                  onClick={() => {
                    clearSession();
                    void navigate({ to: "/scanner" });
                  }}
                >
                  <Trash2 />
                  Delete image &amp; start over
                </Button>
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
