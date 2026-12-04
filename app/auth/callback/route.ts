import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/lop-hoc/next";

// Google/Facebook chuyển về đây. Lần đầu (chưa có SĐT) thì sang màn hình Hoàn tất hồ sơ.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { data: profile } = await supabase.from("profiles").select("phone").eq("id", data.user.id).single();
      if (!profile?.phone) return NextResponse.redirect(`${origin}/hoan-tat-ho-so?next=${encodeURIComponent(next)}`);
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/dang-nhap?loi=1`);
}
