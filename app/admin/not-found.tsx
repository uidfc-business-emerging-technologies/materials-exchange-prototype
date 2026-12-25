import type { Metadata } from "next";
import { AdminNotFound } from "@/components/admin/AdminNotFound";

export const metadata: Metadata = { title: "Page not found" };

/** Shown inside the admin sidebar. */
export default function NotFound() {
  return <AdminNotFound />;
}
