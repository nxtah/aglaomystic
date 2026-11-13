import { Suspense } from "react";
import { logout } from "@/app/admin/login/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { LeafLoader } from "@/components/motion/LeafLoader";
import { requireAdmin } from "@/lib/auth";

export const metadata = { robots: { index: false, follow: false } };

const items: [string, string][] = [
  ["/admin", "Dashboard"],
  ["/admin/produk", "Produk"],
  ["/admin/kategori", "Kategori"],
  ["/admin/artikel", "Edukasi"],
  ["/admin/testimoni", "Testimoni"],
  ["/admin/leads", "Leads"],
  ["/admin/analitik", "Analitik"],
  ["/admin/keuangan", "Keuangan"],
  ["/admin/pengaturan", "Pengaturan"],
];

async function Shell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="admin flex min-h-screen flex-col bg-ivory md:flex-row">
      <AdminNav items={items} email={admin.email} logout={logout} />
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
