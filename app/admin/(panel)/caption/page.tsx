import { Icon } from "@/components/ui/Icon";
import { asc, desc, eq, ne } from "drizzle-orm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { aiStatus } from "@/lib/ai/openrouter";
import { GOALS, SEGMENTS, segmentOf, type Goal, type Platform, type Segment } from "@/lib/ai/options";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { aiCaptions, inquiries, products } from "@/lib/db/schema";
import { deleteCaption, toggleFavorite } from "./actions";
import { CaptionCard, CaptionStudio } from "./CaptionStudio";

export const metadata = { title: "AI caption | Admin" };
export const maxDuration = 60;

export default async function Caption({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireAdmin();
  const sp = await searchParams;
  const [status, prods, history, [lead]] = await Promise.all([
    aiStatus(),
    db.select({ id: products.id, name: products.name }).from(products).where(ne(products.status, "archived")).orderBy(asc(products.name)),
    db.select({ c: aiCaptions, product: products.name }).from(aiCaptions).leftJoin(products, eq(products.id, aiCaptions.productId)).orderBy(desc(aiCaptions.favorite), desc(aiCaptions.id)).limit(20),
    db.select().from(inquiries).where(eq(inquiries.id, Number(sp.lead) || 0)),
  ]);
  const initial = {
    segment: (lead ? segmentOf(lead.status, lead.inquiryType) : "baru") as Segment,
    goal: sp.tujuan && sp.tujuan in GOALS ? sp.tujuan : lead && lead.status !== "new" ? "followup" : "jual",
    productId: String(lead?.productId ?? (Number(sp.produk) || "")),
    platforms: (lead ? ["wa_chat"] : ["wa_status", "ig_feed", "tiktok"]) as Platform[],
  };
  return (
    <>
      <h1>AI caption</h1>
      <p className="mb-6 mt-2 text-sm text-muted">{lead ? `Untuk lead #${lead.id}. Nama dan nomor tidak dikirim ke AI.` : "WhatsApp, Instagram, TikTok, dan Facebook, disesuaikan dengan tipe lead."}</p>
      <CaptionStudio key={lead?.id ?? sp.produk ?? 0} products={prods} status={status} initial={initial} lead={lead && { name: lead.customerName, phone: lead.whatsappNumber }} />
      {history.length > 0 && (
        <section className="mt-12"><h2 className="text-3xl">Riwayat</h2>
          <ul className="mt-4 space-y-3">{history.map(({ c, product }) => (
            <li key={c.id} className="rounded-[1.5rem] bg-white/60 p-4 ring-1 ring-deep-forest/[0.07]"><details>
              <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2"><span className="font-semibold text-deep-forest">{c.favorite && <span className="mr-2 text-blush">★</span>}{SEGMENTS[c.segment as Segment]?.label}: {GOALS[c.goal as Goal]}</span><span className="text-xs text-muted">{[product, c.createdAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })].filter(Boolean).join(", ")}</span></summary>
              <div className="mt-4 grid gap-3 md:grid-cols-2">{Object.entries(c.result).map(([k, t]) => <CaptionCard key={k} platform={k} text={t} name="" />)}</div>
              <div className="mt-4 flex items-center gap-5"><form action={toggleFavorite.bind(null, c.id, !c.favorite)}><button className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 ring-inset ring-deep-forest/20 hover:bg-soft-sage"><Icon name="star" />{c.favorite ? "Lepas favorit" : "Jadikan favorit"}</button></form><form action={deleteCaption.bind(null, c.id)}><DeleteButton title="Hapus caption ini?" description="Dihapus permanen dari riwayat." /></form></div>
            </details></li>))}</ul>
        </section>)}
    </>
  );
}
