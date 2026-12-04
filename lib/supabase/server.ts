import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/** Kết nối Supabase bằng phiên đăng nhập của người đang dùng (tuân theo RLS). */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(list) {
          try {
            list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Gọi từ Server Component: middleware sẽ làm mới phiên, bỏ qua.
          }
        },
      },
    },
  );
}

/**
 * Kết nối bằng khóa service role – CHỈ dùng cho việc mà RLS không làm được
 * (đặt lại mật khẩu, đổi email đăng nhập của tài khoản SĐT).
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Chưa khai báo SUPABASE_SERVICE_ROLE_KEY");
  return createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
