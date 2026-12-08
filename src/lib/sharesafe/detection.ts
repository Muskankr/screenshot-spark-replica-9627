import type { Box, Category, Detection, OcrLine, OcrWord } from "./types";

interface RawMatch {
  start: number;
  end: number;
  category: Category;
}

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const URL_RE =
  /(?:https?:\/\/|www\.)[^\s<>"']+|\b(?:[a-z0-9-]+\.)+(?:com|org|net|io|in|co|edu|gov|app|dev|ai|me|info|xyz|uk|us)\b(?:\/[^\s<>"']*)?/gi;
const NUMERIC = /(?<![\w@])\+?\(?\d[\d ().-]*\d/g;
const DATE_LIKE = /^\d{1,4}[-.]\d{1,2}[-.]\d{1,4}$/;
const US_PHONE = /^\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}$/;

const STREET_WORDS =
  "street|st|road|rd|avenue|ave|lane|ln|drive|dr|boulevard|blvd|marg|nagar|colony|layout|cross|main|sector|phase|block|way|court|place|square|chowk|gali|enclave|apartments?|towers?|residency|society";
const STREET_LINE = new RegExp(
  `\\b\\d{1,5}[A-Za-z]?[,\\s]+(?:[A-Za-z0-9.'-]+,?\\s+){0,4}(?:${STREET_WORDS})\\b`,
  "i",
);
const ADDRESS_LABEL =
  /\b(?:address|addr|flat|house|h\.?\s?no|plot|door\s?no|apt|apartment|floor|p\.?\s?o\.?\s?box|pin\s?code|zip\s?code)\b/i;
const INDIAN_PIN_WITH_PLACE = /[A-Za-z]{3,}[\s,.-]+[1-9]\d{2}\s?\d{3}\b/;
const US_STATE_ZIP = /\b[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/;
const LEADING_ADDRESS_LABEL = /^\s*(?:address|addr)\s*[:\-–]?\s*/i;

/** Minimum digit count for something to count as a "long numeric identifier". */
export const MIN_ID_DIGITS = 9;

export function classifyNumeric(raw: string): "phone" | "id" | null {
  const value = raw.trim();
  if (DATE_LIKE.test(value)) return null;
  const digits = value.replace(/\D/g, "");
  const len = digits.length;
  if (value.startsWith("+") && len >= 10 && len <= 15) return "phone";
  if (len === 10 && /^[6-9]/.test(digits)) return "phone"; // Indian mobile
  if (len === 11 && /^0[6-9]/.test(digits)) return "phone"; // 0-prefixed Indian mobile
  if (len === 12 && /^91[6-9]/.test(digits)) return "phone"; // 91-prefixed Indian mobile
  if (US_PHONE.test(value)) return "phone";
  if (len >= MIN_ID_DIGITS) return "id";
  return null;
}

function collect(re: RegExp, text: string, category: Category, out: RawMatch[]) {
  re.lastIndex = 0;
  for (const m of text.matchAll(re)) {
    const start = m.index;
    let end = start + m[0].length;
    while (end > start && /[.,;:!?)\]]/.test(text.charAt(end - 1))) end--;
    if (end > start) out.push({ start, end, category });
  }
}

function addressRange(text: string): { start: number; end: number } | null {
  const hasDigit = /\d/.test(text);
  const looksLikeAddress =
    STREET_LINE.test(text) ||
    (hasDigit && ADDRESS_LABEL.test(text)) ||
    INDIAN_PIN_WITH_PLACE.test(text) ||
    US_STATE_ZIP.test(text);
  if (!looksLikeAddress) return null;
  const label = LEADING_ADDRESS_LABEL.exec(text);
  const start = label ? label[0].length : 0;
  const end = text.trimEnd().length;
  return end > start ? { start, end } : null;
}

/** Finds sensitive-looking spans in one line of text. Pure; no OCR involved. */
export function findMatches(text: string): RawMatch[] {
  const candidates: RawMatch[] = [];
  collect(EMAIL, text, "email", candidates);
  collect(URL_RE, text, "url", candidates);

  NUMERIC.lastIndex = 0;
  for (const m of text.matchAll(NUMERIC)) {
    const kind = classifyNumeric(m[0]);
    if (kind) candidates.push({ start: m.index, end: m.index + m[0].length, category: kind });
  }

  // Earlier candidates win overlaps: email > url > phone/id.
  const accepted: RawMatch[] = [];
  for (const c of candidates) {
    if (!accepted.some((a) => c.start < a.end && c.end > a.start)) accepted.push(c);
  }

  const address = addressRange(text);
  if (address) {
    const coveredByOther = accepted.some((a) => a.start <= address.start && a.end >= address.end);
    if (!coveredByOther) accepted.push({ ...address, category: "address" });
  }

  return accepted.sort((a, b) => a.start - b.start);
}

function union(boxes: Box[]): Box {
  const x0 = Math.min(...boxes.map((b) => b.x));
  const y0 = Math.min(...boxes.map((b) => b.y));
  const x1 = Math.max(...boxes.map((b) => b.x + b.w));
  const y1 = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Maps text matches back onto OCR word boxes so each detection has a region. */
export function detectSensitive(lines: OcrLine[]): Detection[] {
  const detections: Detection[] = [];

  lines.forEach((line, lineIndex) => {
    const words = line.words.filter((w) => w.text.trim().length > 0);
    if (words.length === 0) return;

    let text = "";
    const spans: { start: number; end: number; word: OcrWord }[] = [];
    for (const word of words) {
      if (text.length > 0) text += " ";
      const start = text.length;
      text += word.text;
      spans.push({ start, end: text.length, word });
    }

    for (const match of findMatches(text)) {
      const hit = spans.filter((s) => s.start < match.end && s.end > match.start);
      if (hit.length === 0) continue;
      const confidences = hit.map((s) => s.word.confidence).filter((c) => Number.isFinite(c));
      detections.push({
        id: `d-${lineIndex}-${match.start}-${match.category}`,
        category: match.category,
        text: text.slice(match.start, match.end),
        confidence:
          confidences.length > 0
            ? confidences.reduce((a, b) => a + b, 0) / confidences.length
            : null,
        box: union(hit.map((s) => s.word.box)),
      });
    }
  });

  return detections;
}
