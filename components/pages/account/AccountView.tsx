"use client";

import { ArrowRight, BadgeCheck, Bell, BellRing, Check, GraduationCap, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCatalog, type MaterialPatch, type MyMaterial } from "@/lib/catalog";
import { authorHref, disciplines, resourceHref, SAMPLE_DRAFT, type Resource } from "@/lib/data";
import { useDemo, type Auth, type Profile } from "@/lib/demo";
import { Badge, StatusBadge, verificationMeta, type ResourceStatus } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { TextField } from "@/components/ui/controls";
import { ErrorSummary, errorFor, type FormError } from "@/components/ui/ErrorSummary";
import { toast } from "@/components/ui/overlays";
import { Illustration } from "@/components/site/Illustration";
import { CategoryLine } from "@/components/site/CategoryLinks";
import { MaterialCover } from "@/components/site/MaterialCover";
import { signInHref } from "@/components/site/SiteHeader";
import { savedAgo, type FormState } from "@/components/pages/contribute/form";
import styles from "./Account.module.css";

interface Row {
  id: string;
  r: Pick<Resource, "d" | "type" | "discipline" | "title" | "placeholder">;
  status: ResourceStatus;
  note: string;
  /** For the thumbnail: where View goes. */
  view?: string;
  actions: { label: string; href?: string; onClick?: () => void; quiet?: boolean }[];
}

/** Priya's materials from the start, apart from any this browser adds. */
const MY_IDS = [SAMPLE_DRAFT, "TME-0172", "TME-0127", "TME-0066"];
/** What Status says about ones that were sent before the demo started. */
const SENT_ON: Record<string, string> = { "TME-0172": "October 15" };

const PAGE_URL = "https://www.riverbend.edu/accountancy/faculty/priya-raman";

const BASE_REPORTS = [
  { rid: "TME-0142", course: "ACCY 405: Intermediate Accounting II", term: "Fall 2026" },
  { rid: "TME-0157", course: "ACCY 451: Auditing", term: "Spring 2026" },
];

const VERIFY_LINES: Record<Exclude<Auth, "verified">, [string, string, string]> = {
  out: ["Verify you teach to unlock teaching notes and solutions.", "Verify you teach", "/verify"],
  member: ["Verify you teach to unlock teaching notes and solutions, and to share your own materials. Most instructors are verified in a few seconds.", "Verify you teach", "/verify"],
  review: ["A person is checking your page or document. We'll email you within 2 business days.", "See status", "/verify?state=review"],
  renewal: ["Re-check your page to keep teaching notes and solutions unlocked.", "Re-check now", "/verify?state=expired"],
};

export function AccountView() {
  const demo = useDemo();
  const router = useRouter();
  const me = demo.me;
  const cat = useCatalog();
  const stored = demo.get<Profile | null>("profile", null);
  const [edits, setEdits] = useState<Partial<Profile>>({});
  const profile: Profile = { name: me.name, title: me.title, inst: me.inst, page: PAGE_URL, ...stored, ...edits };
  const [savedMsg, setSavedMsg] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (demo.auth === "out") router.replace(signInHref("/account"));
  }, [demo.auth, router]);

  // First visit: seed a couple of saved items so the section isn't empty.
  useEffect(() => {
    if (demo.ready && demo.data.saved === undefined) demo.set({ saved: { "TME-0157": true, "TME-0149": true }, follow: { "TME-0157": true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo.ready]);

  const problems = (): FormError[] => {
    const out: FormError[] = [];
    if (!profile.name.trim()) out.push({ k: "name", text: "Enter your name", target: "pf-name" });
    if (!profile.inst.trim()) out.push({ k: "inst", text: "Enter your institution", target: "pf-inst" });
    if (profile.page.trim() && !/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(profile.page.trim())) out.push({ k: "page", text: "Enter a full link that starts with https://", target: "pf-page" });
    return out;
  };
  const errors = tried ? problems() : [];
  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (problems().length) {
      setTried(true);
      return;
    }
    demo.set({ profile: { name: profile.name.trim(), title: profile.title.trim(), inst: profile.inst.trim(), page: profile.page.trim() } satisfies Profile });
    setEdits({});
    setTried(false);
    setSavedMsg(true);
  };

  const fresh = demo.get<boolean>("fresh", false);
  const saved = demo.get<Record<string, boolean>>("saved", {});
  const follow = demo.get<Record<string, boolean>>("follow", {});
  const savedIds = Object.keys({ ...saved, ...follow }).filter((id) => cat.get(id)?.status === "published");
  const removedReports = demo.get<string[]>("removedReports", []);
  const extraReports = demo.get<{ rid: string; course: string; term: string }[]>("courseReports", []);
  const reports = (fresh ? [] : BASE_REPORTS).concat(extraReports).filter((r) => !removedReports.includes(r.rid + r.course));

  const store = demo.get<Record<string, MyMaterial>>("mine", {});
  const editHref = (id: string) => "/contribute?edit=" + id.slice(4);
  const deleteDraft = (id: string) => {
    demo.set((data) => {
      const all = (data.mine || {}) as Record<string, MyMaterial>;
      const { form: _form, savedAt: _savedAt, title: _title, ...rest } = all[id] || {};
      return { mine: { ...all, [id]: { ...rest, gone: !rest.sent } } };
    });
    toast("Draft deleted.");
  };
  const publishAgain = (id: string) => {
    demo.set((data) => {
      const all = (data["edits-mats"] || {}) as Record<string, MaterialPatch>;
      return { "edits-mats": { ...all, [id]: { ...all[id], status: "published" } } };
    });
    toast("Published again. It's back in Browse and on your author page.");
  };

  const rowFor = (id: string): Row | null => {
    const m = store[id];
    const e = cat.get(id);
    const draft = m?.form as FormState | undefined;
    // A draft that hasn't been sent.
    if (!e) {
      if (m?.gone || !(draft || id === SAMPLE_DRAFT)) return null;
      const r = { d: draft?.discs[0] || (draft ? "other" : "audit"), type: draft?.type || "Data exercise", discipline: draft ? draft.discs.map((d) => disciplines.find((x) => x.d === d)?.label).filter(Boolean).join(", ") : "Audit", title: draft ? draft.title.trim() || "Untitled" : "Analytical Procedures on Payroll Data" } as const;
      return { id, r, status: "Draft", note: draft ? "Last edited " + savedAgo(m?.savedAt || 0) : "Last edited October 12", actions: [{ label: "Continue editing", href: editHref(id) }, { label: "Delete", onClick: () => deleteDraft(id), quiet: true }] };
    }
    const view = resourceHref(id);
    const back = cat.pending(id)?.returned;
    const unsent = draft ? "Your latest changes aren't sent yet." : "";
    const edit = { label: draft ? "Continue editing" : back?.kind === "changes" ? "Update" : "Edit", href: editHref(id) };
    if (e.status === "published") {
      const d = cat.detail(id);
      const counts = d?.downloads ? `${d.downloads.toLocaleString("en-US")} downloads · Used in ${d.courses} ${d.courses === 1 ? "course" : "courses"}` : "Published today";
      const update = cat.updating(id) === "waiting" ? "Your update is in review." : back?.kind === "changes" ? "We asked for a change to your update. " + back.message : back?.kind === "declined" ? "We didn't publish your update. " + back.message : "";
      return { id, r: e.r, status: "Published", note: [counts, unsent || update].filter(Boolean).join(" · "), view, actions: [{ label: "View", href: view }, edit] };
    }
    if (e.status === "unpublished")
      return { id, r: e.r, status: "Unpublished", note: (id === "TME-0066" ? "Unpublished August 2026. " : "") + "Hidden from search; old links show a notice.", view, actions: [{ label: "What visitors see", href: view }, { label: "Publish again", onClick: () => publishAgain(id) }] };
    if (e.status === "declined") return { id, r: e.r, status: "Declined", note: back?.message || "We didn't publish this submission.", view, actions: [{ label: "View", href: view }, edit] };
    const on = m?.sent ? "today" : SENT_ON[id];
    return {
      id,
      r: e.r,
      status: back?.kind === "changes" ? "Changes requested" : "In review",
      note: unsent || (back?.kind === "changes" ? back.message : `Submitted ${on}. A person will check it within 2 business days.`),
      view,
      actions: [{ label: "View", href: view }, edit],
    };
  };
  // The newest work first, then the ones from before.
  const myIds = Object.keys(store)
    .filter((id) => !MY_IDS.includes(id))
    .sort((a, b) => b.localeCompare(a))
    .concat(fresh ? [] : MY_IDS);
  const mine = demo.ready ? myIds.map(rowFor).filter((x) => !!x) : [];

  const scrollTo = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 16 });
      el.focus({ preventScroll: true });
    }
  };

  const verified = demo.auth === "verified";
  const check = demo.get<{ url: string } | null>("check", null);
  const vMeta = demo.auth !== "out" ? verificationMeta(demo.auth) : null;
  const sections: [string, string, string][] = [
    ["Profile", "", "acc-profile"],
    ["Verification", vMeta && !verified ? vMeta.label : verified ? "Verified" : "Not verified", "acc-verify"],
    ["Saved", String(savedIds.length), "acc-saved"],
    ["My resources", String(mine.length), "acc-resources"],
    ["Course reports", String(reports.length), "acc-reports"],
  ];

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1 className={styles.h1}>Account</h1>
        <Illustration name="account" className={styles.headArt} eager />
      </div>
      <div className={styles.layout}>
        <nav aria-label="Account sections" className={styles.sideNav}>
          {sections.map(([label, meta, id]) => (
            <a key={id} href={"#" + id} onClick={scrollTo(id)} className={styles.sideLink}>
              {label}
              <span className={styles.sideMeta}>{meta}</span>
            </a>
          ))}
        </nav>

        <div className={styles.sections}>
          <section id="acc-profile" tabIndex={-1} aria-labelledby="prof-h" className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 id="prof-h" className={styles.h2}>
                Profile
              </h2>
              <Link href={authorHref(me.name)} className={styles.headLink}>
                View your author page
                <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <p className={styles.sub}>Your name, title, and institution appear on your author page. Materials you&apos;ve already published keep the ones they were published with, so citations don&apos;t change.</p>
            <ErrorSummary errors={errors} />
            <form noValidate onSubmit={saveProfile}>
            <div className={styles.profileGrid}>
              {(
                [
                  ["name", "Name"],
                  ["title", "Title"],
                  ["inst", "Institution"],
                  ["page", "Faculty page"],
                ] as const
              ).map(([k, label]) => (
                <TextField
                  key={k}
                  id={"pf-" + k}
                  label={label}
                  optional={k === "title" || k === "page"}
                  className={k === "page" ? styles.wideField : undefined}
                  value={profile[k]}
                  error={errorFor(errors, k)}
                  onValueChange={(v) => {
                    setSavedMsg(false);
                    setEdits((p) => ({ ...p, [k]: v }));
                  }}
                />
              ))}
            </div>
            <div className={styles.profileFoot}>
              <p className={styles.sub}>
                Sign-in email: <strong>{me.email}</strong>
              </p>
              {savedMsg ? (
                <span role="status" className={styles.ok}>
                  <Check size={16} aria-hidden />
                  Saved
                </span>
              ) : (
                <Button type="submit">Save changes</Button>
              )}
            </div>
            </form>
          </section>

          <section id="acc-verify" tabIndex={-1} aria-labelledby="ver-h" className={styles.section}>
            <h2 id="ver-h" className={styles.h2}>
              Verification
            </h2>
            {verified ? (
              <>
                <div className={styles.verCard}>
                  <div>
                    <Badge tone="ok" icon={<BadgeCheck size={16} aria-hidden />}>
                      Verified
                    </Badge>
                    <dl className={styles.verDl}>
                      <dt>Expires</dt>
                      <dd>{check ? "October 23, 2027" : "October 17, 2027"}</dd>
                      <dt>Checked with</dt>
                      <dd>{(check?.url || PAGE_URL).replace(/^https?:\/\/(www\.)?/, "")}</dd>
                      <dt>Verified on</dt>
                      <dd>{check ? "October 23, 2026" : "October 17, 2026"}</dd>
                    </dl>
                  </div>
                  <ButtonLink href="/verify?state=expired" variant="secondary">
                    <RefreshCw size={16} aria-hidden />
                    Re-check now
                  </ButtonLink>
                </div>
                <p className={styles.sub}>We&apos;ll email you before it expires. Re-checking takes a few seconds.</p>
              </>
            ) : (
              <div className={styles.verCard}>
                <div className={styles.verText}>
                  {vMeta ? (
                    <Badge tone={vMeta.tone} icon={<vMeta.Icon size={16} aria-hidden />}>
                      {vMeta.label}
                    </Badge>
                  ) : null}
                  <p>{VERIFY_LINES[demo.auth as Exclude<Auth, "verified">][0]}</p>
                </div>
                <ButtonLink href={VERIFY_LINES[demo.auth as Exclude<Auth, "verified">][2]}>{VERIFY_LINES[demo.auth as Exclude<Auth, "verified">][1]}</ButtonLink>
              </div>
            )}
          </section>

          <section id="acc-saved" tabIndex={-1} aria-labelledby="sav-h" className={styles.section}>
            <h2 id="sav-h" className={styles.h2}>
              Saved materials
            </h2>
            <p className={styles.sub}>Materials you saved for later. Turn on updates to get an email when an author posts a new version.</p>
            {savedIds.length === 0 ? <p className={styles.empty}>Nothing saved yet. Use Save on any resource page.</p> : null}
            <ul className={styles.list}>
              {savedIds.map((id) => {
                const e = cat.get(id);
                if (e?.status !== "published") return null;
                const r = e.r;
                const f = !!follow[id];
                return (
                  <li key={id} className={styles.row}>
                    <Link href={resourceHref(id)} className={styles.thumbLink} tabIndex={-1} aria-hidden="true">
                      <MaterialCover id={r.id} placeholder={r.placeholder} className={styles.thumb} sizes="72px" />
                    </Link>
                    <div className={styles.rowText}>
                      <span className={styles.kicker}>
                        <CategoryLine type={r.type} discipline={r.discipline} d={r.d} className={styles.kickerLink} />
                      </span>
                      <Link href={resourceHref(id)} className={styles.rowTitle}>
                        {r.title}
                      </Link>
                      <span className={styles.rowNote}>{f ? "You'll get an email when there's a new version." : "Saved for later"}</span>
                    </div>
                    <div className={styles.rowActions}>
                      <button
                        type="button"
                        aria-pressed={f}
                        className={[styles.pill, f ? styles.pillOn : ""].join(" ")}
                        onClick={() => {
                          const m = { ...follow };
                          if (m[id]) delete m[id];
                          else m[id] = true;
                          demo.set({ follow: m });
                        }}
                      >
                        {f ? <BellRing size={16} aria-hidden /> : <Bell size={16} aria-hidden />}
                        {f ? "Getting updates" : "Get updates"}
                      </button>
                      <Button
                        variant="quiet"
                        aria-label={`Remove ${r.title} from saved`}
                        className={styles.remove}
                        onClick={() => {
                          const a = { ...saved };
                          const b = { ...follow };
                          delete a[id];
                          delete b[id];
                          demo.set({ saved: a, follow: b });
                        }}
                      >
                        <Trash2 size={15} aria-hidden />
                        Remove
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="acc-resources" tabIndex={-1} aria-labelledby="res-h" className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 id="res-h" className={styles.h2}>
                My resources
              </h2>
              <ButtonLink href="/contribute" variant="secondary">
                <Plus size={16} aria-hidden />
                Share materials
              </ButtonLink>
            </div>
            {mine.length ? (
              <ul className={styles.list}>
                {mine.map((m) => {
                  // A material with a page to view links its thumbnail there, like the View button.
                  const viewHref = m.view;
                  const thumb = <MaterialCover id={m.id} placeholder={m.r.placeholder} className={styles.thumb} sizes="72px" />;
                  return (
                  <li key={m.id} className={styles.row}>
                    {viewHref ? (
                      <Link href={viewHref} className={styles.thumbLink} tabIndex={-1} aria-hidden="true">
                        {thumb}
                      </Link>
                    ) : (
                      thumb
                    )}
                    <div className={styles.rowText}>
                      <span className={styles.kicker}>
                        <CategoryLine type={m.r.type} discipline={m.r.discipline} d={m.r.d} className={styles.kickerLink} />
                      </span>
                      {viewHref ? (
                        <Link href={viewHref} className={styles.rowTitle}>
                          {m.r.title}
                        </Link>
                      ) : (
                        <span className={styles.rowTitleStatic}>{m.r.title}</span>
                      )}
                      <span className={styles.statusLine}>
                        <StatusBadge status={m.status} />
                        <span className={styles.rowNote}>{m.note}</span>
                      </span>
                    </div>
                    <div className={styles.rowActions}>
                      {m.actions.map((a) =>
                        a.href ? (
                          <ButtonLink key={a.label} href={a.href} variant="secondary" aria-label={`${a.label}: ${m.r.title}`}>
                            {a.label}
                          </ButtonLink>
                        ) : (
                          <Button key={a.label} variant={a.quiet ? "quiet" : "secondary"} onClick={a.onClick} aria-label={`${a.label}: ${m.r.title}`}>
                            {a.quiet ? <Trash2 size={15} aria-hidden /> : null}
                            {a.label}
                          </Button>
                        ),
                      )}
                    </div>
                  </li>
                  );
                })}
              </ul>
            ) : (
              <div className={styles.emptyBox}>
                <span className={styles.emptyIcon}>
                  <Upload size={20} aria-hidden />
                </span>
                <div>
                  <p className={styles.emptyTitle}>You haven&apos;t shared anything yet</p>
                  <p className={styles.sub}>{verified ? "Share a case, dataset, or teaching module. Drafts you start show up here, too." : "Once you’re verified, you can share cases, datasets, and teaching modules. Drafts show up here."}</p>
                </div>
              </div>
            )}
          </section>

          <section id="acc-reports" tabIndex={-1} aria-labelledby="rep-h" className={styles.section}>
            <h2 id="rep-h" className={styles.h2}>
              My course reports
            </h2>
            <p className={styles.sub}>Courses where you said you used someone&apos;s materials. Authors see the course count, not your name.</p>
            {reports.length ? (
              <ul className={styles.list}>
                {reports.map((r) => {
                  const res = cat.get(r.rid)?.r;
                  return (
                    <li key={r.rid + r.course} className={styles.reportRow}>
                      <div className={styles.rowText}>
                        <Link href={resourceHref(r.rid)} className={styles.reportTitle}>
                          {res ? res.title.split(":")[0] : r.rid}
                        </Link>
                        <span className={styles.rowNote}>
                          {r.course} · {r.term}
                        </span>
                      </div>
                      <Button variant="quiet" className={styles.remove} aria-label={"Remove report for " + (res?.title || r.rid)} onClick={() => demo.set({ removedReports: [...removedReports, r.rid + r.course] })}>
                        <Trash2 size={16} aria-hidden />
                        Remove
                      </Button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className={styles.emptyBox}>
                <span className={styles.emptyIcon}>
                  <GraduationCap size={20} aria-hidden />
                </span>
                <div>
                  <p className={styles.emptyTitle}>No course reports yet</p>
                  <p className={styles.sub}>When you teach with someone&apos;s materials, choose &ldquo;I used this in a course&rdquo; on its page. Authors see the count, not your name.</p>
                  <Link href="/browse" className={styles.headLink}>
                    Browse materials
                    <ArrowRight size={15} aria-hidden />
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
