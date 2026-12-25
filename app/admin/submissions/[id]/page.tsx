import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { possibleId, recordById } from "@/lib/data";
import { OVERVIEWS } from "@/lib/overviews";
import { SubmissionReview } from "@/components/admin/SubmissionReview";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = recordById(id);
  // Something contributed in this browser has no title here: the server doesn't know about it.
  return { title: r ? r.title + " · Review" : possibleId(id) ? "Review" : "Not found" };
}

export default async function SubmissionReviewPage({ params }: Props) {
  const { id } = await params;
  if (!possibleId(id)) notFound();
  return <SubmissionReview key={id} id={id} overview={OVERVIEWS[id]} />;
}
