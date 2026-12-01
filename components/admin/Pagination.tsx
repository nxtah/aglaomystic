import { Icon } from "@/components/ui/Icon";
import Link from "next/link";

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Halaman" className="mt-6 flex items-center justify-center gap-4 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 hover:bg-soft-sage"><Icon name="left" />Sebelumnya</Link> : <span className="text-muted">Sebelumnya</span>}
      <span>Halaman {page} dari {pages}</span>
      {page < pages ? <Link href={href(page + 1)} className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 hover:bg-soft-sage">Berikutnya<Icon name="right" /></Link> : <span className="text-muted">Berikutnya</span>}
    </nav>
  );
}
