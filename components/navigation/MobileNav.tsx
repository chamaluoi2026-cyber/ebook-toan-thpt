"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Home, Search, BookOpen, CalendarDays } from "lucide-react";
import { useState } from "react";
import { UserMenu } from "@/components/auth/UserMenu";

export function MobileNav({ grades }: { grades: number[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "/";

  const isHomeActive = pathname === "/";
  const isSearchActive = pathname.startsWith("/search");
  const isGradeActive = (grade: number) =>
    pathname === `/lop/${grade}` ||
    pathname.startsWith(`/lop/${grade}/`) ||
    pathname.startsWith(`/ebook/toan${grade}-`);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
          open ? "border-brand bg-brand/10 text-brand dark:text-blue-300" : "border-line"
        }`}
        aria-label="Mở menu"
        aria-expanded={open}
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-surface/95 px-4 py-3 shadow-xl backdrop-blur-md space-y-1">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            aria-current={isHomeActive ? "page" : undefined}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isHomeActive
                ? "bg-brand text-white shadow-xs dark:bg-blue-600"
                : "hover:bg-surface-2"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Home className="h-4 w-4" />
              <span>Trang chủ</span>
            </span>
            {isHomeActive && <span className="h-2 w-2 rounded-full bg-amber-300" />}
          </Link>

          {grades.map((g) => {
            const active = isGradeActive(g);
            return (
              <Link
                key={g}
                href={`/lop/${g}`}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand text-white shadow-xs dark:bg-blue-600"
                    : "hover:bg-surface-2"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  <span>Toán lớp {g}</span>
                </span>
                {active && <span className="h-2 w-2 rounded-full bg-amber-300" />}
              </Link>
            );
          })}

          <Link
            href="/lich-hoc"
            onClick={() => setOpen(false)}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              pathname.startsWith("/lich-hoc") ? "bg-brand text-white shadow-xs dark:bg-blue-600" : "hover:bg-surface-2"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              <span>Lịch học</span>
            </span>
          </Link>

          <Link
            href="/search"
            onClick={() => setOpen(false)}
            aria-current={isSearchActive ? "page" : undefined}
            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isSearchActive
                ? "bg-brand text-white shadow-xs dark:bg-blue-600"
                : "hover:bg-surface-2"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-4 w-4" />
              <span>Tìm kiếm</span>
            </span>
            {isSearchActive && <span className="h-2 w-2 rounded-full bg-amber-300" />}
          </Link>

          <div className="mt-2 border-t border-line pt-2">
            <UserMenu variant="mobile" onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
