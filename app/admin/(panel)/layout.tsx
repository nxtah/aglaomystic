import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/admin/login/actions";
import { requireAdmin } from "@/lib/auth";

export const metadata = { robots: { index: false, follow: false } };

const items = [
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
    <div className="flex min-h-screen flex-col bg-ivory md:flex-row">
      <aside className="bg-deep-forest text-ivory md:w-60 md:shrink-0">
        <p className="px-5 py-4 font-serif text-xl">Aglaomystic CMS</p>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {items.map(([href, label]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-ivory/80 hover:bg-ivory/10 hover:text-ivory">{label}</Link>
          ))}
        </nav>
        <form action={logout} className="px-5 py-4 text-xs text-ivory/70 md:mt-8">
          <p className="mb-2 truncate">{admin.email}</p>
          <button className="underline">Keluar</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="p-10 text-sm text-muted">Memuat…</div>}><Shell>{children}</Shell></Suspense>;
}
