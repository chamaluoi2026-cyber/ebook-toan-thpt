"""python scripts/loi-giai/zoom.py N trang "Câu 14." [cao=260] [dpi=170]
Phóng to vùng bắt đầu từ dòng chứa chuỗi tìm kiếm (để đọc kỹ hình vẽ, đồ thị).
Dùng "-" thay chuỗi để lấy từ đầu trang. Ảnh lưu ở .work/zoom.png"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pymupdf
from common import PDF, WORK, topic_range
n, p, key = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
h = float(sys.argv[4]) if len(sys.argv) > 4 else 260; dpi = int(sys.argv[5]) if len(sys.argv) > 5 else 170
start, _ = topic_range(n); pg = pymupdf.open(PDF)[start + p - 2]
hits = pg.search_for(key) if key != "-" else []
y0 = hits[0].y0 - 5 if hits else 25
os.makedirs(WORK, exist_ok=True); out = os.path.join(WORK, "zoom.png")
pg.get_pixmap(dpi=dpi, clip=pymupdf.Rect(25, y0, pg.rect.x1 - 15, min(pg.rect.y1, y0 + h))).save(out)
print(out if hits or key == "-" else f"Không tìm thấy '{key}', đã lấy từ đầu trang -> {out}")
