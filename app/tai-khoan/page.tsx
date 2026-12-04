import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm, PasswordForm } from "@/components/auth/ProfileForm";
import { LOGIN_LABEL } from "@/lib/lop-hoc/format";
import type { LoginMethod } from "@/lib/lop-hoc/types";
import { signOut } from "./actions";

export const metadata: Metadata = { title: "Tài khoản", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/dang-nhap?next=/tai-khoan");
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  if (!p?.phone) redirect("/hoan-tat-ho-so?next=/tai-khoan");
  const method = p.login_method as LoginMethod | null;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Hồ sơ của em</h1>
          <p className="mt-1 text-sm text-soft">
            Đăng nhập bằng {method ? LOGIN_LABEL[method] : "?"}
            {p.email ? ` · ${p.email}` : ""}
          </p>
        </div>
        <form action={signOut}>
          <button className="h-10 rounded-xl border border-line bg-card px-4 text-sm font-medium hover:bg-surface-2">Đăng xuất</button>
        </form>
      </div>
      <section className="rounded-2xl border border-line bg-card p-6">
        <ProfileForm profile={p} />
      </section>
      {method === "phone" && (
        <section className="rounded-2xl border border-line bg-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Đổi mật khẩu</h2>
          <PasswordForm />
        </section>
      )}
    </div>
  );
}
