"use server";

import { eq } from "drizzle-orm";
import { createSession, requireAdmin, verifyPassword } from "@/lib/auth";
import { hashPassword } from "@/lib/auth-hash";
import { db } from "@/lib/db";
import { admins, adminSessions } from "@/lib/db/schema";
import { rateLimit } from "@/lib/rate-limit";

export type PassState = { ok?: string; error?: string };

export async function changePassword(_: PassState, fd: FormData): Promise<PassState> {
  const admin = await requireAdmin();
  if (!rateLimit(`pass:${admin.id}`, 5, 15 * 60_000)) return { error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." };
  const [current, next, confirm] = ["current", "next", "confirm"].map((k) => String(fd.get(k) ?? ""));
  if (next.length < 10 || next.length > 200) return { error: "Password baru 10 sampai 200 karakter." };
  if (next !== confirm) return { error: "Ulangan password tidak sama." };
  const [row] = await db.select({ h: admins.passwordHash }).from(admins).where(eq(admins.id, admin.id));
  if (!row || !verifyPassword(current, row.h)) return { error: "Password sekarang salah." };
  await db.transaction(async (tx) => {
    await tx.update(admins).set({ passwordHash: hashPassword(next) }).where(eq(admins.id, admin.id));
    await tx.delete(adminSessions).where(eq(adminSessions.adminId, admin.id)); // keluar dari semua perangkat
  });
  await createSession(admin.id);
  return { ok: "Password diganti. Perangkat lain sudah keluar." };
}
