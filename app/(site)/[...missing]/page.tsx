import { notFound } from "next/navigation";

/** Any address that isn't a page. It belongs to the site's layout, so the notice gets one header and footer. */
export default function MissingPage() {
  notFound();
}
