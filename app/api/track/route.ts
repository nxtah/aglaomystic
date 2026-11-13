import { z } from "zod";
import { db } from "@/lib/db";
import { analyticsEvents } from "@/lib/db/schema";
import { rateLimit } from "@/lib/rate-limit";

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python|axios/i;
const s = (n: number) => z.string().max(n).optional().transform((v) => v || undefined);
const schema = z.object({
  path: z.string().startsWith("/").max(300),
  sid: z.string().regex(/^[a-zA-Z0-9-]{8,64}$/),
  referrer: s(300),
  utmSource: s(100),
  utmMedium: s(100),
  utmCampaign: s(100),
});

// Hanya page_view. IP tidak disimpan; dipakai sementara untuk rate limit saja.
export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`pv:${ip}`, 120, 10 * 60_000)) return new Response(null, { status: 429 });
  const p = schema.safeParse(await req.json().catch(() => null));
  if (!p.success || p.data.path.startsWith("/admin")) return new Response(null, { status: 204 });
  const d = p.data;
  let referrer = d.referrer;
  try { if (referrer) referrer = new URL(referrer).origin; } catch { referrer = undefined; } // simpan origin saja
  await db.insert(analyticsEvents).values({ eventName: "page_view", path: d.path, anonymousSessionId: d.sid, referrer, utmSource: d.utmSource, utmMedium: d.utmMedium, utmCampaign: d.utmCampaign });
  return new Response(null, { status: 204 });
}
