import { describe, it, expect } from "vitest";
import { analyze, renderAnnotatedHTML } from "../src";

function htmlFor(s: string) {
  const res = analyze(s);
  return renderAnnotatedHTML(res.text, res.annotations);
}

describe("rules coverage", () => {
  it("lam shamsiyyah vs qamariyyah", () => {
    const shamsi = htmlFor("الشَّمْس");
    const qamari = htmlFor("القَمَر");
    expect(shamsi).toContain("tajweed-lam-shamsiyyah");
    expect(qamari).toContain("tajweed-lam-qamariyyah");
  });

  it("qalqalah detection", () => {
    const html = htmlFor("أَحَدْ"); // ends with دْ
    expect(html).toContain("tajweed-qalqalah");
  });

  it("meem sakinah cases", () => {
    const idghamMimi = htmlFor("كَم مَالٍ");
    const ikhfaShafawi = htmlFor("عَلَيْهِم بِمَا");
    const izharShafawi = htmlFor("لَهُمْ مَا");
    expect(idghamMimi).toContain("tajweed-idgham-mimi");
    expect(ikhfaShafawi).toContain("tajweed-ikhfa-shafawi");
    expect(izharShafawi).toContain("tajweed-izhar-shafawi");
  });

  it("noon/tanween pipeline", () => {
    const izhar = htmlFor("مِنْ ءَايَاتِ");
    const ikhfa = htmlFor("مِنْ كُلِّ");
    const idghamGh = htmlFor("مِنْ يَوْمٍ");
    const idghamNoGh = htmlFor("مِنْ رَبِّهِمْ");
    const iqlab = htmlFor("سَمِيعٌ بَصِيرٌ");

    expect(izhar).toContain("tajweed-izhar");
    expect(ikhfa).toContain("tajweed-ikhfa");
    expect(idghamGh).toContain("tajweed-idgham-with-ghunna");
    expect(idghamNoGh).toContain("tajweed-idgham-without-ghunna");
    expect(iqlab).toContain("tajweed-iqlab");
  });

  it("inline snapshot: short phrase", () => {
    const html = htmlFor("قُلْ أَعُوذُ");
    expect(html).toMatchInlineSnapshot();
  });
});
