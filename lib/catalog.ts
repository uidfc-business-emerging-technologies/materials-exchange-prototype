"use client";

// What's on the exchange right now: the sample materials, plus what admins and authors changed in
// this browser. Browse, Home, author pages, resource pages, and the admin tables all read from
// here, so a decision on one screen shows on the others. There is no backend (see lib/demo.tsx).
import { useMemo } from "react";
import { placeholderCover } from "./covers";
import { byId, detailOf, disciplines, filesFor, peopleFor, R, recordById, resources, unlisted, type DisciplineKey, type FileEntry, type FileIconName, type IncludeKey, type LicenseName, type Resource, type ResourceDetail, type ResourceType } from "./data";
import { useDemo } from "./demo";
import { UNLISTED_CHANGES, UNLISTED_STATUS } from "./unlisted";

export type MaterialStatus = "published" | "inreview" | "unpublished" | "declined";

export interface Person {
  name: string;
  inst: string;
  title?: string;
}

/** An admin's changes to a material, saved from the Materials table and Edit material. */
export interface MaterialPatch {
  deleted?: boolean;
  status?: "published" | "inreview" | "unpublished";
  featured?: boolean;
  title?: string;
  summary?: string;
  type?: string;
  level?: string;
  time?: string;
  license?: LicenseName;
  d?: DisciplineKey;
  discs?: DisciplineKey[];
  discipline?: string;
  authorList?: Person[];
  files?: { role: string; name?: string; gated: boolean }[];
  /** Cover shuffles; 0 is the original placeholder. */
  cover?: number;
  updated?: string;
  history?: { when: string; what: string }[];
}

/** A material as its contributor sent it. */
export interface SentMaterial {
  /** When it was sent, in milliseconds. */
  at: number;
  r: Omit<Resource, "includes">;
  discs: DisciplineKey[];
  files: FileEntry[];
  people: Person[];
  /** Unset for a material whose overview is still the one the site came with (lib/overviews.ts). */
  objectives?: string[];
  /** 1 for a new material, 2 or more for an update to a published one. */
  version: number;
}

/** Something the signed-in contributor is working on: a draft, a submission, or both (edits after sending). */
export interface MyMaterial {
  /** What the contribute form holds, so it opens where it was left. Gone once it's sent. */
  form?: unknown;
  /** When the draft was last saved, in milliseconds. */
  savedAt?: number;
  /** What the draft is about, for the row in My resources. */
  title?: string;
  sent?: SentMaterial;
  /** What the form held when it was sent, so editing the submission starts from there. */
  sentForm?: unknown;
  /** What was published when an update was sent. It stays up while the update is in review. */
  approved?: SentMaterial;
  /** What happened before it was sent again, newest first, and the change the admin had asked for. */
  log?: { when: string; what: string }[];
  asked?: string;
  /** A draft its contributor deleted. */
  gone?: boolean;
}

export interface CatalogEntry {
  r: Resource;
  status: MaterialStatus;
  featured: boolean;
  files: FileEntry[];
  people: Person[];
  discs: DisciplineKey[];
  version?: number;
  objectives?: string[];
  /** Sent back to its authors, or turned down, with the admin's message. */
  returned?: { kind: "changes" | "declined"; message: string };
}

/** Featured on the home page before an admin changes it. */
const FEATURED = ["TME-0166", "TME-0161", "TME-0157"];

const labelOf = (d: DisciplineKey) => disciplines.find((x) => x.d === d)?.label || "Other";

/** The disciplines a line like "Audit and analytics" names, main one first. */
const discsOf = (r: Resource): DisciplineKey[] => {
  const line = r.discipline.toLowerCase();
  const also = disciplines.filter((x) => x.d !== r.d && (line.includes(x.label.toLowerCase()) || (x.d === "data" && /analytics/.test(line)))).map((x) => x.d);
  return [r.d, ...also];
};

const ICONS: Record<string, FileIconName> = { xlsx: "file-spreadsheet", xls: "file-spreadsheet", csv: "file-spreadsheet", ipynb: "file-code" };

export function fileIcon(role: string, name: string): FileIconName {
  if (/teaching note/i.test(role)) return "book-open";
  if (/solution/i.test(role)) return "key-round";
  return ICONS[(name.split(".").pop() || "").toLowerCase()] || "file-text";
}

/** What a set of files includes, for the card's Includes line and the Browse filter. */
export const includesOf = (files: { role: string }[]): IncludeKey[] => {
  const has = (re: RegExp) => files.some((f) => re.test(f.role));
  return [has(/\bdata(set)?\b/i) && "dataset", has(/teaching note/i) && "note", has(/solution/i) && "sol"].filter(Boolean) as IncludeKey[];
};

const instOf = (people: Person[]) => {
  const insts = people.map((p) => p.inst).filter(Boolean);
  return insts.every((x) => x === insts[0]) ? insts[0] || "" : insts.join(", ");
};

const record = (s: SentMaterial): CatalogEntry => ({ r: R(s.r), status: "inreview", featured: false, files: s.files, people: s.people, discs: s.discs, version: s.version > 1 ? s.version : undefined, objectives: s.objectives });

function applyPatch(e: CatalogEntry, p: MaterialPatch): CatalogEntry {
  const people = p.authorList || e.people;
  const files = p.files
    ? p.files.map((f, i): FileEntry => {
        const was = e.files.find((x) => x.name === f.name) || e.files[i];
        const name = f.name || was?.name || "file.pdf";
        return { ...(was || { size: "1.0 MB" }), role: f.role, name, gated: f.gated, icon: was?.icon || fileIcon(f.role, name), format: (name.split(".").pop() || "file").toUpperCase() };
      })
    : e.files;
  const d = p.d || e.r.d;
  const r = R({
    ...e.r,
    title: p.title ?? e.r.title,
    summary: p.summary ?? e.r.summary,
    type: (p.type as ResourceType) ?? e.r.type,
    level: p.level ?? e.r.level,
    time: p.time ?? e.r.time,
    license: p.license ?? e.r.license,
    d,
    disc: labelOf(d),
    discipline: p.discipline ?? e.r.discipline,
    authors: p.authorList ? people.map((x) => x.name).join(", ") : e.r.authors,
    inst: p.authorList ? instOf(people) : e.r.inst,
    inc: p.files ? includesOf(files) : e.r.inc,
    placeholder: p.cover ? placeholderCover(e.r.id + "-" + p.cover) : e.r.placeholder,
  });
  return { ...e, r, people, files, discs: p.discs || e.discs };
}

export function buildCatalog(data: Record<string, unknown>) {
  const mats = (data["edits-mats"] || {}) as Record<string, MaterialPatch>;
  const subs = (data["edits-subs"] || {}) as Record<string, { status?: "waiting" | "changes" | "published" | "declined"; message?: string }>;
  const mine = (data.mine || {}) as Record<string, MyMaterial>;

  const base = (id: string): CatalogEntry | undefined => {
    const r = recordById(id);
    return r && { r, status: "published", featured: false, files: filesFor(r), people: peopleFor(r), discs: discsOf(r) };
  };

  const get = (id: string): CatalogEntry | undefined => {
    const patch = mats[id];
    if (patch?.deleted) return undefined;
    const decided = subs[id]?.status;
    const { sent, approved } = mine[id] || {};
    const live = !!byId(id) || !!approved;
    // An update to a published material shows once it's approved. Until then, the last version stays up.
    const from = live ? (decided === "published" ? sent : undefined) || approved : sent;
    let e = from ? record(from) : base(id);
    if (!e) return undefined;
    if (patch) e = applyPatch(e, patch);
    const status: MaterialStatus =
      patch?.status === "published" || patch?.status === "unpublished"
        ? patch.status
        : live || decided === "published"
          ? "published"
          : decided === "declined"
            ? "declined"
            : decided || sent
              ? "inreview"
              : UNLISTED_STATUS[id] || "inreview";
    const back = decided || (!sent && status === "inreview" && UNLISTED_CHANGES[id] ? "changes" : undefined);
    const returned = back === "changes" || back === "declined" ? { kind: back, message: subs[id]?.message || UNLISTED_CHANGES[id] || "" } : undefined;
    return { ...e, status, returned, featured: status === "published" && (patch?.featured ?? FEATURED.includes(id)) };
  };

  /** What an admin is deciding on: the version just sent, even if an older one is published. */
  const pending = (id: string): CatalogEntry | undefined => {
    const sent = mine[id]?.sent;
    if (!sent || !(byId(id) || mine[id].approved) || subs[id]?.status === "published" || mats[id]?.deleted) return get(id);
    const s = subs[id]?.status;
    return { ...record(sent), returned: s === "changes" || s === "declined" ? { kind: s, message: subs[id]?.message || "" } : undefined };
  };

  const ids = [...new Set([...resources, ...unlisted].map((r) => r.id).concat(Object.keys(mine).filter((id) => mine[id].sent)))];
  const entries = ids.map(get).filter((e) => !!e);
  const published = entries.filter((e) => e.status === "published").map((e) => e.r);
  const newest = published.slice().sort((a, b) => b.added - a.added);

  /** Resource page content, with every change applied. Pass the overview a server page loaded. */
  const detailFrom = (e: CatalogEntry | undefined, overview?: { about: string[]; objectives: string[] }): ResourceDetail | undefined => {
    if (!e) return undefined;
    return detailOf(e.r, { files: e.files, people: e.people, version: e.version, review: e.status === "inreview" || e.status === "declined", pool: published, overview: e.objectives ? { about: overview?.about || [], objectives: e.objectives } : overview });
  };

  /** Whether a published material has an update that isn't up yet: waiting for a decision, or sent back or declined. */
  const updating = (id: string): "waiting" | "changes" | "declined" | undefined => {
    if (!mine[id]?.sent || get(id)?.status !== "published") return undefined;
    const p = pending(id);
    return p?.status === "inreview" ? p.returned?.kind || "waiting" : undefined;
  };

  return {
    entries,
    published,
    newest,
    /** What Home shows first: featured by an admin, newest first, then the newest of the rest. */
    home: [...newest.filter((r) => get(r.id)?.featured), ...newest.filter((r) => !get(r.id)?.featured)],
    get,
    pending,
    updating,
    detail: (id: string, overview?: { about: string[]; objectives: string[] }) => detailFrom(get(id), overview),
    detailFrom,
    /** The institutions that authors of published materials are listed with. */
    institutions: new Set(entries.filter((e) => e.status === "published").flatMap((e) => e.people.map((p) => p.inst)).filter(Boolean)),
  };
}

/** What's published now, kept while an update to it is in review. */
export const snapshot = (e: CatalogEntry): SentMaterial => {
  const { includes: _, ...r } = e.r;
  return { at: 0, r, discs: e.discs, files: e.files, people: e.people, objectives: e.objectives, version: e.version || 1 };
};

export type Catalog = ReturnType<typeof buildCatalog>;

export function useCatalog(): Catalog {
  const { data } = useDemo();
  return useMemo(() => buildCatalog(data), [data]);
}
