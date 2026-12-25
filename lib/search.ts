import type { Resource } from "./data";

/** Words that don't narrow a search. */
const FILLER = new Set("a an and the of for in on or to with about at by from my me i is are how do some any material materials resource resources".split(" "));

/** Other names people type for a tool or topic. */
const ALIASES: [RegExp, string][] = [
  [/\b(gen\s?ai|chat\s?gpt|llms?|large language models?)\b/g, "generative ai"],
  [/\bpowerbi\b/g, "power bi"],
  [/\bgaap\b/g, "accounting"],
];

const words = (s: string) => s.toLowerCase().replace(/[’']/g, "").split(/[^a-z0-9&]+/).filter(Boolean);

/** "auditing" and "audits" both find "audit". Short words are left alone. */
const stem = (w: string) => {
  if (/(x|ch|sh|ss)es$/.test(w)) return w.slice(0, -2);
  const m = /^(.{4,}?)(ing|ed|s)$/.exec(w);
  return m ? m[1] : w;
};

/** The words a search looks for. Filler words only count when there is nothing else. */
export function searchTerms(q: string): string[] {
  let s = " " + q.toLowerCase() + " ";
  ALIASES.forEach(([re, to]) => (s = s.replace(re, to)));
  return [...new Set(words(s).filter((w) => !FILLER.has(w)))];
}

/** Short words like AI, BI, R, and tax have to match a whole word. Longer ones can be the start of one. */
const hit = (term: string, list: string[]) => {
  if (term.length <= 3) return list.includes(term) || list.includes(term + "s");
  const st = stem(term);
  return list.some((w) => w.startsWith(st));
};

const index = new WeakMap<Resource, [string[], number][]>();

function fieldsOf(r: Resource) {
  let f = index.get(r);
  if (!f) {
    f = [
      [words(r.title), 12],
      [[r.id.toLowerCase(), r.id.slice(4), "tme"], 12],
      [words(r.authors), 9],
      [words(r.tools.join(" ")), 8],
      [words(r.disc + " " + r.discipline), 6],
      [words(r.type), 5],
      [words(r.inst), 5],
      [words(r.summary), 3],
      [words(r.level + " " + r.includes.map((i) => i.label).join(" ") + " " + r.license), 2],
    ];
    index.set(r, f);
  }
  return f;
}

/** How well a material matches a search: 0 unless every word is somewhere in it. */
export function searchScore(r: Resource, q: string): number {
  const terms = searchTerms(q);
  if (!terms.length) return 1;
  let total = 0;
  for (const t of terms) {
    let best = 0;
    for (const [list, weight] of fieldsOf(r)) if (weight > best && hit(t, list)) best = weight;
    if (!best) return 0;
    total += best;
  }
  // The words together, as typed, in the title.
  const phrase = words(q).join(" ");
  if (phrase.length > 2 && (" " + words(r.title).join(" ") + " ").includes(" " + phrase)) total += 15;
  return total;
}
