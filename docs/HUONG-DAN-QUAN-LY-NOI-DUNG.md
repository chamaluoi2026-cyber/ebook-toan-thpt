# Hướng dẫn quản lý nội dung

Mọi nội dung nằm trong thư mục `content/`. Giao diện (thư mục `app/`, `components/`) không cần đụng tới khi thêm hay sửa nội dung.

## Các việc thường làm

| Muốn… | Sửa ở đâu |
|---|---|
| Đổi tên / mô tả một chủ đề | `title`, `description` trong `metadata.json` của chủ đề đó |
| Ẩn một chủ đề | `"status": "draft"` trong `metadata.json` |
| Đưa chủ đề lên mục "Nổi bật" ở trang chủ | `"featured": true` |
| Đổi thứ tự chủ đề | `order` (số nhỏ đứng trước) |
| Đổi tên chương / gom nhóm | `chapter` |
| Đặt ảnh bìa riêng | Chép ảnh vào thư mục chủ đề (vd `cover.webp`, tỉ lệ 3:4) và ghi `"cover": "cover.webp"` |
| Đổi mô tả lớp 10/11/12 | `content/grades.json` |
| Đưa chủ đề lên đầu "Mới cập nhật" | Sửa `updatedAt` thành ngày mới nhất (dạng `2026-12-01`) |
| Sửa mục lục của bản gốc | Phần `outline` trong `pages.json` (mỗi mục có `title`, `level` 1 hoặc 2, `page`) |
| Sửa một trang ảnh bị lỗi | Thay file `pages/0xx.webp` tương ứng (giữ nguyên tên) |
| Sửa câu chữ ở bản văn bản | File `.mdx` của chủ đề |
| Đổi tên website | `lib/site.ts` |

Sau mỗi lần sửa: chạy `npm run check-content`, rồi Commit + Push bằng GitHub Desktop. Website tự cập nhật.

## Tình trạng nội dung Toán 10 hiện tại

- **36 chủ đề** tách từ `Toán 10.pdf` (914 trang; bỏ 3 trang bìa/mục lục còn 911 trang). Mỗi chủ đề có bản gốc theo trang, mục lục tự nhận diện và tìm kiếm toàn văn.
- **Chủ đề 01 – Mệnh đề** có thêm bản văn bản đầy đủ: 178 câu (34 tự luận, 80 trắc nghiệm, 22 đúng/sai, 38 trả lời ngắn, 4 nâng cao). Đã đối chiếu từng trang với bản gốc.
- Tài liệu gốc không có đáp án. Chủ đề 01 đã được bổ sung **lời giải tham khảo cho cả 178 câu**, biên soạn theo chương trình Toán 10 (GDPT 2018) và đối chiếu với file EPUB mẫu. Lời giải nằm ngay dưới mỗi câu (nút "Xem lời giải"), kèm bảng đáp án nhanh cuối các phần C, D, E. Trên thanh công cụ có nút "Hiện lời giải" để mở/đóng tất cả cùng lúc.
- Những câu đề có thể in nhầm hoặc có nhiều cách hiểu đều được đánh dấu đỏ "Cần kiểm tra": C8, C66 (đề có hai phương án đúng) và D2a.

## Lưu ý về chữ tìm kiếm của bản gốc

Chữ dùng để tìm kiếm được trích tự động từ PDF. Phần chữ thường chính xác, nhưng **công thức có thể bị mất ký hiệu** (ví dụ chỉ số mũ, căn, ký hiệu tập hợp ℝ, ℕ). Điều này chỉ ảnh hưởng tới việc tìm kiếm. Nội dung người đọc nhìn thấy là ảnh trang gốc nên luôn đúng.

## Mật khẩu xem lời giải

Lời giải của mỗi chủ đề được khoá bằng một mật khẩu riêng. Học sinh mở tab **Lời giải**, nhập mật khẩu của chủ đề đó thì mới thấy lời giải và bảng đáp án. Mật khẩu đúng được nhớ trên máy cho lần sau.

- Lời giải **không** nằm trong trang web công khai. Máy chủ (Vercel) chỉ gửi lời giải về sau khi kiểm tra đúng mật khẩu.
- File `lib/khoa-loi-giai.json` chỉ chứa mã băm của mật khẩu, không chứa mật khẩu gốc, nên đưa lên GitHub vẫn an toàn.
- Mật khẩu không phân biệt chữ hoa/thường, gõ có hay không có dấu gạch đều được.
- **Thêm chủ đề mới** (ví dụ Lớp 11): chạy `node scripts/tao-mat-khau.mjs`. Lệnh chỉ tạo mật khẩu cho chủ đề chưa có, giữ nguyên mật khẩu cũ, in mật khẩu mới ra màn hình và ghi vào `.work/mat-khau-moi.csv`. Cất giữ mật khẩu này, sau đó đưa thay đổi lên GitHub.
- **Đổi mật khẩu một chủ đề**: `node scripts/tao-mat-khau.mjs --doi <đường-dẫn-chủ-đề>`, ví dụ `--doi toan10-chu-de-05-he-bat-phuong-trinh-bac-nhat-hai-an`.
- Chủ đề có lời giải nhưng chưa có mật khẩu thì lời giải luôn bị khoá (không ai mở được) cho đến khi tạo mật khẩu.
