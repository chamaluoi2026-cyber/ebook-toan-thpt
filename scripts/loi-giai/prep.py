"""python scripts/loi-giai/prep.py N
Xuất ảnh từng trang (.work/tNN/01.png, 02.png...) và văn bản (.work/tNN/text.txt) của chủ đề N
để đọc đề. Trang k trong thư mục = trang k của chủ đề (khớp số trang trong outline pages.json)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf
from PIL import Image, ImageOps
from common import PDF, WORK, topic_range
from symmap import clean
n = int(sys.argv[1]); dpi = int(sys.argv[2]) if len(sys.argv) > 2 else 110
start, end = topic_range(n)
out = os.path.join(WORK, f"t{n:02d}"); os.makedirs(out, exist_ok=True)
doc = pymupdf.open(PDF); txt = []
for k, p in enumerate(range(start, end + 1), 1):
    pg = doc[p - 1]
    lines = [clean(x).strip() for x in pg.get_text().splitlines()]
    txt.append(f"\n===== P{k} =====\n" + "\n".join(l for l in lines if l))
    r = pg.rect
    pix = pg.get_pixmap(dpi=dpi, clip=pymupdf.Rect(r.x0 + 45, r.y0 + 30, r.x1 - 30, r.y1 - 45))
    img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    bb = ImageOps.invert(img.convert("L")).getbbox()
    if bb: img = img.crop((0, max(0, bb[1] - 5), img.width, min(img.height, bb[3] + 5)))
    img.save(os.path.join(out, f"{k:02d}.png"))
open(os.path.join(out, "text.txt"), "w", encoding="utf-8").write("".join(txt))
print(f"Chủ đề {n}: trang PDF {start}-{end} ({end - start + 1} trang) -> {out}")
