import Link from "next/link";
import { Search } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNav } from "@/components/navigation/MobileNav";
import { getGrades } from "@/lib/content";

export function SiteHeader() {
  const grades = getGrades();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Chọn lớp">
          {grades.map((g) => (
            <Link key={g.grade} href={`/lop/${g.grade}`} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-surface-2">
              Lớp {g.grade}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <form action="/search" className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft" />
            <input
              name="q"
              placeholder="Tìm chủ đề, kiến thức…"
              className="h-9 w-56 rounded-lg border border-line bg-card pl-9 pr-3 text-sm outline-none focus:border-brand lg:w-72"
            />
          </form>
          <Link href="/search" className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line sm:hidden" aria-label="Tìm kiếm">
            <Search className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <MobileNav grades={grades.map((g) => g.grade)} />
        </div>
      </div>
    </header>
  );
}
