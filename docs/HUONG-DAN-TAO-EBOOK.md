# Hướng dẫn tạo ebook mới (thêm chủ đề, thêm lớp 11, 12)

Website **tự đọc** thư mục `content/`. Thêm một thư mục chủ đề đúng mẫu là đủ, không phải sửa mã nguồn.

## 1. Quy tắc đặt tên

```
content/lop-<lớp>/chu-de-<số 2 chữ số>-<ten-khong-dau>/
```

Ví dụ: `content/lop-11/chu-de-01-gia-tri-luong-giac-cua-goc-luong-giac/`

Địa chỉ trang ebook được tạo tự động từ metadata:
`/ebook/toan<grade>-chu-de-<topicNumber 2 chữ số>-<slug>`
→ ví dụ `/ebook/toan11-chu-de-01-gia-tri-luong-giac-cua-goc-luong-giac`

## 2. Một chủ đề có những gì

| File | Bắt buộc | Nội dung |
|---|---|---|
| `metadata.json` | Có | Thông tin chủ đề (xem mẫu bên dưới) |
| `pages.json` + `pages/*.webp` | Một trong hai | Bản gốc theo trang: ảnh từng trang + mục lục + chữ để tìm kiếm |
| `noi-dung.mdx`, `bai-tap.mdx`, `loi-giai.mdx` | Một trong hai | Bản văn bản, công thức viết bằng LaTeX |
| `cover.webp` (hoặc .png/.jpg) | Không | Ảnh bìa riêng. Không có thì website tự vẽ bìa |
| `images/` | Không | Hình minh hoạ dùng trong file .mdx |

Một chủ đề có thể có **cả hai** bản. Khi đó trình đọc hiện nút chuyển **Văn bản / Bản gốc**, giống Chủ đề 01 – Mệnh đề.

### Mẫu `metadata.json`

```json
{
  "id": "toan11-chu-de-01",
  "grade": 11,
  "topicNumber": 1,
  "slug": "gia-tri-luong-giac-cua-goc-luong-giac",
  "title": "Giá trị lượng giác của góc lượng giác",
  "description": "Mô tả ngắn hiển thị trên thẻ ebook.",
  "subject": "Toán học",
  "chapter": "Chương 1. Hàm số lượng giác và phương trình lượng giác",
  "type": "chuyen-de",
  "level": ["Cơ bản", "Vận dụng", "Nâng cao"],
  "sections": ["A. KIẾN THỨC CẦN NHỚ", "B. BÀI TẬP TỰ LUẬN"],
  "cover": "",
  "order": 1,
  "status": "published",
  "featured": false,
  "updatedAt": "2026-12-01"
}
```

- `type`: `chuyen-de` (chuyên đề) hoặc `de-on-tap` (đề ôn tập). Dùng cho bộ lọc ở trang lớp.
- `chapter`: các chủ đề liền nhau có cùng tên chương sẽ được gom thành một nhóm.
- `order`: thứ tự hiển thị trong lớp, cũng là thứ tự của nút "chủ đề trước / tiếp theo".
- `status`: `published` là hiện; `draft` là ẩn khỏi website.
- `featured`: `true` để đưa lên mục "Chủ đề nổi bật" ở trang chủ.
- `cover`: tên file ảnh bìa trong thư mục chủ đề, ví dụ `"cover.webp"`.

## 3. Cách nhanh nhất: tách từ file PDF (như đã làm với Toán 10)

Công cụ nằm ở `scripts/pdf-to-ebook/`. Cách này giữ **nguyên vẹn** mọi công thức và hình vẽ vì dùng ảnh trang gốc. Đồng thời công cụ trích chữ để tìm kiếm và tự nhận diện mục lục (A. Kiến thức…, B. Bài tập…, Dạng 1…, Đề số 1…).

1. Cài Python 3 (https://python.org) và Poppler (cung cấp lệnh `pdftotext`).
2. Cài thư viện: `pip install -r scripts/pdf-to-ebook/requirements.txt`
3. Chép `topics-lop-10.json` thành `topics-lop-11.json`, sửa `grade`, `lastPage` và danh sách chủ đề. `startPage` là số trang **trong PDF** nơi chủ đề bắt đầu; xem ở trang Mục lục của sách.
4. Chạy:

   ```
   python scripts/pdf-to-ebook/extract.py "D:\Toán Ebook\Lớp 11\Toán 11.pdf" scripts/pdf-to-ebook/topics-lop-11.json content/lop-11
   ```

5. Chạy `npm run dev` để xem kết quả. Sửa `description` trong từng `metadata.json` nếu muốn. Chạy lại công cụ sẽ **giữ** các chỉnh sửa tay trong metadata.json.

> Bạn cũng có thể đưa file PDF cho Claude và nhờ thực hiện các bước này.

## 4. Viết bản văn bản (MDX + LaTeX)

File `.mdx` là văn bản Markdown có thêm vài khối đặc biệt. Xem mẫu đầy đủ ở `content/lop-10/chu-de-01-menh-de/`.

### Tiêu đề (tạo mục lục tự động)

```
## A. Kiến thức cần nhớ
### 1. Mệnh đề và mệnh đề chứa biến
```

### Công thức

- Trong dòng: `$x^2 + 1 > 0$`, `$\forall x \in \mathbb{R}$`, `$\overline{P}$`, `$\dfrac{1}{x}$`, `$\sqrt{2}$`
- Riêng một dòng: `$$\Delta = b^2 - 4ac$$`

**Quan trọng:** mọi dấu `<`, `>`, `{`, `}` phải nằm **trong** `$…$`. Viết ngoài công thức sẽ gây lỗi build.

### Các khối có sẵn

```mdx
<KienThuc title="Định nghĩa">Nội dung đóng khung xanh</KienThuc>

<ChuY>*Chú ý:* nội dung ghi chú màu vàng</ChuY>

<PhuongPhap>Phương pháp giải của một dạng bài</PhuongPhap>

<Cau so="1" nguon="KNTT 10">
Nội dung câu hỏi…

<LuaChon cot="2">

**A.** Phương án A

**B.** Phương án B

**C.** Phương án C

**D.** Phương án D

</LuaChon>


<LoiGiai>

**Chọn A.** Giải thích ngắn gọn…

</LoiGiai>
</Cau>

<DapAnNhanh title="Đáp án nhanh – Phần C">

| Câu | Đáp án |
|---|---|
| 1 | **A** |

</DapAnNhanh>

<CanKiemTra>Phần chưa đọc rõ từ bản gốc</CanKiemTra>
```

- `<LoiGiai>` đặt **bên trong** `<Cau>`, ngay trước `</Cau>`. Lời giải được ẩn sẵn, người đọc bấm "Xem lời giải" để mở.

- Thuộc tính của khối luôn viết trong ngoặc kép: `so="12"`, `cot="4"` (không viết `so={12}`).
- `cot` là số cột của phương án: `"1"` cho phương án dài, `"2"` mặc định, `"4"` cho phương án rất ngắn.
- Để **dòng trống** trước và sau nội dung bên trong `<LuaChon>`.
- Dùng `<CanKiemTra>` cho chỗ chưa đọc rõ. Không tự đoán nội dung.
- Nếu tự bổ sung lời giải mà tài liệu gốc không có, ghi rõ đó là **lời giải tham khảo** (xem mẫu cuối file `bai-tap.mdx` của Chủ đề 01).

### Hình ảnh

Đặt ảnh vào `images/` trong thư mục chủ đề, rồi chèn:

```
![Hình 1](/content/lop-10/chu-de-01-menh-de/images/hinh-1.webp)
```

## 5. Kiểm tra trước khi đưa lên

```
npm run check-content
```

Lệnh này báo lỗi thiếu trường trong metadata.json, thiếu ảnh, lỗi cú pháp MDX và lỗi công thức KaTeX. Không còn lỗi thì làm theo phần C trong `HUONG-DAN-DEPLOY-VERCEL.md`.
