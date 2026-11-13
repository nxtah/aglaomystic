/**
 * Daun Aglaonema prosedural (SVG murni dari kode, tanpa file gambar).
 * Bentuk lanset dengan tulang daun tengah, tulang samping melengkung, dan pola
 * variegasi khas per kultivar. `seed` membuat tiap daun sedikit berbeda (asimetri,
 * lebar, jumlah tulang) tapi tetap deterministik sehingga aman untuk SSR.
 */

export type LeafVariant = "red" | "silver" | "emerald" | "lipstick" | "outline";

const palettes: Record<Exclude<LeafVariant, "outline">, { base: string; edge: string; patch: string; patch2: string; vein: string }> = {
  // Red Sumatra / Siam Aurora: hijau tua dengan bercak & tulang merah muda
  red: { base: "#1f5138", edge: "#0f2f22", patch: "#e07a93", patch2: "#f2b3c2", vein: "#f6d3dc" },
  // Silver Bay: tengah keperakan, tepi hijau tua
  silver: { base: "#2a5b41", edge: "#163a2a", patch: "#c9dcc4", patch2: "#e8f0e2", vein: "#f1f4ec" },
  // Emerald Beauty: hijau dengan sapuan lime
  emerald: { base: "#2f6b48", edge: "#1a4430", patch: "#8fbf7a", patch2: "#c3dfa6", vein: "#dde8d2" },
  // Red Lipstick: hijau dengan tepi merah tegas
  lipstick: { base: "#2b5e42", edge: "#d65f7d", patch: "#5f9470", patch2: "#9cc08f", vein: "#f6d3dc" },
};

function rng(seed: number) {
  let t = seed * 9301 + 49297;
  return () => {
    t = (t * 9301 + 49297) % 233280;
    return t / 233280;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

/** Outline daun: pangkal (0, L) ke ujung (0, 0), lebar maksimum ~ w di 60% panjang. */
function outline(w: number, L: number, skew: number, scale = 1) {
  const W = w * scale, top = L * (1 - scale) * 0.35, base = L - L * (1 - scale) * 0.55;
  const r = W * (1 + skew), l = W * (1 - skew);
  return [
    `M0 ${f(base)}`,
    `C${f(r * 1.05)} ${f(base - L * 0.18 * scale)} ${f(r * 1.08)} ${f(top + L * 0.38 * scale)} ${f(r * 0.1)} ${f(top + L * 0.04)}`,
    `Q0 ${f(top - 4)} 0 ${f(top)}`,
    `Q0 ${f(top - 4)} ${f(-l * 0.1)} ${f(top + L * 0.04)}`,
    `C${f(-l * 1.08)} ${f(top + L * 0.38 * scale)} ${f(-l * 1.05)} ${f(base - L * 0.18 * scale)} 0 ${f(base)}Z`,
  ].join("");
}

export function AglaoLeaf({
  variant = "red",
  seed = 1,
  className = "",
  style,
  ...rest
}: { variant?: LeafVariant; seed?: number; className?: string; style?: React.CSSProperties } & Omit<React.SVGProps<SVGSVGElement>, "children">) {
  const r = rng(seed);
  const L = 200;
  const w = 46 + r() * 14;
  const skew = (r() - 0.5) * 0.16;
  const veins = 6 + Math.floor(r() * 3);
  const id = `lf-${variant}-${seed}`;

  const leaf = outline(w, L, skew);
  const sideVeins = Array.from({ length: veins }, (_, i) => {
    const y = 34 + (i * (L - 60)) / veins + r() * 6;
    const reach = w * (0.55 + 0.4 * Math.sin(((i + 1) / (veins + 1)) * Math.PI));
    const lift = 18 + r() * 10;
    return [
      `M0 ${f(y)} Q${f(reach * 0.45)} ${f(y - lift * 0.4)} ${f(reach)} ${f(y - lift)}`,
      `M0 ${f(y + 4)} Q${f(-reach * 0.45)} ${f(y + 4 - lift * 0.4)} ${f(-reach)} ${f(y + 4 - lift)}`,
    ];
  }).flat();

  if (variant === "outline") {
    return (
      <svg aria-hidden viewBox={`${f(-w * 1.3)} -8 ${f(w * 2.6)} ${L + 40}`} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className={className} style={style} {...rest}>
        <path data-draw d={leaf} />
        <path data-draw d={`M0 ${L + 30} L0 6`} />
        {sideVeins.map((d, i) => <path data-draw key={i} d={d} strokeWidth="0.9" opacity="0.7" />)}
      </svg>
    );
  }

  const p = palettes[variant];
  // Bercak variegasi: kumpulan elips acak di sepanjang tulang daun.
  const blots = Array.from({ length: 9 }, () => {
    const y = 40 + r() * (L - 80);
    const x = (r() - 0.5) * w * 0.9;
    return { x, y, rx: 4 + r() * 10, ry: 2 + r() * 5, rot: -40 + r() * 80 };
  });

  return (
    <svg aria-hidden viewBox={`${f(-w * 1.3)} -8 ${f(w * 2.6)} ${L + 40}`} className={className} style={style} {...rest}>
      <defs>
        <clipPath id={`${id}-c`}><path d={leaf} /></clipPath>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.base} />
          <stop offset="1" stopColor={p.edge} />
        </linearGradient>
        <radialGradient id={`${id}-s`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* tangkai */}
      <path d={`M0 ${L} Q${f(skew * 40)} ${L + 18} ${f(skew * 60)} ${L + 32}`} stroke={p.edge} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d={leaf} fill={`url(#${id}-g)`} />
      <g clipPath={`url(#${id}-c)`}>
        {variant === "silver" && <path d={outline(w, L, skew, 0.62)} fill={p.patch} opacity="0.9" />}
        {variant === "emerald" && sideVeins.map((d, i) => <path key={i} d={d} stroke={p.patch} strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.55" />)}
        {variant === "lipstick" && <path d={leaf} fill="none" stroke={p.edge} strokeWidth="9" />}
        {(variant === "red" || variant === "silver") &&
          blots.map((b, i) => (
            <ellipse key={i} cx={f(b.x)} cy={f(b.y)} rx={f(b.rx)} ry={f(b.ry)} transform={`rotate(${f(b.rot)} ${f(b.x)} ${f(b.y)})`} fill={i % 2 ? p.patch : p.patch2} opacity={variant === "red" ? 0.85 : 0.6} />
          ))}
        {variant === "red" && sideVeins.map((d, i) => <path key={i} d={d} stroke={p.patch} strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.9" />)}
        {variant !== "red" && sideVeins.map((d, i) => <path key={i} d={d} stroke={p.vein} strokeWidth="1" fill="none" opacity="0.45" />)}
        <path d={`M0 ${L} L0 4`} stroke={p.vein} strokeWidth={variant === "red" ? 3 : 1.6} opacity="0.9" />
        <path d={leaf} fill={`url(#${id}-s)`} />
      </g>
    </svg>
  );
}

/** Tunas: beberapa daun yang tumbuh dari satu titik, untuk aksen dekoratif. */
export function AglaoSprig({ variant = "red", seed = 3, className = "" }: { variant?: LeafVariant; seed?: number; className?: string }) {
  const leaves = [
    { r: -38, s: 0.78, x: -20, v: variant, k: seed },
    { r: 32, s: 0.86, x: 22, v: variant === "red" ? "silver" : variant, k: seed + 3 },
    { r: -4, s: 1, x: 0, v: variant, k: seed + 7 },
  ] as const;
  return (
    <div aria-hidden className={`relative ${className}`}>
      {leaves.map((l, i) => (
        <AglaoLeaf
          key={i}
          variant={l.v as LeafVariant}
          seed={l.k}
          className="absolute bottom-0 left-1/2 h-full w-auto origin-bottom"
          style={{ transform: `translateX(calc(-50% + ${l.x}%)) rotate(${l.r}deg) scale(${l.s})` }}
        />
      ))}
    </div>
  );
}
