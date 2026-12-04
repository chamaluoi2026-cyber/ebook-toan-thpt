"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, LogOut, User } from "lucide-react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

/**
 * Nút Đăng nhập / tên học sinh trên thanh menu.
 * Chạy ở trình duyệt để các trang Ebook vẫn là trang tĩnh.
 */
export function UserMenu({ variant = "header", onNavigate }: { variant?: "header" | "mobile"; onNavigate?: () => void }) {
  const router = useRouter();
  const [name, setName] = useState<string | null | undefined>(undefined); // undefined = đang tải

  useEffect(() => {
    if (!supabaseConfigured) return setName(null);
    const supabase = createClient();
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return setName(null);
      const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      setName(data?.full_name?.trim() || "Tài khoản");
    };
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => sub.subscription.unsubscribe();
  }, []);

  const logout = async () => {
    await createClient().auth.signOut();
    onNavigate?.();
    router.push("/");
    router.refresh();
  };

  if (name === undefined) return variant === "header" ? <span className="hidden h-9 w-24 sm:block" /> : null;

  if (variant === "mobile") {
    const item = "flex items-center gap-2 rounded-lg px-3 py-2.5 font-medium hover:bg-surface-2";
    return name === null ? (
      <Link href="/dang-nhap" onClick={onNavigate} className={item}>
        <User className="h-4 w-4" /> Đăng nhập / Đăng ký
      </Link>
    ) : (
      <>
        <Link href="/lich-hoc#lich-cua-em" onClick={onNavigate} className={item}>
          <CalendarDays className="h-4 w-4" /> Lịch học của tôi
        </Link>
        <Link href="/tai-khoan" onClick={onNavigate} className={item}>
          <User className="h-4 w-4" /> Tài khoản ({name})
        </Link>
        <button type="button" onClick={logout} className={`${item} w-full text-left`}>
          <LogOut className="h-4 w-4" /> Đăng xuất
        </button>
      </>
    );
  }

  if (name === null) {
    return (
      <Link href="/dang-nhap" className="hidden h-9 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark sm:inline-flex">
        Đăng nhập
      </Link>
    );
  }
  return (
    <details className="relative hidden sm:block">
      <summary className="flex h-9 max-w-44 cursor-pointer list-none items-center gap-2 rounded-lg border border-line px-3 text-sm font-medium hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
        <User className="h-4 w-4 shrink-0" />
        <span className="truncate">{name}</span>
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-line bg-card p-1.5 shadow-lg">
        <Link href="/lich-hoc#lich-cua-em" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-2">
          <CalendarDays className="h-4 w-4" /> Lịch học của tôi
        </Link>
        <Link href="/tai-khoan" className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-surface-2">
          <User className="h-4 w-4" /> Tài khoản
        </Link>
        <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-2">
          <LogOut className="h-4 w-4" /> Đăng xuất
        </button>
      </div>
    </details>
  );
}
