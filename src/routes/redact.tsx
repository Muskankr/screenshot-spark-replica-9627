import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  PenLine,
  RotateCcw,
  Undo2,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import { boxStyle, DetectionBoxes } from "@/components/sharesafe/DetectionBoxes";
import { EmptyState } from "@/components/sharesafe/EmptyState";
import { WorkflowBar } from "@/components/sharesafe/WorkflowBar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CATEGORY_META, formatConfidence } from "@/lib/sharesafe/categories";
import {
  canvasToPngBlob,
  downloadBlob,
  protectedFilename,
  renderRedacted,
} from "@/lib/sharesafe/redaction";
import { useSession } from "@/lib/sharesafe/session";
import type { Box } from "@/lib/sharesafe/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/redact")({
  head: () => ({
    meta: [
      { title: "Redaction Workspace — ShareSafe AI" },
      {
        name: "description",
        content:
          "Choose what to hide, draw your own redactions, compare before and after, and export a permanently redacted PNG.",
      },
      { property: "og:title", content: "Redaction Workspace — ShareSafe AI" },
      {
        property: "og:description",
        content: "Permanently mask sensitive regions of a screenshot and export a protected PNG.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RedactPage,
});

type View = "edit" | "protected" | "compare";

const VIEWS: { id: View; label: string }[] = [
  { id: "edit", label: "Original" },
  { id: "protected", label: "Protected" },
  { id: "compare", label: "Compare" },
];

function RedactPage() {
  const session = useSession();
  const { image, scan } = session;

  return (
    <>
      <WorkflowBar current={1} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold">Redaction Workspace</h1>
          <p className="mt-2 text-muted-foreground">
            Choose what to hide, add your own boxes, then export a protected copy.
          </p>
        </header>
        {!image ? (
          <EmptyState
            title="No image to redact yet"
            body="Upload a screenshot or load the demo in the scanner first."
          />
        ) : scan.status !== "done" ? (
          <EmptyState
            title="Scan the image first"
            body="Run the scan so detected items can be reviewed here. You can still add manual redactions afterwards."
          />
        ) : (
          <Workspace />
        )}
      </div>
    </>
  );
}

function Workspace() {
  const {
    image,
    detections,
    selectedIds,
    manual,
    style,
    canUndo,
    exported,
    activeBoxes,
    toggleDetection,
    setAllSelected,
    addManual,
    removeManual,
    undo,
    resetRedactions,
    setStyle,
    recordExport,
  } = useSession();

  const [view, setView] = useState<View>("edit");
  const [drawMode, setDrawMode] = useState(false);
  const [draft, setDraft] = useState<Box | null>(null);
  const [split, setSplit] = useState(50);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [renderError, setRenderError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  // The preview is the real canvas render, i.e. exactly what will be exported.
  useEffect(() => {
    if (!image || !canvasRef.current) return;
    try {
      renderRedacted(canvasRef.current, image.element, activeBoxes, style);
      setRenderError(null);
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : "The preview could not be rendered.");
    }
  }, [image, activeBoxes, style]);

  if (!image) return null;

  const pointFromEvent = (e: PointerEvent) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) * image.width;
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)) * image.height;
    return { x, y };
  };

  const boxFrom = (a: { x: number; y: number }, b: { x: number; y: number }): Box => ({
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(a.x - b.x),
    h: Math.abs(a.y - b.y),
  });

  const drawing = drawMode && view === "edit";

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!drawing) return;
    const p = pointFromEvent(e);
    if (!p) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStart.current = p;
    setDraft({ x: p.x, y: p.y, w: 0, h: 0 });
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const p = pointFromEvent(e);
    if (p) setDraft(boxFrom(dragStart.current, p));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    const p = pointFromEvent(e);
    const start = dragStart.current;
    dragStart.current = null;
    setDraft(null);
    if (!p) return;
    const box = boxFrom(start, p);
    const min = Math.max(4, Math.min(image.width, image.height) * 0.008);
    if (box.w >= min && box.h >= min) addManual(box);
  };

  const handleExport = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const canvas = document.createElement("canvas");
      renderRedacted(canvas, image.element, activeBoxes, style);
      const blob = await canvasToPngBlob(canvas);
      const filename = protectedFilename(image.name);
      downloadBlob(blob, filename);
      recordExport(filename);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "The export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const selectedCount = selectedIds.length;
  const totalRegions = activeBoxes.length;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <section className="rounded-2xl border border-border bg-card p-3 shadow-card sm:p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Image view"
            className="inline-flex rounded-lg bg-muted p-1 text-sm"
          >
            {VIEWS.map((v) => (
              <button
                key={v.id}
                role="tab"
                type="button"
                aria-selected={view === v.id}
                onClick={() => setView(v.id)}
                className={cn(
                  "rounded-md px-3 py-1.5 font-medium transition-colors",
                  view === v.id
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={drawing ? "default" : "outline"}
              size="sm"
              aria-pressed={drawing}
              onClick={() => {
                setView("edit");
                setDrawMode(view === "edit" ? !drawMode : true);
              }}
            >
              <PenLine />
              {drawing ? "Drawing: drag on image" : "Draw redaction"}
            </Button>
            <Button variant="outline" size="sm" disabled={!canUndo} onClick={undo}>
              <Undo2 />
              Undo
            </Button>
            <Button variant="outline" size="sm" onClick={resetRedactions}>
              <RotateCcw />
              Reset
            </Button>
          </div>
        </div>

        <div className="stage-surface flex justify-center overflow-hidden rounded-xl p-2">
          <div
            ref={stageRef}
            className={cn(
              "relative inline-block select-none leading-none",
              drawing && "cursor-crosshair touch-none",
            )}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              dragStart.current = null;
              setDraft(null);
            }}
          >
            <img
              src={image.url}
              alt="Original screenshot"
              draggable={false}
              className="block h-auto max-h-[72vh] w-auto max-w-full"
            />
            <canvas
              ref={canvasRef}
              aria-label="Protected image preview"
              className={cn("absolute inset-0 size-full", view === "edit" && "hidden")}
              style={
                view === "compare" ? { clipPath: `inset(0 0 0 ${split}%)` } : undefined
              }
            />
            {view === "edit" && (
              <>
                <DetectionBoxes
                  detections={detections}
                  width={image.width}
                  height={image.height}
                  selectedIds={selectedIds}
                  onToggle={toggleDetection}
                  interactive={!drawing}
                />
                {manual.map((m) => (
                  <div
                    key={m.id}
                    className="redaction-hatch absolute rounded-sm border-2 border-foreground"
                    style={boxStyle(m.box, image.width, image.height)}
                  >
                    <button
                      type="button"
                      aria-label="Remove manual redaction"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={() => removeManual(m.id)}
                      className="absolute -right-2.5 -top-2.5 grid size-5 place-items-center rounded-full bg-foreground text-background shadow"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
                {draft && (
                  <div
                    className="pointer-events-none absolute border-2 border-dashed border-foreground bg-foreground/30"
                    style={boxStyle(draft, image.width, image.height)}
                  />
                )}
              </>
            )}
            {view === "compare" && (
              <>
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary"
                  style={{ left: `${split}%` }}
                />
                <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-foreground/80 px-2 py-0.5 text-xs font-semibold text-background">
                  Before
                </span>
                <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                  After
                </span>
              </>
            )}
          </div>
        </div>

        {view === "compare" && (
          <label className="mt-3 flex items-center gap-3 px-1 text-sm text-muted-foreground">
            Before
            <input
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              aria-label="Before and after comparison position"
              className="w-full accent-primary"
            />
            After
          </label>
        )}
        <p className="mt-3 px-1 text-xs text-muted-foreground">
          {view === "edit"
            ? drawing
              ? "Drag on the image to add a redaction box. Turn drawing off to click detected regions."
              : "Click a highlighted region to include or exclude it. Filled regions will be redacted."
            : "This preview is the rendered result — exactly the pixels that will be exported."}
        </p>
        {renderError && (
          <p role="alert" className="mt-2 px-1 text-sm text-destructive">
            {renderError}
          </p>
        )}
      </section>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Detected items</h2>
            <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">
              {selectedCount} of {detections.length} selected
            </span>
          </div>
          {detections.length > 0 ? (
            <>
              <div className="mt-2 flex gap-3 text-sm">
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => setAllSelected(true)}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className="font-medium text-primary hover:underline"
                  onClick={() => setAllSelected(false)}
                >
                  Deselect all
                </button>
              </div>
              <ul className="mt-3 max-h-80 divide-y divide-border overflow-auto">
                {detections.map((d) => {
                  const meta = CATEGORY_META[d.category];
                  const checked = selectedIds.includes(d.id);
                  return (
                    <li key={d.id}>
                      <label className="flex cursor-pointer items-start gap-3 py-3">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleDetection(d.id)}
                          className="mt-0.5"
                        />
                        <span className="min-w-0">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold",
                              meta.chip,
                            )}
                          >
                            <meta.icon className="size-3" />
                            {meta.label}
                          </span>
                          <span className="mt-1 block break-all font-mono text-sm">{d.text}</span>
                          <span className="block text-xs text-muted-foreground">
                            {formatConfidence(d.confidence)}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Nothing was detected automatically. Use “Draw redaction” to mask areas by hand.
            </p>
          )}
          <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
            {manual.length} manual {manual.length === 1 ? "redaction" : "redactions"}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <h2 className="text-lg font-semibold">Protection method</h2>
          <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Protection method">
            {(
              [
                { id: "solid", label: "Solid mask", note: "Recommended" },
                { id: "blur", label: "Blur", note: "Optional" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={style === opt.id}
                onClick={() => setStyle(opt.id)}
                className={cn(
                  "rounded-xl border-2 px-3 py-3 text-left transition-colors",
                  style === opt.id
                    ? "border-primary bg-accent"
                    : "border-border hover:border-input",
                )}
              >
                <span className="block text-sm font-semibold">{opt.label}</span>
                <span className="block text-xs text-muted-foreground">{opt.note}</span>
              </button>
            ))}
          </div>
          <p
            className={cn(
              "mt-3 flex items-start gap-2 text-sm",
              style === "blur" ? "text-warning" : "text-muted-foreground",
            )}
          >
            {style === "blur" && <AlertTriangle className="mt-0.5 size-4 shrink-0" />}
            {style === "blur"
              ? "Blur is for appearance. Blurred text can sometimes be recovered, so use a solid mask for anything truly sensitive."
              : "Solid black replaces the covered pixels entirely in the exported file."}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <Button
            size="lg"
            className="w-full"
            disabled={exporting || totalRegions === 0}
            onClick={() => void handleExport()}
          >
            {exporting ? <Loader2 className="animate-spin" /> : <Download />}
            Export protected PNG
          </Button>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {totalRegions === 0
              ? "Select a detection or draw a box to export."
              : `${totalRegions} ${totalRegions === 1 ? "region" : "regions"} will be permanently redacted.`}
          </p>
          {exportError && (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {exportError}
            </p>
          )}
          {exported && (
            <div className="mt-4 rounded-xl bg-accent p-4 text-sm text-accent-foreground">
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="size-4" />
                Exported {exported.filename}
              </p>
              <p className="mt-1">Open the file and check it yourself before sharing.</p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link to="/report">
                  View privacy report
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
