import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-24">
      <h1 className="text-5xl">Halaman tidak ditemukan</h1>
      <p className="mt-3 text-muted">Tautan mungkin sudah berubah atau produk tidak lagi tersedia.</p>
      <p className="mt-8 flex gap-6"><Link href="/katalog" className="underline">Lihat katalog</Link><Link href="/" className="underline">Ke beranda</Link></p>
    </main>
  );
}
