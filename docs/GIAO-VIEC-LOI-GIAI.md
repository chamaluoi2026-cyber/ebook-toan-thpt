# Giao việc: viết lời giải Toán 10, chủ đề 06 → 36

Tài liệu này dành cho AI agent (Antigravity, Claude Code, Cursor...) làm tiếp phần lời giải.
Đọc hết trước khi bắt đầu. Chủ đề 01–05 đã xong; **làm từng chủ đề một, xong chủ đề nào kiểm tra và báo cáo chủ đề đó.**

## 1. Mục tiêu

Mỗi chủ đề `content/lop-10/chu-de-NN-<slug>/` đã có ảnh trang đề gốc (`pages.json` + ảnh).
Việc cần làm: tạo file **`loi-giai.mdx`** trong thư mục đó, giải **mọi câu** của chủ đề theo chương trình Toán 10 (GDPT 2018, các bộ KNTT – CTST – CD).

Không sửa mã nguồn website, không sửa `pages.json`, không sửa ảnh. Chỉ tạo/sửa `loi-giai.mdx` và file nháp trong `.work/`.

## 2. Chuẩn bị (một lần)

```powershell
cd "D:\Toán Ebook\EBOOK-TOAN-THPT"
pip install -r scripts/pdf-to-ebook/requirements.txt
npm install
```

File PDF gốc mặc định ở `D:\Toán Ebook\Lớp 10\Toán 10.pdf`. Nếu ở chỗ khác: `$env:TOAN10_PDF="đường\dẫn\Toán 10.pdf"`.

## 3. Quy trình cho mỗi chủ đề N

1. **Xuất đề:** `python scripts/loi-giai/prep.py N` → ảnh `.work/tNN/01.png, 02.png...` và văn bản `.work/tNN/text.txt`.
   - Văn bản trích xuất hay vỡ công thức (phân số, hệ, căn). **Luôn đối chiếu với ảnh trang** trước khi giải.
   - Câu có hình vẽ/đồ thị/bảng: phóng to bằng `python scripts/loi-giai/zoom.py N <trang> "Câu 14." [cao] [dpi]` → `.work/zoom.png`.
2. **Xem cấu trúc** trong `content/lop-10/chu-de-NN-*/pages.json` (mục `outline`): các phần A (lý thuyết), B (tự luận), C (trắc nghiệm), D (đúng/sai), E (trả lời ngắn), F (nâng cao) và trang bắt đầu.
3. **Viết lời giải** vào `.work/solNN/` theo định dạng ở mục 4.
4. **Ghép và kiểm tra:** `python scripts/loi-giai/build.py N` (sinh `loi-giai.mdx` + kiểm tra MDX).
5. **Soát lỗi tự động:** `python scripts/loi-giai/kiem-tra.py N` phải in `OK` (không còn lỗi số câu, lỗi bảng đáp án, mâu thuẫn hay dấu vết nháp).
6. **Build:** `npm run build` phải thành công, không có cảnh báo KaTeX.
7. **Tự kiểm tra lại** (mục 6), rồi báo cáo: số câu mỗi phần, các câu đánh dấu cần kiểm tra.

## 4. Định dạng file nháp (`.work/solNN/`)

Mỗi dòng một câu, các trường cách nhau bởi `|`. `;;` = xuống đoạn. Công thức viết LaTeX trong `$...$`.
Xem mẫu đầy đủ trong `scripts/loi-giai/mau-chu-de-05/`.

| File | Phần | Dòng |
|---|---|---|
| `B.txt` | Tự luận | `số câu|lời giải` |
| `C.txt` | Trắc nghiệm 4 lựa chọn | `số câu|A/B/C/D|giải thích ngắn` |
| `D.txt` | Đúng/Sai | `số câu|Đ S Đ S|**a) Đúng**: ...;;**b) Sai**: ...;;...` |
| `E.txt` | Trả lời ngắn | `số câu|đáp số|lời giải` |
| `F.txt` | Nâng cao (tự luận) | `số câu|lời giải` |

Ví dụ:
```
3|C|$1 + 4 = 5 > 3$.
1|Đ Đ Đ S|**a) Đúng**.;;**b) Đúng**.;;**c) Đúng**: $0 \ge 0$.;;**d) Sai**: $3 + 1 = 4 > 3$.
5|22|$m - 3 > 0 \Rightarrow m > 3$; $2m - 50 \le 0 \Rightarrow m \le 25$. Có 22 giá trị.
```

Bỏ file của phần nào chủ đề không có. Có thể dùng `B.mdx`/`F.mdx` viết sẵn MDX thay cho `.txt` nếu lời giải dài.

**Chủ đề dạng "Đề ôn tập"** (06, 09, 15, 19, 22, 25, 29, 33, 36) gồm nhiều đề, mỗi đề có Phần 1/2/3: không dùng `build.py`, mà viết script Python theo mẫu `scripts/loi-giai/mau-de-on-tap-chu-de-03.py` (dùng các hàm `mcq`, `ds`, `tln`, `essay`, `debai` trong `solfmt.py`), chạy:
`python .work/makeNN.py content/lop-10/chu-de-NN-<slug>/loi-giai.mdx` rồi `node scripts/check-mdx.mjs <file>`.

## 5. Quy tắc nội dung (bắt buộc)

- Giải **đúng thứ tự, đủ mọi câu**; số câu khớp với đề. Không bỏ câu, không gộp câu.
- Lời giải ngắn gọn kiểu sách giáo khoa Việt Nam: nêu bước chính, phép tính then chốt, kết luận. Tiếng Việt có dấu, dùng dấu phẩy thập phân `2{,}5` trong công thức.
- Trắc nghiệm: chỉ rõ vì sao đáp án đúng (thay số, tính toán, loại trừ).
- Đúng/Sai: mỗi ý a–d đều có lý do.
- Bài toán tối ưu/hình vẽ: nêu hệ điều kiện, các đỉnh/điểm then chốt, giá trị tại từng điểm.
- **Tự tính lại mọi kết quả** (có thể chạy Python, ví dụ `scripts/loi-giai/lp.py` cho quy hoạch tuyến tính). Không đoán đáp án.
- Đề sai, thiếu dữ kiện, có 2 đáp án đúng, hoặc hình không đọc rõ: **không đoán**. Vẫn trình bày cách giải hợp lý nhất và thêm `<CanKiemTra>giải thích vấn đề</CanKiemTra>` ngay trong lời giải câu đó.
- **Đọc đề từ ảnh trang, không chỉ từ `text.txt`.** Văn bản trích xuất hay mất dấu căn, phân số, hàm nhiều nhánh, số mũ (đã gặp lỗi đọc $x - 4$ thành $\sqrt{x} - 4$, $\sqrt2 x$ thành $2x$, giải nhầm sang bài khác). Trước khi giải, chép lại đề từ ảnh.
- **Lời giải là bản sạch, không phải nháp.** Cấm các câu kiểu "? Không:", "Khoan:", "Tính lại:", "Kiểm tra lại:", "— chọn **B**!", "tạm chọn", ghi một ý vừa Đúng vừa Sai. Nháp làm ở ngoài; trong file chỉ ghi lời giải cuối cùng, một kết luận duy nhất.
- Dòng đầu (**Chọn X.** / **Đáp số: ...** / **a) Đúng**...) phải khớp với phép tính bên dưới và với bảng Đáp án nhanh.
- Quy ước: $\mathbb{N} = \{0; 1; 2; \ldots\}$, $\mathbb{N}^* = \{1; 2; \ldots\}$.

### Lưu ý cú pháp MDX/KaTeX
- Không dùng `{`, `}`, `<`, `>` trần ngoài công thức (MDX hiểu là JSX). Trong công thức thì thoải mái.
- Không viết chữ có dấu tiếng Việt trong chế độ toán (ví dụ `$Đ$` sẽ lỗi KaTeX) — dùng `$\text{...}$` hoặc để ngoài `$`.
- Hệ phương trình: `$\begin{cases} x + y = 1 \\ x - y = 3 \end{cases}$`.
- Thuộc tính component luôn là chuỗi: `<Cau so="1">`, không `so={1}`.

## 6. Tự kiểm tra trước khi báo xong

- [ ] Số câu từng phần trong `loi-giai.mdx` khớp với đề (đếm trong `text.txt` / ảnh).
- [ ] Bảng "Đáp án nhanh" khớp lời giải từng câu.
- [ ] Đã tính lại các câu số liệu; câu hình vẽ đã phóng to xem kỹ.
- [ ] `python scripts/loi-giai/kiem-tra.py N` in OK.
- [ ] `npm run build` thành công.
- [ ] Liệt kê các câu `<CanKiemTra>` trong báo cáo.

## 7. Thứ tự và tiến độ

Làm lần lượt 06 → 36. Sau mỗi chủ đề, cập nhật bảng dưới đây (đổi ⏳ thành ✅ và ghi số câu).

| Chủ đề | Trang PDF | Trạng thái |
|---|---|---|
| 06 Đề ôn tập chương Hệ BPT | 142–158 | ✅ (2 đề: 44 câu) |
| 07 Giá trị lượng giác góc 0°–180° | 159–173 | ✅ (B:24, C:31, D:10, E:21) |
| 08 Hệ thức lượng trong tam giác | 174–212 | ✅ (B:60, C:69, D:31, E:58, F:43) |
| 09 Đề ôn tập chương Hệ thức lượng | 213–222 | ✅ (2 đề: 44 câu) |
| 10 Khái niệm vectơ | 223–244 | ✅ (B:30, C:62, D:22, E:35) |
| 11 Tổng, hiệu hai vectơ | 245–274 | ✅ (B:40, C:71, D:32, E:54, F:26) |
| 12 Tích một số với một vectơ | 275–311 | ✅ (B:36, C:72, D:27, E:41, F:66) |
| 13 Tích vô hướng | 312–341 | ✅ (B:34, C:67, D:19, E:40, F:61) |
| 14 Tọa độ vectơ | 342–377 | ✅ (B:95, C:85, D:32, E:51, F:9) |
| 15 Đề ôn tập chương Vectơ | 378–386 | ✅ (2 đề: 44 câu) |
| 16 Sai số | 387–410 | ✅ (B:35, C:79, D:23, E:34) |
| 17 Số đặc trưng đo xu thế trung tâm | 411–451 | ✅ (B:44, C:90, D:29, E:38) |
| 18 Số đặc trưng đo độ phân tán | 452–480 | ✅ (B:30, C:69, D:24, E:34) |
| 19 Đề ôn tập chương Thống kê | 481–489 | ✅ (2 đề: 44 câu) |
| 20 Hàm số và đồ thị | 490–520 | ✅ (B:36, C:72, D:24, E:37) |
| 21 Hàm số bậc hai | 521–554 | ✅ (B:37, C:60, D:32, E:52) |
| 22 Đề ôn tập chương Hàm số bậc hai | 555–562 | ✅ (2 đề: 44 câu) |
| 23 Dấu tam thức bậc hai, BPT bậc hai | 563–607 | ✅ (B:48, C:104, D:40, E:70) |
| 24 PT quy về PT bậc hai | 608–631 | ✅ (B:16, C:60, D:22, E:30, F:22) |
| 25 Đề ôn tập chương BPT bậc hai | 632–639 | ✅ (2 đề: 44 câu) |
| 26 Phương trình đường thẳng | 640–694 | ✅ (B:63, C:110, D:46, E:85, F:78) |
| 27 Phương trình đường tròn | 695–729 | ✅ (B:31, C:81, D:42, E:47, F:55) |
| 28 Ba đường conic | 730–765 | ✅ (B:42, C:72, D:34, E:51) |
| 29 Ôn tập chương Tọa độ trong mặt phẳng | 766–773 | ✅ (2 đề: 44 câu) |
| 30 Quy tắc cộng, quy tắc nhân | 774–796 | ✅ (B:25, C:71, D:26, E:36) |
| 31 Hoán vị, chỉnh hợp, tổ hợp | 797–824 | ✅ (B:43, C:84, D:44, E:38, F:71) |
| 32 Nhị thức Newton | 825–843 | ✅ (B:31, C:69, D:21, E:37, F:41) |
| 33 Ôn tập chương Đại số tổ hợp | 844–849 | ✅ (2 đề: 44 câu) |
| 34 Biến cố, định nghĩa xác suất cổ điển | 850–873 | ✅ (B:27, C:83, D:25, E:34) |
| 35 Xác suất | 874–906 | ✅ (B:39, C:83, D:40, E:37, F:90) |
| 36 Đề ôn tập chương Xác suất | 907–914 | ✅ (2 đề: 44 câu) |

## 8. Đưa lên web

Sau vài chủ đề: `git add -A && git commit -m "Lời giải chủ đề NN"` rồi `git push`. Vercel tự build lại.
