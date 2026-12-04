"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Home } from "lucide-react";

export function HeaderNav({ grades }: { grades: number[] }) {
  const pathname = usePathname() || "/";

  const isHomeActive = pathname === "/";
  const isGradeActive = (grade: number) =>
    pathname === `/lop/${grade}` ||
    pathname.startsWith(`/lop/${grade}/`) ||
    pathname.startsWith(`/ebook/toan${grade}-`);

  return (
    <nav className="ml-6 hidden items-center gap-1.5 md:flex" aria-label="Điều hướng chính">
      <Link
        href="/"
        aria-current={isHomeActive ? "page" : undefined}
        className={`group relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
          isHomeActive
            ? "bg-brand text-white shadow-sm shadow-brand/30 dark:bg-blue-600 dark:text-white"
            : "text-soft hover:bg-surface-2 hover:text-ink dark:hover:text-white"
        }`}
      >
        <Home className={`h-3.5 w-3.5 transition-transform duration-200 group-hover:scale-110 ${isHomeActive ? "text-amber-300" : "opacity-75"}`} />
        <span>Trang chủ</span>
        {isHomeActive && (
          <span
            className="pointer-events-none absolute -bottom-[13px] left-3 right-3 h-0.5 rounded-full bg-gradient-to-r from-brand via-amber-400 to-brand"
            aria-hidden
          />
        )}
      </Link>

      {grades.map((grade) => {
        const active = isGradeActive(grade);
        return (
          <Link
            key={grade}
            href={`/lop/${grade}`}
            aria-current={active ? "page" : undefined}
            className={`group relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
              active
                ? "bg-brand text-white shadow-sm shadow-brand/30 dark:bg-blue-600 dark:text-white"
                : "text-soft hover:bg-surface-2 hover:text-ink dark:hover:text-white"
            }`}
          >
            <span
              className={`inline-flex h-2 w-2 rounded-full transition-all ${
                active
                  ? "bg-amber-300 shadow-[0_0_8px_#fcd34d]"
                  : "bg-brand/35 group-hover:bg-brand dark:bg-blue-400/40"
              }`}
              aria-hidden
            />
            <span>Lớp {grade}</span>
            {active && (
              <span
                className="pointer-events-none absolute -bottom-[13px] left-3 right-3 h-0.5 rounded-full bg-gradient-to-r from-brand via-amber-400 to-brand"
                aria-hidden
              />
            )}
          </Link>
        );
      })}

      <Link
        href="/lich-hoc"
        aria-current={pathname.startsWith("/lich-hoc") ? "page" : undefined}
        className={`group relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${
          pathname.startsWith("/lich-hoc")
            ? "bg-brand text-white shadow-sm shadow-brand/30 dark:bg-blue-600 dark:text-white"
            : "text-soft hover:bg-surface-2 hover:text-ink dark:hover:text-white"
        }`}
      >
        <CalendarDays className="h-3.5 w-3.5 opacity-75 transition-transform duration-200 group-hover:scale-110" />
        <span>Lịch học</span>
      </Link>
    </nav>
  );
}
