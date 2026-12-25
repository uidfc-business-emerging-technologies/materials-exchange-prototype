"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Check, ChevronDown } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useDemo } from "@/lib/demo";
import { MenuItem, MenuPopup, MenuRoot, MenuTrigger, toast } from "@/components/ui/overlays";
import styles from "./ViewAs.module.css";

type Role = "guest" | "instructor" | "admin";

const ROLES: [Role, string][] = [
  ["guest", "Guest"],
  ["instructor", "Instructor"],
  ["admin", "Admin"],
];

/**
 * Demo controls: view the site as a guest, a verified instructor, or an admin. Floats at the bottom
 * right on the public site and sits in the sidebar on admin screens. On a small screen it's one
 * small button that opens the three roles, so it covers less of the page.
 */
export function ViewAs({ placement = "floating" }: { placement?: "floating" | "sidebar" }) {
  const demo = useDemo();
  const router = useRouter();
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");
  const current: Role = isAdmin ? "admin" : demo.auth === "out" ? "guest" : "instructor";

  const pick = (role: Role) => {
    if (role === current) {
      demo.set({ admin: role === "admin" });
      return;
    }
    // Admins also see pages on the site that aren't published yet (ResourceView).
    demo.set({ admin: role === "admin" });
    if (role === "admin") {
      toast("Viewing as an admin");
      router.push("/admin");
      return;
    }
    if (role === "guest") {
      demo.setIdentity({ auth: "out" });
      demo.set({ intent: null, fresh: false });
      toast("Viewing as a guest");
    } else {
      demo.setIdentity({ auth: "verified", who: "priya" });
      demo.set({ fresh: false });
      toast("Viewing as Priya Raman, a verified instructor");
    }
    if (isAdmin) router.push("/");
    else router.refresh();
  };

  return (
    <div className={placement === "floating" ? styles.floating : styles.sidebar} role={placement === "floating" ? "region" : "group"} aria-label="Demo controls">
      <div className={styles.wide}>
        <span className={styles.label}>View as</span>
        <ToggleGroup value={[current]} onValueChange={(v) => v.length && pick(v[0] as Role)} className={styles.group} aria-label="Demo role">
          {ROLES.map(([value, label]) => (
            <Toggle key={value} value={value} className={styles.option}>
              {label}
            </Toggle>
          ))}
        </ToggleGroup>
      </div>
      <div className={styles.compact}>
        <MenuRoot modal={false}>
          <MenuTrigger className={styles.trigger}>
            <span className={styles.label}>View as</span>
            {ROLES.find(([r]) => r === current)?.[1]}
            <ChevronDown size={15} aria-hidden />
          </MenuTrigger>
          <MenuPopup className={styles.menu}>
            {ROLES.map(([value, label]) => (
              <MenuItem key={value} onClick={() => pick(value)}>
                <span className={styles.menuLabel}>
                  {label}
                  {value === current ? <span className="sr-only">, current</span> : null}
                </span>
                {value === current ? <Check size={16} aria-hidden /> : null}
              </MenuItem>
            ))}
          </MenuPopup>
        </MenuRoot>
      </div>
    </div>
  );
}
