export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-[1.75rem] bg-white/80 p-6 ring-1 ring-deep-forest/[0.07] shadow-[0_1px_0_rgb(255_255_255)_inset,0_18px_40px_-28px_rgb(14_42_32/.35)] ${className}`}>{children}</div>;
}
