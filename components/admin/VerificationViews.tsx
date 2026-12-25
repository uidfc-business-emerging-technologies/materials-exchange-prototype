"use client";

import { Tabs } from "@base-ui/react/tabs";
import {
  ArrowDown,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleCheck,
  CircleX,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  FileUp,
  Link2,
  ListChecks,
  Mail,
  Quote,
  RefreshCw,
  Scale,
  Sparkles,
  TriangleAlert,
  UserPlus,
  Undo2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { APPLICANT_ORDER, APPLICANTS, DECLINE_MESSAGES, DECLINE_REASONS, USERS, VERIFY_MESSAGES, type AdminUser, type Applicant, type CheckTone } from "@/lib/admin-data";
import { useDemo } from "@/lib/demo";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Select, Switch, TextField } from "@/components/ui/controls";
import { infoToast, TabsList, toast } from "@/components/ui/overlays";
import { useCollection, useQueues, useVerifications } from "./queues";
import a from "./admin.module.css";

type Choice = "approve" | "decline" | "link";

function CheckIcon({ tone }: { tone: CheckTone }) {
  if (tone === "ok") return <CircleCheck size={16} className={a.ok} aria-hidden />;
  if (tone === "bad") return <CircleX size={16} className={a.bad} aria-hidden />;
  if (tone === "doc") return <FileText size={16} className={a.info} aria-hidden />;
  return <Circle size={16} className={a.none} aria-hidden />;
}

function Suggestion({ app, done }: { app: Applicant; done?: string }) {
  const good = !!done || app.sug === "Auto-approved";
  return (
    <Badge tone={good ? "ok" : "warn"} icon={good ? <CircleCheck size={14} aria-hidden /> : <TriangleAlert size={14} aria-hidden />}>
      {done || app.sug}
    </Badge>
  );
}

/** 6.9 Verification queue: applicant, submitted, checks, and the system's suggestion. */
export function VerificationQueue() {
  const { decided, needs } = useVerifications();
  const { oldestVerification } = useQueues();
  const [tab, setTab] = useState("all");
  const auto = APPLICANT_ORDER.filter((id) => APPLICANTS[id].sug === "Auto-approved");
  const ids = tab === "need" ? needs : tab === "auto" ? auto : APPLICANT_ORDER;
  return (
    <>
      <div className={a.titleRow}>
        <h1 className={a.h1}>Verification queue</h1>
        <span className={a.meta}>{needs.length ? "Oldest waiting: " + oldestVerification : "Nothing waiting"}</span>
      </div>
      <Tabs.Root value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList
          label="Queue"
          className={a.tabs}
          tabs={[
            { value: "need", label: "Needs review", count: needs.length },
            { value: "auto", label: "Auto-approved", count: auto.length },
            { value: "all", label: "All", count: APPLICANT_ORDER.length },
          ]}
        />
        <div className={a.tableWrap}>
          <table role="table" className={[a.table, a.stackTable].join(" ")}>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">
                  <UserRound size={15} aria-hidden />
                  Applicant
                </th>
                <th role="columnheader" scope="col">
                  <Clock size={15} aria-hidden />
                  Submitted
                </th>
                <th role="columnheader" scope="col">
                  <ListChecks size={15} aria-hidden />
                  Checks
                </th>
                <th role="columnheader" scope="col">
                  <Sparkles size={15} aria-hidden />
                  System suggestion
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {ids.map((id) => {
                const app = APPLICANTS[id];
                const done = decided[id];
                // Settled some other way, like on the Users page.
                const settled = done || !needs.includes(id);
                return (
                  <tr key={id} role="row">
                    <td role="cell">
                      <span className={a.cellMain}>{app.name}</span>
                      {app.repeat ? (
                        <Badge tone="warn" className={a.repeat}>
                          {app.repeat}
                        </Badge>
                      ) : null}
                      <span className={a.cellSub}>{app.email}</span>
                      <span className={a.cellSub}>{app.inst}</span>
                    </td>
                    <td role="cell" data-label="Submitted">
                      {app.when}
                      <span className={a.cellSub}>{done ? "Decided today" : settled && app.sug === "Needs review" ? "Settled on the Users page" : app.wait}</span>
                    </td>
                    <td role="cell" data-label="Checks">
                      <ul className={a.checkList}>
                        {app.checks.map(([tone, label]) => (
                          <li key={label}>
                            <CheckIcon tone={tone} />
                            {label}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td role="cell" data-label="System suggestion">
                      <div className={a.stack}>
                        <Suggestion app={app} done={done} />
                        <span className={a.cellSub}>Label: {app.label}</span>
                        <ButtonLink href={"/admin/verification/" + id} variant={settled ? "secondary" : "primary"} size="sm" className={settled ? undefined : a.reviewBtn} aria-label={(settled ? "View " : "Review ") + app.name}>
                          <Eye size={16} aria-hidden />
                          {settled ? "View" : "Review"}
                        </ButtonLink>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {ids.length === 0 ? <p className={a.empty}>Nothing waiting. New requests show up here as they come in.</p> : null}
        </div>
      </Tabs.Root>
    </>
  );
}

const HISTORY_ICONS = { link: Link2, mail: Mail, refresh: RefreshCw, warn: TriangleAlert, user: UserPlus, upload: FileUp, ok: CircleCheck };

/** 6.9 Verification detail: checks, evidence quote, history, and the decision. Keys A, D, L, J. */
export function VerificationDetail({ id }: { id: string }) {
  const router = useRouter();
  const demo = useDemo();
  const { decided, needs, decide, undo } = useVerifications();
  const { items: users } = useCollection<AdminUser>("users", USERS);
  const c = APPLICANTS[id];
  const user = users.find((u) => u.id === id);
  const pos = needs.indexOf(id);
  const [choice, setChoice] = useState<"" | Choice>("");
  const [reason, setReason] = useState(DECLINE_REASONS[0]);
  // What the admin typed for each decision. Until then, the box holds a message we wrote for them.
  const [typed, setTyped] = useState<Partial<Record<Choice, string>>>({});
  const [error, setError] = useState("");
  const [openEmail, setOpenEmail] = useState<Record<number, boolean>>({});
  const keysOn = demo.get("admin-keys", true);
  const done = decided[id];
  // Settled some other way: approved by the system, or changed on the Users page.
  const settled = !done && pos < 0;
  const domain = c.email.split("@")[1];
  const blake = id === "mblake";
  const written = (k: "" | Choice) => (k === "decline" ? DECLINE_MESSAGES[reason] : k === "link" ? VERIFY_MESSAGES[c.doc ? "doc" : "link"] : "");
  const message = choice ? (typed[choice] ?? written(choice)) : "";

  /** The next one waiting after this applicant, starting over at the top of the queue. */
  const at = APPLICANT_ORDER.indexOf(id);
  const following = [...APPLICANT_ORDER.slice(at + 1), ...APPLICANT_ORDER.slice(0, at)].find((x) => needs.includes(x));
  const next = () => {
    if (!following) toast(pos > -1 ? "Nothing else is waiting" : "Nothing is waiting");
    router.push("/admin/verification" + (following ? "/" + following : ""));
  };

  const pick = (k: Choice) => {
    setChoice(k);
    setError("");
  };

  const confirm = () => {
    if (!choice) return;
    // "Something else" starts a sentence for the admin to finish.
    if (choice !== "approve" && (!message.trim() || /because\s*$/.test(message))) {
      setError(message.trim() ? "Finish the sentence, so " + c.first + " knows why" : "Write a message to " + c.first);
      document.getElementById("decision-message")?.focus();
      return;
    }
    const until = ", until Oct 23, 2027";
    const account: Record<Choice, Partial<AdminUser>> = {
      approve: { status: "verified", ver: (c.doc ? "Document" : blake ? "Confirmed by an admin" : "Faculty page") + until },
      decline: { status: "none", ver: "Declined Oct 23" },
      link: { status: "review", ver: "Waiting for a new " + (c.doc ? "document" : "link") + " since Oct 23" },
    };
    decide(id, { approve: "Approved", decline: "Declined", link: c.doc ? "Asked for a new document" : "Asked for a new link" }[choice], account[choice]);
    setChoice("");
    setTyped({});
  };

  useEffect(() => {
    if (!keysOn) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.defaultPrevented || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || t.closest('[role="listbox"],[role="combobox"],[role="menu"],[role="dialog"]')) return;
      const k = e.key.toLowerCase();
      if (k === "j") return next();
      // The decision keys only choose; sending always takes a press of the button.
      if (done || settled) return;
      if (k === "a") pick("approve");
      else if (k === "d") pick("decline");
      else if (k === "l") pick("link");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const rows = c.doc
    ? [
        { k: "Email domain", v: `${c.email} matches ${domain}`, result: "Match", tone: "ok" as CheckTone },
        { k: "Document", v: `${c.page} · PDF, 420 KB, 1 page`, result: "Read", tone: "ok" as CheckTone },
        { k: "Name on document", v: "Found: " + c.name, result: "Found", tone: "ok" as CheckTone },
        { k: "School on document", v: "Found: " + c.inst, result: "Found", tone: "ok" as CheckTone },
        { k: "Date on document", v: "August 4, 2026", result: "This year", tone: "ok" as CheckTone },
      ]
    : [
        { k: "Email domain", v: `${c.email} matches ${domain}`, result: "Match", tone: "ok" as CheckTone },
        { k: "Faculty page", v: c.page, result: blake ? "Needs JavaScript" : "Read", tone: (blake ? "bad" : "ok") as CheckTone },
        { k: "Name on page", v: blake ? "Not checked" : "Found: " + c.name, result: blake ? "Not checked" : "Found", tone: (blake ? "none" : "ok") as CheckTone },
        { k: "Email on page", v: id === "praman" ? "Found: " + c.email : blake ? "Not checked" : "Not found", result: id === "praman" ? "Found" : blake ? "Not checked" : "Not found", tone: (id === "praman" ? "ok" : "none") as CheckTone },
      ];
  const labelTone = c.label === "Instructor" ? "ok" : c.label === "None" ? "neutral" : c.label === "Document" ? "info" : "warn";
  const confirmLabel = { approve: "Approve and notify " + c.first, decline: "Decline and send email", link: c.doc ? "Send request for a new document" : "Send request for a new link" };
  const ConfirmIcon = choice === "approve" ? CircleCheck : choice === "decline" ? CircleX : choice === "link" ? Link2 : Scale;

  return (
    <>
      <div className={a.titleRow}>
        <nav aria-label="Breadcrumb" className={a.breadcrumb}>
          <Link href="/admin/verification">Verification</Link>
          <ChevronRight size={14} aria-hidden />
          <span aria-current="page">{c.name}</span>
        </nav>
        <div className={a.breadcrumb}>
          <span>{pos > -1 ? `${pos + 1} of ${needs.length} needing review` : done ? `${needs.length} left to review` : "Spot check"}</span>
          <Button variant="ghost" size="sm" onClick={next}>
            Next
            <ArrowRight size={16} aria-hidden />
          </Button>
        </div>
      </div>
      <div className={a.titleRow} style={{ justifyContent: "flex-start", marginTop: 12 }}>
        <h1 className={a.h1}>{c.name}</h1>
        <span className={a.meta}>
          {c.email} · {c.inst} · Submitted {c.when.replace("Today", "today")}
        </span>
      </div>

      <a href="#dec-h" className={a.jump}>
        Go to the decision
        <ArrowDown size={16} aria-hidden />
      </a>

      <div className={a.detail}>
        <div className={a.detailMain}>
          <section aria-labelledby="checks-h" className={a.section}>
            <h2 id="checks-h" className={a.h2}>
              Checks
            </h2>
            <dl className={a.kv}>
              {rows.map((r) => (
                <div key={r.k} style={{ display: "contents" }}>
                  <dt>{r.k}</dt>
                  <dd>{r.v}</dd>
                  <dd className={[a.kvResult, r.tone === "ok" ? a.ok : r.tone === "bad" ? a.bad : a.meta].join(" ")}>
                    <CheckIcon tone={r.tone} />
                    {r.result}
                  </dd>
                </div>
              ))}
            </dl>
            <div className={a.titleRow} style={{ marginTop: 14 }}>
              <span className={a.meta} style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                System label <Badge tone={labelTone}>{c.label}</Badge>
              </span>
              <a href="#open" className={a.breadcrumb} onClick={(e) => (e.preventDefault(), infoToast(c.doc ? "Opens the uploaded document." : "Opens the faculty page in a new tab."))}>
                <span style={{ color: "var(--action)", fontWeight: 600 }}>{c.doc ? "Open the document" : "Open the page"}</span>
                <ExternalLink size={14} aria-hidden className={a.info} />
              </a>
            </div>
          </section>

          <section aria-labelledby="ev-h" className={a.section}>
            <h2 id="ev-h" className={a.h2}>
              {c.doc ? "The document" : "Evidence from the page"}
            </h2>
            {c.quote ? (
              <figure className={a.quote}>
                <blockquote className={a.quoteText} style={{ margin: 0 }}>
                  <Quote size={22} aria-hidden />
                  <span>{c.quote}</span>
                </blockquote>
                <figcaption className={a.quoteCaption}>{c.doc ? `Text read from ${c.page}, page 1 · uploaded ${c.when}` : `Quoted page text from ${c.page} · read ${c.when}`}</figcaption>
              </figure>
            ) : (
              <p className={a.lead}>No text could be read from the page.</p>
            )}
            <p style={{ marginTop: 12, fontSize: 15, lineHeight: 1.5 }}>
              <strong>Why it&apos;s here:</strong> {c.why}
            </p>
          </section>

          <section aria-labelledby="hist-h" className={a.section}>
            <h2 id="hist-h" className={a.h2}>
              History
            </h2>
            <ol className={a.history}>
              {c.history.map((h, i) => {
                const Icon = HISTORY_ICONS[h.icon];
                return (
                  <li key={i}>
                    <span className={a.historyWhen}>{h.when}</span>
                    <div>
                      <span className={a.historyWhat}>
                        <Icon size={16} aria-hidden className={h.tone === "ok" ? a.ok : h.tone === "warn" ? a.warnText : a.info} />
                        {h.what}
                      </span>
                      <p className={a.historyDetail}>{h.detail}</p>
                      {h.email ? (
                        <>
                          <Button variant="quiet" size="sm" aria-expanded={!!openEmail[i]} onClick={() => setOpenEmail((o) => ({ ...o, [i]: !o[i] }))}>
                            {openEmail[i] ? "Hide email" : "Show email sent"}
                            {openEmail[i] ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
                          </Button>
                          {openEmail[i] ? <p className={a.emailBox}>{h.email}</p> : null}
                        </>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <aside aria-labelledby="dec-h" className={a.detailAside}>
          <h2 id="dec-h" className={a.h2}>
            Decision
          </h2>
          {done ? (
            <>
              <div role="status" className={a.done}>
                <strong>{done}</strong>
                <br />
                {c.first} gets an email now.
              </div>
              <Button block className={a.confirm} onClick={next}>
                {following ? "Next in queue" : "Back to the queue"}
                <ArrowRight size={16} aria-hidden />
              </Button>
              <Button variant="secondary" block className={a.second} onClick={() => (undo(id), toast("Back in the queue"))}>
                <Undo2 size={16} aria-hidden />
                Undo
              </Button>
              {user ? (
                <p className={a.keys}>
                  <Link href={"/admin/users/" + id}>Open {c.first}&apos;s account</Link>
                </p>
              ) : null}
            </>
          ) : settled ? (
            <>
              <div className={a.done}>
                <strong>{c.sug === "Auto-approved" ? "Approved automatically" : user ? "Settled on the Users page" : "Account deleted"}</strong>
                <br />
                {c.sug === "Auto-approved" ? "Nothing to decide. If the page looks wrong, change the account." : user ? "Someone changed this account, so there’s nothing to decide." : "There’s nothing to decide."}
              </div>
              {user ? (
                <ButtonLink variant="secondary" block className={a.confirm} href={"/admin/users/" + id}>
                  Open {c.first}&apos;s account
                </ButtonLink>
              ) : null}
            </>
          ) : (
            <>
              <div role="radiogroup" aria-label="Decision" className={a.choiceList}>
                {(
                  [
                    ["approve", "Approve", CircleCheck, a.ok, "A"],
                    ["decline", "Decline", CircleX, a.bad, "D"],
                    ["link", c.doc ? "Ask for a different document" : "Ask for a different link", c.doc ? FileUp : Link2, a.info, "L"],
                  ] as const
                ).map(([k, label, Icon, cls, key]) => (
                  <button key={k} type="button" role="radio" aria-checked={choice === k} aria-keyshortcuts={keysOn ? key : undefined} className={[a.choice, choice === k ? a.choiceOn : ""].join(" ")} onClick={() => pick(k)}>
                    <Icon size={18} aria-hidden className={cls} />
                    {label}
                    {keysOn ? (
                      <span className={a.kbd} aria-hidden="true">
                        {key}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              {choice === "decline" || choice === "link" ? (
                <div className={a.fieldStack}>
                  {choice === "decline" ? <Select label="Reason" value={reason} onValueChange={setReason} options={DECLINE_REASONS.map((r) => ({ value: r, label: r }))} /> : null}
                  <TextField
                    id="decision-message"
                    label={"Email to " + c.first}
                    multiline
                    rows={6}
                    value={message}
                    error={error}
                    onValueChange={(v) => {
                      setTyped((x) => ({ ...x, [choice]: v }));
                      setError("");
                    }}
                  />
                </div>
              ) : null}
              <Button size="lg" block className={a.confirm} disabled={!choice} onClick={confirm}>
                <ConfirmIcon size={18} aria-hidden />
                {choice ? confirmLabel[choice] : "Choose a decision"}
              </Button>
              <div className={[a.keys, a.keySwitch].join(" ")}>
                <Switch label="Keyboard shortcuts" description="A approve, D decline, L ask again, J next. They choose; you still press the button." checked={keysOn} onCheckedChange={(v) => demo.set({ "admin-keys": v })} />
              </div>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
