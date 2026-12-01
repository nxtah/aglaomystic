import { productThumbs } from "@/lib/queries/thumbs";
import { asc, eq, ne } from "drizzle-orm";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { CHANNEL_LABEL } from "@/lib/stock";
import { SaleForm } from "../SaleForm";

export const metadata = { title: "Catat penjualan | Admin" };

export default async function SaleNew({ searchParams }: { searchParams: Promise<{ lead?: string }> }) {
  await requireAdmin();
  const leadId = Number((await searchParams).lead) || 0;
  const [prods, [lead]] = await Promise.all([
    db.select({ id: products.id, name: products.name, price: products.sellingPrice, stock: products.stockQuantity }).from(products).where(ne(products.status, "archived")).orderBy(asc(products.name)),
    db.select().from(inquiries).where(eq(inquiries.id, leadId)),
  ]);
  const thumbs = await productThumbs(prods.map((p) => p.id));
  return (
    <>
      <h1 className="mb-6">Catat penjualan</h1>
      {prods.length ? <SaleForm products={prods.map((p) => ({ ...p, image: thumbs.get(p.id) ?? null }))} today={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })} submissionKey={crypto.randomUUID()} channels={Object.entries(CHANNEL_LABEL)} productId={lead?.productId ?? undefined} lead={lead && { id: lead.id, name: lead.customerName, phone: lead.whatsappNumber }} /> : <EmptyState title="Belum ada produk" description="Tambahkan produk sebelum mencatat penjualan." />}
    </>
  );
}
