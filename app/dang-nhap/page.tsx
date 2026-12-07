import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LogoMark } from "@/components/layout/Logo";
import { AuthForm } from "@/components/auth/AuthForm";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/lop-hoc/next";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Đăng nhập", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; tab?: string; loi?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) redirect(next);
  const settings = await getSiteSettings();

  return (
    <div className="grid-paper border-b border-line">
      <div className="mx-auto flex max-w-7xl justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <LogoMark className="h-10 w-10" src={settings.logo_url} />
            <div>
              <h1 className="text-xl font-bold leading-tight">{settings.site_name}</h1>
              <p className="text-sm text-soft">Đăng nhập để đăng ký lớp và xem lịch học</p>
            </div>
          </div>
          {sp.loi && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900 dark:bg-red-500/10 dark:text-red-200">
              Đăng nhập chưa thành công, em thử lại nhé.
            </p>
          )}
          <AuthForm initialTab={sp.tab === "dang-ky" ? "dang-ky" : "dang-nhap"} next={next} />
        </div>
      </div>
    </div>
  );
}
