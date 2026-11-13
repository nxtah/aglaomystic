import { desc, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { csvRow } from "@/lib/csv";
import { db } from "@/lib/db";
import { inquiries, products } from "@/lib/db/schema";
import { leadsWhere } from "../(panel)/leads/query";

export async function GET(req: Request) {
  await requireAdmin();
  const sp = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string>;
  const rows = await db.select({ i: inquiries, product: products.name }).from(inquiries).leftJoin(products, eq(products.id, inquiries.productId)).where(leadsWhere(sp)).orderBy(desc(inquiries.createdAt)).limit(10000);
  const lines = [csvRow(["ID", "Tanggal", "Nama", "WhatsApp", "Email", "Jenis", "Produk", "Pesan", "Area", "Alamat", "Status", "Catatan"]),
    ...rows.map(({ i, product }) => csvRow([i.id, i.createdAt, i.customerName, i.whatsappNumber, i.email, i.inquiryType, product, i.message, i.serviceArea, i.address, i.status, i.adminNotes]))];
  return new Response("﻿" + lines.join("\r\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="leads.csv"', "Cache-Control": "no-store" } });
}
