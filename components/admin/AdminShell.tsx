"use client";

import { ArrowLeft, BadgeCheck, BookOpen, ChartColumn, Inbox, Mail, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { SITE } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { AuthorAvatar } from "@/components/site/AuthorAvatar";
import { Mark } from "@/components/site/Mark";
import { ViewAs } from "@/components/site/ViewAs";
import { useQueues } from "./queues";
import styles from "./AdminShell.module.css";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: ChartColumn, exact: true },
  { href: "/admin/verification", label: "Verification", Icon: BadgeCheck, queue: "verifications" as const },
  { href: "/admin/submissions", label: "Submissions", Icon: Inbox, queue: "submissions" as const },
  { href: "/admin/users", label: "Users", Icon: Users },
  { href: "/admin/materials", label: "Materials", Icon: BookOpen },
  { href: "/admin/emails", label: "Emails", Icon: Mail },
];

export const ADMIN_ME = { name: "Jamie Morales", first: "Jamie", initials: "JM", team: "Verification team", email: "jmorales@illinois.edu" };

/** Admin layout: plain sidebar navigation, no patterns. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/admin";
  const { set, ready } = useDemo();
  const queues = useQueues();
  const nav = useRef<HTMLElement>(null);
  // Remembered so the public pages show an admin what isn't published yet, however they got here.
  useEffect(() => {
    if (ready) set({ admin: true });
  }, [ready, set]);
  // On a narrow screen the links scroll sideways: bring the current one into view.
  useEffect(() => {
    const el = nav.current;
    const on = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [pathname]);
  return (
    <div className={styles.shell}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <aside aria-label="Admin navigation" className={styles.aside}>
        <Link href="/" className={styles.brand}>
          <Mark size={30} />
          <span className={styles.brandText}>
            <span className={styles.brandName}>{SITE.name}</span>
            <span className={styles.brandRole}>Admin</span>
          </span>
        </Link>
        <nav ref={nav} aria-label="Admin" className={styles.nav}>
          {NAV.map(({ href, label, Icon, queue, exact }) => {
            const count = queue ? queues[queue].length : 0;
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={styles.navLink} aria-current={active ? "page" : undefined}>
                <Icon size={18} aria-hidden className={styles.navIcon} />
                {label}
                {count ? (
                  <span className={styles.count}>
                    {count}
                    <span className="sr-only"> waiting</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className={styles.role}>
          <ViewAs placement="sidebar" />
        </div>
        <div className={styles.me}>
          <div className={styles.meRow}>
            <AuthorAvatar name={ADMIN_ME.name} size={32} />
            <span className={styles.meText}>
              <span className={styles.meName}>{ADMIN_ME.name}</span>
              <span className={styles.meTeam}>{ADMIN_ME.team}</span>
            </span>
          </div>
          <Link href="/" className={styles.back}>
            <ArrowLeft size={15} aria-hidden />
            Back to the site
          </Link>
        </div>
      </aside>
      <div className={styles.content}>
        <main id="main" tabIndex={-1} className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
