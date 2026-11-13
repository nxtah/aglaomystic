import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { testimonials } from "@/lib/db/schema";
import { TestimonialForm } from "../TestimonialForm";

export default async function EditTestimoni({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [t] = await db.select().from(testimonials).where(eq(testimonials.id, id));
  if (!t) notFound();
  return (<><h1 className="mb-6 text-4xl">Ubah testimoni</h1><TestimonialForm id={t.id} initial={{ displayName: t.displayName, content: t.content, consentConfirmed: t.consentConfirmed, status: t.status }} /></>);
}
