"use client";

import { Icon } from "@/components/ui/Icon";
import { useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { GOALS, PLATFORMS, SEGMENTS, TONES, type Platform, type Segment } from "@/lib/ai/options";
import { generateCaption, saveCaption, type CaptionResult } from "./actions";

type Lead = { name: string; phone: string };
const opts = (o: Record<string, string>) => Object.entries(o).map(([k, l]) => <option key={k} value={k}>{l}</option>);

export function CaptionCard({ platform, text, name, phone, onChange }: { platform: string; text: string; name: string; phone?: string; onChange?: (t: string) => void }) {
  const [copied, setCopied] = useState(false);
  const p = PLATFORMS[platform as Platform];
  // Nama disisipkan di browser saja, tidak pernah dikirim ke AI. Tanpa nama: "Halo {nama}," menjadi "Halo,".
  const final = name.trim() ? text.replaceAll("{nama}", name.trim()) : text.replace(/ ?\{nama\}/g, "");
  const copy = async () => { try { await navigator.clipboard.writeText(final); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); } };
  return (
    <article className="rounded-[1.5rem] bg-white/80 p-5 ring-1 ring-deep-forest/[0.07]">
      <h3 className="flex items-baseline justify-between gap-3 text-xl">{p?.label ?? platform}<span className="font-sans text-xs font-normal tracking-normal text-muted">{final.length} karakter</span></h3>
      {onChange ? <textarea aria-label={`Caption ${p?.label}`} value={text} onChange={(e) => onChange(e.target.value)} rows={Math.min(12, Math.max(4, Math.ceil(text.length / 60) + text.split("\n").length))} className="mt-3 w-full rounded-2xl bg-ivory p-4 text-base leading-relaxed ring-1 ring-deep-forest/10 focus:outline-none focus:ring-2 focus:ring-sage" /> : <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{final}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button icon="copy" type="button" variant="secondary" onClick={copy}>{copied ? "Tersalin" : "Salin"}</Button>
        {platform.startsWith("wa_") && <a href={`https://wa.me/${platform === "wa_chat" && phone ? phone.replace(/\D/g, "").replace(/^0/, "62") : ""}?text=${encodeURIComponent(final)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-soft-sage px-6 text-sm font-semibold text-deep-forest"><Icon name="chat" />Buka WhatsApp</a>}
      </div>
    </article>
  );
}

export function CaptionStudio({ products, lead, initial, status }: { products: { id: number; name: string }[]; lead?: Lead; initial: { segment: Segment; goal: string; productId: string; platforms: Platform[] }; status: { configured: boolean; used: number; limit: number; wait: number } }) {
  const [f, setF] = useState({ ...initial, tone: "hangat", emoji: true, notes: "" });
  const [name, setName] = useState(lead?.name ?? "");
  const [res, setRes] = useState<CaptionResult>({});
  const [caps, setCaps] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(true);
  const [wait, setWait] = useState(status.wait);
  const [used, setUsed] = useState(status.used);
  const [pending, start] = useTransition();
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);

  const toggle = (k: Platform) => setF({ ...f, platforms: f.platforms.includes(k) ? f.platforms.filter((x) => x !== k) : f.platforms.length < 3 ? [...f.platforms, k] : f.platforms });
  const run = (fresh: boolean) => start(async () => {
    try {
      const r = await generateCaption({ platforms: f.platforms, segment: f.segment, goal: f.goal, tone: f.tone, emoji: f.emoji, notes: f.notes, productId: f.productId ? Number(f.productId) : null, fresh });
      setRes(r);
      if (r.captions) { setCaps(r.captions); setSaved(true); }
      if (r.wait != null) setWait(r.wait);
      if (r.used != null) setUsed(r.used);
    } catch { setRes({ error: "Koneksi terputus. Coba lagi." }); }
  });
  const chip = (on: boolean) => `min-h-11 rounded-full px-4 text-sm ring-1 transition-colors ${on ? "bg-deep-forest text-ivory ring-deep-forest" : "bg-ivory ring-deep-forest/10 hover:bg-soft-sage"}`;

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
      <form onSubmit={(e) => { e.preventDefault(); run(false); }} className="space-y-5 rounded-xl border border-line bg-white p-5">
        <fieldset><legend className="text-sm font-semibold text-deep-forest">Media, maksimal 3</legend><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(PLATFORMS) as Platform[]).map((k) => <button key={k} type="button" aria-pressed={f.platforms.includes(k)} disabled={!f.platforms.includes(k) && f.platforms.length >= 3} onClick={() => toggle(k)} className={`${chip(f.platforms.includes(k))} disabled:opacity-40`}>{PLATFORMS[k].label}</button>)}</div></fieldset>
        <Select label="Tipe lead" hint={SEGMENTS[f.segment].hint} value={f.segment} onChange={(e) => setF({ ...f, segment: e.target.value as Segment })}>{Object.entries(SEGMENTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</Select>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Tujuan" value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })}>{opts(GOALS)}</Select>
          <Select label="Nada" value={f.tone} onChange={(e) => setF({ ...f, tone: e.target.value })}>{opts(TONES)}</Select>
        </div>
        <Select label="Produk (opsional)" value={f.productId} onChange={(e) => setF({ ...f, productId: e.target.value })}><option value="">Tanpa produk</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
        <Input label="Nama penerima (opsional)" hint="Disisipkan di perangkatmu, tidak dikirim ke AI" value={name} onChange={(e) => setName(e.target.value)} />
        <Textarea label="Catatan untuk AI (opsional)" hint="Mis. detail promo. Jangan tulis data pribadi pelanggan" rows={2} maxLength={300} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-deep-forest" checked={f.emoji} onChange={(e) => setF({ ...f, emoji: e.target.checked })} />Pakai emoji secukupnya</label>
        <Button icon="spark" type="submit" loading={pending} disabled={!f.platforms.length} className="w-full">{pending ? "Menulis" : "Buat caption"}</Button>
        <p className="text-xs text-muted" role="status">{!status.configured ? "API key AI belum diatur. Hasil memakai template." : `Kuota hari ini ${used} dari ${status.limit}.${wait > 0 ? ` Jeda AI ${wait} detik; caption yang pernah dibuat tetap bisa dibuka.` : ""}`}</p>
      </form>
      <div className="space-y-4" aria-live="polite">
        {res.error && <p role="alert" className="rounded-2xl bg-blush-soft px-4 py-3 text-sm text-error">{res.error}</p>}
        {res.message && <p className="rounded-2xl bg-soft-sage px-4 py-3 text-sm text-deep-forest">{res.message}</p>}
        {Object.entries(caps).map(([k, t]) => <CaptionCard key={k} platform={k} text={t} name={name} phone={lead?.phone} onChange={(v) => { setCaps({ ...caps, [k]: v }); setSaved(false); }} />)}
        {Object.keys(caps).length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <Button icon="refresh" type="button" variant="secondary" disabled={pending || wait > 0} onClick={() => run(true)}>{wait > 0 ? `Variasi lain (${wait})` : "Variasi lain"}</Button>
            {res.id && !saved && <Button icon="check" type="button" disabled={pending} onClick={() => start(async () => { await saveCaption(res.id!, caps); setSaved(true); })}>Simpan suntingan</Button>}
          </div>
        ) : <div className="grain rounded-[1.75rem] bg-deep-forest p-8 text-ivory"><h2 className="text-3xl text-ivory">Satu pesan, beda cara bicara</h2><p className="mt-3 max-w-[42ch] text-ivory/75">Pilih media dan tipe lead. Hasilnya muncul di sini, bisa disunting sebelum disalin.</p></div>}
      </div>
    </div>
  );
}
