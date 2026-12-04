import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MODE_LABEL, SEMESTER_LABEL, STATUS_LABEL, dateTimeVN } from "./format";
import type { RegistrationFull } from "./types";

/**
 * Gửi đơn vừa đăng ký/hủy sang Google Sheets (mục 5 đặc tả).
 * Lỗi thì bỏ qua: đơn vẫn có sheet_synced = false, thầy bấm "Đồng bộ lại Sheets" ở web quản lý để gửi bù.
 */
export async function pushRegistrationToSheets(supabase: SupabaseClient, registrationId: string) {
  const url = process.env.SHEETS_WEBHOOK_URL;
  const secret = process.env.SHEETS_WEBHOOK_SECRET;
  if (!url || !secret) return;
  try {
    const { data } = await supabase
      .from("registrations")
      .select("*, student:profiles(*), class:classes(*)")
      .eq("id", registrationId)
      .single();
    if (!data) return;
    const r = data as RegistrationFull;
    const row = {
      code: r.registration_code,
      grade: r.class.grade,
      full_name: r.student.full_name,
      phone: r.student.phone ?? "",
      parent_phone: r.student.parent_phone ?? "",
      school_year: r.class.school_year,
      semester: SEMESTER_LABEL[r.class.semester],
      class_title: r.class.title,
      mode: MODE_LABEL[r.class.mode],
      status: STATUS_LABEL[r.status],
      admin_note: r.admin_note ?? "",
      created_at: dateTimeVN(r.created_at),
      updated_at: dateTimeVN(r.updated_at),
    };
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, action: "upsert", rows: [row] }),
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    // Không làm hỏng việc đăng ký của học sinh.
  }
}
