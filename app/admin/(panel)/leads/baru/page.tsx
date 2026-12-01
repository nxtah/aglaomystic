import { asc, ne } from "drizzle-orm";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { products } from "@/lib/db/schema";
import { ManualLeadForm } from "../ManualLeadForm";

export const metadata = { title: "Tambah lead | Admin" };

export default async function LeadNew() {
  await requireAdmin();
  const prods = await db.select({ id: products.id, name: products.name }).from(products).where(ne(products.status, "archived")).orderBy(asc(products.name));
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href="/admin/leads" className="underline">Leads</Link> / Tambah</nav>
      <h1 className="mb-6 mt-2">Tambah lead</h1>
      <ManualLeadForm id={null} submissionKey={crypto.randomUUID()} products={prods} initial={{ customerName: "", whatsappNumber: "", email: "", inquiryType: "product", productId: "", message: "", serviceArea: "", address: "", status: "new", adminNotes: "", source: "whatsapp" }} />
    </>
  );
}
