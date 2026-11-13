"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { normalizeIdPhone } from "@/lib/phone";

const url = z.string().trim().max(200).refine((v) => v === "" || /^https:\/\//.test(v), "Harus diawali https://");
const schema = z.object({
  brandName: z.string().trim().min(2).max(60),
  whatsappNumber: z.string().trim().max(30),
  contactEmail: z.string().trim().max(200).refine((v) => v === "" || z.email().safeParse(v).success, "Email tidak valid"),
  instagramUrl: url,
  serviceAreaText: z.string().trim().max(300),
  announcement: z.string().trim().max(200),
});
export type SettingsState = { saved?: boolean; error?: string; fieldErrors?: Record<string, string> };

export async function saveSettings(_: SettingsState, fd: FormData): Promise<SettingsState> {
  await requireAdmin();
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Periksa isian.", fieldErrors: Object.fromEntries(p.error.issues.map((i) => [String(i.path[0]), i.message])) };
  const d = { ...p.data };
  if (d.whatsappNumber) {
    const n = normalizeIdPhone(d.whatsappNumber);
    if (!n) return { fieldErrors: { whatsappNumber: "Nomor tidak valid (contoh: 0812xxxxxxx)" } };
    d.whatsappNumber = n;
  }
  for (const [key, value] of Object.entries(d))
    await db.insert(siteSettings).values({ key, value }).onConflictDoUpdate({ target: siteSettings.key, set: { value } });
  updateTag("settings");
  return { saved: true };
}
