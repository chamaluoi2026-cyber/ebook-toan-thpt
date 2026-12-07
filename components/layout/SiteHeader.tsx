import Link from "next/link";
import { Search } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { HeaderNav } from "@/components/navigation/HeaderNav";
import { MobileNav } from "@/components/navigation/MobileNav";
import { UserMenu } from "@/components/auth/UserMenu";
import { getGrades } from "@/lib/content";
import { getSiteSettings } from "@/lib/site-settings";

export async function SiteHeader() {
  const settings = await getSiteSettings();
  const grades = getGrades();
  const gradeNumbers = grades.map((g) => g.grade);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Logo name={settings.site_name} subtitle={settings.logo_subtitle} src={settings.logo_url} />
        <HeaderNav grades={gradeNumbers} />
        <div className="ml-auto flex items-center gap-2">
          <form action="/search" className="relative hidden sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft" />
            <input
              name="q"
              placeholder="Tìm chủ đề, kiến thức…"
              className="h-9 w-56 rounded-lg border border-line bg-card pl-9 pr-3 text-sm outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15 lg:w-72"
            />
          </form>
          <Link
            href="/search"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line sm:hidden"
            aria-label="Tìm kiếm"
          >
            <Search className="h-4 w-4" />
          </Link>
          <ThemeToggle />
          <UserMenu />
          <MobileNav grades={gradeNumbers} />
        </div>
      </div>
    </header>
  );
}
