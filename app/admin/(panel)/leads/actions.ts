"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries } from "@/lib/db/schema";

const schema = z.object({ status: z.enum(["new", "contacted", "follow_up", "converted", "closed", "spam"]), adminNotes: z.string().max(3000).optional() });
export type LeadState = { saved?: boolean; error?: string };

export async function updateLead(id: number, _: LeadState, fd: FormData): Promise<LeadState> {
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Status tidak valid." };
  await db.update(inquiries).set({ status: p.data.status, adminNotes: p.data.adminNotes?.trim() || null }).where(eq(inquiries.id, id));
  revalidatePath("/admin/leads");
  return { saved: true };
}
