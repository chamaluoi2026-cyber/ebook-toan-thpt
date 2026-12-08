import type { ClassRow, LoginMethod, Mode, RegStatus, Semester } from "./types";

export const STATUS_LABEL: Record<RegStatus, string> = {
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
  cancelled: "Đã hủy",
};

export const STATUS_STYLE: Record<RegStatus, string> = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300",
  approved: "bg-green-100 text-green-900 dark:bg-green-500/15 dark:text-green-300",
  rejected: "bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-300",
  cancelled: "bg-slate-200 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300",
};

export const SEMESTER_LABEL: Record<Semester, string> = { HK1: "HK1", HK2: "HK2", CA_NAM: "Cả năm" };
export const MODE_LABEL: Record<Mode, string> = { online: "Online", offline: "Offline", hybrid: "Online + Offline" };
/** Màu nhãn hình thức học: Online xanh dương, Offline tím, Kết hợp xanh lá. */
export const MODE_PILL: Record<Mode, string> = {
  online: "bg-blue-100 text-blue-900 dark:bg-blue-500/15 dark:text-blue-200",
  offline: "bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200",
  hybrid: "bg-emerald-100 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200",
};
/** Lớp có học Online (cần link Meet) / có học Offline (cần địa chỉ). */
export const hasOnline = (m: Mode) => m !== "offline";
export const hasOffline = (m: Mode) => m !== "online";
export const LOGIN_LABEL: Record<LoginMethod, string> = { google: "Google", facebook: "Facebook", phone: "SĐT + mật khẩu" };

/** 2..7 = Thứ 2..Thứ 7, 8 = Chủ nhật */
export const DAYS: { value: number; short: string; long: string }[] = [
  { value: 2, short: "T2", long: "Thứ Hai" },
  { value: 3, short: "T3", long: "Thứ Ba" },
  { value: 4, short: "T4", long: "Thứ Tư" },
  { value: 5, short: "T5", long: "Thứ Năm" },
  { value: 6, short: "T6", long: "Thứ Sáu" },
  { value: 7, short: "T7", long: "Thứ Bảy" },
  { value: 8, short: "CN", long: "Chủ Nhật" },
];

export const hhmm = (t: string | null | undefined) => (t ? t.slice(0, 5) : "");

export function scheduleText(c: Pick<ClassRow, "days_of_week" | "start_time" | "end_time">) {
  const days = [...c.days_of_week]
    .sort((a, b) => a - b)
    .map((d) => DAYS.find((x) => x.value === d)?.short ?? "")
    .join(", ");
  return `${days} · ${hhmm(c.start_time)}–${hhmm(c.end_time)}`;
}

/** Ngày dạng 2026-12-04 → 04/12/2026 */
export function dmy(date: string | null | undefined) {
  if (!date) return "";
  const [y, m, d] = date.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** Thời điểm → "04/12 19:30" theo giờ Việt Nam */
export function dateTimeVN(iso: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

/** Thứ của một ngày dạng YYYY-MM-DD theo quy ước 2..8 */
export function dowOf(date: string) {
  const d = new Date(date + "T00:00:00Z").getUTCDay();
  return d === 0 ? 8 : d + 1;
}

export function dayLong(date: string) {
  return DAYS.find((x) => x.value === dowOf(date))?.long ?? "";
}

/** Chuẩn hóa SĐT: bỏ dấu cách/chấm/gạch, +84 → 0. Trả null nếu không hợp lệ. */
export function normalizePhone(input: string | null | undefined): string | null {
  if (!input) return null;
  let p = input.replace(/[\s.\-()]/g, "");
  if (p.startsWith("+84")) p = "0" + p.slice(3);
  else if (p.startsWith("84") && p.length === 11) p = "0" + p.slice(2);
  return /^0\d{9}$/.test(p) ? p : null;
}

/** Email nội bộ của tài khoản đăng nhập bằng SĐT (mục 8.2 đặc tả). */
export const phoneToEmail = (phone: string) => `${phone}@hocsinh.lopthaythe.local`;

/** Năm học hiện tại, ví dụ tháng 12/2026 → "2026-2027", tháng 3/2027 → "2026-2027". */
export function currentSchoolYear(now = new Date()) {
  const y = now.getFullYear();
  return now.getMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}
