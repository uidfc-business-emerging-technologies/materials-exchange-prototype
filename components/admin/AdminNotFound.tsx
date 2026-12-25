import { ButtonLink } from "@/components/ui/Button";
import a from "./admin.module.css";

/** An admin address that isn't a page, or something that was deleted. */
export function AdminNotFound({ title = "We can’t find that page", lead = "The link may be mistyped, or what it opened may have been deleted.", back = { href: "/admin", label: "Go to the dashboard" } }: { title?: string; lead?: string; back?: { href: string; label: string } }) {
  return (
    <div className={a.missing}>
      <h1 className={a.h1}>{title}</h1>
      <p className={a.lead}>{lead}</p>
      <ButtonLink href={back.href} size="lg">
        {back.label}
      </ButtonLink>
    </div>
  );
}
