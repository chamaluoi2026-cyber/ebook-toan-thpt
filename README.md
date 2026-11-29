# Ebook Toán THPT

Website đọc ebook Toán 10 – 11 – 12 theo từng chủ đề. Chạy bằng Next.js và đưa lên Vercel qua GitHub.

- **Lớp 10:** đã có 36 chủ đề (911 trang), tách từ file `Toán 10.pdf`.
- **Chủ đề 01 – Mệnh đề:** ngoài bản gốc theo trang còn có **bản văn bản** (công thức hiển thị bằng KaTeX, tìm kiếm được từng câu).
- **Lớp 11, 12:** đã có sẵn khung. Thêm thư mục chủ đề vào `content/lop-11`, `content/lop-12` là website tự hiện.

## Chạy thử trên máy (Windows)

1. Cài **Node.js** bản LTS từ https://nodejs.org (bấm Next đến hết).
2. Mở thư mục dự án, bấm chuột phải vào chỗ trống → **Open in Terminal**.
3. Gõ lần lượt:

   ```
   npm install
   npm run dev
   ```

4. Mở trình duyệt vào http://localhost:3000

Muốn dừng: bấm `Ctrl + C` trong cửa sổ Terminal.

## Cấu trúc thư mục

```
EBOOK-TOAN-THPT/
├── app/                    Các trang website (Next.js App Router)
│   ├── page.tsx            Trang chủ
│   ├── lop/[grade]/        Trang lớp: /lop/10, /lop/11, /lop/12
│   ├── ebook/[slug]/       Trang đọc ebook: /ebook/toan10-chu-de-01-menh-de
│   └── search/             Trang tìm kiếm
├── components/             Giao diện (layout, navigation, ebook, reader)
├── content/                ★ NỘI DUNG — chỉ cần sửa ở đây
│   ├── grades.json         Tên và mô tả từng lớp
│   ├── lop-10/
│   │   ├── chu-de-01-menh-de/
│   │   │   ├── metadata.json   Thông tin chủ đề
│   │   │   ├── pages.json      Mục lục + chữ từng trang (để tìm kiếm)
│   │   │   ├── pages/          Ảnh từng trang sách gốc (001.webp …)
│   │   │   ├── noi-dung.mdx    Bản văn bản: kiến thức (không bắt buộc)
│   │   │   └── bai-tap.mdx     Bản văn bản: bài tập (không bắt buộc)
│   │   └── chu-de-02-…/
│   ├── lop-11/
│   └── lop-12/
├── lib/                    Đọc nội dung, tìm kiếm, MDX
├── types/                  Kiểu dữ liệu TypeScript
├── scripts/
│   ├── sync-content.mjs    Chép ảnh sang public/ và tạo chỉ mục tìm kiếm (tự chạy)
│   ├── check-content.mjs   Kiểm tra nội dung trước khi đưa lên
│   └── pdf-to-ebook/       Công cụ tách PDF thành ebook (dùng cho lớp 11, 12)
└── docs/                   Hướng dẫn chi tiết
```

## Tài liệu hướng dẫn

| Việc cần làm | Đọc file |
|---|---|
| Đưa website lên Internet (GitHub + Vercel) | [docs/HUONG-DAN-DEPLOY-VERCEL.md](docs/HUONG-DAN-DEPLOY-VERCEL.md) |
| Thêm ebook mới, thêm lớp 11, 12 | [docs/HUONG-DAN-TAO-EBOOK.md](docs/HUONG-DAN-TAO-EBOOK.md) |
| Sửa tên, mô tả, ẩn/hiện, ảnh bìa | [docs/HUONG-DAN-QUAN-LY-NOI-DUNG.md](docs/HUONG-DAN-QUAN-LY-NOI-DUNG.md) |
| Vì sao làm theo cách này | [docs/QUYET-DINH-KY-THUAT.md](docs/QUYET-DINH-KY-THUAT.md) |

## Các lệnh

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy thử trên máy, tự cập nhật khi sửa file |
| `npm run build` | Dựng bản chính thức (Vercel chạy lệnh này) |
| `npm run check-content` | Kiểm tra metadata, ảnh, cú pháp MDX và công thức |
| `npm run lint` | Kiểm tra lỗi TypeScript |

## Công nghệ

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · MDX (next-mdx-remote) · KaTeX · Lucide Icons · Vercel.
Không dùng cơ sở dữ liệu. Toàn bộ trang được dựng tĩnh lúc build nên tải nhanh và miễn phí trên gói Hobby của Vercel.
