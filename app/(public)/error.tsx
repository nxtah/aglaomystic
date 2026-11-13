"use client";

import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="max-w-xl pb-24 pt-40">
      <h1 className="text-4xl">Halaman gagal dimuat</h1>
      <p className="mt-3 text-muted">Terjadi gangguan saat mengambil data. Coba muat ulang; jika berulang, kembali ke beranda.</p>
      <div className="mt-8 flex gap-3"><Button onClick={reset}>Muat ulang</Button><Button href="/" variant="secondary">Ke beranda</Button></div>
    </Container>
  );
}
