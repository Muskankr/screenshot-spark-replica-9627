import { describe, expect, it } from "vitest";

import { classifyNumeric, detectSensitive, findMatches } from "./detection";
import type { OcrLine } from "./types";

const categories = (text: string) => findMatches(text).map((m) => m.category);
const texts = (text: string) => findMatches(text).map((m) => text.slice(m.start, m.end));

function lineOf(text: string, y = 0): OcrLine {
  let x = 0;
  return {
    words: text.split(" ").map((word) => {
      const box = { x, y, w: word.length * 10, h: 20 };
      x += word.length * 10 + 10;
      return { text: word, confidence: 90, box };
    }),
  };
}

describe("sensitive information detection", () => {
  it("detects email addresses", () => {
    expect(texts("Email: aarav.mehta@example.com")).toEqual(["aarav.mehta@example.com"]);
    expect(categories("Email: aarav.mehta@example.com")).toEqual(["email"]);
  });

  it("detects Indian phone formats", () => {
    for (const phone of ["+91 98765 43210", "9876543210", "098765 43210", "+91-9876543210"]) {
      expect(classifyNumeric(phone)).toBe("phone");
    }
    expect(texts("Call me on +91 98765 43210 today")).toEqual(["+91 98765 43210"]);
  });

  it("detects other phone formats", () => {
    expect(classifyNumeric("(415) 555-0132")).toBe("phone");
    expect(classifyNumeric("+44 20 7946 0958")).toBe("phone");
  });

  it("detects URLs", () => {
    expect(texts("Portal: https://portal.example.edu/aarav.")).toEqual([
      "https://portal.example.edu/aarav",
    ]);
    expect(categories("visit www.example.org or example.in/login")).toEqual(["url", "url"]);
  });

  it("detects long numeric identifiers but not short numbers or dates", () => {
    expect(categories("Student ID: 2026 0481 7735")).toEqual(["id"]);
    expect(classifyNumeric("123456789")).toBe("id");
    expect(classifyNumeric("12345678")).toBeNull();
    expect(classifyNumeric("2026-12-08")).toBeNull();
  });

  it("detects address-like text", () => {
    expect(categories("Address: 42 Lakeview Road, Indiranagar")).toEqual(["address"]);
    expect(categories("Bengaluru, Karnataka 560038")).toEqual(["address"]);
    expect(categories("See you at lunch tomorrow")).toEqual([]);
  });

  it("does not report the domain of an email as a separate URL", () => {
    expect(categories("aarav.mehta@example.com")).toEqual(["email"]);
  });

  it("maps a match to the bounding box of the words it covers", () => {
    const [detection] = detectSensitive([lineOf("Phone: +91 98765 43210", 40)]);
    expect(detection?.category).toBe("phone");
    // "Phone:" is 60 wide + 10 gap, so the number starts at x=70 and spans 3 words.
    expect(detection?.box).toEqual({ x: 70, y: 40, w: 150, h: 20 });
    expect(detection?.confidence).toBe(90);
  });
});
