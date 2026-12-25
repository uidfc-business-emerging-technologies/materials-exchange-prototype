import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { byId, possibleId, resourceIdFromSlug } from "@/lib/data";
import { OVERVIEWS } from "@/lib/overviews";
import { UNLISTED_STATUS } from "@/lib/unlisted";
import { ResourceView } from "@/components/pages/resource/ResourceView";

type Props = { params: Promise<{ id: string }> };

// Materials that aren't published have a page too: their authors and admins see it, and everyone
// else gets a notice. The view decides, because what changed in the demo is only in the browser.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = resourceIdFromSlug((await params).id);
  if (!possibleId(id)) return { title: "Page not found" };
  const r = byId(id);
  if (!r) return { title: UNLISTED_STATUS[id] === "unpublished" ? "No longer available" : "Not published yet" };
  return { title: r.title, description: r.summary };
}

export default async function ResourcePage({ params }: Props) {
  const id = resourceIdFromSlug((await params).id);
  if (!possibleId(id)) notFound();
  return (
    <Suspense>
      <ResourceView id={id} overview={OVERVIEWS[id]} />
    </Suspense>
  );
}
