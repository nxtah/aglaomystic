import Link from "next/link";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "ghost" | "light" | "blush" | "danger";

const base =
  "group/btn inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-[background-color,color,transform,box-shadow] duration-300 ease-(--ease-leaf) active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const variants: Record<Variant, string> = {
  primary: "bg-deep-forest text-ivory shadow-[0_8px_24px_-12px_rgb(14_42_32/.6)] hover:bg-forest",
  secondary: "bg-transparent text-deep-forest ring-1 ring-inset ring-deep-forest/25 hover:bg-soft-sage",
  ghost: "text-deep-forest hover:bg-soft-sage",
  // untuk bidang gelap
  light: "bg-ivory text-deep-forest hover:bg-soft-sage",
  blush: "bg-blush text-deep-forest hover:bg-blush-soft",
  danger: "bg-error text-ivory hover:bg-error/90",
};

type Props = {
  variant?: Variant;
  loading?: boolean;
  icon?: IconName;
  href?: string;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ variant = "primary", loading, icon, href, className = "", children, disabled, ...rest }: Props) {
  const cls = `${base} ${variants[variant]} ${className}`;
  if (href) return <Link href={href} className={cls}>{icon && <Icon name={icon} />}{children}</Link>;
  return (
    <button className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading && <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {icon && !loading && <Icon name={icon} />}
      {children}
    </button>
  );
}
