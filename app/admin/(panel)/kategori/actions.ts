"use server";

import { count, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import { slugify } from "@/lib/admin/slug";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { categories, products } from "@/lib/db/schema";

const schema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  status: z.enum(["draft", "published", "archived"]),
});

export type FormState = { error?: string; fieldErrors?: Record<string, string> };

export async function saveCategory(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Periksa isian.", fieldErrors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const slug = slugify(p.data.slug || p.data.name);
  if (!slug) return { fieldErrors: { slug: "Slug tidak valid" } };
  const [dupe] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug));
  if (dupe && dupe.id !== id) return { fieldErrors: { slug: "Slug sudah dipakai" } };
  const values = { name: p.data.name, slug, description: p.data.description || null, sortOrder: p.data.sortOrder, status: p.data.status };
  if (id) await db.update(categories).set(values).where(eq(categories.id, id));
  else await db.insert(categories).values(values);
  updateTag("catalog");
  redirect("/admin/kategori");
}

export async function deleteCategory(id: number) {
  await requireAdmin();
  const [{ n }] = await db.select({ n: count() }).from(products).where(eq(products.categoryId, id));
  if (n > 0) redirect(`/admin/kategori?error=${encodeURIComponent(`Kategori masih punya ${n} produk. Pindahkan produknya dulu.`)}`);
  await db.delete(categories).where(eq(categories.id, id));
  updateTag("catalog");
  redirect("/admin/kategori");
}
