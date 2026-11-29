# Các quyết định kỹ thuật

## 1. Hai dạng nội dung: "Bản gốc theo trang" và "Bản văn bản"

**Bối cảnh.** File `Toán 10.pdf` (914 trang) được xuất từ Word có công thức MathType. Công thức là các ký tự đặt rời rạc theo toạ độ và dùng font Symbol riêng. Khi trích chữ tự động, chỉ số mũ bị dính vào số (`x2` thay vì $x^2$), dấu căn và gạch trên bị mất, ký hiệu ℝ ℕ ℤ ℚ biến mất. Tự động chuyển 914 trang sang LaTeX vì vậy sẽ sai nghĩa toán học ở rất nhiều chỗ.

**Quyết định.**

- Toàn bộ 36 chủ đề được đưa lên dưới dạng **ảnh từng trang** (WebP 130 dpi, khoảng 80 KB/trang). Công thức và hình vẽ hiển thị chính xác 100%, đọc tốt trên điện thoại (có phóng to và cuộn ngang). Chữ trích từ PDF chỉ dùng cho **tìm kiếm** và để **tự sinh mục lục**.
- Chủ đề 01 – Mệnh đề được chuyển **thủ công** sang MDX + LaTeX, đối chiếu từng trang. Đây là mẫu cho bản văn bản. Các chủ đề khác có thể chuyển dần theo cùng định dạng mà không phải sửa giao diện.

## 2. Nội dung tách khỏi giao diện (content-driven)

- `lib/content.ts` quét `content/lop-*/*/metadata.json` lúc build, nên thêm thư mục là có trang mới.
- URL tạo từ metadata: `/ebook/toan{grade}-chu-de-{NN}-{slug}`.
- Ảnh nằm cùng thư mục chủ đề (`content/.../pages/`). Script `scripts/sync-content.mjs` tự chép sang `public/content/` trước `dev`/`build`. Thư mục `public/content/` không đưa lên Git.

## 3. Dựng tĩnh toàn bộ (SSG)

Mọi trang (`/`, `/lop/*`, `/ebook/*`, `/search`) được dựng sẵn lúc build (`generateStaticParams`, `dynamicParams = false`). Không cần máy chủ hay cơ sở dữ liệu. Vercel gói Hobby là đủ. `outputFileTracingExcludes` loại ảnh trang khỏi serverless function.

## 4. Tìm kiếm không cần máy chủ

- Tìm trong một ebook: trình đọc chỉ tải `text.json` của ebook đó khi người dùng mở ô tìm kiếm.
- Tìm toàn trang: `public/search-index.json` được tạo lúc build và tải khi vào trang `/search`.
- Tìm được cả khi gõ không dấu (bỏ dấu tiếng Việt, đổi đ → d trước khi so khớp).

## 5. Công thức toán

- KaTeX (qua `remark-math` + `rehype-katex`), xuất HTML + MathML.
- Phiên bản `katex` trong package.json phải **trùng** phiên bản mà `rehype-katex` dùng (hiện là 0.16.x). Lệch phiên bản sẽ khiến CSS không khớp và gạch trên, dấu ≠ hiển thị sai.
- Công thức dạng khối được cuộn ngang trên màn hình hẹp, không tràn khung.

## 6. MDX an toàn

`next-mdx-remote` v6 chặn biểu thức JavaScript trong MDX. Thuộc tính của các khối (`<Cau so="1">`) vì vậy luôn là chuỗi.

## 7. Giao diện

- Next.js 15 App Router, Tailwind CSS 4, Lucide Icons.
- Font Be Vietnam Pro (giao diện) và Noto Serif (bài đọc) tự host qua `@fontsource`, không phụ thuộc Google Fonts lúc build.
- Không cài cả bộ shadcn/ui. Các nút và khối được viết gọn bằng Tailwind để giảm phụ thuộc. Nếu sau này cần thêm thành phần phức tạp (hộp thoại, menu…), có thể thêm shadcn/ui từng phần.
- Bìa ebook tự vẽ bằng SVG theo màu chương. Không dùng ảnh bìa của tài liệu gốc.
- Chế độ tối: ảnh trang được đảo màu (có thể tắt), lưu lựa chọn trong trình duyệt.
- Trình đọc ghi nhớ trang đang đọc dở và cỡ chữ/độ phóng to.
