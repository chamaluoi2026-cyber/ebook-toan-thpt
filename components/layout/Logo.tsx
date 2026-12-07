import Link from "next/link";
import { SITE } from "@/lib/site";

/** Biểu tượng mặc định khi thầy chưa tải logo riêng. */
export function LogoMark({ className = "h-8 w-8", src }: { className?: string; src?: string | null }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={`${className} rounded-lg object-contain`} />;
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#1d4ed8" />
      <path d="M18 14h28v7H28.5l10 11-10 11H46v7H18v-6l12-12-12-12z" fill="#fff" />
      <circle cx="48" cy="48" r="5" fill="#f59e0b" />
    </svg>
  );
}

export function Logo({
  name = SITE.name,
  subtitle = "Học Toán theo chủ đề",
  src,
}: {
  name?: string;
  subtitle?: string;
  src?: string | null;
}) {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
      <LogoMark src={src} />
      <span className="leading-none">
        <span className="block text-[15px]">{name}</span>
        {subtitle && <span className="block text-[11px] font-normal text-soft">{subtitle}</span>}
      </span>
    </Link>
  );
}
