import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { possibleId } from "@/lib/data";
import { MaterialEdit } from "@/components/admin/MaterialEdit";

export const metadata: Metadata = { title: "Edit material" };

export default async function EditMaterialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!possibleId(id)) notFound();
  return <MaterialEdit key={id} id={id} />;
}
