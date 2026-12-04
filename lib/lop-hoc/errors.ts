/** Đổi mã lỗi của hàm register_for_class (xem SUPABASE/README.md) sang câu tiếng Việt. */
export function registerErrorMessage(raw: string): string {
  if (raw.startsWith("TIME_CONFLICT:")) {
    return `Lớp này trùng giờ với lớp ${raw.slice("TIME_CONFLICT:".length)} em đã đăng ký.`;
  }
  const map: Record<string, string> = {
    NOT_LOGGED_IN: "Em cần đăng nhập trước khi đăng ký.",
    PROFILE_INCOMPLETE: "Em cần hoàn tất hồ sơ (số điện thoại) trước khi đăng ký.",
    CLASS_NOT_FOUND: "Không tìm thấy lớp này.",
    CLASS_CLOSED: "Lớp này đã ngừng nhận đăng ký.",
    CLASS_FULL: "Đã đủ sĩ số – vui lòng chọn lớp khác.",
    ALREADY_REGISTERED: "Em đã đăng ký lớp này rồi.",
    TOO_MANY_PENDING: "Em đang có 3 đơn chờ duyệt, vui lòng đợi thầy duyệt hoặc hủy bớt.",
    CANNOT_CANCEL: "Đơn này không còn hủy được.",
  };
  const key = Object.keys(map).find((k) => raw.includes(k));
  return key ? map[key] : "Đăng ký chưa thành công, em thử lại sau nhé.";
}
