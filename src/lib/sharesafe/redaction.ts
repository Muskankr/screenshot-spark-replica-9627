import type { Box, RedactionStyle } from "./types";

function padded(box: Box, width: number, height: number): Box {
  const pad = Math.min(8, Math.max(2, box.h * 0.12));
  const x = Math.max(0, Math.floor(box.x - pad));
  const y = Math.max(0, Math.floor(box.y - pad));
  const x1 = Math.min(width, Math.ceil(box.x + box.w + pad));
  const y1 = Math.min(height, Math.ceil(box.y + box.h + pad));
  return { x, y, w: Math.max(0, x1 - x), h: Math.max(0, y1 - y) };
}

function blurRegion(ctx: CanvasRenderingContext2D, source: HTMLImageElement, box: Box) {
  // Heavy downscale then upscale: destroys glyph detail without relying on ctx.filter.
  const factor = Math.min(48, Math.max(10, box.h / 2));
  const small = document.createElement("canvas");
  small.width = Math.max(1, Math.round(box.w / factor));
  small.height = Math.max(1, Math.round(box.h / factor));
  const sctx = small.getContext("2d");
  if (!sctx) {
    ctx.fillRect(box.x, box.y, box.w, box.h);
    return;
  }
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = "high";
  sctx.drawImage(source, box.x, box.y, box.w, box.h, 0, 0, small.width, small.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, small.width, small.height, box.x, box.y, box.w, box.h);
}

/**
 * Draws the image and burns the redactions into the canvas pixels.
 * Whatever is exported from this canvas no longer contains the covered content.
 */
export function renderRedacted(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  boxes: Box[],
  style: RedactionStyle,
) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not render the protected image.");
  ctx.drawImage(image, 0, 0, width, height);
  ctx.fillStyle = "#000000";
  for (const raw of boxes) {
    const box = padded(raw, width, height);
    if (box.w <= 0 || box.h <= 0) continue;
    if (style === "blur") blurRegion(ctx, image, box);
    else ctx.fillRect(box.x, box.y, box.w, box.h);
  }
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The protected image could not be created."))),
      "image/png",
    );
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function protectedFilename(original: string): string {
  const base = original.replace(/\.[^.]+$/, "") || "image";
  return `${base}-protected.png`;
}
