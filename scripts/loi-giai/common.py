"""Cấu hình chung cho các công cụ làm lời giải (chạy được trên Windows/macOS/Linux)."""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORK = os.path.join(ROOT, ".work")
# Đường dẫn file PDF gốc: đặt biến môi trường TOAN10_PDF nếu khác mặc định
PDF = os.environ.get("TOAN10_PDF", r"D:\Toán Ebook\Lớp 10\Toán 10.pdf")
CFG = json.load(open(os.path.join(ROOT, "scripts", "pdf-to-ebook", "topics-lop-10.json"), encoding="utf-8"))

def topic_range(n):
    T = CFG["topics"]; i = [t["topicNumber"] for t in T].index(n)
    start = T[i]["startPage"]; end = T[i + 1]["startPage"] - 1 if i + 1 < len(T) else CFG["lastPage"]
    return start, end

def topic_dir(n):
    t = [x for x in CFG["topics"] if x["topicNumber"] == n][0]
    return os.path.join(ROOT, "content", "lop-10", f"chu-de-{n:02d}-{t['slug']}")
