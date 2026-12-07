import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: `Cách ${SITE.name} thu thập, sử dụng và xóa thông tin của học sinh.`,
};

// Facebook và Google yêu cầu web có trang này (kèm hướng dẫn xóa dữ liệu) để bật đăng nhập.
// Số liên hệ lấy từ web quản lý → Cài đặt trang (Zalo, nếu trống thì Số điện thoại).
export default async function PrivacyPage() {
  const s = await getSiteSettings();
  const CONTACT = s.zalo || s.phone || "thầy qua thông tin ở chân trang";
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Chính sách bảo mật</h1>
      <p className="mt-2 text-sm text-soft">Áp dụng cho website {s.site_name}.</p>

      <div className="mt-8 space-y-6 leading-relaxed">
        <section>
          <h2 className="text-xl font-semibold">1. Thông tin chúng tôi thu thập</h2>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            <li>Khi em đăng ký tài khoản: họ tên, số điện thoại/Zalo, khối lớp; có thể thêm trường đang học và số điện thoại phụ huynh.</li>
            <li>Khi em đăng nhập bằng Google hoặc Facebook: tên, địa chỉ email và ảnh đại diện mà dịch vụ đó cung cấp. Chúng tôi không nhận mật khẩu Google/Facebook của em.</li>
            <li>Khi em đăng ký lớp: lớp đã chọn, ghi chú của em và trạng thái duyệt.</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-semibold">2. Mục đích sử dụng</h2>
          <p className="mt-2">Thông tin chỉ dùng để xếp lớp, liên hệ với học sinh và phụ huynh về việc học, và hiển thị lịch học, link vào lớp cho đúng học sinh. Chúng tôi không bán hay chia sẻ thông tin cho bên thứ ba vì mục đích quảng cáo.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold">3. Lưu trữ và bảo vệ</h2>
          <p className="mt-2">Dữ liệu được lưu trên Supabase (cơ sở dữ liệu có phân quyền) và bản sao danh sách đăng ký trên Google Sheets chỉ giáo viên xem được. Mỗi học sinh chỉ xem được thông tin của chính mình.</p>
        </section>
        <section id="xoa-du-lieu">
          <h2 className="text-xl font-semibold">4. Hướng dẫn xóa dữ liệu</h2>
          <p className="mt-2">Em (hoặc phụ huynh) muốn xóa tài khoản và toàn bộ thông tin: nhắn Zalo {CONTACT}, ghi rõ họ tên và số điện thoại đã đăng ký. Chúng tôi xóa trong vòng 7 ngày và báo lại khi xong.</p>
          <p className="mt-2">Nếu em đăng nhập bằng Facebook, em cũng có thể gỡ quyền của ứng dụng trong Facebook: Cài đặt → Ứng dụng và trang web → chọn ứng dụng của lớp → Gỡ.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold">5. Liên hệ</h2>
          <p className="mt-2">Mọi câu hỏi về thông tin cá nhân: {CONTACT}{s.email ? ` hoặc email ${s.email}` : ""}.</p>
        </section>
      </div>
    </article>
  );
}
