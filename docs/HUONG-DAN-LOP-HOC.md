# Phần lớp học trên web học sinh (nhánh `lop-hoc`)

Đặc tả đầy đủ: https://claude.ai/artifact/4tRpZL85eXif8w8pnqtAjQ (mục 7, 8.1–8.4).
Cơ sở dữ liệu: `D:\Toán Ebook\SUPABASE\` (chạy `001_khoi_tao.sql` trước).

## Thêm mới

| Đường dẫn | Nội dung |
| --- | --- |
| `/dang-nhap` | Đăng nhập / Đăng ký: Google, Facebook, hoặc SĐT + mật khẩu (SĐT đổi ngầm thành email `0912345678@hocsinh.lopthaythe.local`). |
| `/auth/callback` | Google/Facebook chuyển về; chưa có SĐT thì sang Hoàn tất hồ sơ. |
| `/hoan-tat-ho-so` | Bắt buộc nhập SĐT (lần đầu đăng nhập bằng Google/Facebook). |
| `/lich-hoc` | Danh sách ca học + đăng ký; Lịch học của em: khối Vào lớp (Meet cố định, nhóm Zalo), bảng tuần như Google Sheets (record, slide, học bù, nghỉ), đơn chờ duyệt + hủy đơn. |
| `/tai-khoan` | Sửa hồ sơ, đổi mật khẩu (tài khoản SĐT), đăng xuất. |
| `/chinh-sach-bao-mat` | Bắt buộc để bật đăng nhập Facebook/Google. **Thay `[SĐT/Zalo của thầy]` trước khi đưa lên.** |

Sửa: thanh menu (thêm Lịch học, nút Đăng nhập / tên học sinh), menu điện thoại, chân trang, trang chủ (nút Đăng ký ca học, khối Ca học đang mở), tên web thành “Lớp Toán Thầy Thế”, robots.txt.

Các trang Ebook (`/lop`, `/ebook`, `/search`) **không đổi** và vẫn là trang tĩnh. `middleware.ts` chỉ chạy trên các trang lớp học/tài khoản.
Chưa khai báo Supabase thì web vẫn chạy: nút tài khoản và khối Ca học đang mở tự ẩn.

## Biến môi trường (Vercel)

Xem `.env.example`. Web học sinh **không** dùng `SUPABASE_SERVICE_ROLE_KEY`.

## Đưa lên

1. Cài Supabase + khai báo biến môi trường trên Vercel (cả Preview và Production).
2. Supabase → Authentication → URL Configuration: Site URL = tên miền web học sinh; Redirect URLs thêm `https://<tên-miền>/auth/callback` và địa chỉ Preview của Vercel.
3. Mở bản Preview của nhánh `lop-hoc` trên Vercel, chạy danh sách kiểm tra ở mục 11 đặc tả.
4. Ổn thì gộp `lop-hoc` vào `main` (GitHub Actions tự đưa lên).
