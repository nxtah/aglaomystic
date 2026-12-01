const tones = {
  neutral: "bg-soft-sage text-forest",
  success: "bg-success/10 text-success",
  error: "bg-error/10 text-error",
  muted: "bg-line text-muted",
  warning: "bg-blush-soft text-deep-forest",
};

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}
