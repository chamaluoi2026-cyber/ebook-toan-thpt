import Link from "next/link";
import { SITE } from "@/lib/site";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#1d4ed8" />
      <path d="M18 14h28v7H28.5l10 11-10 11H46v7H18v-6l12-12-12-12z" fill="#fff" />
      <circle cx="48" cy="48" r="5" fill="#f59e0b" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
      <LogoMark />
      <span className="leading-none">
        <span className="block text-[15px]">{SITE.name}</span>
        <span className="block text-[11px] font-normal text-soft">Học Toán theo chủ đề</span>
      </span>
    </Link>
  );
}
