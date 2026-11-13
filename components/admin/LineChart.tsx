type Series = { label: string; values: number[]; dash?: string; color: string };

/** Line chart SVG ringan. Seri dibedakan dengan warna DAN gaya garis + label langsung (tidak hanya warna). */
export function LineChart({ dates, series, title }: { dates: string[]; series: Series[]; title: string }) {
  const W = 720, H = 240, P = { l: 36, r: 110, t: 12, b: 28 };
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const x = (i: number) => P.l + (dates.length <= 1 ? 0 : (i * (W - P.l - P.r)) / (dates.length - 1));
  const y = (v: number) => H - P.b - (v / max) * (H - P.t - P.b);
  const ticks = [0, Math.round(max / 2), max];
  const every = Math.max(1, Math.ceil(dates.length / 6));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title} className="h-auto w-full">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
          <text x={P.l - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted)">{t}</text>
        </g>
      ))}
      {dates.map((d, i) => i % every === 0 && (
        <text key={d} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--color-muted)">{d.slice(5)}</text>
      ))}
      {series.map((s) => {
        const last = s.values.length - 1;
        return (
          <g key={s.label}>
            <polyline fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dash} points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
            {last >= 0 && <text x={x(last) + 6} y={y(s.values[last]) + 4} fontSize="11" fill={s.color}>{s.label}</text>}
          </g>
        );
      })}
    </svg>
  );
}
