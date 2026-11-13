/** Ornamen daun garis tipis. Dekoratif saja. */
export function Leaf({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.25" className={className}>
      <path d="M8 32C8 18 18 8 33 7c0 15-10 25-25 25Z" />
      <path d="M8 32 26 14M15 25l-1-6M20 20l-1-6M15 25l6 1M20 20l6 1" />
    </svg>
  );
}
