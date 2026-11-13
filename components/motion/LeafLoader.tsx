/** Indikator loading bertema daun. */
export function LeafLoader({ label = "Memuat" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-center gap-3 text-forest">
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" className="leaf-loader size-12" aria-hidden>
        <path d="M8 32C8 18 18 8 33 7c0 15-10 25-25 25Z" />
        <path d="M8 32 26 14" />
      </svg>
      <span className="text-sm text-muted">{label}…</span>
    </div>
  );
}
