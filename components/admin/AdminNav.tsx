"use client";

import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AglaoLeaf } from "@/components/botanic/AglaoLeaf";

// Ikon garis 24px, satu gaya untuk seluruh panel.
const icons: Record<string, string> = {
  "/admin": "M4 13h6V4H4zM14 20h6v-9h-6zM14 8h6V4h-6zM4 20h6v-3H4z",
  "/admin/produk": "M12 21c-4-3-7-6.5-7-11a7 7 0 0 1 14 0c0 4.5-3 8-7 11ZM12 21V9",
  "/admin/kategori": "M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z",
  "/admin/artikel": "M5 4h10l4 4v12H5zM15 4v4h4M8 12h8M8 16h6",
  "/admin/testimoni": "M5 5h14v10H9l-4 4z",
  "/admin/leads": "M16 19v-1a4 4 0 0 0-8 0v1M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 8v6M22 11h-6",
  "/admin/analitik": "M4 19h16M7 15l4-5 3 3 5-7",
  "/admin/penjualan": "M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2",
  "/admin/stok": "M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8",
  "/admin/caption": "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4",
  "/admin/bisnis": "M5 20v-6M12 20V4M19 20v-9",
  "/admin/keuangan": "M3 7h18v12H3zM3 11h18M7 15h3",
  "/admin/pengaturan": "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19 12l2-1-1-3-2 .3-1.4-1.4.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L5.8 7.3 4 7 3 10l2 1v2l-2 1 1 3 2-.3 1.4 1.4-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.4-1.4 2 .3 1-3-2-1z",
};

type Group = { title: string; items: [string, string][] };

const create: [string, string][] = [
  ["/admin/penjualan/baru", "Penjualan"],
  ["/admin/leads/baru", "Lead"],
  ["/admin/produk/baru", "Produk"],
  ["/admin/artikel/baru", "Artikel"],
  ["/admin/testimoni/baru", "Testimoni"],
  ["/admin/kategori/baru", "Kategori produk"],
  ["/admin/keuangan#catat-pemasukan", "Pemasukan"],
  ["/admin/keuangan#catat-pengeluaran", "Pengeluaran"],
];

export function AdminNav({ groups, email, logout, newLeads }: { groups: Group[]; email: string; logout: () => Promise<void>; newLeads: number }) {
  const items = groups.flatMap((g) => g.items);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [prev, setPrev] = useState(pathname);
  if (prev !== pathname) { setPrev(pathname); setOpen(false); }
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  const current = items.find(([h]) => isActive(h))?.[1] ?? "Admin";

  const body = (
    <>
      {/* Satu pintu untuk membuat apa pun: alur tercepat untuk tugas harian. */}
      <details key={pathname} className="group/new relative mx-3 mb-5">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-center gap-2 rounded-full bg-blush font-semibold text-deep-forest transition-colors hover:bg-blush-soft [&::-webkit-details-marker]:hidden">
          <svg aria-hidden viewBox="0 0 24 24" className="size-5 transition-transform duration-300 group-open/new:rotate-45" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          Buat baru
        </summary>
        <ul className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-10 grid grid-cols-2 gap-1 rounded-3xl bg-ivory p-2 text-sm text-deep-forest shadow-[0_24px_50px_-20px_rgb(0_0_0/.6)]">
          {create.map(([href, label]) => (
            <li key={href}><Link href={href} className="flex min-h-11 items-center rounded-2xl px-3 hover:bg-soft-sage">{label}</Link></li>
          ))}
        </ul>
      </details>

      <nav aria-label="Admin" className="space-y-5 px-3">
        {groups.map((g) => (
          <div key={g.title}>
            <p className="px-3 pb-1.5 text-xs text-ivory/40">{g.title}</p>
            <ul className="space-y-0.5">
              {g.items.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={`group flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm transition-colors ${isActive(href) ? "bg-ivory font-semibold text-deep-forest" : "text-ivory/75 hover:bg-ivory/10 hover:text-ivory"}`}
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={icons[href]} /></svg>
                    {label}
                    {href === "/admin/leads" && newLeads > 0 && (
                      <span className="ml-auto inline-flex min-w-6 items-center justify-center rounded-full bg-blush px-1.5 text-xs font-semibold text-deep-forest" aria-label={`${newLeads} lead baru`}>{newLeads}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto px-3 pb-5 pt-8">
        <div className="relative overflow-hidden rounded-3xl bg-ivory/[0.06] p-4 ring-1 ring-ivory/10">
          <AglaoLeaf aria-hidden variant="red" seed={7} className="pointer-events-none absolute -bottom-10 -right-4 h-28 w-auto rotate-[-24deg] opacity-70" />
          <p className="relative truncate text-xs text-ivory/60">Masuk sebagai</p>
          <p className="relative truncate text-sm text-ivory">{email}</p>
          <div className="relative mt-3 flex gap-2 text-xs">
            <Link href="/" target="_blank" className="inline-flex min-h-9 items-center rounded-full px-3 text-ivory ring-1 ring-ivory/20 hover:bg-ivory/10">Lihat situs</Link>
            <form action={logout}><button className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ivory/10 px-3 text-ivory hover:bg-ivory/20"><Icon name="exit" />Keluar</button></form>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="grain sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-deep-forest text-ivory md:flex">
        <Brand />
        {body}
      </aside>

      {/* Mobile: bar atas + laci */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-deep-forest px-4 py-3 text-ivory md:hidden">
        <Brand compact />
        <span className="truncate px-3 text-sm text-ivory/70">{current}</span>
        <button onClick={() => setOpen(true)} aria-expanded={open} aria-controls="admin-drawer" aria-label="Buka menu admin" className="grid size-11 place-items-center rounded-full bg-ivory/10">
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 8h16M4 16h10" /></svg>
        </button>
      </div>
      <div className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
        <button aria-label="Tutup menu" onClick={() => setOpen(false)} className={`absolute inset-0 bg-deep-forest/50 backdrop-blur-sm transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
        <aside id="admin-drawer" className={`grain absolute inset-y-0 left-0 flex w-[82vw] max-w-xs flex-col overflow-y-auto bg-deep-forest text-ivory transition-transform duration-500 ease-(--ease-leaf) ${open ? "translate-x-0" : "-translate-x-full"}`}>
          <Brand />
          {body}
        </aside>
      </div>
    </>
  );
}

function Brand({ compact }: { compact?: boolean }) {
  return (
    <Link href="/admin" className={`flex items-center gap-2.5 ${compact ? "" : "px-6 pb-6 pt-7"}`}>
      <span className="grid size-9 place-items-center overflow-hidden rounded-full bg-ivory/10">
        <AglaoLeaf variant="red" seed={4} className="h-8 w-auto translate-y-1 rotate-[18deg]" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-lg font-semibold tracking-[-0.03em]">Aglaomystic</span>
        {!compact && <span className="block text-xs text-ivory/50">Panel admin</span>}
      </span>
    </Link>
  );
}
