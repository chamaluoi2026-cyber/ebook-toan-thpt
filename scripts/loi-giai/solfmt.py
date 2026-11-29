"""Hàm tiện ích sinh MDX lời giải."""
def blk(s): return s.replace(";;", "\n\n")
def _rows(text, nf):
    out = []
    for line in text.strip().split("\n"):
        if line.strip(): out.append(line.split("|", nf - 1))
    return out
def table(rows, cols, title):
    head = "| " + " | ".join(["Câu", "Đáp án"] * cols) + " |\n|" + "---|" * (2 * cols) + "\n"
    body = ""
    for i in range(0, len(rows), cols):
        r = rows[i:i+cols]; cells = []
        for n, v in r: cells += [str(n), f"**{v}**"]
        cells += ["", ""] * (cols - len(r)); body += "| " + " | ".join(cells) + " |\n"
    return f"\n<DapAnNhanh title=\"{title}\">\n\n{head}{body}\n</DapAnNhanh>\n"
def mcq(text, title="Đáp án nhanh"):
    rows = _rows(text, 3)
    s = "".join(f"<Cau so=\"{n}\">\n\n**Chọn {k}.** {blk(t)}\n</Cau>\n\n" for n, k, t in rows)
    return s + table([(n, k) for n, k, _ in rows], 6, title)
def ds(text, title="Đáp án nhanh"):
    rows = _rows(text, 3)
    s = "".join(f"<Cau so=\"{n}\">\n\n{blk(t)}\n</Cau>\n\n" for n, k, t in rows)
    return s + table([(n, " ".join(k.split())) for n, k, _ in rows], 4, title + " (a, b, c, d)")
def tln(text, title="Đáp án nhanh"):
    rows = _rows(text, 3)
    s = "".join(f"<Cau so=\"{n}\">\n\n**Đáp số: {k}.** {blk(t)}\n</Cau>\n\n" for n, k, t in rows)
    return s + table([(n, k) for n, k, _ in rows], 6, title)
def essay(text):
    return "".join(f"<Cau so=\"{n}\">\n\n{blk(t)}\n</Cau>\n\n" for n, t in _rows(text, 2))
INTRO = ("<ChuY>\n**Lời giải tham khảo.** Đề bài xem ở tab **Đề bài** (bản gốc). Số thứ tự câu theo đúng từng phần của tài liệu. "
         "Quy ước: $\\mathbb{N} = \\{0; 1; 2; \\ldots\\}$, $\\mathbb{N}^* = \\{1; 2; 3; \\ldots\\}$. Chỗ đề có thể in nhầm hoặc có nhiều cách hiểu "
         "được đánh dấu <CanKiemTra>Cần kiểm tra</CanKiemTra>.\n</ChuY>\n\n")
def debai(p): return f"<DeBai trang=\"{p}\" />\n\n"
