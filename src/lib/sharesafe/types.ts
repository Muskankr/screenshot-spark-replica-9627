export type Category = "email" | "phone" | "url" | "id" | "address";

/** Rectangle in original image pixels. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface OcrWord {
  text: string;
  /** 0–100, as reported by the OCR engine. */
  confidence: number;
  box: Box;
}

export interface OcrLine {
  words: OcrWord[];
}

export interface OcrResult {
  lines: OcrLine[];
  text: string;
  wordCount: number;
  /** Mean page confidence 0–100, or null when the engine reported none. */
  confidence: number | null;
}

export interface Detection {
  id: string;
  category: Category;
  text: string;
  /** Mean OCR confidence of the words involved, or null when unavailable. */
  confidence: number | null;
  box: Box;
}

export interface ManualBox {
  id: string;
  box: Box;
}

export type RedactionStyle = "solid" | "blur";
