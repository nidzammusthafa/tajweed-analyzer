import { describe, it, expect } from "vitest";
import { analyze, renderAnnotatedHTML } from "../src";

describe("tajweed-analyzer", () => {
  it("tokenizes and annotates basic noon/tanween rules", () => {
    const input = "مِنْ رَبِّ النَّاسِ";
    const res = analyze(input);
    expect(res.annotations.length).toBeGreaterThan(0);
  });

  it("renders HTML with tajweed classes", () => {
    const input = "قُلْ أَعُوذُ";
    const res = analyze(input);
    const html = renderAnnotatedHTML(res.text, res.annotations);
    expect(html).toMatch(/<span class=\"tajweed-/);
  });
});
