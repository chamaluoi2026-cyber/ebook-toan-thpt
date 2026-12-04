import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Chỉ chạy trên các trang lớp học/tài khoản (xem matcher) để trang Ebook vẫn là trang tĩnh, tải nhanh.
 * Làm mới phiên đăng nhập; trang cần đăng nhập thì chuyển sang /dang-nhap.
 */
const NEED_LOGIN = ["/tai-khoan", "/hoan-tat-ho-so"];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  if (!user && NEED_LOGIN.some((p) => path.startsWith(p))) {
    const url = request.nextUrl.clone();
    url.pathname = "/dang-nhap";
    url.search = `?next=${encodeURIComponent(path)}`;
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/lich-hoc/:path*", "/tai-khoan/:path*", "/hoan-tat-ho-so/:path*", "/dang-nhap/:path*", "/auth/:path*"],
};
