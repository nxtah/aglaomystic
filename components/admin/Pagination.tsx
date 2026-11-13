import Link from "next/link";

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Halaman" className="mt-6 flex items-center justify-center gap-4 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="underline">Sebelumnya</Link> : <span className="text-muted">Sebelumnya</span>}
      <span>Halaman {page} dari {pages}</span>
      {page < pages ? <Link href={href(page + 1)} className="underline">Berikutnya</Link> : <span className="text-muted">Berikutnya</span>}
    </nav>
  );
}
