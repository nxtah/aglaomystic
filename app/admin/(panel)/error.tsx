"use client";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="max-w-xl">
      <h1 className="text-3xl">Gagal memuat halaman</h1>
      <p className="mt-2 text-sm text-muted">Periksa koneksi database lalu coba lagi.{error.digest && ` Kode: ${error.digest}`}</p>
      <button onClick={reset} className="mt-6 min-h-11 rounded-full bg-forest px-6 text-sm text-ivory">Coba lagi</button>
    </div>
  );
}
