import type { Metadata } from "next";
import { NotFoundView } from "@/components/pages/notfound/NotFoundView";

export const metadata: Metadata = { title: "Page not found" };

/** Shown inside the site's own header and footer. */
export default function NotFound() {
  return <NotFoundView />;
}
