import type { Metadata } from "next";
import { Suspense } from "react";
import { resourceIdFromSlug } from "@/lib/data";
import { OVERVIEWS } from "@/lib/overviews";
import { ContributeView } from "@/components/pages/contribute/ContributeView";

export const metadata: Metadata = { title: "Share your materials" };

export default async function ContributePage({ searchParams }: { searchParams: Promise<{ edit?: string | string[] }> }) {
  const { edit } = await searchParams;
  const id = typeof edit === "string" ? resourceIdFromSlug(edit) : "";
  return (
    <Suspense>
      <ContributeView objectives={OVERVIEWS[id]?.objectives} />
    </Suspense>
  );
}
