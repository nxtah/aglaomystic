import { desc } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { testimonials } from "@/lib/db/schema";
import { deleteTestimonial } from "./actions";

export const metadata = { title: "Testimoni | Admin" };

export default async function TestimoniAdmin() {
  await requireAdmin();
  const rows = await db.select().from(testimonials).orderBy(desc(testimonials.updatedAt)).limit(200);
  return (
    <>
      <div className="flex items-center justify-between"><h1 className="text-4xl">Testimoni</h1><Button href="/admin/testimoni/baru">Tambah testimoni</Button></div>
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Belum ada testimoni" description="Hanya testimoni berstatus Terbit dengan persetujuan pelanggan yang tampil di situs." /> : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-white">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-4 p-3 text-sm">
                <Link href={`/admin/testimoni/${r.id}`} className="underline"><span className="font-medium">{r.displayName}</span></Link>
                <span className="flex items-center gap-4"><StatusBadge status={r.status} /><form action={deleteTestimonial.bind(null, r.id)}><DeleteButton title="Hapus testimoni ini?" description="Dihapus permanen." /></form></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
