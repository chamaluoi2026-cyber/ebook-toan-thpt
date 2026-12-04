/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD. */
export function todayVN() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());
}

export function addDays(date: string, n: number) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Thứ Hai của tuần chứa ngày đó. */
export function mondayOf(date: string) {
  const dow = new Date(date + "T00:00:00Z").getUTCDay(); // 0 = CN
  return addDays(date, -((dow + 6) % 7));
}

/** 2026-12-04 → "04-12" (giống bảng lịch học trên Google Sheets). */
export const ddmm = (date: string) => `${date.slice(8, 10)}-${date.slice(5, 7)}`;
