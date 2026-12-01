"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SubNav({ items, label }: { items: [string, string][]; label: string }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="mb-6 mt-4 flex gap-1 overflow-x-auto rounded-full bg-white p-1 text-sm ring-1 ring-deep-forest/10 [scrollbar-width:none] sm:w-fit">
      {items.map(([href, t]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 ${path === href ? "bg-deep-forest text-ivory" : "hover:bg-soft-sage"}`}>{t}</Link>
      ))}
    </nav>
  );
}
