"use client";

import { ArrowDown, ArrowRight, Check, ChevronRight, CircleCheck, CircleX, ExternalLink, FileText, Globe, Pencil, RefreshCw, Send, ShieldCheck, Sparkles, TriangleAlert, Undo2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useCatalog, type CatalogEntry, type MyMaterial, type SentMaterial } from "@/lib/catalog";
import { filesFor, peopleFor, recordById, resourceHref, type FileEntry } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Select, TextField } from "@/components/ui/controls";
import { infoToast, toast } from "@/components/ui/overlays";
import { hasMaterialImage } from "@/components/site/Illustration";
import { AdminNotFound } from "./AdminNotFound";
import { BECAUSE, DECLINE_REASONS } from "./Collections";
import { useSubmissions, type SubmissionPatch } from "./queues";
import a from "./admin.module.css";
import s from "./SubmissionReview.module.css";

type Choice = "approve" | "changes" | "decline";

const ATTEST = [
  "I have the right to share these materials.",
  "They contain no student records or other personal data.",
  "Company information is public or used with permission.",
  "They have not been published elsewhere under a copyright transfer, or I have permission to share them.",
];

const LABELS = { published: "Published", changes: "Changes requested", declined: "Declined", waiting: "" };
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const and = (names: string[]) => (names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1] : names[0]);

type Version = Pick<SentMaterial, "files" | "people"> & { r: { title: string; summary: string; type: string; level: string; time: string; license: string } };

/** What's different in the version that was just sent. */
function changesBetween(was: Version, now: Version): [string, string][] {
  const out: [string, string][] = [];
  const access = (f: FileEntry) => (f.gated ? "verified instructors only" : "anyone");
  now.files.forEach((f) => {
    const old = was.files.find((x) => x.role === f.role);
    if (!old) out.push(["Added", f.role + ": " + f.name + " is new."]);
    else if (old.name !== f.name) out.push(["Replaced", f.role + ": " + old.name + " is now " + f.name + "."]);
    else if (old.gated !== f.gated) out.push(["Edited", f.role + ": now open to " + access(f) + ", was " + access(old) + "."]);
  });
  was.files.filter((f) => !now.files.some((x) => x.role === f.role)).forEach((f) => out.push(["Removed", f.role + ": " + f.name + "."]));
  (["title", "summary", "type", "level", "time", "license"] as const).forEach((k) => {
    if (was.r[k] !== now.r[k]) out.push(["Edited", { title: "Title", summary: "Summary", type: "Type", level: "Course level", time: "Class time", license: "License" }[k] + ": was “" + was.r[k] + "”"]);
  });
  const names = (v: Version) => v.people.map((p) => p.name).join(", ");
  if (names(was) !== names(now)) out.push(["Edited", "Authors: was " + names(was) + "."]);
  return out;
}

/** 6.10 Submission review: what changed, files with automatic checks, preview, attestations, decision. */
export function SubmissionReview({ id, overview }: { id: string; overview?: { about: string[]; objectives: string[] } }) {
  const demo = useDemo();
  const cat = useCatalog();
  const { items, save, undo } = useSubmissions();
  const sub = items.find((x) => x.id === id);
  const entry = cat.pending(id);
  const d = cat.detailFrom(entry, overview);
  const mine = demo.get<Record<string, MyMaterial>>("mine", {})[id];
  const decision = demo.get<Record<string, SubmissionPatch>>("edits-subs", {})[id];

  const [choice, setChoice] = useState<Choice | "">("");
  // What the admin typed for each decision. Until then, the box holds a message we wrote for them.
  const [typed, setTyped] = useState<Partial<Record<Choice, string>>>({});
  const [reason, setReason] = useState(DECLINE_REASONS[0]);
  const [error, setError] = useState("");

  if (!demo.ready && !recordById(id)) return <p className={a.lead}>Loading…</p>;
  if (!sub || !entry || !d) return <AdminNotFound title="We can’t find that submission" lead="It may have been deleted, or it hasn’t been sent yet." back={{ href: "/admin/submissions", label: "Go to submissions" }} />;

  const sample = id === "TME-0171" && !mine?.sent;
  const names = entry.people.map((p) => p.name);
  const toNames = and(names.map((n) => n.split(" ")[0]));
  const resent = sample || (!!mine?.sent && (!!mine.asked || !!mine.log?.length));
  const version = mine?.sent?.version || 1;
  // The sample contributors confirmed all four; for one sent from this browser, what was ticked.
  const attested = (mine?.sent && (mine.sentForm as { attest?: boolean[] } | undefined)?.attest) || ATTEST.map(() => true);
  const missing = attested.filter((x) => !x).length;
  const flagged = entry.files.filter((f) => f.flag);

  const written = (c: Choice, why = reason) =>
    c === "changes"
      ? sample
        ? `Thanks for sharing this case, ${toNames}. Before we publish it, please say in the teaching note how long each part of the discussion takes.\n\nUpload the new file from My resources and it comes straight back to us.`
        : `Thanks for sharing this, ${toNames}. Before we publish it, please ${flagged.length ? "check " + and(flagged.map((f) => f.name)) + ". Our check found: " + flagged.map((f) => lower(f.flag!)).join("; ") : "say in the summary what students do"}.\n\nSend the new version from My resources and it comes straight back to us.`
      : c === "decline"
        ? `Thanks for sharing this with us, ${toNames}. We can't publish it on the exchange because ${BECAUSE[why]}.\n\nIf we got this wrong, reply to this email and we'll take another look.`
        : "";
  const message = choice ? (typed[choice] ?? written(choice)) : "";

  const decide = () => {
    if (!choice) return;
    if (choice !== "approve" && !message.trim()) {
      setError("Write a message, so " + toNames + (names.length > 1 ? " know" : " knows") + (choice === "changes" ? " what to change" : " why"));
      document.getElementById("review-message")?.focus();
      return;
    }
    const what = choice === "approve" ? "Approved and published" : choice === "changes" ? "Changes requested" : "Declined: " + lower(reason);
    // The author sees the message on their pages too, where the thank-you isn't needed.
    const told = message.replace(/^Thanks for sharing[^.]*\.\s*/, "").replace(/\s+/g, " ").trim();
    save({
      [sub.id]: {
        status: choice === "approve" ? "published" : choice === "changes" ? "changes" : "declined",
        wait: choice === "changes" ? "Waiting on the author since today" : "Decided today",
        message: told,
        history: [{ when: "Today", what: what + " (Jamie Morales)" }, ...sub.history],
      },
    });
    setChoice("");
    setTyped({});
    setError("");
    toast(choice === "approve" ? "Published. The authors get an email now." : choice === "changes" ? "Change request sent." : "Declined. The authors get an email now.");
  };

  const before: CatalogEntry | SentMaterial | undefined = mine?.sent ? mine.approved || seedEntry(id) : undefined;
  const changes = mine?.sent && before && (version > 1 || resent) ? changesBetween(before as Version, { r: entry.r, files: entry.files, people: entry.people }) : [];
  const waiting = items.filter((x) => x.status === "waiting" && x.id !== id);
  const ConfirmIcon = choice === "changes" ? Send : choice === "decline" ? CircleX : Globe;
  const live = cat.get(id)?.status === "published";

  return (
    <>
      <nav aria-label="Breadcrumb" className={a.breadcrumb}>
        <Link href="/admin/submissions">Submissions</Link>
        <ChevronRight size={14} aria-hidden />
        <span aria-current="page">{sub.title}</span>
      </nav>
      <div className={s.titleRow}>
        <h1 className={a.h1}>{sub.title}</h1>
        {version > 1 || resent ? (
          <Badge tone="info" icon={<RefreshCw size={14} aria-hidden />}>
            {version > 1 ? "Update to a published material" : "Resubmitted"}
          </Badge>
        ) : null}
      </div>
      <p className={a.meta}>
        {sub.authors}, {sub.inst} · {sample ? "Resubmitted " + sub.when + " · Version 2, after changes were requested October 14" : (resent ? "Resubmitted " : "Submitted ") + lower(sub.when).replace(/^(oct|sep|aug)/, (m) => m[0].toUpperCase() + m.slice(1))} ·{" "}
        {sub.ct === "first" ? "First-time contributor" : "Trusted contributor"}
      </p>

      <a href="#dec-h" className={a.jump}>
        Go to the decision
        <ArrowDown size={16} aria-hidden />
      </a>

      <ul className={s.strip}>
        <li>
          <FileText size={16} aria-hidden />
          {entry.files.length === 1 ? "1 file" : entry.files.length + " files"}
        </li>
        <li className={flagged.length ? a.warnText : a.ok}>
          {flagged.length ? <TriangleAlert size={16} aria-hidden /> : <CircleCheck size={16} aria-hidden />}
          {flagged.length ? flagged.length + (flagged.length === 1 ? " flag" : " flags") : "No flags"}
        </li>
        {sample ? (
          <li className={a.info}>
            <RefreshCw size={16} aria-hidden />1 file replaced, summary edited
          </li>
        ) : null}
        <li className={missing ? a.warnText : a.ok}>
          {missing ? <TriangleAlert size={16} aria-hidden /> : <CircleCheck size={16} aria-hidden />}
          {missing ? 4 - missing + " of 4 attestations" : "All 4 attestations"}
        </li>
        <li>{d.license}</li>
      </ul>

      <div className={a.detail} style={{ marginTop: 0 }}>
        <div className={s.main}>
          {sample ? (
            <section aria-labelledby="chg-h" className={s.changed}>
              <div className={s.changedHead}>
                <h2 id="chg-h" className={a.h2}>
                  What changed since your request
                </h2>
                <span className={a.meta}>Version 1, October 14 to version 2, October 22</span>
              </div>
              <div className={s.asked}>
                <div>
                  <p className={s.small}>You asked for</p>
                  <p>Remove or mask the two email addresses on page 3 of the exhibit.</p>
                  <p className={s.by}>Jamie Morales, October 14</p>
                </div>
                <div>
                  <p className={s.small}>Authors&apos; note</p>
                  <p>Masked both addresses and tightened the summary.</p>
                  <p className={s.by}>Elena Fischer, October 22</p>
                </div>
              </div>
              <div className={s.change}>
                <Badge tone="info">Replaced</Badge>
                <p>
                  <strong>Exhibit:</strong> prompt-log-exhibit.pdf is now prompt-log-exhibit-v2.pdf. <span className={a.ok}>The personal-data check now passes.</span>
                </p>
              </div>
              <div className={s.change}>
                <Badge tone="info">Edited</Badge>
                <p>
                  <strong>Summary:</strong> <del className={s.del}>Students review how a controller&apos;s team used a generative AI assistant during the monthly close and decide</del> <ins className={s.ins}>Students review a controller&apos;s AI-assisted monthly close and decide</ins> which uses need new review controls.
                </p>
              </div>
              <div className={s.change}>
                <Badge tone="neutral">No change</Badge>
                <p className={a.meta}>Case, teaching note, authors, license, and cover.</p>
              </div>
            </section>
          ) : version > 1 || resent ? (
            <section aria-labelledby="chg-h" className={s.changed}>
              <h2 id="chg-h" className={a.h2}>
                {mine?.asked ? "What changed since your request" : "What changed"}
              </h2>
              {mine?.asked ? (
                <div className={s.asked}>
                  <div>
                    <p className={s.small}>You asked for</p>
                    <p>{mine.asked}</p>
                  </div>
                </div>
              ) : null}
              {changes.map(([tag, text]) => (
                <div key={text} className={s.change}>
                  <Badge tone="info">{tag}</Badge>
                  <p>{text}</p>
                </div>
              ))}
              {changes.length === 0 ? <p className={s.previewSummary}>{before ? "The files and details match the version before it." : "Compare the files and details below with your request."}</p> : null}
            </section>
          ) : null}

          <section aria-labelledby="files-h" className={s.block}>
            <h2 id="files-h" className={a.h2}>
              Files and automatic checks
            </h2>
            {entry.files.length ? null : <p className={s.previewSummary}>No files were sent.</p>}
            <ul className={s.files}>
              {entry.files.map((f) => (
                <li key={f.role + f.name}>
                  <div className={s.fileName}>
                    <span className={a.cellMain}>{f.role}</span>
                    <span className={a.cellSub}>
                      {f.name} · {f.format}, {f.size}
                    </span>
                    <span className={s.vis}>
                      {f.gated ? <ShieldCheck size={14} aria-hidden /> : <Globe size={14} aria-hidden />}
                      {f.gated ? "Verified instructors only" : "Anyone"}
                    </span>
                  </div>
                  <ul className={s.fileChecks}>
                    <li className={f.flag ? a.warnText : undefined}>
                      {f.flag ? <TriangleAlert size={16} aria-hidden /> : <CircleCheck size={16} className={a.ok} aria-hidden />}
                      {f.flag || "No personal data found"}
                    </li>
                    {sample && f.name === "prompt-log-exhibit-v2.pdf" ? (
                      <li>
                        <RefreshCw size={16} className={a.info} aria-hidden />
                        Replaced since your request
                      </li>
                    ) : null}
                  </ul>
                  <Button variant="ghost" size="sm" aria-label={"Open " + f.name} onClick={() => infoToast("Opens " + f.name + " in a viewer.")}>
                    <ExternalLink size={15} aria-hidden />
                    Open
                  </Button>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="prev-h" className={s.block}>
            <div className={s.changedHead}>
              <h2 id="prev-h" className={a.h2}>
                Resource preview
              </h2>
              <Link href={resourceHref(id)} className={s.openFull} target="_blank">
                {live && !(sub.status === "published") ? "Open the published version" : "Open full page"}
                <ExternalLink size={14} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </Link>
            </div>
            <p className={s.previewSummary}>{d.summary}</p>
            <dl className={s.facts}>
              <dt>Type</dt>
              <dd>{d.type}</dd>
              <dt>Discipline</dt>
              <dd>{d.discipline}</dd>
              <dt>Course level</dt>
              <dd>{[d.level, d.time].filter(Boolean).join(" · ")}</dd>
              <dt>Tools</dt>
              <dd>{d.tools.join(", ") || "None"}</dd>
              <dt>Cover</dt>
              <dd>{hasMaterialImage(id) ? "Its own watercolor cover." : "A placeholder watercolor, until the material has its own cover."}</dd>
              {d.objectives.length ? (
                <>
                  <dt>Objectives</dt>
                  <dd>
                    <ol className={s.objectives}>
                      {d.objectives.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ol>
                  </dd>
                </>
              ) : null}
              {sample ? (
                <>
                  <dt>How it was filled in</dt>
                  <dd className={s.coverLine}>
                    <Sparkles size={15} className={a.info} aria-hidden />
                    <span style={{ flex: "1 1 200px" }}>Drafted from the uploaded files, then checked and edited by Elena</span>
                  </dd>
                </>
              ) : null}
            </dl>
          </section>

          <section aria-labelledby="att-h" className={s.block}>
            <h2 id="att-h" className={a.h2}>
              Contributor&apos;s attestations
            </h2>
            <ul className={s.attest}>
              {ATTEST.map((t, i) => (
                <li key={t} className={attested[i] ? undefined : a.warnText}>
                  {attested[i] ? <Check size={17} className={a.ok} aria-hidden /> : <TriangleAlert size={17} aria-hidden />}
                  <span>
                    {t}
                    {attested[i] ? "" : " Not confirmed."}
                  </span>
                </li>
              ))}
            </ul>
            <p className={s.by}>
              {missing === 4 ? "Sent by " : "Confirmed by "}
              {names[0]}, {lower(sub.when).replace(/^(oct|sep|aug)/, (m) => m[0].toUpperCase() + m.slice(1))}. {(mine?.sentForm as { awards?: boolean } | undefined)?.awards ? "Entered for the annual awards." : "Not entered for the annual awards."}
            </p>
          </section>
        </div>

        <aside aria-labelledby="dec-h" className={[a.detailAside, s.aside].join(" ")}>
          <h2 id="dec-h" className={a.h2}>
            Decision
          </h2>
          {sub.status !== "waiting" ? (
            <>
              <div role="status" className={a.done}>
                <strong>{LABELS[sub.status]}</strong>
                <br />
                {decision?.before ? toNames + (names.length > 1 ? " get" : " gets") + " an email now." : sub.wait + "."}
              </div>
              {entry.returned?.message && sub.status !== "published" ? <p className={s.told}>{entry.returned.message}</p> : null}
              {waiting.length ? (
                <ButtonLink block className={a.confirm} href={"/admin/submissions/" + waiting[0].id}>
                  Review the next one
                  <ArrowRight size={16} aria-hidden />
                </ButtonLink>
              ) : null}
              {decision?.before ? (
                <Button variant="secondary" block className={waiting.length ? s.second : a.confirm} onClick={() => (undo(id), toast("Back in the queue"))}>
                  <Undo2 size={16} aria-hidden />
                  Undo
                </Button>
              ) : null}
            </>
          ) : (
            <>
              <div role="radiogroup" aria-label="Decision" className={a.choiceList}>
                {(
                  [
                    ["approve", "Approve and publish", CircleCheck, a.ok, "Publishes now and emails the authors."],
                    ["changes", "Request changes", Pencil, a.info, "Sends it back with your notes. It stays in review."],
                    ["decline", "Decline", CircleX, a.bad, "Won't be published. The authors get your reason."],
                  ] as const
                ).map(([k, label, Icon, cls, hint]) => (
                  <button
                    key={k}
                    type="button"
                    role="radio"
                    aria-checked={choice === k}
                    className={[a.choice, s.choiceTall, choice === k ? a.choiceOn : ""].join(" ")}
                    onClick={() => {
                      setChoice(k);
                      setError("");
                    }}
                  >
                    <span className={s.choiceText}>
                      <span className={s.choiceLabel}>
                        <Icon size={18} aria-hidden className={cls} />
                        {label}
                      </span>
                      <span className={s.choiceHint}>{hint}</span>
                    </span>
                  </button>
                ))}
              </div>
              {choice === "changes" || choice === "decline" ? (
                <div className={a.fieldStack}>
                  {choice === "decline" ? <Select label="Reason" value={reason} onValueChange={setReason} options={DECLINE_REASONS.map((r) => ({ value: r, label: r }))} /> : null}
                  <TextField
                    id="review-message"
                    label={"Email to " + toNames}
                    multiline
                    rows={8}
                    value={message}
                    error={error}
                    onValueChange={(v) => {
                      setTyped((t) => ({ ...t, [choice]: v }));
                      if (v.trim()) setError("");
                    }}
                  />
                </div>
              ) : null}
              <Button size="lg" block className={a.confirm} onClick={decide} disabled={!choice}>
                {choice ? <ConfirmIcon size={18} aria-hidden /> : null}
                {choice === "approve" ? "Publish now" : choice === "changes" ? "Send request for changes" : choice === "decline" ? "Decline and send email" : "Choose a decision"}
              </Button>
            </>
          )}
        </aside>
      </div>
    </>
  );
}

/** The version the site started with, to compare an edited one with. */
function seedEntry(id: string): SentMaterial | undefined {
  const r = recordById(id);
  return r && { at: 0, r, discs: [r.d], files: filesFor(r), people: peopleFor(r), version: 1 };
}
