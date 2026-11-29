# Hướng dẫn đưa website lên Vercel qua GitHub

Hướng dẫn này dành cho người không lập trình, dùng Windows. Chỉ cần làm phần A và B **một lần**. Sau đó, mỗi lần sửa nội dung chỉ cần làm phần C.

---

## A. Đưa dự án lên GitHub (dùng GitHub Desktop)

1. Tạo tài khoản miễn phí tại https://github.com (nếu chưa có).
2. Tải và cài **GitHub Desktop**: https://desktop.github.com. Mở lên và đăng nhập tài khoản GitHub.
3. Trong GitHub Desktop chọn **File → Add local repository…** → chọn thư mục `EBOOK-TOAN-THPT`.
   - Lần đầu, GitHub Desktop sẽ báo *"This directory does not appear to be a Git repository"*. Bấm dòng chữ **create a repository**, giữ nguyên các ô, bấm **Create repository**.
   - Nếu thư mục đã là repository (đã làm bước này trước đó) thì nó được nhận ngay.
4. Bấm nút **Publish repository** (góc trên bên phải).
   - Name: `ebook-toan-thpt`
   - Bỏ dấu tích **Keep this code private** nếu muốn mã nguồn công khai. Để nguyên nếu muốn giữ riêng tư, Vercel vẫn đọc được.
   - Bấm **Publish repository**. Chờ tải lên xong, khoảng 75 MB ảnh trang sách nên có thể mất vài phút.

> File PDF gốc **không** được đưa lên GitHub (đã chặn trong `.gitignore`), vì quá lớn và không cần cho website.

## B. Kết nối GitHub với Vercel

1. Vào https://vercel.com → **Sign Up** → chọn **Continue with GitHub** (gói **Hobby**, miễn phí).
2. Bấm **Add New… → Project**.
3. Trong danh sách repository, tìm `ebook-toan-thpt` → bấm **Import**.
   - Nếu không thấy repository: bấm **Adjust GitHub App Permissions** và cho phép Vercel truy cập repository đó.
4. Màn hình cấu hình: **để nguyên mọi thứ** (Framework Preset sẽ tự là *Next.js*).
   - Không bắt buộc: mở **Environment Variables**, thêm `NEXT_PUBLIC_SITE_URL` = địa chỉ website (ví dụ `https://ebook-toan-thpt.vercel.app`) để sitemap và chia sẻ link hiển thị đúng địa chỉ.
5. Bấm **Deploy**. Chờ khoảng 1–3 phút. Xong, Vercel hiển thị địa chỉ website dạng `https://ebook-toan-thpt.vercel.app`.

### Gắn tên miền riêng (nếu có)

Vercel → Project → **Settings → Domains** → nhập tên miền → làm theo hướng dẫn cấu hình DNS mà Vercel đưa ra.

## C. Cập nhật nội dung sau khi đã deploy

Mỗi lần sửa hoặc thêm nội dung trong thư mục `content/`:

1. (Nên làm) Chạy thử trên máy bằng `npm run dev`, xem lại ở http://localhost:3000.
2. (Nên làm) Chạy `npm run check-content` để chắc chắn không có lỗi.
3. Mở **GitHub Desktop**. Bên trái hiện danh sách file đã thay đổi.
4. Ô **Summary** ở góc dưới trái: ghi ngắn gọn, ví dụ `Thêm Toán 11 chủ đề 01`.
5. Bấm **Commit to main** → rồi bấm **Push origin**.
6. Vercel tự động dựng lại website trong 1–3 phút. Không cần làm gì thêm.

Theo dõi tiến trình: Vercel → Project → tab **Deployments**. Dòng mới nhất có chữ **Ready** là xong.

## D. Khi deploy bị lỗi

1. Vercel → **Deployments** → bấm vào dòng báo **Error** → xem phần **Building**.
2. Lỗi thường gặp:

| Thông báo | Nguyên nhân | Cách sửa |
|---|---|---|
| `metadata.json lỗi cú pháp` | Thiếu dấu phẩy, ngoặc kép trong metadata.json | Mở file, sửa lại đúng mẫu |
| `Could not parse expression with acorn` / lỗi MDX | Dấu `{` `}` hoặc `<` nằm ngoài công thức trong file .mdx | Đưa công thức vào giữa hai dấu `$…$` |
| `KaTeX parse error` | Công thức LaTeX viết sai | Sửa công thức, kiểm tra bằng `npm run check-content` |
| `thiếu ảnh pages/0xx.webp` | Xoá nhầm ảnh trang | Chép lại ảnh hoặc chạy lại công cụ tách PDF |

3. Sửa xong thì Commit + Push lại (phần C).

Muốn quay về phiên bản cũ đang chạy tốt: Vercel → **Deployments** → chọn bản cũ → nút **⋯** → **Promote to Production**.

## E. Bảo mật

- Dự án không dùng mật khẩu, khoá API hay cơ sở dữ liệu, nên không có thông tin nhạy cảm nào trong mã nguồn.
- Nếu sau này cần khoá bí mật, hãy khai báo trong Vercel → **Settings → Environment Variables**. **Không** ghi vào file trong dự án. File `.env*` đã được chặn trong `.gitignore`.
