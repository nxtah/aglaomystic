import "server-only";
import { desc, gte, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { aiCalls } from "@/lib/db/schema";

/** Semua model gratis. Tiap percobaan mengirim 3 model: OpenRouter pindah sendiri bila satu sibuk (tetap 1 request). */
const MODEL_SETS = [
  ["nvidia/nemotron-3-ultra-550b-a55b:free", "google/gemma-4-31b-it:free", "nvidia/nemotron-3.5-super-vl:free"],
  ["google/gemma-4-26b-a4b-it:free", "baidu/ernie-5.5-flash-preview:free", "openrouter/free"],
];
export const COOLDOWN_S = 30;
// Akun gratis OpenRouter: 50 request/hari per akun (key tambahan di akun yang sama berbagi kuota).
export const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT) || 45;

const keys = () => (process.env.OPENROUTER_API_KEYS ?? "").split(",").map((k) => k.trim()).filter(Boolean);
const dayStart = () => new Date(new Date().toISOString().slice(0, 10)); // kuota OpenRouter reset 00:00 UTC (07:00 WIB)

export async function aiStatus() {
  const rows = await db.select().from(aiCalls).where(gte(aiCalls.createdAt, dayStart())).orderBy(desc(aiCalls.id));
  const waitMs = rows[0] ? rows[0].createdAt.getTime() + COOLDOWN_S * 1000 - Date.now() : 0;
  return { configured: keys().length > 0, keyCount: keys().length, used: rows.length, limit: DAILY_LIMIT, wait: Math.max(0, Math.ceil(waitMs / 1000)) };
}

/**
 * Pesan jatah satu panggilan secara atomik: cek cooldown + batas harian, lalu pilih key
 * yang paling lama tidak dipakai dan tidak sedang diblokir (round robin yang tahan restart).
 */
async function reserve(retry: boolean): Promise<{ id: number; slot: number } | { error: string }> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(740031)`);
    const ks = keys();
    if (!ks.length) return { error: "API key AI belum diatur di server." };
    const today = await tx.select().from(aiCalls).where(gte(aiCalls.createdAt, dayStart())).orderBy(desc(aiCalls.id));
    if (today.length >= DAILY_LIMIT) return { error: "Batas AI harian habis. Terisi lagi pukul 07.00 WIB." };
    const last = today[0]?.createdAt.getTime() ?? 0;
    const wait = Math.ceil((last + COOLDOWN_S * 1000 - Date.now()) / 1000);
    if (!retry && wait > 0) return { error: `Tunggu ${wait} detik sebelum membuat caption lagi.` };
    const now = Date.now();
    const recent = await tx.select().from(aiCalls).orderBy(desc(aiCalls.id)).limit(200);
    const slots = ks.map((_, slot) => {
      const mine = recent.filter((r) => r.slot === slot);
      return { slot, lastId: mine[0]?.id ?? 0, blocked: mine.some((r) => r.blockedUntil && r.blockedUntil.getTime() > now) };
    }).filter((s) => !s.blocked).sort((a, b) => a.lastId - b.lastId);
    if (!slots.length) return { error: "Semua API key sedang dibatasi. Coba lagi nanti." };
    const [row] = await tx.insert(aiCalls).values({ slot: slots[0].slot }).returning({ id: aiCalls.id });
    return { id: row.id, slot: slots[0].slot };
  });
}

type Reply<T> = { data: T; model: string } | { error: string };

/** Maksimal 2 panggilan. Tiap panggilan memakai key berbeda; gagal parse dihitung gagal. */
export async function askAI<T>(messages: { role: string; content: string }[], maxTokens: number, parse: (t: string) => T | null): Promise<Reply<T>> {
  let error = "AI sedang sibuk.";
  for (let n = 0; n < MODEL_SETS.length; n++) {
    const r = await reserve(n > 0);
    if ("error" in r) return { error: n === 0 ? r.error : error };
    const done = (v: Partial<typeof aiCalls.$inferInsert>) => db.update(aiCalls).set(v).where(sql`${aiCalls.id} = ${r.id}`);
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST", cache: "no-store", signal: AbortSignal.timeout(24_000),
        headers: { Authorization: `Bearer ${keys()[r.slot]}`, "Content-Type": "application/json" },
        body: JSON.stringify({ models: MODEL_SETS[n], messages, max_tokens: maxTokens, temperature: 0.8, reasoning: { enabled: false } }),
      });
      const j = await res.json().catch(() => null);
      const status: number = j?.error?.code && Number.isInteger(j.error.code) ? j.error.code : res.status;
      let blockedUntil: Date | null = null;
      if (status === 401 || status === 402 || status === 403) blockedUntil = new Date(Date.now() + 6 * 3_600_000);
      // 429 dari pool model bukan salah key; 429 dari kuota akun punya header reset.
      const reset = Number(res.headers.get("x-ratelimit-reset") ?? j?.error?.metadata?.headers?.["X-RateLimit-Reset"]);
      if (status === 429 && reset > Date.now()) blockedUntil = new Date(Math.min(reset, Date.now() + 24 * 3_600_000));
      await done({ status, model: j?.model ?? null, tokens: j?.usage?.total_tokens ?? null, blockedUntil });
      const text = j?.choices?.[0]?.message?.content;
      const data = typeof text === "string" ? parse(text) : null;
      if (data != null) return { data, model: j.model ?? "openrouter" };
      error = status === 429 ? "Model gratis sedang penuh." : status >= 400 ? "AI menolak permintaan." : "Jawaban AI tidak lengkap.";
    } catch {
      await done({ status: 0 });
      error = "AI tidak merespons.";
    }
  }
  return { error };
}
