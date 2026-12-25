import { notFound } from "next/navigation";

/** Any admin address that isn't a page. */
export default function MissingAdminPage() {
  notFound();
}
