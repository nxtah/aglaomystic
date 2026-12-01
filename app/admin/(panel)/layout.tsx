import { Suspense } from "react";
import { logout } from "@/app/admin/login/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { LeafLoader } from "@/components/motion/LeafLoader";
import { count, eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { inquiries } from "@/lib/db/schema";

export const metadata = { robots: { index: false, follow: false } };

// Dikelompokkan menurut pekerjaan: yang paling sering (leads) di atas, pengaturan paling bawah.
const groups: { title: string; items: [string, string][] }[] = [
  { title: "Harian", items: [["/admin", "Dashboard"], ["/admin/leads", "Leads"], ["/admin/penjualan", "Penjualan"], ["/admin/stok", "Stok"], ["/admin/keuangan", "Keuangan"]] },
  { title: "Konten situs", items: [["/admin/produk", "Produk"], ["/admin/kategori", "Kategori"], ["/admin/artikel", "Edukasi"], ["/admin/testimoni", "Testimoni"]] },
  { title: "Pemasaran", items: [["/admin/caption", "AI caption"]] },
  { title: "Laporan", items: [["/admin/bisnis", "Business Intelligence"], ["/admin/analitik", "Analitik situs"]] },
  { title: "Sistem", items: [["/admin/pengaturan", "Pengaturan"]] },
];

async function Shell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [{ n: newLeads }] = await db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new"));
  return (
    <div className="admin flex min-h-screen flex-col bg-ivory md:flex-row">
      <AdminNav groups={groups} email={admin.email} logout={logout} newLeads={newLeads} />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 md:py-10 lg:px-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-ivory"><LeafLoader label="Memuat panel" /></div>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
