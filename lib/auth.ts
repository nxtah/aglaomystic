import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db";
import { admins, adminSessions } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth-hash";

export { verifyPassword } from "@/lib/auth-hash";

export const SESSION_COOKIE = "admin_session";
const SESSION_DAYS = 7;

// Hash dummy agar waktu respons login sama untuk email yang tidak ada.
export const DUMMY_HASH = hashPassword("dummy-password-for-timing");

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createSession(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date())); // bersihkan sesi kedaluwarsa
  await db.insert(adminSessions).values({ adminId, tokenHash: sha256(token), expiresAt });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(adminSessions).where(eq(adminSessions.tokenHash, sha256(token)));
  jar.delete(SESSION_COOKIE);
}

/** Admin yang sedang login, atau null. Divalidasi ke DB (bukan hanya cookie). */
export const getAdmin = cache(async () => {
  await connection(); // halaman admin selalu dinamis per request (aman memakai new Date() setelahnya)
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [row] = await db
    .select({ id: admins.id, name: admins.name, email: admins.email, role: admins.role })
    .from(adminSessions)
    .innerJoin(admins, eq(admins.id, adminSessions.adminId))
    .where(and(eq(adminSessions.tokenHash, sha256(token)), gt(adminSessions.expiresAt, new Date())))
    .limit(1);
  return row ?? null;
});

/** Wajib dipanggil di setiap halaman admin, server action, dan route handler admin. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
