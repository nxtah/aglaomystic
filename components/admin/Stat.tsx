export function Stat({ label, value, note, dark, tone }: { label: string; value: React.ReactNode; note?: React.ReactNode; dark?: boolean; tone?: "error" }) {
  return (
    <div className={`h-full rounded-[1.75rem] p-5 ${dark ? "grain bg-deep-forest text-ivory" : "bg-white/80 ring-1 ring-deep-forest/[0.07]"}`}>
      <p className={`text-sm ${dark ? "text-ivory/70" : "text-muted"}`}>{label}</p>
      <p className={`mt-2 font-display text-xl sm:text-2xl xl:text-3xl font-semibold tracking-[-0.03em] tabular-nums ${dark ? "text-ivory" : tone === "error" ? "text-error" : "text-deep-forest"}`}>{value}</p>
      {note && <p className={`mt-1 text-xs ${dark ? "text-ivory/60" : "text-muted"}`}>{note}</p>}
    </div>
  );
}
