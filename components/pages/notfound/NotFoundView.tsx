"use client";

import { ArrowRight, CircleX, Clock, Info } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CatalogEntry } from "@/lib/catalog";
import { detailOf, filterHref } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { infoToast } from "@/components/ui/overlays";
import { signInHref } from "@/components/site/SiteHeader";
import { SplitArt } from "@/components/site/SplitArt";
import split from "@/components/site/SplitPage.module.css";
import styles from "./NotFound.module.css";

const LINKS = [
  { label: "Browse all materials", sub: "Search and filter every case, dataset, and module.", href: "/browse" },
  { label: "Go to the home page", sub: "See what's new this month.", href: "/" },
  { label: "Share your materials", sub: "For verified instructors.", href: "/contribute" },
  { label: "Contact us", sub: "Tell us which link brought you here.", href: "" },
];

/**
 * 404, or the notice a link to a material that isn't up shows: one that was unpublished, or one
 * that's still in review. An unpublished one keeps its citation, so work that cites it still makes sense.
 */
export function NotFoundView({ kind = "404", entry }: { kind?: "404" | "unpublished" | "review"; entry?: CatalogEntry }) {
  const pathname = usePathname();
  const demo = useDemo();
  const gone = kind === "unpublished" && entry ? detailOf(entry.r, { people: entry.people, files: entry.files }) : null;
  const mine = demo.auth !== "out" && !!entry?.people.some((p) => p.name === demo.me.name);
  // The sample one was unpublished by its author. Anything else was unpublished here, from the admin's Materials.
  const when = entry?.r.id === "TME-0066" ? "Its authors unpublished it in August 2026." : "It was unpublished in October 2026.";
  return (
    <div className={split.split}>
      <div className={split.col}>
        {gone ? (
          <>
            <Badge tone="neutral" icon={<CircleX size={16} aria-hidden />} className={styles.badge}>
              No longer available
            </Badge>
            <h1 className={split.h1}>This resource is no longer available</h1>
            <p className={split.lead}>
              You&apos;re looking for {gone.title}. {when} If you already downloaded it, you can keep using your copy under its license.
            </p>
            {mine ? (
              <p className={styles.note}>
                <Info size={18} aria-hidden />
                <span>
                  You&apos;re an author of this resource. You can publish it again from <Link href="/account#acc-resources">My resources</Link>.
                </span>
              </p>
            ) : null}
            <h2 className={styles.h2}>Cite this</h2>
            <p className={styles.cite}>
              {gone.cite.lead}
              <i>{gone.cite.italic}</i>
              {gone.cite.tail}
            </p>
            <div className={split.actions}>
              <ButtonLink href={filterHref("disc", entry!.r.disc)} size="lg">
                Browse {entry!.r.disc.toLowerCase()} materials
              </ButtonLink>
              <ButtonLink href="/" variant="secondary" size="lg">
                Go to the home page
              </ButtonLink>
            </div>
          </>
        ) : kind === "review" ? (
          <>
            <Badge tone="info" icon={<Clock size={16} aria-hidden />} className={styles.badge}>
              Not published yet
            </Badge>
            <h1 className={split.h1}>This resource isn&apos;t published yet</h1>
            <p className={split.lead}>Until our team approves it, only its authors can see it. Once it&apos;s published, it opens at this link.</p>
            {demo.auth === "out" ? <p className={styles.path}>If you&apos;re one of its authors, sign in to see it.</p> : null}
            <div className={split.actions}>
              <ButtonLink href="/browse" size="lg">
                Browse materials
              </ButtonLink>
              {demo.auth === "out" ? (
                <ButtonLink href={signInHref(pathname || undefined)} variant="secondary" size="lg">
                  Sign in
                </ButtonLink>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <p className={split.eyebrow}>Page not found</p>
            <h1 className={split.h1}>We can&apos;t find that page</h1>
            <p className={split.lead}>The link may be mistyped, or the page may have moved or been retired.</p>
            {pathname && pathname !== "/" ? (
              <p className={styles.path}>
                You asked for <span>tme.illinois.edu{pathname}</span>
              </p>
            ) : null}
            <ul className={styles.links}>
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href || "#contact"}
                    className={styles.link}
                    onClick={
                      l.href
                        ? undefined
                        : (e) => {
                            e.preventDefault();
                            infoToast("Contact opens an email to the Center team.");
                          }
                    }
                  >
                    <span className={styles.linkText}>
                      <span className={styles.linkLabel}>{l.label}</span>
                      <span className={styles.linkSub}>{l.sub}</span>
                    </span>
                    <ArrowRight size={17} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <SplitArt discipline={gone ? gone.d : "other"} seed={gone ? gone.id : "not-found"} cellSize={32} image="not-found" />
    </div>
  );
}
