// Tajweed analysis library (TypeScript)
// Practical subset of tajweed rules with tokenization and HTML rendering helpers.

export type RuleType =
  | "izhar"
  | "ikhfa"
  | "idgham-with-ghunna"
  | "idgham-without-ghunna"
  | "iqlab"
  | "ikhfa-shafawi"
  | "idgham-mimi"
  | "izhar-shafawi"
  | "qalqalah"
  | "lam-shamsiyyah"
  | "lam-qamariyyah"
  | "madd-tabi'i";

export type Annotation = {
  start: number; // token index
  end: number; // non-inclusive
  type: RuleType;
};

export type AnalysisResult = {
  text: string;
  annotations: Annotation[];
};

const ARABIC_DIACRITICS = /[\u064B-\u0652\u0670\u0653-\u0656]/; // tanwin, harakat, sukun, dagger alif, maddah etc
const NOON = "\u0646"; // ن
const MEEM = "\u0645"; // م
const LAM = "\u0644"; // ل
const ALIF = "\u0627"; // ا
const HAMZA = "\u0621"; // ء

const SHADDA = "\u0651";
const SUKUN = "\u0652";
const FATHA = "\u064E";
const DAMMA = "\u064F";
const KASRA = "\u0650";
const FATHATAN = "\u064B";
const DAMMATAN = "\u064C";
const KASRATAN = "\u064D";

const IKHFA_LETTERS = new Set("ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك".split(" "));
const IDGHAM_WITH_GHUNNA = new Set("ي ن م و".split(" "));
const IDGHAM_WITHOUT_GHUNNA = new Set("ل ر".split(" "));
const IQLAB_LETTERS = new Set(["ب"]);
const IZHAR_HALAQI = new Set("ء ه ع ح غ خ".split(" "));

const SHAMSIYYAH = new Set("ت ث د ذ ر ز س ش ص ض ط ظ ل ن".split(" "));
const QAMARIYYAH = new Set("ا ب ج ح خ ع غ ف ق ك م ه و ي".split(" "));

const QALQALAH = new Set("ق ط ب ج د".split(" "));

const ALIF_MAD_LETTER = ALIF; // ا
const WAW = "\u0648"; // و
const YA = "\u064A"; // ي

export type Token = {
  base: string;
  diacritics: string[];
  raw: string; // base + diacritics
};

export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const chars = Array.from(text);
  for (let i = 0; i < chars.length; ) {
    const ch = chars[i];
    if (/\p{Script=Arabic}/u.test(ch)) {
      const base = ch;
      const di: string[] = [];
      let j = i + 1;
      while (j < chars.length && ARABIC_DIACRITICS.test(chars[j])) {
        di.push(chars[j]);
        j++;
      }
      tokens.push({ base, diacritics: di, raw: base + di.join("") });
      i = j;
    } else {
      tokens.push({ base: ch, diacritics: [], raw: ch });
      i++;
    }
  }
  return tokens;
}

function has(t: Token, d: string) {
  return t.diacritics.includes(d);
}
function isTanween(t: Token) {
  return has(t, FATHATAN) || has(t, DAMMATAN) || has(t, KASRATAN);
}
function isSakin(t: Token) {
  return has(t, SUKUN) || isTanween(t);
}
function nextArabic(tokens: Token[], idx: number) {
  for (let i = idx + 1; i < tokens.length; i++) if (/\p{Script=Arabic}/u.test(tokens[i].base)) return i;
  return -1;
}
function prevArabic(tokens: Token[], idx: number) {
  for (let i = idx - 1; i >= 0; i--) if (/\p{Script=Arabic}/u.test(tokens[i].base)) return i;
  return -1;
}

export function analyze(text: string): AnalysisResult {
  const tokens = tokenize(text);
  const ann: Annotation[] = [];

  // Noon sakinah / Tanween
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.base === NOON && (isSakin(t) || !t.diacritics.length)) {
      const j = nextArabic(tokens, i);
      if (j !== -1) {
        const n = tokens[j].base;
        if (IQLAB_LETTERS.has(n)) ann.push({ start: i, end: i + 1, type: "iqlab" });
        else if (IDGHAM_WITH_GHUNNA.has(n)) ann.push({ start: i, end: i + 1, type: "idgham-with-ghunna" });
        else if (IDGHAM_WITHOUT_GHUNNA.has(n)) ann.push({ start: i, end: i + 1, type: "idgham-without-ghunna" });
        else if (IKHFA_LETTERS.has(n)) ann.push({ start: i, end: i + 1, type: "ikhfa" });
        else if (IZHAR_HALAQI.has(n)) ann.push({ start: i, end: i + 1, type: "izhar" });
      }
    } else if (isTanween(t)) {
      const j = nextArabic(tokens, i);
      if (j !== -1) {
        const n = tokens[j].base;
        if (IQLAB_LETTERS.has(n)) ann.push({ start: i, end: i + 1, type: "iqlab" });
        else if (IDGHAM_WITH_GHUNNA.has(n)) ann.push({ start: i, end: i + 1, type: "idgham-with-ghunna" });
        else if (IDGHAM_WITHOUT_GHUNNA.has(n)) ann.push({ start: i, end: i + 1, type: "idgham-without-ghunna" });
        else if (IKHFA_LETTERS.has(n)) ann.push({ start: i, end: i + 1, type: "ikhfa" });
        else if (IZHAR_HALAQI.has(n)) ann.push({ start: i, end: i + 1, type: "izhar" });
      }
    }
  }

  // Meem sakinah
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.base === MEEM && isSakin(t)) {
      const j = nextArabic(tokens, i);
      if (j !== -1) {
        const n = tokens[j];
        if (n.base === MEEM) ann.push({ start: i, end: i + 1, type: "idgham-mimi" });
        else if (n.base === "\u0628") ann.push({ start: i, end: i + 1, type: "ikhfa-shafawi" });
        else ann.push({ start: i, end: i + 1, type: "izhar-shafawi" });
      }
    }
  }

  // Qalqalah
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (QALQALAH.has(t.base) && (has(t, SUKUN) || i === tokens.length - 1)) {
      ann.push({ start: i, end: i + 1, type: "qalqalah" });
    }
  }

  // Lam shamsiyyah / qamariyyah
  for (let i = 0; i < tokens.length - 2; i++) {
    if (tokens[i].base === ALIF && tokens[i + 1].base === LAM) {
      const j = nextArabic(tokens, i + 1);
      if (j !== -1) {
        const n = tokens[j].base;
        if (SHAMSIYYAH.has(n)) ann.push({ start: i + 1, end: i + 2, type: "lam-shamsiyyah" });
        else if (QAMARIYYAH.has(n)) ann.push({ start: i + 1, end: i + 2, type: "lam-qamariyyah" });
      }
    }
  }

  // Madd tabi'i
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const p = prevArabic(tokens, i);
    if (t.base === ALIF_MAD_LETTER && p !== -1 && has(tokens[p], FATHA)) {
      ann.push({ start: i - 1, end: i + 1, type: "madd-tabi'i" });
    } else if (t.base === WAW && p !== -1 && has(tokens[p], DAMMA) && !has(t, SUKUN)) {
      ann.push({ start: i - 1, end: i + 1, type: "madd-tabi'i" });
    } else if (t.base === YA && p !== -1 && has(tokens[p], KASRA) && !has(t, SUKUN)) {
      ann.push({ start: i - 1, end: i + 1, type: "madd-tabi'i" });
    }
  }

  return { text, annotations: mergeOverlaps(ann) };
}

function mergeOverlaps(ann: Annotation[]): Annotation[] {
  const sorted = [...ann].sort((a, b) => a.start - b.start || a.end - b.end);
  const res: Annotation[] = [];
  for (const a of sorted) {
    const last = res[res.length - 1];
    if (last && last.type === a.type && a.start <= last.end) last.end = Math.max(last.end, a.end);
    else res.push({ ...a });
  }
  return res;
}

export function renderAnnotatedHTML(text: string, annotations: Annotation[]): string {
  const tokens = tokenize(text);
  const boundaries = new Map<number, Annotation[]>();
  const closes = new Map<number, Annotation[]>();
  for (const a of annotations) {
    if (!boundaries.has(a.start)) boundaries.set(a.start, []);
    boundaries.get(a.start)!.push(a);
    if (!closes.has(a.end)) closes.set(a.end, []);
    closes.get(a.end)!.push(a);
  }
  let html = "";
  for (let i = 0; i < tokens.length; i++) {
    if (boundaries.has(i)) for (const a of boundaries.get(i)!) html += `<span class="tajweed-${a.type}">`;
    html += escapeHtml(tokens[i].raw);
    if (closes.has(i + 1)) for (const _ of closes.get(i + 1)!.slice().reverse()) html += "</span>";
  }
  return html;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
