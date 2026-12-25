"use client";

import { Progress } from "@base-ui/react/progress";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BadgeCheck,
  Check,
  CheckCheck,
  CircleCheck,
  CircleX,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Glasses,
  Globe,
  Info,
  LibraryBig,
  LoaderCircle,
  Lock,
  Mail,
  Pencil,
  PenLine,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  Shield,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Stamp,
  Star,
  Tag,
  Trash2,
  TriangleAlert,
  Trophy,
  Upload,
  UserPlus,
  Users,
  X,
  Circle,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { snapshot, useCatalog, type MaterialPatch, type MyMaterial } from "@/lib/catalog";
import { PLACEHOLDER_COVERS } from "@/lib/covers";
import { authorHref, disciplines, memberByEmail, NEW_IDS, resourceHref, resourceIdFromSlug, SAMPLE_DRAFT, type DisciplineKey, type LicenseName, type Member, type ResourceType } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, RadioCards, Select, TextField } from "@/components/ui/controls";
import { DataIcon } from "@/components/ui/DataIcon";
import { infoToast, toast } from "@/components/ui/overlays";
import { AuthorAvatar } from "@/components/site/AuthorAvatar";
import { Illustration, type IllustrationName } from "@/components/site/Illustration";
import { MaterialCover } from "@/components/site/MaterialCover";
import { signInHref, verifyHref } from "@/components/site/SiteHeader";
import { blankForm, CO_AUTHORS, DRAFT, EMAIL, fileMeta, formFrom, GATED, iconFor, LEVELS, makeFile, OWN_COVER, payrollDraft, placeholderAt, roleFiles, ROLES, SAMPLE, savedAgo, toSent, type AiKey, type AuthorRow, type FormState, type Lookup, type Upload as UploadRow } from "./form";
import styles from "./Contribute.module.css";

const STEP_LABELS = ["Files", "Basics", "Authors", "License", "Review"];
/** Each step's icon, on the button that continues to it. */
const STEP_ICONS = [FolderOpen, Tag, Users, Stamp, Glasses];
/** `rec` marks the default license, picked for you. */
const LICENSES: { code: LicenseName; name: string; rec?: boolean; text: string }[] = [
  { code: "CC BY 4.0", name: "Attribution", rec: true, text: "Others can share and adapt your work for any purpose, including commercial use, as long as they credit you." },
  { code: "CC BY-NC 4.0", name: "Attribution-NonCommercial", text: "Others can share and adapt your work with credit, but not for commercial purposes." },
  { code: "CC BY-NC-SA 4.0", name: "Attribution-NonCommercial-ShareAlike", text: "Others can share and adapt your work with credit, not commercially, and must share their versions under the same license." },
];
/** Before you submit: each statement has a small watercolor beside it. */
const ATTESTATIONS: { text: string; art: IllustrationName }[] = [
  { text: "I have the right to share these materials.", art: "attest-rights" },
  { text: "They contain no student records or other personal data.", art: "attest-privacy" },
  { text: "Company information is public or used with permission.", art: "attest-company" },
  { text: "They have not been published elsewhere under a copyright transfer, or I have permission to share them.", art: "attest-original" },
];
/** Prototype only: members to try in Add a co-author. Every author on the exchange is a member. */
const SAMPLE_MEMBERS = ["kmensah@eastmoor.edu", "gokafor@prairielakes.edu"];
const DraftedTag = ({ check }: { check?: boolean }) =>
  check ? (
    <Badge tone="warn" icon={<TriangleAlert size={12} aria-hidden />} className={styles.aiTag}>
      Check this
    </Badge>
  ) : (
    <Badge tone="info" icon={<Sparkles size={12} aria-hidden />} className={styles.aiTag}>
      Drafted
    </Badge>
  );

const SourceNote = ({ children }: { children: React.ReactNode }) => (
  <p className={styles.source}>
    <FileText size={13} aria-hidden />
    <span>{children}</span>
  </p>
);

// ---------- Component ----------

type Mine = Record<string, MyMaterial>;

/**
 * Share your materials. The form saves itself as you go, under the new material's ID, and the address
 * gets ?edit= so reloading or coming back later opens the same draft. ?edit= also opens a submission or a
 * published material of yours to change. ?sent= is the page after sending.
 */
export function ContributeView({ objectives }: { objectives?: string[] }) {
  const demo = useDemo();
  const cat = useCatalog();
  const router = useRouter();
  const params = useSearchParams();
  const me = demo.me;
  const mine = demo.get<Mine>("mine", {});
  const firstTime = demo.get("fresh", false);
  const [s, setS] = useState<FormState>(() => blankForm(me));
  /** The material being worked on; "" for a new one until something is entered. */
  const [id, setId] = useState("");
  const [sentId, setSentId] = useState("");
  /** Which address the form was filled in for; null until it has been. */
  const [loaded, setLoaded] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState(0);
  const touched = useRef(false);
  const upd = (patch: Partial<FormState> | ((st: FormState) => Partial<FormState>)) => {
    touched.current = true;
    setS((st) => ({ ...st, ...(typeof patch === "function" ? patch(st) : patch) }));
  };
  const fileRef = useRef<HTMLInputElement>(null);
  const readTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const uploading = s.uploads.some((f) => f.status === "uploading");

  const edit = resourceIdFromSlug(params?.get("edit") || "");
  const sent = resourceIdFromSlug(params?.get("sent") || "");
  const want = params?.get("sent") ? "sent:" + sent : params?.get("edit") ? edit : "";

  // Open what the address asks for: a draft where it was left, something already sent, or a new form.
  useEffect(() => {
    if (!demo.ready || demo.auth !== "verified" || loaded === want || (want && want === id)) return;
    clearTimeout(readTimer.current);
    if (id) save.current(true);
    touched.current = false;
    setLoaded(want);
    setSentId(want.startsWith("sent:") && mine[sent]?.sent ? sent : "");
    const m = mine[edit];
    const entry = want ? cat.pending(edit) : undefined;
    const form =
      (m?.form as FormState | undefined) ||
      (!demo.get<Record<string, unknown>>("edits-mats", {})[edit] && (m?.sentForm as FormState | undefined)) ||
      (entry?.people.some((p) => p.name === me.name) ? formFrom(entry, me, objectives) : edit === SAMPLE_DRAFT && !firstTime ? payrollDraft(me) : undefined);
    setId(form ? edit : "");
    setSavedAt(m?.form ? m.savedAt || 0 : 0);
    setS(form ? { ...form, dragOver: false, lookup: null, ...(m?.form ? {} : { n: edit === SAMPLE_DRAFT ? form.n : 1, attest: form.attest.map(() => false) }) } : blankForm(me));
    if (form?.phase === "reading") read();
    if (want && !form && !want.startsWith("sent:")) infoToast("We couldn't find that draft, so this is a new one.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo.ready, demo.auth, want]);

  // ---------- Saving ----------
  const latest = useRef({ s, id });
  latest.current = { s, id };
  const save = useRef((_leaving?: boolean) => {});
  save.current = (leaving) => {
    if (!touched.current) return;
    touched.current = false;
    const { s: form, id: current } = latest.current;
    const at = Date.now();
    const target = current || NEW_IDS.find((x) => !mine[x]) || NEW_IDS[0];
    demo.set((data) => {
      const all = (data.mine || {}) as Mine;
      return { mine: { ...all, [target]: { ...all[target], gone: undefined, form: { ...form, dragOver: false }, savedAt: at, title: form.title.trim() } } };
    });
    if (leaving) return;
    setSavedAt(at);
    if (!current) {
      setId(target);
      setLoaded(target);
      window.history.replaceState(null, "", "/contribute?edit=" + target.slice(4));
    }
  };
  // A moment after the last change, and right away when leaving.
  useEffect(() => {
    if (!touched.current) return;
    const t = setTimeout(() => save.current(), 500);
    return () => clearTimeout(t);
  }, [s]);
  useEffect(() => {
    const flush = () => save.current(true);
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  // Simulated upload progress.
  useEffect(() => {
    if (!uploading) return;
    const t = setInterval(() => {
      setS((st) => ({
        ...st,
        uploads: st.uploads.map((f) => {
          if (f.status !== "uploading") return f;
          const pct = Math.min(100, f.pct + 6 + (f.id % 3) * 4);
          if (pct >= 100) touched.current = true;
          return pct >= 100 ? { ...f, pct: 100, status: f.final } : { ...f, pct };
        }),
      }));
    }, 200);
    return () => clearInterval(t);
  }, [uploading]);
  useEffect(() => () => clearTimeout(readTimer.current), []);

  const scrollTop = () => window.scrollTo({ top: 0 });
  /**
   * A prototype, so nothing is checked: any step can be opened from the progress bar at any time.
   * Leaving Authors closes any author still being edited.
   */
  const goTo = (n: number) => {
    upd((st) => ({ n, authors: st.n === 3 && n !== 3 ? st.authors.map((a) => ({ ...a, editing: false, isNew: false })) : st.authors }));
    scrollTop();
  };

  const read = () => {
    clearTimeout(readTimer.current);
    const tick = (k: number) => {
      readTimer.current = setTimeout(
        () => {
          if (k < 4) {
            upd({ readStep: k + 1 });
            tick(k + 1);
            return;
          }
          upd((st) => ({ ...DRAFT, uploads: roleFiles(st.uploads), authors: st.authors.filter((x) => x.you).concat(CO_AUTHORS), phase: "drafted", drafted: true }));
        },
        k === 0 ? 600 : 900,
      );
    };
    tick(0);
  };

  const addFiles = (list: { name: string; meta: string; flag?: string }[]) => {
    const first = s.phase === "empty";
    let files = list.map((f, i) => makeFile(f, s.nextId + i));
    if (!first && s.drafted && s.autofill) files = roleFiles(files, s.uploads);
    upd({
      uploads: s.uploads.concat(files),
      nextId: s.nextId + files.length,
      phase: first ? (s.autofill ? "reading" : "uploaded") : s.phase,
      readStep: first ? 0 : s.readStep,
      dragOver: false,
    });
    if (first && s.autofill) read();
  };

  const updFile = (id: number, patch: Partial<UploadRow>) => upd((st) => ({ uploads: st.uploads.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));
  const updAuthor = (i: number, patch: Partial<AuthorRow>) => upd((st) => ({ authors: st.authors.map((a, j) => (j === i ? { ...a, ...patch } : a)) }));
  const unAi = (k: AiKey) => (st: FormState) => ({ ai: { ...st.ai, [k]: false } });

  const mainD: DisciplineKey = s.discs[0] || "other";
  const placeholder = placeholderAt(s.coverN);
  const discLabels = s.discs.map((k) => disciplines.find((d) => d.d === k)?.label).filter(Boolean) as string[];
  const discLabel = discLabels.join(", ") || "Discipline";
  const caseName = s.uploads.find((f) => f.role === "Case")?.name || "your case file";
  const noteName = s.uploads.find((f) => f.role === "Teaching note")?.name || "your teaching note";

  const current = id ? cat.get(id) : undefined;
  const live = current?.status === "published";
  const returned = id ? cat.pending(id)?.returned : undefined;

  const submit = () => {
    clearTimeout(readTimer.current);
    touched.current = false;
    const target = id || NEW_IDS.find((x) => !mine[x]) || NEW_IDS[0];
    const version = live ? (cat.detail(target)?.versionList.length || 1) + 1 : 1;
    demo.set((data) => {
      const { form: _form, savedAt: _savedAt, gone: _gone, ...rest } = ((data.mine || {}) as Mine)[target] || {};
      const { [target]: decision, ...subs } = (data["edits-subs"] || {}) as Record<string, { history?: { when: string; what: string }[] }>;
      // What an admin changed before is in the form now, so only the choices that aren't content stay.
      const { [target]: patch, ...mats } = (data["edits-mats"] || {}) as Record<string, MaterialPatch>;
      return {
        mine: { ...(data.mine as Mine), [target]: { ...rest, sent: toSent(s, target, version, current && { used: current.r.used, added: current.r.added }), sentForm: { ...s, n: 1, ai: {} }, log: decision?.history || rest.log, asked: returned?.kind === "changes" ? returned.message : undefined, ...(live && current ? { approved: snapshot(current) } : {}) } },
        "edits-subs": subs,
        "edits-mats": patch ? { ...mats, [target]: { status: patch.status, featured: patch.featured, history: patch.history } } : mats,
      };
    });
    setId("");
    setSentId(target);
    setLoaded("sent:" + target);
    window.history.replaceState(null, "", "/contribute?sent=" + target.slice(4));
    scrollTop();
  };
  const next = () => (s.n === 5 ? submit() : goTo(s.n + 1));

  const saveExit = () => {
    const had = touched.current || savedAt;
    save.current(true);
    if (had) toast("Draft saved in My resources.");
    router.push("/account#acc-resources");
  };

  /** Find a member by the email they sign in with. Only a full email finds someone, so nobody can browse the members. */
  const findMember = (email = s.memberEmail) => {
    const e = email.trim();
    const m = EMAIL.test(e) ? memberByEmail(e) : undefined;
    const lookup: Lookup = !EMAIL.test(e) ? { kind: "invalid" } : !m ? { kind: "none", email: e } : s.authors.some((a) => a.name === m.name) ? { kind: "listed", name: m.name } : { kind: "found", member: m };
    upd({ memberEmail: email, lookup });
  };
  const addMember = (m: Member) =>
    upd((st) => ({
      authors: st.authors.concat([{ id: "n" + st.nextId, name: m.name, title: m.title, inst: m.inst, link: authorHref(m.name), member: true }]),
      nextId: st.nextId + 1,
      memberEmail: "",
      lookup: { kind: "added", name: m.name },
    }));
  /** Someone who isn't a member: type their details in. */
  const addByName = () =>
    upd((st) => ({ authors: st.authors.concat([{ id: "n" + st.nextId, name: "", title: "", inst: "", link: "", editing: true, isNew: true }]), nextId: st.nextId + 1, lookup: null }));

  // ---------- Gate for people who can't share yet ----------
  if (demo.auth !== "verified") {
    const gate = {
      out: { Icon: Lock, note: "Sign in with your school email, then verify you teach. Most instructors are verified in a few seconds.", label: "Sign in to start", href: signInHref("/contribute", { verify: true }) },
      member: { Icon: Shield, note: "Verify you teach first. Most instructors are verified in a few seconds.", label: "Verify you teach", href: verifyHref("/contribute") },
      review: { Icon: Clock, note: "Your verification is in review. A person will check it within 2 business days, and then you can share.", label: "See verification status", href: verifyHref("/contribute") },
      renewal: { Icon: RefreshCw, note: "Your verification is due for renewal. Re-check your page to share materials.", label: "Re-check your page", href: verifyHref("/contribute") },
    }[demo.auth];
    return (
      <div className={styles.page}>
        <div className={styles.narrowCenter}>
          <Illustration name="contribute" className={styles.gateArt} eager />
          <p className={styles.eyebrow}>Contribute</p>
          <h1 className={styles.h1}>Share your teaching materials</h1>
          <p className={styles.lead}>Verified instructors can share cases, data exercises, and teaching modules. Your work is published under a Creative Commons license with full credit to you.</p>
          <p className={styles.gateNote}>
            <gate.Icon size={18} aria-hidden />
            <span>{gate.note}</span>
          </p>
          <ButtonLink href={gate.href} size="lg" className={styles.gateBtn}>
            {gate.label}
            <ArrowRight size={16} aria-hidden />
          </ButtonLink>
        </div>
      </div>
    );
  }

  // ---------- Submitted ----------
  const done = sentId ? cat.pending(sentId) : undefined;
  if (done) {
    const flagged = done.files.some((f) => f.flag);
    const update = (done.version || 1) > 1;
    const names = done.people.map((p) => p.name);
    return (
      <div className={styles.page}>
        <div className={styles.narrowCenter}>
          <Illustration name="contribute-done" className={styles.gateArt} eager />
          <Badge tone="info" icon={<Clock size={16} aria-hidden />} className={styles.stateBadge}>
            In review
          </Badge>
          <h1 className={styles.h1Result}>{update ? "Thanks. Your update is in review." : "Thanks. Your materials are in review."}</h1>
          <p role="status" className={styles.lead}>
            {update
              ? "A person on our team will check it within 2 business days. The version that's published now stays up until then."
              : firstTime
                ? "This is your first contribution, so a person on our team will check it within 2 business days."
                : "A person on our team will check it within 2 business days."}
          </p>
          <div className={styles.summaryCard}>
            <MaterialCover id={done.r.id} placeholder={done.r.placeholder} className={styles.summaryCover} sizes="96px" />
            <div className={styles.summaryCardText}>
              <span className={styles.kicker}>
                {done.r.type} · {done.r.discipline}
              </span>
              <span className={styles.summaryCardTitle}>{done.r.title}</span>
              <span className={styles.summaryCardAuthors}>{names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0]}</span>
            </div>
          </div>
          <h2 className={styles.h2small}>What happens next</h2>
          <ol className={styles.nextList}>
            <li>{flagged ? "We check the files and details, including the flagged file." : "We check the files and details."}</li>
            <li>We email you at {me.email} when it&apos;s published, or if something needs a change.</li>
            <li>{update ? "Once it's published, the new version replaces the old one, with the same link and course count." : "Once it's published, it appears in Browse and on your author page, ready to cite."}</li>
          </ol>
          <div className={styles.resultActions}>
            <ButtonLink href={resourceHref(done.r.id)} size="lg">
              <Eye size={17} aria-hidden />
              View your resource page
            </ButtonLink>
            <ButtonLink href="/account#acc-resources" variant="secondary" size="lg">
              <LibraryBig size={17} aria-hidden />
              Go to My resources
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  // A draft is only in this browser, so the form waits for it instead of showing empty first.
  if (want && loaded !== want) return <div style={{ minHeight: "60vh" }} />;

  /** A new material left unfinished, offered on an empty form. */
  const waiting = !id && s.phase === "empty" ? Object.keys(mine).filter((x) => mine[x].form && !mine[x].gone && !mine[x].sent).sort((a, b) => (mine[b].savedAt || 0) - (mine[a].savedAt || 0))[0] : undefined;

  const ai = s.ai;
  const anyAi = Object.values(ai).some(Boolean);
  const accepted = s.uploads.filter((f) => f.final !== "rejected");
  const found = s.authors.filter((x) => x.found).map((x) => x.name);
  const wide = s.n === 2;

  return (
    <div className={styles.page}>
      <div className={styles.form}>
        <div className={styles.titleRow}>
          <h1 className={`${styles.h1} ${styles.titleH1}`}>
            <Illustration name="contribute" className={styles.titleArt} eager />
            {live ? "Edit your material" : current ? "Edit your submission" : "Share your materials"}
          </h1>
          {savedAt ? (
            <span className={styles.saved}>
              <Check size={16} aria-hidden />
              Draft saved {savedAgo(savedAt) === "today" ? "at " + new Date(savedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : savedAgo(savedAt)}
            </span>
          ) : null}
        </div>

        {live ? (
          <p className={styles.formNote}>
            <Info size={18} aria-hidden />
            <span>
              {returned ? (
                <>
                  <strong>{returned.kind === "changes" ? "We asked for a change to your update." : "We didn't publish your update."}</strong> {returned.message}{" "}
                </>
              ) : null}
              This one is published. When you send your changes, a person checks them, and the version that&apos;s up now stays until they&apos;re approved.
            </span>
          </p>
        ) : returned ? (
          <p className={styles.formNote}>
            <Info size={18} aria-hidden />
            <span>
              <strong>{returned.kind === "changes" ? "We asked for a change." : "We didn't publish this."}</strong> {returned.message}
            </span>
          </p>
        ) : waiting ? (
          <p className={styles.formNote}>
            <Info size={18} aria-hidden />
            <span>
              You have a draft, <Link href={"/contribute?edit=" + waiting.slice(4)}>{mine[waiting].title || "Untitled"}</Link>, last saved {savedAgo(mine[waiting].savedAt || 0)}.
            </span>
          </p>
        ) : null}

        {/* Stepper */}
        <nav aria-label="Steps" className={styles.stepper}>
          <p className={styles.stepNow}>
            Step {s.n} of 5: {STEP_LABELS[s.n - 1]}
          </p>
          {/* Every step opens from here, in any order. */}
          <ol className={styles.steps}>
            {STEP_LABELS.map((label, i) => {
              const n = i + 1;
              const done = n < s.n;
              const current = n === s.n;
              return (
                <li key={label} className={[styles.stepItem, done || current ? styles.stepOn : ""].join(" ")}>
                  {/* The step's number, then its name. The bar segment above shows which steps are done. */}
                  <button type="button" className={[styles.stepBtn, current ? styles.stepCurrent : "", done ? styles.stepDone : ""].join(" ")} aria-current={current ? "step" : undefined} onClick={() => goTo(n)}>
                    <span className={styles.stepLabel}>
                      <span aria-hidden="true" className={styles.stepNum}>
                        {n}
                      </span>
                      <span className="sr-only">Step {n}: </span>
                      <span className={styles.stepName}>{label}</span>
                      {done ? <span className="sr-only">, done</span> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className={wide ? styles.basicsGrid : styles.oneCol}>
          <div className={styles.stepBody}>
            {/* ---------- Step 1: Files ---------- */}
            {s.n === 1 ? (
              <section aria-labelledby="s1-h">
                <h2 id="s1-h" className={styles.h2}>
                  Files
                </h2>
                <p className={styles.stepLead}>Add everything an instructor needs to teach this: the case, data, teaching note, and solution. Teaching notes and solutions start as verified instructors only, so students can&apos;t find them.</p>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  hidden
                  onChange={(e) => {
                    const fl = Array.from(e.target.files || []);
                    e.target.value = "";
                    if (fl.length) addFiles(fl.map((f) => ({ name: f.name, meta: fileMeta(f) })));
                  }}
                />
                <div
                  className={[s.phase === "empty" ? styles.dropBig : styles.dropSmall, s.dragOver ? styles.dropOver : ""].join(" ")}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!s.dragOver) upd({ dragOver: true });
                  }}
                  onDragLeave={() => upd({ dragOver: false })}
                  onDrop={(e) => {
                    e.preventDefault();
                    const fl = Array.from(e.dataTransfer?.files || []);
                    if (!fl.length) return upd({ dragOver: false });
                    addFiles(fl.map((f) => ({ name: f.name, meta: fileMeta(f) })));
                  }}
                >
                  {s.phase === "empty" ? (
                    <>
                      <span className={styles.dropIconBig}>
                        <Upload size={22} aria-hidden />
                      </span>
                      <h3 className={styles.dropTitle}>Drop your files here</h3>
                      <p className={styles.dropLine}>{s.autofill ? "We'll read them and fill in the rest of the form for you. You check everything before you submit." : "Add the case, data, teaching note, and solution."}</p>
                      <Button id="c-drop" onClick={() => fileRef.current?.click()}>
                        <FolderOpen size={17} aria-hidden />
                        Choose files
                      </Button>
                      <p className={styles.dropTypes}>PDF, Word, Excel, CSV, PowerPoint, and Jupyter notebooks</p>
                    </>
                  ) : (
                    <>
                      <Upload size={18} aria-hidden className={styles.dropIconSmall} />
                      <span className={styles.dropMore}>Drop more files here, or</span>
                      <Button id="c-drop" variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
                        <FolderOpen size={15} aria-hidden />
                        Choose files
                      </Button>
                    </>
                  )}
                </div>

                {s.phase === "empty" ? (
                  <>
                    <div className={styles.autofillBox}>
                      <Checkbox
                        size="md"
                        checked={s.autofill}
                        onCheckedChange={(v) => upd({ autofill: v })}
                        description="We draft the title, summary, learning objectives, authors, and file roles. Nothing is published until you check it and submit."
                      >
                        <Sparkles size={17} aria-hidden className={styles.sparkle} />
                        Fill in the form from my files
                      </Checkbox>
                    </div>
                    <button type="button" className={styles.sampleBtn} onClick={() => addFiles(SAMPLE)}>
                      <FileText size={18} aria-hidden />
                      <span>
                        <span className={styles.sampleTitle}>Prototype only: use the sample files</span>
                        <span className={styles.sampleSub}>Stands in for dropping the files of a case about AI-written audit memos.</span>
                      </span>
                    </button>
                  </>
                ) : null}

                {s.phase === "reading" ? (
                  <div className={styles.reading} aria-live="polite">
                    <div className={styles.readingHead}>
                      <Sparkles size={18} aria-hidden className={styles.sparkle} />
                      <div>
                        <p className={styles.readingTitle}>Reading your files</p>
                        <p className={styles.readingSub}>This takes a few seconds. You can keep adding files.</p>
                      </div>
                    </div>
                    <ol className={styles.readList}>
                      {["Reading " + s.uploads.length + (s.uploads.length === 1 ? " file" : " files"), "Finding the title, summary, and learning objectives", "Finding authors and institutions", "Sorting file roles and who can download them"].map((label, i) => (
                        <li key={label}>
                          {i < s.readStep ? <CircleCheck size={20} className={styles.okIcon} aria-hidden /> : i === s.readStep ? <LoaderCircle size={20} className={styles.spin} aria-hidden /> : <Circle size={20} className={styles.waitIcon} aria-hidden />}
                          <span className={styles.readLabel}>{label}</span>
                          <span className={styles.readState}>{i < s.readStep ? "Done" : i === s.readStep ? "Working" : "Next"}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                ) : null}

                {s.phase === "drafted" && s.drafted ? (
                  <div className={styles.drafted}>
                    <div className={styles.readingHead}>
                      <Sparkles size={18} aria-hidden className={styles.sparkle} />
                      <div>
                        <p className={styles.readingTitle}>We filled in the form from your files</p>
                        <p className={styles.readingSub}>Check it on the next steps. Anything we drafted is marked Drafted until you change or confirm it.</p>
                      </div>
                    </div>
                    <ul className={styles.draftList}>
                      <li>
                        <Check size={16} aria-hidden className={styles.draftOk} />
                        <span>
                          <strong>Basics</strong>
                          Title, type, discipline, summary, {s.objectives.filter((o) => o.trim()).length} learning objectives, tools, and topics
                        </span>
                      </li>
                      <li>
                        <Check size={16} aria-hidden className={styles.draftOk} />
                        <span>
                          <strong>Authors</strong>
                          {found.length ? found.join(" and ") + ", from the title page of " + caseName : "You"}
                        </span>
                      </li>
                      <li>
                        <Check size={16} aria-hidden className={styles.draftOk} />
                        <span>
                          <strong>Files</strong>
                          Roles and who can download, for {accepted.length} {accepted.length === 1 ? "file" : "files"}
                        </span>
                      </li>
                      {ai.level === "check" ? (
                        <li>
                          <TriangleAlert size={16} aria-hidden className={styles.draftWarn} />
                          <span>
                            <strong>Needs a closer look</strong>
                            Course level. Your teaching note mentions two levels.
                          </span>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}

                {s.uploads.length ? (
                  <ul className={styles.uploads}>
                    {s.uploads.map((f) => {
                      const controls = f.status !== "rejected" && s.phase !== "reading" && f.status !== "uploading";
                      const warn = controls && f.anyone && GATED.includes(f.role);
                      return (
                        <li key={f.id} id={"up-" + f.id} tabIndex={-1} className={styles.upload}>
                          <div className={styles.uploadHead}>
                            <span className={styles.fileIcon}>
                              <DataIcon name={f.icon} size={18} />
                            </span>
                            <span className={styles.uploadName}>
                              <span className={styles.uploadFile}>{f.name}</span>
                              <span className={styles.uploadMeta}>{f.meta}</span>
                            </span>
                            <Button variant="quiet" aria-label={"Remove " + f.name} className={styles.removeBtn} onClick={() => upd((st) => ({ uploads: st.uploads.filter((x) => x.id !== f.id) }))}>
                              <Trash2 size={16} aria-hidden />
                              Remove
                            </Button>
                          </div>

                          {f.status === "uploading" ? (
                            <Progress.Root value={f.pct} className={styles.progress} aria-label={"Uploading " + f.name}>
                              <Progress.Track className={styles.track}>
                                <Progress.Indicator className={styles.indicator} />
                              </Progress.Track>
                              <span className={styles.pct}>Uploading, {Math.round(f.pct)}%</span>
                            </Progress.Root>
                          ) : null}
                          {f.status === "accepted" ? (
                            <p className={styles.accepted}>
                              <CircleCheck size={16} aria-hidden />
                              Accepted
                            </p>
                          ) : null}
                          {f.status === "flagged" ? (
                            <div className={styles.flagged}>
                              <TriangleAlert size={17} aria-hidden />
                              <span>
                                <strong>Flagged.</strong> {f.msg}{" "}
                                <a
                                  href="#"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    infoToast("Opens a short guide to masking personal data in PDFs.");
                                  }}
                                >
                                  How to fix this
                                </a>
                              </span>
                            </div>
                          ) : null}
                          {f.status === "rejected" ? (
                            <div className={styles.rejected}>
                              <CircleX size={17} aria-hidden />
                              <span>
                                <strong>Rejected.</strong> {f.msg}
                              </span>
                            </div>
                          ) : null}

                          {controls ? (
                            <div className={styles.fileControls}>
                              <div className={styles.roleField}>
                                <Select
                                  label={
                                    <span className={styles.labelRow}>
                                      Role
                                      {f.aiRole ? <DraftedTag /> : null}
                                    </span>
                                  }
                                  value={f.role || "none"}
                                  onValueChange={(role) => {
                                    if (role === "none") return;
                                    updFile(f.id, { role, aiRole: false, icon: iconFor(role, f.name), anyone: GATED.includes(role) ? false : f.anyone });
                                  }}
                                  options={[...(f.role ? [] : [{ value: "none", label: "Choose a role" }]), ...(f.role && !ROLES.includes(f.role) ? [{ value: f.role, label: f.role }] : []), ...ROLES.map((r) => ({ value: r, label: r }))]}
                                />
                              </div>
                              <RadioCards
                                label="Who can download"
                                compact
                                layout="row"
                                value={f.anyone ? "anyone" : "verified"}
                                onValueChange={(v) => updFile(f.id, { anyone: v === "anyone" })}
                                options={[
                                  { value: "anyone", label: "Anyone" },
                                  { value: "verified", label: "Verified instructors only" },
                                ]}
                              />
                            </div>
                          ) : null}
                          {warn ? (
                            <div role="alert" className={styles.solutionWarn}>
                              <TriangleAlert size={17} aria-hidden />
                              <span>Anyone, including students, will be able to download this {(f.role || "file").toLowerCase()}.</span>
                              <Button variant="secondary" size="sm" onClick={() => updFile(f.id, { anyone: false })}>
                                <ShieldCheck size={15} aria-hidden />
                                Set to verified instructors only
                              </Button>
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </section>
            ) : null}

            {/* ---------- Step 2: Basics ---------- */}
            {s.n === 2 ? (
              <section aria-labelledby="s2-h">
                <h2 id="s2-h" className={styles.h2}>
                  Basics
                </h2>
                <p className={styles.stepLead}>All fields are required unless marked optional.</p>
                {anyAi ? (
                  <div className={styles.aiBanner}>
                    <Sparkles size={18} aria-hidden className={styles.sparkle} />
                    <p>
                      <strong>We drafted these from your files.</strong> Check each one. Fields marked Drafted haven&apos;t been changed or confirmed by you yet.{ai.level === "check" ? " Course level needs a closer look." : ""}
                    </p>
                    <button type="button" className={styles.linkBtn} onClick={() => upd({ ai: {} })}>
                      <CheckCheck size={16} aria-hidden />
                      Mark all as checked
                    </button>
                  </div>
                ) : null}

                <div className={styles.fields}>
                  <div>
                    <TextField
                      id="c-title"
                      label={<span className={styles.labelRow}>Title{ai.title ? <DraftedTag /> : null}</span>}
                      value={s.title}
                      onValueChange={(v) => upd((st) => ({ title: v, ...unAi("title")(st) }))}
                    />
                    {ai.title ? (
                      <>
                        <SourceNote>From the title page of {caseName}</SourceNote>
                        <div className={styles.alts}>
                          <span className={styles.altsLabel}>Other ideas:</span>
                          {["Who Signs the Memo? Reviewing AI-Drafted Audit Work", "Linden & Cole and the AI-Assisted Audit"].map((t) => (
                            <button key={t} type="button" className={styles.alt} onClick={() => upd({ title: t })}>
                              {t}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>

                  <RadioCards<ResourceType>
                    label={<span className={styles.labelRow}>Type{ai.type ? <DraftedTag /> : null}</span>}
                    compact
                    layout="row"
                    value={s.type}
                    onValueChange={(v) => upd((st) => ({ type: v, ...unAi("type")(st) }))}
                    options={(["Case", "Data exercise", "Teaching module"] as ResourceType[]).map((t) => ({ value: t, label: t }))}
                  />

                  <div>
                    <TextField
                      id="c-sum"
                      label={<span className={styles.labelRow}>Summary{ai.summary ? <DraftedTag /> : null}</span>}
                      description="One or two sentences. It appears on cards and in search results."
                      multiline
                      rows={3}
                      maxLength={300}
                      value={s.summary}
                      onValueChange={(v) => upd((st) => ({ summary: v, ...unAi("summary")(st) }))}
                    />
                    <div className={styles.underRow}>
                      {ai.summary ? <SourceNote>Written from the introduction of {caseName}. Rewrite it in your own words if you like.</SourceNote> : <span />}
                      <span className={styles.count}>{s.summary.length} of 300 characters</span>
                    </div>
                  </div>

                  <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>
                      <span className={styles.labelRow}>Disciplines{ai.disc ? <DraftedTag /> : null}</span>
                    </legend>
                    <p className={styles.help}>Choose all that apply.</p>
                    <div className={styles.chips}>
                      {disciplines.map((d, i) => {
                        const on = s.discs.includes(d.d);
                        return (
                          <button
                            key={d.d}
                            id={i === 0 ? "c-disc" : undefined}
                            type="button"
                            role="checkbox"
                            aria-checked={on}
                            className={[styles.discChip, on ? styles.discChipOn : ""].join(" ")}
                            onClick={() => upd((st) => ({ discs: on ? st.discs.filter((k) => k !== d.d) : st.discs.concat([d.d]), ai: { ...st.ai, disc: false } }))}
                          >
                            {on ? <Check size={15} aria-hidden /> : null}
                            {d.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className={styles.twoCol}>
                    <div>
                      <Select
                        label={<span className={styles.labelRow}>Course level{ai.level === "check" ? <DraftedTag check /> : ai.level ? <DraftedTag /> : null}</span>}
                        value={s.level}
                        onValueChange={(v) => upd((st) => ({ level: v, ...unAi("level")(st) }))}
                        options={LEVELS.map((l) => ({ value: l, label: l }))}
                      />
                      {ai.level === "check" ? (
                        <div className={styles.checkThis}>
                          <p>Your teaching note mentions both graduate audit classes and MBA electives.</p>
                          <button type="button" className={styles.linkBtn} onClick={() => upd((st) => unAi("level")(st))}>
                            <Check size={16} aria-hidden />
                            Keep {s.level}
                          </button>
                        </div>
                      ) : null}
                    </div>
                    <div>
                      <TextField label={<span className={styles.labelRow}>Class time{ai.time ? <DraftedTag /> : null}</span>} value={s.time} onValueChange={(v) => upd((st) => ({ time: v, ...unAi("time")(st) }))} placeholder="75 minutes" />
                      {ai.time ? <SourceNote>From the class plan in {noteName}</SourceNote> : null}
                    </div>
                  </div>

                  <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>
                      <span className={styles.labelRow}>Learning objectives{ai.objectives ? <DraftedTag /> : null}</span>
                    </legend>
                    {ai.objectives ? <SourceNote>From {noteName}, page 2</SourceNote> : null}
                    <ol className={styles.objectives}>
                      {s.objectives.map((o, i) => (
                        <li key={i}>
                          <span className={styles.objN}>{i + 1}.</span>
                          <TextField
                            id={"c-obj-" + i}
                            label={"Learning objective " + (i + 1)}
                            hideLabel
                            value={o}
                            onValueChange={(v) => upd((st) => ({ objectives: st.objectives.map((x, j) => (j === i ? v : x)), ai: { ...st.ai, objectives: false } }))}
                            className={styles.objField}
                          />
                          <button type="button" className={styles.iconBtn} aria-label={"Remove objective " + (i + 1)} onClick={() => upd((st) => ({ objectives: st.objectives.filter((_, j) => j !== i), ai: { ...st.ai, objectives: false } }))}>
                            <Trash2 size={17} aria-hidden />
                          </button>
                        </li>
                      ))}
                    </ol>
                    <Button variant="quiet" className={styles.addObj} onClick={() => upd((st) => ({ objectives: st.objectives.concat([""]), ai: { ...st.ai, objectives: false } }))}>
                      <Plus size={16} aria-hidden />
                      Add objective
                    </Button>
                  </fieldset>

                  {(
                    [
                      ["tools", "toolDraft", "Tools", "Add a tool, then press Enter", false],
                      ["topics", "topicDraft", "Topic tags", "Add a topic, then press Enter", true],
                    ] as const
                  ).map(([key, draftKey, label, ph, optional]) => (
                    <div key={key} className={styles.tagField}>
                      <label htmlFor={"c-" + key} className={styles.legend}>
                        <span className={styles.labelRow}>
                          {label}
                          {optional ? <span className={styles.optional}>(optional)</span> : null}
                          {ai[key] ? <DraftedTag /> : null}
                        </span>
                      </label>
                      <div className={styles.tagBox}>
                        {s[key].map((t, i) => (
                          <span key={t + i} className={styles.tag}>
                            {t}
                            <button type="button" aria-label={"Remove " + t} onClick={() => upd((st) => ({ [key]: st[key].filter((_, j) => j !== i), ai: { ...st.ai, [key]: false } }))}>
                              <X size={15} aria-hidden />
                            </button>
                          </span>
                        ))}
                        <input
                          id={"c-" + key}
                          className={styles.tagInput}
                          placeholder={ph}
                          value={s[draftKey]}
                          onChange={(e) => upd({ [draftKey]: e.target.value } as Partial<FormState>)}
                          onKeyDown={(e) => {
                            if (e.key !== "Enter") return;
                            e.preventDefault();
                            const v = s[draftKey].trim();
                            if (v) upd((st) => ({ [key]: st[key].concat([v]), [draftKey]: "", ai: { ...st.ai, [key]: false } }) as Partial<FormState>);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* ---------- Step 3: Authors ---------- */}
            {s.n === 3 ? (
              <section aria-labelledby="s3-h">
                <h2 id="s3-h" className={styles.h2}>
                  Authors
                </h2>
                <p className={styles.stepLead}>List everyone who should get credit, in the order they appear in the citation.</p>
                <ol className={styles.authorList}>
                  {s.authors.map((a, i, arr) => {
                    const corr = (
                      <label className={styles.corr}>
                        <input type="radio" name="corresponding" checked={s.corresponding === a.id} onChange={() => upd({ corresponding: a.id })} className={styles.corrInput} />
                        <span className={styles.corrDot} aria-hidden="true" />
                        Corresponding author
                      </label>
                    );
                    const moves = (
                      <>
                        <button type="button" className={styles.iconBtn} disabled={i === 0} aria-label={`Move ${a.name || "author"} up`} onClick={() => upd((st) => { const x = st.authors.slice(); [x[i - 1], x[i]] = [x[i], x[i - 1]]; return { authors: x }; })}>
                          <ArrowUp size={18} aria-hidden />
                        </button>
                        <button type="button" className={styles.iconBtn} disabled={i === arr.length - 1} aria-label={`Move ${a.name || "author"} down`} onClick={() => upd((st) => { const x = st.authors.slice(); [x[i + 1], x[i]] = [x[i], x[i + 1]]; return { authors: x }; })}>
                          <ArrowDown size={18} aria-hidden />
                        </button>
                      </>
                    );
                    return (
                      <li key={a.id} className={[styles.authorRow, a.editing ? styles.authorEditing : ""].join(" ")}>
                        {a.editing ? (
                          <>
                            <div className={styles.authorHead}>
                              <span className={styles.authorN}>{i + 1}</span>
                              <h3 className={styles.authorRole}>{a.you ? "You" : "Co-author"}</h3>
                              <div className={styles.authorActions}>
                                {moves}
                                {!a.you ? (
                                  <Button variant="quiet" onClick={() => upd((st) => ({ authors: st.authors.filter((_, j) => j !== i), corresponding: st.corresponding === a.id ? "me" : st.corresponding }))}>
                                    <Trash2 size={16} aria-hidden />
                                    Remove
                                  </Button>
                                ) : null}
                              </div>
                            </div>
                            <div className={styles.authorFields}>
                              <TextField id={"a-name-" + a.id} label="Full name" value={a.name} onValueChange={(v) => updAuthor(i, { name: v })} />
                              <TextField label="Title" optional value={a.title} onValueChange={(v) => updAuthor(i, { title: v })} />
                              <TextField label="Institution" value={a.inst} onValueChange={(v) => updAuthor(i, { inst: v })} />
                              <TextField label="Profile link" optional value={a.link} onValueChange={(v) => updAuthor(i, { link: v })} placeholder="https://" />
                            </div>
                            <div className={styles.corrRow}>{corr}</div>
                            <div className={styles.authorSave}>
                              <Button onClick={() => updAuthor(i, { editing: false, isNew: false, found: false })}>
                                {a.isNew ? <UserPlus size={16} aria-hidden /> : <Check size={16} aria-hidden />}
                                {a.isNew ? "Add co-author" : "Save"}
                              </Button>
                              <Button variant="quiet" onClick={() => (a.isNew ? upd((st) => ({ authors: st.authors.filter((_, j) => j !== i) })) : updAuthor(i, { editing: false }))}>
                                <X size={16} aria-hidden />
                                Cancel
                              </Button>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className={styles.authorHead}>
                              <span className={styles.authorN}>{i + 1}</span>
                              <AuthorAvatar name={a.name} size={44} className={styles.authorAvatar} />
                              <div className={styles.authorInfo}>
                                <span className={styles.authorName}>
                                  {a.name}
                                  {a.you ? <span className={styles.you}> (you)</span> : null}
                                </span>
                                <span className={styles.authorDetail}>{[a.title, a.inst].filter(Boolean).join(", ")}</span>
                                {a.found ? (
                                  <Badge tone="info" icon={<Sparkles size={12} aria-hidden />} className={styles.foundTag}>
                                    Found in your files
                                  </Badge>
                                ) : null}
                                {a.member ? (
                                  <Badge tone="info" icon={<BadgeCheck size={12} aria-hidden />} className={styles.foundTag}>
                                    Member, from their profile
                                  </Badge>
                                ) : null}
                              </div>
                              <div className={styles.authorActions}>
                                {moves}
                                {/* A member's name, title, and institution come from their profile, so they can only be removed. */}
                                {a.member ? (
                                  <Button variant="quiet" onClick={() => upd((st) => ({ authors: st.authors.filter((_, j) => j !== i), corresponding: st.corresponding === a.id ? "me" : st.corresponding }))} aria-label={"Remove " + a.name}>
                                    <Trash2 size={16} aria-hidden />
                                    Remove
                                  </Button>
                                ) : (
                                  <Button variant="quiet" onClick={() => updAuthor(i, { editing: true })} aria-label={"Edit " + a.name}>
                                    <Pencil size={16} aria-hidden />
                                    Edit
                                  </Button>
                                )}
                              </div>
                            </div>
                            <div className={styles.corrRow}>{corr}</div>
                          </>
                        )}
                      </li>
                    );
                  })}
                </ol>
                {/* Add a co-author: find a member by email, or type in someone who isn't one. */}
                <div className={styles.addAuthor}>
                  <h3 className={styles.addTitle}>
                    <UserPlus size={18} aria-hidden />
                    Add a co-author
                  </h3>
                  <p className={styles.help}>If they&apos;re a member of the exchange, find them by the email they sign in with. Their name, title, and institution come from their profile, and the material appears on their author page once it&apos;s published.</p>
                  <form
                    className={styles.memberForm}
                    noValidate
                    onSubmit={(e) => {
                      e.preventDefault();
                      findMember();
                    }}
                  >
                    <TextField
                      id="c-member"
                      label="Their email"
                      type="email"
                      autoComplete="off"
                      leading={<Mail size={17} aria-hidden />}
                      placeholder="name@school.edu"
                      value={s.memberEmail}
                      onValueChange={(v) => upd({ memberEmail: v, lookup: null })}
                      error={s.lookup?.kind === "invalid" ? "Enter an email address, like name@school.edu." : undefined}
                      trailing={
                        <Button type="submit" variant="secondary" size="sm">
                          <Search size={15} aria-hidden />
                          Find member
                        </Button>
                      }
                    />
                  </form>
                  <p className={styles.sampleMembers}>
                    Prototype only: try{" "}
                    {SAMPLE_MEMBERS.map((e, k) => (
                      <span key={e}>
                        {k ? " or " : null}
                        <button type="button" className={styles.linkBtn} onClick={() => findMember(e)}>
                          {e}
                        </button>
                      </span>
                    ))}
                    .
                  </p>
                  <div aria-live="polite">
                    {s.lookup?.kind === "found" ? (
                      <div className={styles.memberResult}>
                        <AuthorAvatar name={s.lookup.member.name} size={48} />
                        <div className={styles.authorInfo}>
                          <span className={styles.authorName}>{s.lookup.member.name}</span>
                          <span className={styles.authorDetail}>{[s.lookup.member.title, s.lookup.member.inst].filter(Boolean).join(", ")}</span>
                          <Badge tone="info" icon={<BadgeCheck size={12} aria-hidden />} className={styles.foundTag}>
                            Member
                          </Badge>
                        </div>
                        <Button onClick={() => s.lookup?.kind === "found" && addMember(s.lookup.member)}>
                          <UserPlus size={16} aria-hidden />
                          Add as co-author
                        </Button>
                      </div>
                    ) : null}
                    {s.lookup?.kind === "listed" ? (
                      <p className={styles.lookupNote}>
                        <Info size={17} aria-hidden />
                        {s.lookup.name} is already an author.
                      </p>
                    ) : null}
                    {s.lookup?.kind === "added" ? (
                      <p className={styles.lookupNote}>
                        <CircleCheck size={17} aria-hidden className={styles.okIcon} />
                        Added {s.lookup.name} as author {s.authors.length}.
                      </p>
                    ) : null}
                    {s.lookup?.kind === "none" ? (
                      <p className={styles.lookupNote}>
                        <Info size={17} aria-hidden />
                        <span>No member signs in with {s.lookup.email}. Check the spelling, or add them by name below.</span>
                      </p>
                    ) : null}
                  </div>
                  <Button variant="quiet" className={styles.addByName} onClick={addByName}>
                    <PenLine size={16} aria-hidden />
                    Add someone who isn&apos;t a member
                  </Button>
                </div>
              </section>
            ) : null}

            {/* ---------- Step 4: License ---------- */}
            {s.n === 4 ? (
              <section aria-labelledby="s4-h">
                <h2 id="s4-h" className={styles.h2}>
                  License
                </h2>
                <p className={styles.stepLead}>You keep the copyright. Others can share and adapt your work with credit to you.</p>
                <RadioCards
                  label="License"
                  hideLabel
                  value={String(s.lic)}
                  onValueChange={(v) => upd({ lic: Number(v) })}
                  className={styles.licenses}
                  options={LICENSES.map((l, i) => ({
                    value: String(i),
                    label: (
                      <span className={styles.licLabel}>
                        <span className={styles.licCode}>{l.code}</span>
                        <span className={styles.licName}>{l.name}</span>
                        {l.rec ? (
                          <Badge tone="info" icon={<Star size={14} aria-hidden />} className={styles.rec}>
                            Default
                          </Badge>
                        ) : null}
                      </span>
                    ),
                    description: (
                      <>
                        <span className={styles.licText}>{l.text}</span>
                        <a
                          href="https://creativecommons.org/licenses/"
                          className={styles.licLink}
                          onClick={(e) => {
                            e.preventDefault();
                            infoToast("The full license text opens on creativecommons.org.");
                          }}
                        >
                          Read the license
                          <ExternalLink size={14} aria-hidden />
                        </a>
                      </>
                    ),
                  }))}
                />
                <p className={styles.licWarn}>
                  <Info size={17} aria-hidden />A Creative Commons license cannot be withdrawn from copies already shared.
                </p>
              </section>
            ) : null}

            {/* ---------- Step 5: Review ---------- */}
            {s.n === 5 ? (
              <section aria-labelledby="s5-h">
                <h2 id="s5-h" className={styles.h2}>
                  Review and submit
                </h2>
                <p className={styles.stepLead}>Check everything before you send it. You can edit any section.</p>
                <div className={styles.review}>
                  <div className={styles.reviewSection}>
                    <div className={styles.reviewHead}>
                      <h3>Basics</h3>
                      <button type="button" className={styles.linkBtn} onClick={() => goTo(2)}>
                        <Pencil size={15} aria-hidden />
                        Edit<span className="sr-only"> basics</span>
                      </button>
                    </div>
                    <div className={styles.reviewBasics}>
                      <MaterialCover id={id || NEW_IDS[0]} placeholder={placeholder} className={styles.reviewCover} sizes="160px" />
                      <div>
                        <span className={styles.kicker}>
                          {s.type} · {discLabel}
                        </span>
                        <p className={styles.reviewTitle}>{s.title.trim() || "Your title"}</p>
                        <p className={styles.reviewSummary}>{s.summary}</p>
                        <p className={styles.reviewMeta}>{[s.level, s.time, s.objectives.filter((o) => o.trim()).length + " learning objectives", s.tools.join(", ")].filter(Boolean).join(" · ")}</p>
                      </div>
                    </div>
                  </div>
                  <div className={styles.reviewSection}>
                    <div className={styles.reviewHead}>
                      <h3>Authors</h3>
                      <button type="button" className={styles.linkBtn} onClick={() => goTo(3)}>
                        <Pencil size={15} aria-hidden />
                        Edit<span className="sr-only"> authors</span>
                      </button>
                    </div>
                    <ol className={styles.reviewAuthors}>
                      {s.authors.map((a) => (
                        <li key={a.id}>
                          {[a.name || "Unnamed author", a.inst].filter(Boolean).join(", ")}
                          {s.corresponding === a.id ? <span className={styles.muted}> (corresponding author)</span> : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className={styles.reviewSection}>
                    <div className={styles.reviewHead}>
                      <h3>Files</h3>
                      <button type="button" className={styles.linkBtn} onClick={() => goTo(1)}>
                        <Pencil size={15} aria-hidden />
                        Edit<span className="sr-only"> files</span>
                      </button>
                    </div>
                    <ul className={styles.reviewFiles}>
                      {s.uploads
                        .filter((f) => f.status !== "rejected")
                        .map((f) => (
                          <li key={f.id}>
                            <span className={styles.reviewRole}>{f.role || "No role yet"}</span>
                            <span className={styles.muted}>{f.name}</span>
                            <span className={styles.vis}>
                              {f.anyone ? <Globe size={15} aria-hidden /> : <ShieldCheck size={15} aria-hidden />}
                              {f.anyone ? "Anyone" : "Verified instructors only"}
                            </span>
                            {f.status === "flagged" ? (
                              <span className={styles.reviewFlag}>
                                <TriangleAlert size={15} aria-hidden />
                                Flagged: possible personal data
                              </span>
                            ) : null}
                          </li>
                        ))}
                    </ul>
                  </div>
                  <div className={styles.reviewSection}>
                    <div className={styles.reviewHead}>
                      <h3>License</h3>
                      <button type="button" className={styles.linkBtn} onClick={() => goTo(4)}>
                        <Pencil size={15} aria-hidden />
                        Edit<span className="sr-only"> license</span>
                      </button>
                    </div>
                    <p className={styles.reviewLic}>
                      <strong>{LICENSES[s.lic].code}.</strong> {LICENSES[s.lic].text}
                    </p>
                  </div>
                </div>

                {/* Each statement is a row with its picture, set apart by space and a thin line; the whole row is the checkbox's label. */}
                <fieldset id="attest" tabIndex={-1} className={styles.attest}>
                  <legend className={styles.attestTitle}>Before you submit</legend>
                  <p className={styles.help}>
                    All four are required. {s.attest.filter(Boolean).length} of {ATTESTATIONS.length} checked.
                  </p>
                  <div className={styles.attestList}>
                    {ATTESTATIONS.map((t, i) => (
                      <Checkbox
                        key={t.text}
                        size="md"
                        checked={s.attest[i]}
                        onCheckedChange={(v) => upd((st) => ({ attest: st.attest.map((x, j) => (j === i ? v : x)) }))}
                        trailing={<Illustration name={t.art} className={styles.attestArt} />}
                        className={styles.attestItem}
                      >
                        {t.text}
                      </Checkbox>
                    ))}
                  </div>
                </fieldset>
                <div className={styles.awards}>
                  <Checkbox size="md" checked={s.awards} onCheckedChange={(v) => upd({ awards: v })} description="Optional.">
                    <Trophy size={17} aria-hidden />
                    Submit for the annual awards
                  </Checkbox>
                </div>
              </section>
            ) : null}

            {/* ---------- Footer actions ---------- */}
            <div className={styles.footer}>
              <div className={styles.footerLeft}>
                {s.n > 1 ? (
                  <Button variant="secondary" size="lg" onClick={() => goTo(s.n - 1)}>
                    <ArrowLeft size={16} aria-hidden />
                    Back
                  </Button>
                ) : null}
                <Button variant="quiet" size="lg" onClick={saveExit}>
                  <Save size={17} aria-hidden />
                  Save and exit
                </Button>
              </div>
              {/* Continue names the next step with its icon; the last step submits. */}
              {s.n < 5 ? (
                <Button size="lg" onClick={next}>
                  {(() => {
                    const NextIcon = STEP_ICONS[s.n];
                    return <NextIcon size={17} aria-hidden />;
                  })()}
                  Continue to {STEP_LABELS[s.n]}
                  <ArrowRight size={16} aria-hidden />
                </Button>
              ) : (
                <Button size="lg" onClick={next}>
                  <Send size={17} aria-hidden />
                  {live ? "Send update for review" : "Submit for review"}
                </Button>
              )}
            </div>
          </div>

          {wide ? (
            <aside aria-label="Cover preview" className={styles.coverAside}>
              <h2 className={styles.coverTitle}>Cover preview</h2>
              <div className={styles.coverCard}>
                <MaterialCover id={id || NEW_IDS[0]} placeholder={placeholder} className={styles.coverArt} sizes="360px" />
                <div className={styles.coverText}>
                  <span className={styles.kicker}>
                    {s.type} · {discLabel}
                  </span>
                  <span className={styles.coverName}>{s.title.trim() || "Your title"}</span>
                </div>
              </div>
              {s.coverN === OWN_COVER ? (
                <p className={styles.coverNote}>This is the cover on its page. It stays the same when you send an update.</p>
              ) : (
                <>
                  <p className={styles.coverNote}>Your material gets its own watercolor cover when it&apos;s published. Until then, it shows a placeholder in the same style.</p>
                  <Button variant="secondary" onClick={() => upd((st) => ({ coverN: (st.coverN + 1) % PLACEHOLDER_COVERS.length }))}>
                    <Shuffle size={16} aria-hidden />
                    Shuffle placeholder
                  </Button>
                </>
              )}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}

