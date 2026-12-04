"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Đã khai báo Supabase chưa (trước khi cài đặt thì ẩn phần tài khoản, web Ebook vẫn chạy). */
export const supabaseConfigured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
