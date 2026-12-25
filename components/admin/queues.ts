"use client";

// What's waiting for an admin, from the sample data plus what was sent and decided in this browser.
// The sidebar, the dashboard, and both queues read the same lists, so their numbers always agree.
import { useMemo } from "react";
import { useCatalog, type MaterialPatch, type MyMaterial } from "@/lib/catalog";
import { byId } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { APPLICANT_ORDER, APPLICANTS, SUBMISSIONS, USERS, type AdminUser, type Submission } from "@/lib/admin-data";
import { savedAgo } from "@/components/pages/contribute/form";

type Store = Record<string, unknown>;

/** A decision on a submission. `message` is what the authors were told. */
export type SubmissionPatch = Partial<Submission> & {
  message?: string;
  /** What was stored before the decision, so Undo can put it back. */
  before?: { sub?: SubmissionPatch; mat?: MaterialPatch };
};

/** Applies the admin's saved edits (from this browser) on top of the sample rows. */
export function useCollection<T extends { id: string }>(storageKey: string, seed: T[]) {
  const demo = useDemo();
  const key = "edits-" + storageKey;
  const edits = demo.get<Record<string, Partial<T> & { deleted?: boolean }>>(key, {});
  const items = useMemo(() => seed.filter((x) => !edits[x.id]?.deleted).map((x) => (edits[x.id] ? { ...x, ...edits[x.id] } : x)), [seed, edits]);
  const save = (patches: Record<string, Partial<T> & { deleted?: boolean }>) => demo.set((data) => ({ [key]: merged(data, key, patches) }));
  return { items, save };
}

export function merged<P extends object>(data: Store, key: string, patches: Record<string, P>) {
  const all = { ...((data[key] || {}) as Record<string, P>) };
  Object.entries(patches).forEach(([id, p]) => (all[id] = { ...(all[id] || {}), ...p }));
  return all;
}

const flagText = (f: string) => f.replace(/^Flagged: (.)/, (_, c: string) => c.toUpperCase());

/** Submissions, new and decided: the newest from this browser first, then the sample ones. */
export function useSubmissions() {
  const demo = useDemo();
  const cat = useCatalog();
  const { data } = demo;
  const items = useMemo(() => {
    const mine = (data.mine || {}) as Record<string, MyMaterial>;
    const subs = (data["edits-subs"] || {}) as Record<string, SubmissionPatch>;
    const row = (id: string, seed?: Submission): Submission | null => {
      const e = cat.pending(id);
      const m = mine[id];
      if (!e || !(seed || m?.sent)) return null;
      const base = { id, d: e.r.d, title: e.r.title, type: e.r.type, authors: e.people.map((p) => p.name).join(", "), inst: e.r.inst, files: e.files.length };
      const { before: _, message: __, ...decided } = subs[id] || {};
      if (!m?.sent) return { ...seed!, ...base, ...decided };
      const what = m.sent.version > 1 ? "Sent an update" : m.log?.length || seed ? "Sent again" : "Submitted";
      const at = savedAgo(m.sent.at);
      return {
        ...base,
        ct: data.fresh ? "first" : "trusted",
        when: at === "today" ? "Today, " + new Date(m.sent.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : at[0].toUpperCase() + at.slice(1),
        wait: "Waiting since " + at,
        status: "waiting",
        flags: e.files.filter((f) => f.flag).map((f) => flagText(f.flag!)),
        history: [{ when: at === "today" ? "Today" : at, what }, ...(m.log || seed?.history || [])],
        ...decided,
      };
    };
    const known = SUBMISSIONS.map((s) => s.id);
    const added = Object.keys(mine).filter((id) => mine[id].sent && !known.includes(id));
    const list = [...added.sort((a, b) => mine[b].sent!.at - mine[a].sent!.at).map((id) => row(id)), ...SUBMISSIONS.map((s) => row(s.id, s))];
    return list.filter((x) => !!x);
  }, [cat, data]);

  /** Saves decisions. Approving publishes the version that was sent, over any earlier edits an admin made to the last one. */
  const save = (patches: Record<string, SubmissionPatch>) =>
    demo.set((now) => {
      const subs = (now["edits-subs"] || {}) as Record<string, SubmissionPatch>;
      const mats = { ...((now["edits-mats"] || {}) as Record<string, MaterialPatch>) };
      const mine = (now.mine || {}) as Record<string, MyMaterial>;
      const next: Record<string, SubmissionPatch> = {};
      Object.entries(patches).forEach(([id, p]) => {
        const { before: _, ...sub } = subs[id] || {};
        next[id] = p.status ? { ...p, before: { sub: subs[id] && sub, mat: mats[id] } } : p;
        if (p.status !== "published" || !mats[id]) return;
        const update = !!mine[id]?.sent && (!!byId(id) || !!mine[id].approved);
        const { status: _status, ...kept } = mats[id];
        mats[id] = update ? { featured: kept.featured, history: kept.history } : kept;
      });
      return { "edits-subs": merged(now, "edits-subs", next), "edits-mats": mats };
    });

  /** Puts a submission back the way it was before its last decision. */
  const undo = (id: string) =>
    demo.set((now) => {
      const subs = { ...((now["edits-subs"] || {}) as Record<string, SubmissionPatch>) };
      const mats = { ...((now["edits-mats"] || {}) as Record<string, MaterialPatch>) };
      const before = subs[id]?.before;
      if (before?.sub) subs[id] = before.sub;
      else delete subs[id];
      if (before?.mat) mats[id] = before.mat;
      return { "edits-subs": subs, "edits-mats": mats };
    });

  return { items, save, undo };
}

/** A verification decision, with the applicant's account as it was, for Undo. */
interface Decision {
  text: string;
  before?: Partial<AdminUser>;
}

export function useVerifications() {
  const demo = useDemo();
  const { items: users } = useCollection<AdminUser>("users", USERS);
  const stored = demo.get<Record<string, Decision | string>>("adminDecided", {});
  const decided: Record<string, string> = {};
  Object.entries(stored).forEach(([id, d]) => (decided[id] = typeof d === "string" ? d : d.text));

  /** Still waiting: not decided here, and not settled on the Users page or deleted there. */
  const needs = APPLICANT_ORDER.filter((id) => APPLICANTS[id].sug === "Needs review" && !decided[id] && users.some((u) => u.id === id && u.status === "review"));

  /** Records a decision, and changes the applicant's account to match. */
  const decide = (id: string, text: string, account: Partial<AdminUser>) =>
    demo.set((data) => {
      const edits = (data["edits-users"] || {}) as Record<string, Partial<AdminUser>>;
      const user = { ...USERS.find((u) => u.id === id)!, ...edits[id] };
      return {
        adminDecided: { ...(data.adminDecided as object), [id]: { text, before: edits[id] } satisfies Decision },
        "edits-users": merged(data, "edits-users", { [id]: { ...account, history: [{ when: "Today", what: text + " (Jamie Morales)" }, ...user.history] } }),
      };
    });

  const undo = (id: string) =>
    demo.set((data) => {
      const all = { ...((data.adminDecided || {}) as Record<string, Decision | string>) };
      const edits = { ...((data["edits-users"] || {}) as Record<string, Partial<AdminUser>>) };
      const d = all[id];
      delete all[id];
      if (typeof d === "object" && d.before) edits[id] = d.before;
      else delete edits[id];
      return { adminDecided: all, "edits-users": edits };
    });

  return { decided, needs, decide, undo };
}

const hours = (wait: string) => {
  const m = /(\d+) (min|hour|day)/.exec(wait);
  return m ? Number(m[1]) * { min: 1 / 60, hour: 1, day: 24 }[m[2] as "min" | "hour" | "day"] : 0;
};
/** "37 minutes" from "Waiting 37 min". */
const howLong = (wait: string) => /\d+ \w+/.exec(wait)?.[0].replace(/min$/, "minutes") || "less than a day";

/** What's waiting in each queue right now. */
export function useQueues() {
  const { needs } = useVerifications();
  const { items } = useSubmissions();
  const waiting = items.filter((x) => x.status === "waiting").sort((a, b) => hours(b.wait) - hours(a.wait));
  return {
    verifications: needs.map((id) => APPLICANTS[id]),
    oldestVerification: needs.length ? howLong(APPLICANTS[needs[0]].wait) : "",
    submissions: waiting,
    oldestSubmission: waiting.length ? howLong(waiting[0].wait) : "",
    flagged: waiting.filter((x) => x.flags.length).length,
  };
}

/** "3 verifications and 1 submission", or "" when both queues are empty. */
export const waitingLine = (v: number, s: number) =>
  [v ? v + (v === 1 ? " verification" : " verifications") : "", s ? s + (s === 1 ? " submission" : " submissions") : ""].filter(Boolean).join(" and ");
