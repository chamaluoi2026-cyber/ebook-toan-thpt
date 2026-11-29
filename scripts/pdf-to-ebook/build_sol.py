"""build_sol.py <topic-dir> <sol-dir>
Ghép lời giải từ các file B.mdx/B.txt, C.txt, D.txt, E.txt, F.txt thành loi-giai.mdx
- C.txt: n|ĐÁP ÁN|giải thích          (trắc nghiệm)
- D.txt: n|Đ S Đ S|ý;;ý;;ý            (đúng sai, ';;' = xuống dòng)
- E.txt: n|đáp số|giải thích          (trả lời ngắn)
- B.txt/F.txt: n|lời giải             (tự luận)  hoặc B.mdx/F.mdx viết sẵn
"""
import sys, os, json, re
topic, sol = sys.argv[1], sys.argv[2]
pj = json.load(open(os.path.join(topic, "pages.json"), encoding="utf-8"))
outline = [o for o in pj["outline"] if o["level"] == 1]
def sec_title(letter, default):
    for o in outline:
        if o["title"].upper().startswith(letter + "."):
            t = o["title"]; return t[:3] + t[3:].capitalize() if t.isupper() else t, o["page"]
    return default, None
def pagelink(p):
    return f"\n\n<DeBai trang=\"{p}\" />\n" if p else "\n"
def blk(s): return s.replace(";;", "\n\n")
out = []
out.append("<ChuY>\n**Lời giải tham khảo.** Đề bài xem ở tab **Đề bài** (bản gốc). Số thứ tự câu theo đúng từng phần của tài liệu. Quy ước: $\\mathbb{N} = \\{0; 1; 2; \\ldots\\}$, $\\mathbb{N}^* = \\{1; 2; 3; \\ldots\\}$. Chỗ đề có thể in nhầm hoặc có nhiều cách hiểu được đánh dấu <CanKiemTra>Cần kiểm tra</CanKiemTra>.\n</ChuY>\n")
def table(rows, cols, title):
    head = "| " + " | ".join(["Câu", "Đáp án"] * cols) + " |\n|" + "---|" * (2 * cols) + "\n"
    body = ""
    for i in range(0, len(rows), cols):
        r = rows[i:i+cols]; cells = []
        for n, v in r: cells += [str(n), f"**{v}**"]
        cells += ["", ""] * (cols - len(r)); body += "| " + " | ".join(cells) + " |\n"
    return f"\n<DapAnNhanh title=\"{title}\">\n\n{head}{body}\n</DapAnNhanh>\n"
def read_rows(fn, nf):
    rows = []
    for line in open(fn, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip(): continue
        parts = line.split("|", nf - 1)
        rows.append(parts)
    return rows
DEF = {"B": "B. Bài tập tự luận", "C": "C. Bài tập trắc nghiệm", "D": "D. Trắc nghiệm đúng sai", "E": "E. Trả lời ngắn", "F": "F. Bài tập nâng cao"}
for L in "ABCDEFGH":
    mdx, txt = os.path.join(sol, L + ".mdx"), os.path.join(sol, L + ".txt")
    if not (os.path.exists(mdx) or os.path.exists(txt)): continue
    title, page = sec_title(L, DEF.get(L, L))
    if os.path.exists(mdx):
        src = open(mdx, encoding="utf-8").read()
        src = re.sub(r"^## .*\n", f"## {title}{pagelink(page)}", src, count=1)
        out.append(src); continue
    out.append(f"## {title}{pagelink(page)}")
    if L == "C":
        rows = read_rows(txt, 3)
        for n, k, t in rows: out.append(f"<Cau so=\"{n}\">\n\n**Chọn {k}.** {blk(t)}\n</Cau>\n" if len(k) == 1 else f"<Cau so=\"{n}\">\n\n**{k}.** {blk(t)}\n</Cau>\n")
        out.append(table([(n, k) for n, k, _ in rows], 5, "Đáp án nhanh – Phần " + L))
    elif L == "D":
        rows = read_rows(txt, 3)
        for n, k, t in rows: out.append(f"<Cau so=\"{n}\">\n\n{blk(t)}\n</Cau>\n")
        out.append(table([(n, " ".join(k.split())) for n, k, _ in rows], 3, f"Đáp án nhanh – Phần {L} (theo thứ tự a, b, c, d)"))
    elif L == "E":
        rows = read_rows(txt, 3)
        for n, k, t in rows: out.append(f"<Cau so=\"{n}\">\n\n**Đáp số: {k}.** {blk(t)}\n</Cau>\n")
        out.append(table([(n, k) for n, k, _ in rows], 5, "Đáp án nhanh – Phần " + L))
    else:
        rows = read_rows(txt, 2)
        for n, t in rows: out.append(f"<Cau so=\"{n}\">\n\n{blk(t)}\n</Cau>\n")
open(os.path.join(topic, "loi-giai.mdx"), "w", encoding="utf-8").write("\n".join(out))
print("ok", os.path.join(topic, "loi-giai.mdx"))
