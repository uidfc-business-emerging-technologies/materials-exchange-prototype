// The contribute form's data: what it holds, the sample files, and how it turns into a submission.
// The form is saved as it is to `mine` in the demo state (lib/demo.tsx), so a draft opens where it was left.
import { PLACEHOLDER_COVERS, placeholderCover } from "@/lib/covers";
import { includesOf, type CatalogEntry, type SentMaterial } from "@/lib/catalog";
import { authorHref, AUTHORS, disciplines, WITHOUT_ART, type DisciplineKey, type FileIconName, type LicenseName, type Member, type Person, type ResourceType } from "@/lib/data";

export type Status = "uploading" | "accepted" | "flagged" | "rejected";
export type Phase = "empty" | "reading" | "uploaded" | "drafted";

export interface Upload {
  id: number;
  name: string;
  meta: string;
  icon: FileIconName;
  role: string;
  anyone: boolean;
  aiRole: boolean;
  status: Status;
  pct: number;
  final: Exclude<Status, "uploading">;
  msg: string;
}

export interface AuthorRow {
  id: string;
  name: string;
  title: string;
  inst: string;
  link: string;
  you?: boolean;
  editing?: boolean;
  isNew?: boolean;
  found?: boolean;
  /** A member of the exchange, added by email: their details come from their profile. */
  member?: boolean;
}

/** What finding a co-author by email turned up. */
export type Lookup = { kind: "invalid" } | { kind: "none"; email: string } | { kind: "listed"; name: string } | { kind: "found"; member: Member } | { kind: "added"; name: string };

export type AiKey = "title" | "type" | "disc" | "level" | "time" | "summary" | "objectives" | "tools" | "topics";

export interface FormState {
  n: number;
  phase: Phase;
  autofill: boolean;
  readStep: number;
  dragOver: boolean;
  drafted: boolean;
  /** Which placeholder cover the preview shows (PLACEHOLDER_COVERS, wrapping around). */
  coverN: number;
  lic: number;
  type: ResourceType;
  discs: DisciplineKey[];
  level: string;
  time: string;
  title: string;
  summary: string;
  objectives: string[];
  tools: string[];
  topics: string[];
  toolDraft: string;
  topicDraft: string;
  authors: AuthorRow[];
  corresponding: string;
  memberEmail: string;
  lookup: Lookup | null;
  nextId: number;
  uploads: Upload[];
  ai: Partial<Record<AiKey, boolean | "check">>;
  attest: boolean[];
  awards: boolean;
}

export const GATED = ["Teaching note", "Solution"];
export const ROLES = ["Case", "Dataset", "Teaching note", "Solution", "Exhibit", "Slides", "Starter file", "Instructions", "Other"];
export const LEVELS = ["Introductory undergraduate", "Upper undergraduate", "Graduate", "MBA"];
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SAMPLE = [
  { name: "ai-memos-case.pdf", meta: "PDF, 1.4 MB" },
  { name: "memo-packet-exhibit.pdf", meta: "PDF, 880 KB", flag: "Possible personal data: 2 email addresses on page 3. Mask them before you submit, or an admin will ask you to." },
  { name: "ai-memos-teaching-note.pdf", meta: "PDF, 2.1 MB" },
  { name: "memo-scoring.xlsm", meta: "XLSM, 3.2 MB" },
];

export function iconFor(role: string, name: string): FileIconName {
  const ext = (name.split(".").pop() || "").toLowerCase();
  if (role === "Teaching note") return "book-open";
  if (role === "Solution") return "key-round";
  if (/^(xlsx|xls|xlsm|csv)$/.test(ext)) return "file-spreadsheet";
  if (ext === "ipynb") return "file-code";
  return "file-text";
}

export function makeFile(f: { name: string; meta: string; flag?: string }, id: number): Upload {
  const ext = (f.name.split(".").pop() || "").toLowerCase();
  let final: Upload["final"] = "accepted";
  let msg = "";
  if (/^(xlsm|docm|pptm|xlsb)$/.test(ext)) {
    final = "rejected";
    msg = "Files with macros can't be shared. Save it as .xlsx and upload it again.";
  } else if (/^(exe|dmg|app|bat|sh|js|msi)$/.test(ext)) {
    final = "rejected";
    msg = "This file type can't be shared.";
  } else if (f.flag) {
    final = "flagged";
    msg = f.flag;
  }
  return { id, name: f.name, meta: f.meta, icon: iconFor("", f.name), role: "", anyone: true, aiRole: false, status: "uploading", pct: 0, final, msg };
}

export function guessRole(name: string) {
  const low = name.toLowerCase();
  const ext = low.split(".").pop() || "";
  if (/teaching|note/.test(low)) return "Teaching note";
  if (/solution|answer|key/.test(low)) return "Solution";
  if (/exhibit|appendix/.test(low)) return "Exhibit";
  if (/slide/.test(low) || /^pptx?$/.test(ext)) return "Slides";
  if (/^(csv|xlsx|xls)$/.test(ext)) return "Dataset";
  if (ext === "ipynb") return "Starter file";
  if (/instruction|assignment/.test(low)) return "Instructions";
  return "Case";
}

export function roleFiles(list: Upload[], existing: Upload[] = []): Upload[] {
  let caseSeen = existing.some((f) => f.role === "Case");
  return list.map((f) => {
    if (f.final === "rejected" || f.role) return f;
    let role = guessRole(f.name);
    if (role === "Case") {
      if (caseSeen) role = "Other";
      caseSeen = true;
    }
    return { ...f, role, anyone: !GATED.includes(role), aiRole: true, icon: iconFor(role, f.name) };
  });
}

/** What the automatic fill finds in the sample files. */
export const DRAFT: Partial<FormState> = {
  title: "Reviewing AI-Written Audit Memos at Linden & Cole",
  type: "Case",
  discs: ["audit", "emtech"],
  level: "Graduate",
  time: "90 minutes",
  summary: "Students review five audit memos, three of them drafted by a generative AI assistant, and decide what a senior has to check before signing off.",
  objectives: ["Find unsupported claims in an AI-drafted audit memo.", "Compare a memo with the evidence it cites.", "Write review steps for AI-assisted audit documentation."],
  tools: ["Generative AI", "Excel"],
  topics: ["audit documentation", "professional skepticism", "AI governance"],
  ai: { title: true, type: true, disc: true, level: "check", time: true, summary: true, objectives: true, tools: true, topics: true },
};

export const CO_AUTHORS: AuthorRow[] = [{ id: "so", name: "Sam Ortega", title: "Assistant Professor of Information Systems", inst: "Prairie Lakes College", link: "", found: true }];

export function fileMeta(f: File) {
  const ext = (f.name.split(".").pop() || "file").toUpperCase();
  const kb = (f.size || 0) / 1024;
  return ext + ", " + (kb < 1024 ? Math.max(1, Math.round(kb)) + " KB" : (kb / 1024).toFixed(1) + " MB");
}

/** The licenses in the order the form lists them; the first is picked for you. */
export const LICENSE_CODES: LicenseName[] = ["CC BY 4.0", "CC BY-NC 4.0", "CC BY-NC-SA 4.0"];

/** `coverN` for a material that has its own cover already. */
export const OWN_COVER = -1;

export const placeholderAt = (coverN: number) => (coverN === OWN_COVER ? undefined : placeholderCover(coverN));

/** An empty form, with the contributor as its first author. */
export const blankForm = (me: Person): FormState => ({
  n: 1,
  phase: "empty",
  autofill: true,
  readStep: 0,
  dragOver: false,
  drafted: false,
  coverN: 0,
  lic: 0,
  type: "Case",
  discs: [],
  level: "Upper undergraduate",
  time: "",
  title: "",
  summary: "",
  objectives: [""],
  tools: [],
  topics: [],
  toolDraft: "",
  topicDraft: "",
  authors: [{ id: "me", name: me.name, you: true, title: me.title, inst: me.inst, link: "" }],
  corresponding: "me",
  memberEmail: "",
  lookup: null,
  nextId: 20,
  uploads: [],
  ai: {},
  attest: [false, false, false, false],
  awards: false,
});

const FLAG_ADVICE = "Fix this before you send it again, or an admin will ask you to.";

/** The form for a material that's already on the exchange or in review, filled in from what was sent. */
export function formFrom(e: CatalogEntry, me: Person, objectives: string[] = []): FormState {
  const cover = e.r.placeholder ? PLACEHOLDER_COVERS.findIndex((p) => p === e.r.placeholder) : WITHOUT_ART.has(e.r.id) || e.status === "inreview" ? PLACEHOLDER_COVERS.indexOf(placeholderCover(e.r.id)) : OWN_COVER;
  const list = e.objectives || objectives;
  return {
    ...blankForm(me),
    phase: "uploaded",
    coverN: cover,
    lic: Math.max(0, LICENSE_CODES.indexOf(e.r.license)),
    type: e.r.type,
    discs: e.discs,
    level: e.r.level,
    time: e.r.time,
    title: e.r.title,
    summary: e.r.summary,
    objectives: list.length ? list : [""],
    tools: e.r.tools,
    authors: e.people.map((p, i) =>
      p.name === me.name
        ? { id: "me", name: p.name, you: true, title: p.title || me.title, inst: p.inst, link: "" }
        : { id: "p" + i, name: p.name, title: p.title || AUTHORS[p.name]?.title || "", inst: p.inst, link: AUTHORS[p.name] ? authorHref(p.name) : "", member: !!AUTHORS[p.name] },
    ),
    uploads: e.files.map((f, i) => {
      const status = f.flag ? "flagged" : "accepted";
      return { id: i + 1, name: f.name, meta: f.format + ", " + f.size, icon: f.icon, role: f.role, anyone: !f.gated, aiRole: false, status, pct: 100, final: status, msg: f.flag ? f.flag.replace(/^Flagged: (.)/, (_, c: string) => c.toUpperCase()) + ". " + FLAG_ADVICE : "" } as Upload;
    }),
  };
}

/** Priya's sample draft: about half done. */
export const payrollDraft = (me: Person): FormState => ({
  ...blankForm(me),
  n: 2,
  phase: "uploaded",
  coverN: 1,
  type: "Data exercise",
  discs: ["audit"],
  time: "75 minutes",
  title: "Analytical Procedures on Payroll Data",
  summary: "Students build expectations for monthly payroll at a regional grocer and look into the differences.",
  objectives: ["Build an expectation for payroll expense from headcount and pay rates.", ""],
  tools: ["Excel"],
  uploads: [
    { id: 1, name: "payroll-instructions.docx", meta: "DOCX, 64 KB", icon: "file-text", role: "Instructions", anyone: true, aiRole: false, status: "accepted", pct: 100, final: "accepted", msg: "" },
    { id: 2, name: "payroll-2025.xlsx", meta: "XLSX, 1.8 MB", icon: "file-spreadsheet", role: "Dataset", anyone: true, aiRole: false, status: "accepted", pct: 100, final: "accepted", msg: "" },
  ],
});

/** What's sent for review. An update keeps the material's course count and its place in the newest-first order. */
export function toSent(s: FormState, id: string, version: number, was?: { used: number; added: number }): SentMaterial {
  const people = s.authors.filter((a) => a.name.trim()).map((a) => ({ name: a.name.trim(), title: a.title.trim(), inst: a.inst.trim() }));
  const files = s.uploads
    .filter((f) => f.status !== "rejected")
    .map((f) => {
      const [format, size] = f.meta.split(", ");
      return { role: f.role || "Other", icon: f.icon, name: f.name, format, size, gated: !f.anyone, flag: f.final === "flagged" ? "Flagged: " + (f.msg.split(/[:.]/)[0] || "possible personal data").toLowerCase() : undefined };
    });
  const labels = s.discs.map((k) => disciplines.find((d) => d.d === k)?.label || "Other");
  const insts = [...new Set(people.map((p) => p.inst).filter(Boolean))];
  return {
    at: Date.now(),
    version,
    r: {
      id,
      d: s.discs[0] || "other",
      disc: labels[0] || "Other",
      discipline: labels.join(", ") || "Other",
      type: s.type,
      title: s.title.trim() || "Untitled",
      summary: s.summary.trim(),
      authors: people.map((p) => p.name).join(", "),
      inst: insts.join(", "),
      level: s.level,
      time: s.time,
      tools: s.tools,
      inc: includesOf(files),
      used: was?.used || 0,
      license: LICENSE_CODES[s.lic],
      added: was?.added || Date.now(),
      placeholder: placeholderAt(s.coverN),
    },
    discs: s.discs.length ? s.discs : ["other"],
    files,
    people,
    objectives: s.objectives.map((o) => o.trim()).filter(Boolean),
  };
}

/** "today", "yesterday", or "3 days ago", for when a draft was saved. */
export function savedAgo(at: number) {
  const day = (ms: number) => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60000) / 86400000);
  const n = day(Date.now()) - day(at);
  return n < 1 ? "today" : n === 1 ? "yesterday" : n + " days ago";
}
