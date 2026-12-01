import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { ManualLeadForm } from "../../ManualLeadForm";

export const metadata = { title: "Ubah lead | Admin" };

export default async function LeadEdit({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [[l], prods] = await Promise.all([db.select().from(inquiries).where(eq(inquiries.id, id)), db.select({ id: products.id, name: products.name }).from(products).orderBy(asc(products.name))]);
  if (!l) notFound();
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted"><Link href={`/admin/leads/${id}`} className="underline">Lead #{id}</Link> / Ubah</nav>
      <h1 className="mb-6 mt-2">Ubah lead</h1>
      <ManualLeadForm id={id} submissionKey={l.submissionKey} products={prods} initial={{ customerName: l.customerName, whatsappNumber: l.whatsappNumber, email: l.email ?? "", inquiryType: l.inquiryType, productId: l.productId ? String(l.productId) : "", message: l.message ?? "", serviceArea: l.serviceArea ?? "", address: l.address ?? "", status: l.status, adminNotes: l.adminNotes ?? "", source: "other" }} />
    </>
  );
}
