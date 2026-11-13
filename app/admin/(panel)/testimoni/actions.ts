"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { testimonials } from "@/lib/db/schema";

const schema = z.object({
  displayName: z.string().trim().min(2, "Nama minimal 2 karakter").max(80),
  content: z.string().trim().min(5, "Isi minimal 5 karakter").max(600),
  consentConfirmed: z.preprocess((v) => v === "on", z.boolean()),
  status: z.enum(["pending", "published", "hidden"]),
});
export type FormState = { error?: string; fieldErrors?: Record<string, string> };

export async function saveTestimonial(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Periksa isian.", fieldErrors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  if (p.data.status === "published" && !p.data.consentConfirmed)
    return { fieldErrors: { consentConfirmed: "Testimoni hanya bisa terbit jika persetujuan pelanggan sudah dikonfirmasi" } };
  if (id) await db.update(testimonials).set(p.data).where(eq(testimonials.id, id));
  else await db.insert(testimonials).values(p.data);
  updateTag("testimonials");
  redirect("/admin/testimoni");
}

export async function deleteTestimonial(id: number) {
  await requireAdmin();
  await db.delete(testimonials).where(eq(testimonials.id, id));
  updateTag("testimonials");
  redirect("/admin/testimoni");
}
