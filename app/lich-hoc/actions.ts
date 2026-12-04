"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { registerErrorMessage } from "@/lib/lop-hoc/errors";
import { pushRegistrationToSheets } from "@/lib/lop-hoc/sheets";

export type RegState = { ok: boolean; message: string } | null;

/** Đăng ký lớp: mọi kiểm tra (sĩ số, trùng giờ…) nằm trong hàm register_for_class của cơ sở dữ liệu. */
export async function registerAction(_: RegState, fd: FormData): Promise<RegState> {
  const supabase = await createClient();
  const classId = String(fd.get("class_id") ?? "");
  const note = String(fd.get("note") ?? "").trim() || null;
  const { data, error } = await supabase.rpc("register_for_class", { p_class_id: classId, p_note: note });
  if (error) return { ok: false, message: registerErrorMessage(error.message) };
  const reg = data as { id: string; registration_code: string };
  await pushRegistrationToSheets(supabase, reg.id);
  revalidatePath("/lich-hoc");
  return { ok: true, message: `Đăng ký thành công! Mã đơn của em: ${reg.registration_code}. Thầy sẽ duyệt sớm.` };
}

export async function cancelAction(fd: FormData) {
  const supabase = await createClient();
  const id = String(fd.get("id") ?? "");
  const { error } = await supabase.rpc("cancel_my_registration", { p_registration_id: id });
  if (!error) await pushRegistrationToSheets(supabase, id);
  revalidatePath("/lich-hoc");
}
