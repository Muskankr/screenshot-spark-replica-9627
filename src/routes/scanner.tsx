import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  FileImage,
  FlaskConical,
  ImageUp,
  Loader2,
  RefreshCw,
  ScanSearch,
  Trash2,
} from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

import { DetectionBoxes } from "@/components/sharesafe/DetectionBoxes";
import { WorkflowBar } from "@/components/sharesafe/WorkflowBar";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CATEGORY_META, formatConfidence } from "@/lib/sharesafe/categories";
import { ACCEPTED_TYPES, formatBytes, useSession } from "@/lib/sharesafe/session";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/scanner")({
  head: () => ({
    meta: [
      { title: "Privacy Scanner — ShareSafe AI" },
      {
        name: "description",
        content:
          "Upload a screenshot and scan it in your browser for emails, phone numbers, URLs, long ID numbers and addresses.",
      },
      { property: "og:title", content: "Privacy Scanner — ShareSafe AI" },
      {
        property: "og:description",
        content: "Scan a screenshot for sensitive information without uploading it anywhere.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ScannerPage,
});

function Dropzone() {
  const { loadFile, loadDemo, loading, loadError } = useSession();
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) void loadFile(file);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "rounded-2xl border-2 border-dashed bg-card px-6 py-14 text-center shadow-card transition-colors",
          dragging ? "border-primary bg-accent" : "border-input",
        )}
      >
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
          {loading ? <Loader2 className="size-7 animate-spin" /> : <ImageUp className="size-7" />}
        </span>
        <h2 className="mt-5 text-xl font-semibold">
          {loading ? "Loading image…" : "Drag and drop a screenshot here"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">PNG, JPG, JPEG or WEBP · up to 10 MB</p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="sr-only"
          aria-label="Choose an image to scan"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void loadFile(file);
            e.target.value = "";
          }}
        />
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button size="lg" disabled={loading} onClick={() => inputRef.current?.click()}>
            <FileImage />
            Browse files
          </Button>
          <Button size="lg" variant="outline" disabled={loading} onClick={() => void loadDemo()}>
            <FlaskConical />
            Load demo screenshot
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          The demo is a synthetic screenshot with a fictional name, phone number, email and
          address, labelled DEMO DATA.
        </p>
      </div>
      {loadError && (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {loadError}
        </p>
      )}
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Your image is read and scanned inside this browser tab. It is not uploaded or saved.
      </p>
    </div>
  );
}

function ScannerPage() {
  const { image, scan, detections, startScan, clearSession } = useSession();

  return (
    <>
      <WorkflowBar current={0} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold">Privacy Scanner</h1>
          <p className="mt-2 text-muted-foreground">
            Upload a screenshot, then scan it for information you may not want to share.
          </p>
        </header>

        {!image ? (
          <Dropzone />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <section className="rounded-2xl border border-border bg-card p-3 shadow-card sm:p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm">{image.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {image.type.replace("image/", "").toUpperCase()} · {formatBytes(image.size)} ·{" "}
                    {image.width}×{image.height}px
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {image.isDemo && (
                    <span className="rounded-full bg-warning-surface px-2.5 py-1 text-xs font-semibold text-warning">
                      DEMO DATA
                    </span>
                  )}
                  <Button variant="ghost" size="sm" onClick={clearSession}>
                    <Trash2 />
                    Remove
                  </Button>
                </div>
              </div>
              <div className="stage-surface flex justify-center overflow-hidden rounded-xl p-2">
                <div className="relative inline-block leading-none">
                  <img
                    src={image.url}
                    alt="Uploaded screenshot preview"
                    className="block h-auto max-h-[70vh] w-auto max-w-full"
                  />
                  <DetectionBoxes
                    detections={detections}
                    width={image.width}
                    height={image.height}
                  />
                </div>
              </div>
            </section>

            <aside className="space-y-4">
              {scan.status === "idle" && (
                <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                  <h2 className="text-lg font-semibold">Ready to scan</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Text recognition runs in your browser. The first scan downloads the OCR engine
                    and language data, which can take a few seconds. Your image is not sent
                    anywhere.
                  </p>
                  <Button size="lg" className="mt-5 w-full" onClick={() => void startScan()}>
                    <ScanSearch />
                    Scan image
                  </Button>
                </div>
              )}

              {scan.status === "scanning" && (
                <div
                  className="rounded-2xl border border-border bg-card p-6 shadow-card"
                  role="status"
                  aria-live="polite"
                >
                  <h2 className="flex items-center gap-2 text-lg font-semibold">
                    <Loader2 className="size-5 animate-spin text-primary" />
                    Scanning…
                  </h2>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{scan.stage}</span>
                    <span className="font-mono">{Math.round(scan.progress * 100)}%</span>
                  </div>
                  <Progress value={scan.progress * 100} className="mt-2" />
                </div>
              )}

              {scan.status === "error" && (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/30 bg-card p-6 shadow-card"
                >
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-destructive">
                    <AlertTriangle className="size-5" />
                    Scan failed
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">{scan.message}</p>
                  <Button className="mt-5 w-full" onClick={() => void startScan()}>
                    <RefreshCw />
                    Try again
                  </Button>
                </div>
              )}

              {scan.status === "done" && (
                <>
                  <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="text-lg font-semibold">Scan results</h2>
                      <Button variant="ghost" size="sm" onClick={() => void startScan()}>
                        <RefreshCw />
                        Rescan
                      </Button>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {scan.wordCount} words read
                      {scan.confidence !== null &&
                        ` · ${Math.round(scan.confidence)}% average OCR confidence`}
                    </p>
                    <p className="mt-4 font-display text-4xl font-bold">
                      {detections.length}
                      <span className="ml-2 text-base font-medium text-muted-foreground">
                        {detections.length === 1 ? "item detected" : "items detected"}
                      </span>
                    </p>

                    {detections.length === 0 ? (
                      <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
                        {scan.wordCount === 0
                          ? "No readable text was found in this image."
                          : "No emails, phone numbers, URLs, long numbers or address-like text were matched."}{" "}
                        That doesn't mean the image is safe — you can still mask areas by hand.
                      </p>
                    ) : (
                      <ul className="mt-4 divide-y divide-border">
                        {detections.map((d) => {
                          const meta = CATEGORY_META[d.category];
                          return (
                            <li key={d.id} className="py-3">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold",
                                  meta.chip,
                                )}
                              >
                                <meta.icon className="size-3" />
                                {meta.label}
                              </span>
                              <p className="mt-1.5 break-all font-mono text-sm">{d.text}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatConfidence(d.confidence)}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    <Button asChild size="lg" className="mt-5 w-full">
                      <Link to="/redact">
                        Review &amp; redact
                        <ArrowRight />
                      </Link>
                    </Button>
                  </div>

                  <details className="rounded-2xl border border-border bg-card p-5 shadow-card">
                    <summary className="cursor-pointer text-sm font-semibold">
                      Text read from the image
                    </summary>
                    <pre className="mt-3 max-h-60 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-3 font-mono text-xs">
                      {scan.text || "No text recognized."}
                    </pre>
                  </details>
                </>
              )}

              <p className="flex items-start gap-2 rounded-xl bg-warning-surface px-4 py-3 text-sm text-warning">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                OCR can misread or miss text, especially in photos, handwriting or small fonts.
                Names and other details are not detected automatically.
              </p>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
