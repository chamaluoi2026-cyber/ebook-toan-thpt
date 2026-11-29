"""python scripts/loi-giai/kiem-tra.py [N ...]
Soát lỗi lời giải (loi-giai.mdx) của các chủ đề N (mặc định: tất cả):
  1. Số câu trong lời giải so với số câu trong đề (đếm "Câu N." trong PDF).
  2. Đáp án ở đầu lời giải khác bảng "Đáp án nhanh".
  3. Trắc nghiệm: dòng "Chọn X" đầu câu khác chữ "chọn **Y**" ở cuối câu.
  4. Đúng/Sai: một ý bị ghi cả "Đúng" lẫn "Sai".
  5. Dấu vết "nháp" bị lọt vào lời giải: "? Không:", "Khoan", "Tính lại", "Kiểm tra lại", "tạm chọn"...
Mọi dòng in ra đều cần sửa trước khi coi chủ đề là xong.
"""
import re, sys, os, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, CFG, PDF, topic_range

NHAP = re.compile(r"(\?\s*(Không|Khoan|Kiểm tra|Tính lại|Hãy|Xem lại)|Khoan[:,!]|— khoan|Tính lại:|Kiểm tra lại[:,]|Xem lại:|"
                  r"chọn \*\*[A-D]\*\*!|tạm chọn|nên ý [a-d] \*\*|\((nên )?\*\*[a-d]\) (Đúng|Sai)\*\*!|\b(Đúng|Sai)!\)|"
                  r"[一-鿿ऀ-ॿ])")

def so_cau_de(n):
    try:
        import pymupdf
        from symmap import clean
    except ImportError:
        return None
    if not os.path.exists(PDF):
        return None
    s, e = topic_range(n); doc = pymupdf.open(PDF); out = []; cur = None
    exam = [t for t in CFG["topics"] if t["topicNumber"] == n][0]["type"] == "de-on-tap"
    for p in range(s, e + 1):
        for l in doc[p - 1].get_text().splitlines():
            l = clean(l).strip()
            if (not exam and re.match(r"^(PHẦN\s+)?[B-F]\s*[.\-–]?\s*(BÀI TẬP|TRẮC NGHIỆM|TỰ LUẬN|TRẢ LỜI|NÂNG CAO)", l.upper())) or \
               (exam and re.match(r"^PHẦN\s+(I{1,3}|[123])\s*[.:]", l.upper())):
                cur = []; out.append(cur); continue
            m = re.match(r"^\W{0,3}Câu\s*(\d+)\b", l)
            if m and cur is not None:
                cur.append(int(m.group(1)))
    return [sorted(set(x)) for x in out if x]

def kiem_tra(n):
    d = glob.glob(os.path.join(ROOT, "content", "lop-10", f"chu-de-{n:02d}-*"))[0]
    f = os.path.join(d, "loi-giai.mdx")
    if not os.path.exists(f):
        return [] if os.path.exists(os.path.join(d, "bai-tap.mdx")) else ["chưa có loi-giai.mdx"]
    s = open(f, encoding="utf-8").read(); loi = []
    # 1. so cau
    exam = [t for t in CFG["topics"] if t["topicNumber"] == n][0]["type"] == "de-on-tap"
    parts = re.split(r"^" + ("### " if exam else "## ") + r"(.*)$", s, flags=re.M)
    sol = [(parts[k], [int(x) for x in re.findall(r'<Cau so="(\d+)"', parts[k + 1])]) for k in range(1, len(parts), 2)]
    de = so_cau_de(n)
    if de is not None:
        de_sets = de
        for k in range(max(len(de_sets), len(sol))):
            a = de_sets[k] if k < len(de_sets) else []
            name, b = sol[k] if k < len(sol) else ("(thiếu phần)", [])
            thieu = [x for x in a if x not in b]; thua = [x for x in b if x not in a]
            if (thieu or thua) and len(a) != len(set(a) | set(b)):
                loi.append(f"[số câu] {name}: đề có {len(a)} câu, lời giải có {len(b)}; thiếu {thieu[:10]} thừa {thua[:10]}")
    # 2-5
    chunks = re.split(r"(<DapAnNhanh[^>]*>.*?</DapAnNhanh>)", s, flags=re.S); body = ""; sec = ""
    for c in chunks:
        if not c.startswith("<DapAnNhanh"):
            body += c; continue
        tab = dict(re.findall(r"\|\s*(\d+)\s*\|\s*\*\*([^*]+)\*\*", c))
        hpos = [m.start() for m in re.finditer(r"^#{2,3} ", body, flags=re.M)]
        if hpos: body = body[hpos[-1]:]
        for q, t in re.findall(r'<Cau so="(\d+)">\s*(.*?)</Cau>', body, flags=re.S):
            hs = [h for h in re.findall(r"^#{2,3} (.*)$", body, flags=re.M)]
            where = f"{hs[-1][:25] if hs else ''} – Câu {q}"
            m = re.match(r"\*\*Chọn ([A-D])\.\*\*", t.strip())
            if m:
                if tab.get(q) and tab[q].strip() != m.group(1): loi.append(f"[bảng] {where}: lời giải chọn {m.group(1)}, bảng ghi {tab[q]}")
                fin = re.findall(r"chọn \*\*([A-D])\*\*", t)
                if fin and fin[-1] != m.group(1): loi.append(f"[mâu thuẫn] {where}: đầu câu chọn {m.group(1)}, cuối câu chọn {fin[-1]}")
            m = re.match(r"\*\*Đáp số: (.*?)\.\*\*", t.strip())
            if m and tab.get(q) and tab[q].strip() != m.group(1).strip(): loi.append(f"[bảng] {where}: đáp số {m.group(1)}, bảng ghi {tab[q]}")
            ds = re.findall(r"\*\*([a-d])\) (Đúng|Sai)", t)
            if ds:
                seen = {}
                for y, v in ds:
                    if y in seen and seen[y] != v: loi.append(f"[mâu thuẫn] {where}: ý {y}) ghi cả Đúng và Sai")
                    seen[y] = v
                if len(seen) == 4 and tab.get(q):
                    key = " ".join("Đ" if seen[y] == "Đúng" else "S" for y in "abcd")
                    if " ".join(tab[q].split()) != key: loi.append(f"[bảng] {where}: lời giải {key}, bảng ghi {tab[q]}")
            nh = NHAP.search(t)
            if nh: loi.append(f"[nháp] {where}: ...{t[max(0, nh.start() - 50):nh.end() + 30]!r}")
        body = ""
    return loi

if __name__ == "__main__":
    ns = [int(x) for x in sys.argv[1:]] or [t["topicNumber"] for t in CFG["topics"]]
    tong = 0
    for n in ns:
        loi = kiem_tra(n); tong += len(loi)
        print(f"Chủ đề {n:02d}: {'OK' if not loi else str(len(loi)) + ' lỗi'}")
        for l in loi: print("   ", l)
    print(f"Tổng: {tong} lỗi")
    sys.exit(1 if tong else 0)
