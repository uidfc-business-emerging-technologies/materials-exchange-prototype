"use client";

import { Check, RefreshCw, Shuffle, Trash2, TriangleAlert, Upload, UserPlus } from "lucide-react";
import { useCatalog, type CatalogEntry, type MaterialPatch } from "@/lib/catalog";
import { disciplines, filterDefs, resourceHref, type DisciplineKey, type LicenseName } from "@/lib/data";
import { placeholderCover } from "@/lib/covers";
import { useDemo } from "@/lib/demo";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RadioCards, Select, Switch, TextField } from "@/components/ui/controls";
import { errorFor, type FormError } from "@/components/ui/ErrorSummary";
import { infoToast } from "@/components/ui/overlays";
import { hasMaterialImage } from "@/components/site/Illustration";
import { MaterialCover } from "@/components/site/MaterialCover";
import { AdminNotFound } from "./AdminNotFound";
import { MAT_STATUS, useMaterials, type Material } from "./Collections";
import { DangerZone, EditHeader, Errors, History, SaveBar, Section, useDeleted, useEditForm } from "./EditParts";
import { ADMIN_ME } from "./AdminShell";
import { useSubmissions } from "./queues";
import p from "./EditParts.module.css";
import s from "./MaterialEdit.module.css";

type Status = Material["status"];

interface Form {
  title: string;
  summary: string;
  type: string;
  level: string;
  time: string;
  license: LicenseName;
  discs: DisciplineKey[];
  status: Status;
  featured: boolean;
  cover: number;
  authors: { name: string; inst: string }[];
  files: { role: string; name: string; gated: boolean }[];
}

const SUMMARY_MAX = 300;
const opts = (key: string) => (filterDefs.find((f) => f.key === key)?.options || []).map((o) => ({ value: o, label: o }));
const TYPES = opts("type");
const LEVELS = opts("level");
const LICENSES = opts("license") as { value: LicenseName; label: string }[];

const toForm = (m: Material, e: CatalogEntry, cover: number): Form => ({
  title: m.title,
  summary: e.r.summary,
  type: m.type,
  level: e.r.level,
  time: e.r.time,
  license: m.license,
  discs: e.discs,
  status: m.status,
  featured: !!m.featured,
  cover,
  authors: e.people.map(({ name, inst }) => ({ name, inst })),
  files: e.files.map((f) => ({ role: f.role, name: f.name, gated: f.gated })),
});

function validate(f: Form): FormError[] {
  const e: FormError[] = [];
  if (!f.title.trim()) e.push({ k: "title", text: "Enter a title", target: "f-title" });
  if (!f.summary.trim()) e.push({ k: "summary", text: "Enter a summary", target: "f-summary" });
  if (!f.discs.length) e.push({ k: "discs", text: "Choose at least one discipline", target: "f-discs" });
  if (!f.authors.some((x) => x.name.trim())) e.push({ k: "authors", text: "Add at least one author", target: "f-add-author" });
  return e;
}

/** Edit any resource: details, authors, files and who can download them, publishing, and delete. */
export function MaterialEdit({ id }: { id: string }) {
  const demo = useDemo();
  const cat = useCatalog();
  const { items, save } = useMaterials();
  const subs = useSubmissions();
  const entry = cat.get(id);
  const m = items.find((x) => x.id === id);
  const cover = demo.get<Record<string, MaterialPatch>>("edits-mats", {})[id]?.cover || 0;
  const ed = useEditForm<Form>(demo.ready && m && entry ? toForm(m, entry, cover) : null);
  const deleted = useDeleted();
  const f = ed.form;

  if (!demo.ready) return <p className={p.lead}>Loading…</p>;
  if (entry?.status === "declined") return <AdminNotFound title="This submission was declined" lead="There’s nothing to edit unless you take back the decision." back={{ href: "/admin/submissions/" + id, label: "Open the review" }} />;
  if (!m || !f || !entry) return <AdminNotFound title="We can’t find that material" lead="It may have been deleted, or it hasn’t been submitted yet." back={{ href: "/admin/materials", label: "Go to materials" }} />;

  const errors = ed.tried ? validate(f) : [];
  const err = (k: string) => errorFor(errors, k);
  const setAuthor = (i: number, patch: Partial<Form["authors"][number]>) => ed.set("authors", f.authors.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const setFile = (i: number, patch: Partial<Form["files"][number]>) => ed.set("files", f.files.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const labels = f.discs.map((k) => disciplines.find((d) => d.d === k)?.label).filter(Boolean);
  // Something in review is either published or stays there; something published can only be taken down.
  const statuses: Status[] = m.status === "inreview" ? ["inreview", "published"] : ["published", "unpublished"];
  const open = m.status === "inreview" ? { href: "/admin/submissions/" + m.id, label: "Open the review" } : { href: resourceHref(m.id), label: "Open resource page" };

  const onSave = () =>
    ed.trySave(validate(f), () => {
      const authors = f.authors
        .filter((x) => x.name.trim())
        .map((x) => ({ name: x.name.trim(), inst: x.inst.trim(), title: entry.people.find((y) => y.name === x.name.trim())?.title }));
      const { authors: _, ...fields } = f;
      const publishing = m.status === "inreview" && f.status === "published";
      const sub = subs.items.find((x) => x.id === m.id);
      const line = { when: "Today", what: (publishing ? "Approved and published" : f.status !== m.status ? (f.status === "published" ? "Published again" : "Unpublished") : "Edited") + " (" + ADMIN_ME.name + ")" };
      // Publishing from here is the same decision as approving it in the review.
      if (publishing) subs.save({ [m.id]: { status: "published", wait: "Decided today", history: [line, ...(sub?.history || [])] } });
      save({
        [m.id]: {
          ...fields,
          title: f.title.trim(),
          summary: f.summary.trim(),
          status: publishing ? undefined : f.status,
          featured: f.status === "published" && f.featured,
          d: f.discs.includes(m.d) ? m.d : f.discs[0],
          discipline: labels.join(", "),
          authorList: authors,
          updated: "Oct 23, 2026",
          history: [line, ...m.history],
        } as Partial<Material>,
      });
    });

  return (
    <div className={p.page}>
      <EditHeader
        crumbHref="/admin/materials"
        crumb="Materials"
        kicker={"Edit material · " + m.id}
        title={m.title}
        badge={<StatusBadge status={MAT_STATUS[f.status]} />}
        sub={f.type + " · " + f.authors.map((x) => x.name).filter(Boolean).join(", ")}
        lead={<MaterialCover id={m.id} placeholder={m.placeholder} className={s.headCover} sizes="80px" />}
        open={open}
      />
      <Errors errors={errors} />

      <Section id="d-h" title="Details">
        <div className={p.fields}>
          <TextField id="f-title" label="Title" value={f.title} onValueChange={(v) => ed.set("title", v)} error={err("title")} />
          <TextField
            id="f-summary"
            label="Summary"
            description="One or two sentences for cards and search results."
            multiline
            rows={2}
            maxLength={SUMMARY_MAX}
            value={f.summary}
            onValueChange={(v) => ed.set("summary", v)}
            error={err("summary")}
            footer={f.summary.length + " of " + SUMMARY_MAX + " characters"}
          />
          <div className={p.grid3}>
            <Select label="Type" value={f.type} onValueChange={(v) => ed.set("type", v)} options={TYPES} />
            <Select label="Course level" value={f.level} onValueChange={(v) => ed.set("level", v)} options={LEVELS} />
            <TextField label="Class time" value={f.time} onValueChange={(v) => ed.set("time", v)} />
          </div>
          <div className={p.grid3}>
            <Select<LicenseName> label="License" value={f.license} onValueChange={(v) => ed.set("license", v)} options={LICENSES} />
          </div>
          <fieldset className={s.discs} aria-describedby={err("discs") ? "f-discs-err" : undefined}>
            <legend className={s.legend}>Disciplines</legend>
            {err("discs") ? (
              <p id="f-discs-err" className={s.fieldErr}>
                {err("discs")}
              </p>
            ) : null}
            <div className={s.chips}>
              {disciplines.map((d, i) => {
                const on = f.discs.includes(d.d);
                return (
                  <button
                    key={d.d}
                    id={i === 0 ? "f-discs" : undefined}
                    type="button"
                    aria-pressed={on}
                    className={s.chip}
                    onClick={() => ed.set("discs", on ? f.discs.filter((k) => k !== d.d) : [...f.discs, d.d])}
                  >
                    {on ? <Check size={15} aria-hidden /> : null}
                    {d.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </Section>

      <Section id="au-h" title="Authors" lead="In citation order.">
        {err("authors") ? <p className={s.fieldErr}>{err("authors")}</p> : null}
        <ol className={s.authors}>
          {f.authors.map((x, i) => (
            <li key={i}>
              <span className={s.authorN} aria-hidden>
                {i + 1}.
              </span>
              <TextField label={"Author " + (i + 1) + " name"} hideLabel value={x.name} onValueChange={(v) => setAuthor(i, { name: v })} placeholder="Name" />
              <TextField label={"Author " + (i + 1) + " institution"} hideLabel value={x.inst} onValueChange={(v) => setAuthor(i, { inst: v })} placeholder="Institution" />
              <Button variant="ghost" size="sm" className={s.iconBtn} aria-label={"Remove " + (x.name || "author " + (i + 1))} onClick={() => ed.set("authors", f.authors.filter((_, j) => j !== i))}>
                <Trash2 size={16} aria-hidden />
              </Button>
            </li>
          ))}
        </ol>
        <Button id="f-add-author" variant="secondary" size="sm" className={s.addBtn} onClick={() => ed.set("authors", [...f.authors, { name: "", inst: "" }])}>
          <UserPlus size={16} aria-hidden />
          Add author
        </Button>
      </Section>

      <Section id="f-h" title="Files">
        <ul className={s.files}>
          {f.files.map((x, i) => (
            <li key={x.role + i}>
              <div className={s.fileRow}>
                <span className={s.fileName}>
                  <span className={s.fileRole}>{x.role}</span>
                  <span className={s.fileFile}>{x.name}</span>
                </span>
                <Select
                  className={s.access}
                  label={<span className={s.accessLabel}>Who can download</span>}
                  size="sm"
                  value={x.gated ? "verified" : "anyone"}
                  onValueChange={(v) => setFile(i, { gated: v === "verified" })}
                  options={[
                    { value: "anyone", label: "Anyone" },
                    { value: "verified", label: "Verified instructors only" },
                  ]}
                />
                <Button variant="quiet" size="sm" className={s.replace} onClick={() => infoToast("Replace opens the file picker. The new file keeps this role and access.")}>
                  <RefreshCw size={16} aria-hidden />
                  Replace
                  <span className="sr-only"> {x.role}</span>
                </Button>
                <Button variant="ghost" size="sm" className={s.iconBtn} aria-label={"Remove " + x.role} onClick={() => ed.set("files", f.files.filter((_, j) => j !== i))}>
                  <Trash2 size={16} aria-hidden />
                </Button>
              </div>
              {!x.gated && /teaching note|solution/i.test(x.role) ? (
                <p className={s.fileWarn}>
                  <TriangleAlert size={15} aria-hidden />
                  Anyone, including students, will be able to download this {x.role.toLowerCase()}.
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        <Button variant="secondary" size="sm" className={s.addBtn} onClick={() => infoToast("Upload opens the file picker.")}>
          <Upload size={15} aria-hidden />
          Upload a file
        </Button>
      </Section>

      <Section id="pub-h" title="Publishing">
        <RadioCards<Status>
          className={p.choice}
          label="Status"
          compact
          layout="row"
          value={f.status}
          onValueChange={(v) => ed.set("status", v)}
          options={statuses.map((k) => ({ value: k, label: MAT_STATUS[k] }))}
        />
        {f.status === "published" ? <Switch className={s.feature} checked={f.featured} onCheckedChange={(v) => ed.set("featured", v)} label="Feature on the home page" /> : null}
        <div className={s.coverRow}>
          <MaterialCover id={m.id} placeholder={f.cover ? placeholderCover(m.id + "-" + f.cover) : m.placeholder} className={s.cover} sizes="180px" />
          <div>
            <p className={s.coverTitle}>Cover</p>
            {hasMaterialImage(m.id) ? (
              <p className={s.coverHint}>Shows the material&apos;s watercolor cover.</p>
            ) : (
              <>
                <p className={s.coverHint}>Shows a placeholder watercolor until the material has its own cover.</p>
                <Button variant="secondary" size="sm" className={s.addBtn} onClick={() => ed.set("cover", f.cover + 1)}>
                  <Shuffle size={15} aria-hidden />
                  Shuffle cover
                </Button>
              </>
            )}
          </div>
        </div>
      </Section>

      <History items={m.history} />

      <DangerZone
        title="Delete resource"
        body="Removes the resource and its files for everyone. Old links show a not-found page. To keep the citation, unpublish it instead."
        button="Delete resource"
        word={m.id}
        onDelete={() => {
          save({ [m.id]: { deleted: true } as Partial<Material> });
          deleted("/admin/materials", m.title + " deleted");
        }}
      />

      <SaveBar dirty={ed.dirty} savedOnce={ed.savedOnce} onDiscard={ed.discard} onSave={onSave} back={{ href: "/admin/materials", label: "Back to materials" }} />
    </div>
  );
}
