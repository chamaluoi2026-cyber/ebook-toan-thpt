"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { normalizePhone } from "@/lib/lop-hoc/format";
import { safeNext } from "@/lib/lop-hoc/next";

export type FormState = { ok: boolean; message: string } | null;

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

/** Học sinh tự cập nhật hồ sơ. SĐT chỉ đặt được lần đầu (trigger trong cơ sở dữ liệu chặn đổi lại). */
export async function updateMyProfile(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/dang-nhap");

  const { data: current } = await supabase.from("profiles").select("phone").eq("id", user.id).single();
  const full_name = s(fd, "full_name");
  const grade = s(fd, "grade");
  const parentRaw = s(fd, "parent_phone");
  const parent_phone = parentRaw ? normalizePhone(parentRaw) : null;
  if (!full_name) return { ok: false, message: "Em nhập họ tên nhé." };
  if (!["10", "11", "12"].includes(grade)) return { ok: false, message: "Em chọn khối lớp nhé." };
  if (parentRaw && !parent_phone) return { ok: false, message: "SĐT phụ huynh chưa đúng (10 số, bắt đầu bằng 0)." };

  const patch: Record<string, unknown> = { full_name, grade: Number(grade), school: s(fd, "school") || null, parent_phone };
  if (!current?.phone) {
    const phone = normalizePhone(s(fd, "phone"));
    if (!phone) return { ok: false, message: "Số điện thoại chưa đúng (10 số, bắt đầu bằng 0)." };
    patch.phone = phone;
  }
  const { error } = await supabase.from("profiles").update(patch).eq("id", user.id);
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Số này đã có tài khoản, em đăng nhập bằng cách đã dùng trước đó hoặc liên hệ thầy." };
    return { ok: false, message: "Lưu chưa thành công, em thử lại sau nhé." };
  }
  revalidatePath("/", "layout");
  const next = s(fd, "next");
  if (next) redirect(safeNext(next));
  return { ok: true, message: "Đã lưu hồ sơ." };
}

/** Đổi mật khẩu (chỉ tài khoản đăng ký bằng SĐT). */
export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) redirect("/dang-nhap");
  const oldPw = s(fd, "old_password");
  const newPw = s(fd, "new_password");
  if (newPw.length < 6) return { ok: false, message: "Mật khẩu mới cần ít nhất 6 ký tự." };
  if (newPw !== s(fd, "new_password2")) return { ok: false, message: "Hai mật khẩu mới chưa giống nhau." };
  const { error: signErr } = await supabase.auth.signInWithPassword({ email: user.email, password: oldPw });
  if (signErr) return { ok: false, message: "Mật khẩu hiện tại chưa đúng." };
  const { error } = await supabase.auth.updateUser({ password: newPw });
  if (error) return { ok: false, message: "Đổi mật khẩu chưa thành công, em thử lại sau nhé." };
  return { ok: true, message: "Đã đổi mật khẩu." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
