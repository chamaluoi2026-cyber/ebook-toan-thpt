# Cơ sở dữ liệu Supabase – Lớp Toán Thầy Thế

Dùng chung cho **web học sinh** (`..\EBOOK-TOAN-THPT`) và **web quản lý** (`..\QUAN-LY-LOP-HOC`).
Đặc tả: https://claude.ai/artifact/4tRpZL85eXif8w8pnqtAjQ (mục 4, 6, 9).

## Cách cài (làm một lần, khoảng 10 phút)

1. Vào https://supabase.com → đăng nhập → **New project**.
   - Tên: `lop-toan-thay-the`. Region: **Southeast Asia (Singapore)**.
   - Đặt mật khẩu database thật mạnh và **cất riêng**, không ghi vào thư mục này.
2. Trong dự án vừa tạo: menu trái **SQL Editor** → **New query**.
3. Mở file `001_khoi_tao.sql` bằng Notepad → chọn hết (Ctrl+A) → copy → dán vào SQL Editor → bấm **Run**.
   Thấy chữ *Success. No rows returned* là xong.
4. **Authentication → Sign In / Providers**:
   - **Email**: bật; **tắt "Confirm email"** (tài khoản SĐT dùng email nội bộ, không có hộp thư thật).
   - **Google**, **Facebook**: bật khi đã có khóa (xem hướng dẫn riêng trong `..\BAN-GIAO`).
5. **Project Settings → API**: lấy `Project URL`, `anon public key` (cho cả 2 web) và `service_role key` (chỉ cho web quản lý). Khai báo trên Vercel, **không** dán vào mã nguồn.

## Tạo tài khoản admin cho thầy

Thầy đăng ký trên web học sinh như một học sinh bình thường, sau đó vào **SQL Editor** chạy (thay số điện thoại):

```sql
update public.profiles set role = 'admin' where phone = '09xxxxxxxx';
```

## Có gì trong cơ sở dữ liệu

| Bảng / hàm | Dùng để |
| --- | --- |
| `profiles` | Hồ sơ học sinh và thầy. Tự tạo khi có tài khoản mới. |
| `classes` | Ca học. Ai cũng xem được. |
| `class_private` | Link Meet, link nhóm Zalo, địa chỉ phòng. Chỉ học sinh **đã được duyệt** mới đọc được. |
| `class_sessions` | Từng buổi học: ngày, số buổi, link record, tài liệu, học bù, nghỉ. Chỉ học sinh đã duyệt mới đọc được. |
| `registrations` | Đơn đăng ký. Học sinh chỉ thấy đơn của mình. |
| view `class_seats` | Số chỗ đã dùng / còn lại của từng lớp (cho trang công khai). |
| hàm `register_for_class(class_id, note)` | Học sinh đăng ký lớp. Kiểm tra đủ mọi quy tắc ở mục 6.2. |
| hàm `cancel_my_registration(id)` | Học sinh tự hủy đơn đang chờ duyệt. |

## Mã lỗi của hàm đăng ký → câu hiển thị cho học sinh

| Mã lỗi | Câu tiếng Việt |
| --- | --- |
| `NOT_LOGGED_IN` | (chuyển sang trang đăng nhập) |
| `PROFILE_INCOMPLETE` | Em cần hoàn tất hồ sơ (số điện thoại) trước khi đăng ký. |
| `CLASS_NOT_FOUND` | Không tìm thấy lớp này. |
| `CLASS_CLOSED` | Lớp này đã ngừng nhận đăng ký. |
| `CLASS_FULL` | Đã đủ sĩ số – vui lòng chọn lớp khác. |
| `ALREADY_REGISTERED` | Em đã đăng ký lớp này rồi. |
| `TOO_MANY_PENDING` | Em đang có 3 đơn chờ duyệt, vui lòng đợi thầy duyệt hoặc hủy bớt. |
| `TIME_CONFLICT:<tên lớp>` | Lớp này trùng giờ với lớp <tên lớp> em đã đăng ký. |
| `CANNOT_CANCEL` (hàm hủy) | Đơn này không còn hủy được. |

## Đã kiểm tra (03/12/2026)

Chạy trên PostgreSQL 16 với các tình huống: tạo hồ sơ tự động theo 3 cách đăng nhập; học sinh không tự đổi được quyền admin và SĐT; chặn đăng ký khi thiếu SĐT, lớp đóng, hết chỗ, đăng ký trùng, quá 3 đơn chờ, trùng giờ; hai người bấm cùng lúc vào chỗ cuối chỉ một người được; hủy đơn trả lại chỗ; học sinh chưa duyệt không đọc được link, duyệt xong thì đọc được; khách chỉ xem được lớp và số chỗ.

## Quy ước khi sửa cơ sở dữ liệu về sau

Không sửa file `001`. Thay đổi mới viết thành file tiếp theo (`002_...sql`, `003_...sql`) và chạy lần lượt.
