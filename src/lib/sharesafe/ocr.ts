import type { OcrLine, OcrResult } from "./types";

export interface OcrProgress {
  stage: string;
  /** 0–1 progress of the current stage, as reported by the OCR engine. */
  progress: number;
}

const STAGE_LABELS: Record<string, string> = {
  "loading tesseract core": "Loading OCR engine",
  "initializing tesseract": "Starting OCR engine",
  "loading language traineddata": "Loading English language data",
  "initializing api": "Preparing recognizer",
  "recognizing text": "Recognizing text",
};

/** Small screenshots are upscaled before OCR; tiny UI text is otherwise missed. */
function prepare(image: HTMLImageElement): { canvas: HTMLCanvasElement; scale: number } {
  const longest = Math.max(image.naturalWidth, image.naturalHeight);
  let scale = 1;
  if (longest < 1600) scale = 2;
  if (longest * scale > 3200) scale = 3200 / longest;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not prepare the image for scanning.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return { canvas, scale: canvas.width / image.naturalWidth };
}

/** Runs Tesseract.js in the browser. The image itself is never sent anywhere. */
export async function runOcr(
  image: HTMLImageElement,
  onProgress: (p: OcrProgress) => void,
): Promise<OcrResult> {
  const { createWorker } = await import("tesseract.js");
  const { canvas, scale } = prepare(image);

  const worker = await createWorker("eng", 1, {
    logger: (m) =>
      onProgress({
        stage: STAGE_LABELS[m.status] ?? m.status,
        progress: typeof m.progress === "number" ? m.progress : 0,
      }),
  });

  try {
    const { data } = await worker.recognize(canvas, {}, { blocks: true });
    const lines: OcrLine[] = [];
    let wordCount = 0;
    for (const block of data.blocks ?? []) {
      for (const paragraph of block.paragraphs) {
        for (const line of paragraph.lines) {
          const words = line.words
            .filter((w) => w.text.trim().length > 0)
            .map((w) => ({
              text: w.text,
              confidence: w.confidence,
              box: {
                x: w.bbox.x0 / scale,
                y: w.bbox.y0 / scale,
                w: (w.bbox.x1 - w.bbox.x0) / scale,
                h: (w.bbox.y1 - w.bbox.y0) / scale,
              },
            }));
          if (words.length > 0) {
            wordCount += words.length;
            lines.push({ words });
          }
        }
      }
    }
    return {
      lines,
      text: lines.map((l) => l.words.map((w) => w.text).join(" ")).join("\n"),
      wordCount,
      confidence: wordCount > 0 && Number.isFinite(data.confidence) ? data.confidence : null,
    };
  } finally {
    await worker.terminate();
  }
}
