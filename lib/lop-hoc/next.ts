/** Chỉ cho chuyển về đường dẫn nội bộ (tránh link lạ đưa sang web khác). */
export function safeNext(next: string | null | undefined, fallback = "/lich-hoc") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  return next;
}
