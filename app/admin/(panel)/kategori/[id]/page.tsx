import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories } from "@/lib/db/schema";
import { CategoryForm } from "../CategoryForm";

export default async function EditKategori({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [c] = await db.select().from(categories).where(eq(categories.id, id));
  if (!c) notFound();
  return (<><h1 className="mb-6 text-4xl">Ubah kategori</h1><CategoryForm id={c.id} initial={{ name: c.name, slug: c.slug, description: c.description ?? "", sortOrder: c.sortOrder, status: c.status }} /></>);
}
