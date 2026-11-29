"""
Tách một file PDF sách Toán thành nhiều ebook (mỗi chủ đề một thư mục):
  - pages/001.webp …  ảnh từng trang (giữ nguyên công thức, hình vẽ)
  - pages.json        văn bản từng trang (để tìm kiếm) + mục lục tự nhận diện
  - metadata.json     thông tin chủ đề (giữ lại các trường đã sửa tay nếu chạy lại)

Cách dùng:
  pip install pymupdf pillow      (cần thêm poppler-utils để có lệnh pdftotext)
  python extract.py "Toan 11.pdf" topics-lop-11.json ../../content/lop-11
  (thêm --no-images để chỉ cập nhật văn bản/mục lục)

File topics-*.json: xem mẫu topics-lop-10.json (trang bắt đầu của từng chủ đề, tính theo số trang PDF).
"""
import sys, os, re, json, subprocess
import pymupdf
from PIL import Image

PDF, TOPICS_FILE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
SKIP_IMAGES = "--no-images" in sys.argv
_cfg = json.load(open(TOPICS_FILE, encoding="utf-8"))
GRADE = _cfg["grade"]
LAST_PAGE = _cfg["lastPage"]
TOPICS = [(t["topicNumber"], t["slug"], t["title"], t["startPage"], t["type"], t.get("chapter")) for t in _cfg["topics"]]

SYM = {0x22:"∀",0x24:"∃",0x27:"∋",0x2B:"+",0x2D:"−",0x3D:"=",0x3C:"<",0x3E:">",0x44:"Δ",0x47:"Γ",0x57:"Ω",
 0x5E:"⊥",0x61:"α",0x62:"β",0x63:"χ",0x64:"δ",0x65:"ε",0x66:"φ",0x67:"γ",0x6A:"φ",0x6C:"λ",0x6D:"μ",0x70:"π",
 0x71:"θ",0x72:"ρ",0x73:"σ",0x77:"ω",0xA2:"′",0xA3:"≤",0xA5:"∞",0xAB:"↔",0xAC:"←",0xAE:"→",0xB0:"°",0xB1:"±",
 0xB3:"≥",0xB4:"×",0xB5:"∝",0xB8:"÷",0xB9:"≠",0xBA:"≡",0xBB:"≈",0xBC:"…",0xC6:"∅",0xC7:"∩",0xC8:"∪",0xC9:"⊃",
 0xCA:"⊇",0xCB:"⊄",0xCC:"⊂",0xCD:"⊆",0xCE:"∈",0xCF:"∉",0xD0:"∠",0xD6:"√",0xD7:"·",0xD8:"¬",0xD9:"∧",0xDA:"∨",
 0xDB:"⇔",0xDC:"⇐",0xDD:"⇑",0xDE:"⇒",0xDF:"⇓",0xB6:"∂",0xC5:"⊕",0x28:"(",0x29:")",0x5B:"[",0x5D:"]",0x7B:"{",0x7D:"}",0x7C:"|",0x2C:",",0x3B:";",0x2E:"."}

def clean(s: str) -> str:
    out=[]
    for ch in s:
        o=ord(ch)
        if 0xF000 <= o <= 0xF0FF:
            out.append(SYM.get(o-0xF000, " "))
        elif 0xE000 <= o <= 0xF8FF:
            out.append(" ")
        else:
            out.append(ch)
    s="".join(out)
    s=re.sub(r"[ \t ]+"," ",s)
    return s

KEYWORDS = re.compile(r"kiến thức|bài tập|trắc nghiệm|trả lời ngắn|tự luận|lý thuyết|lí thuyết|nâng cao|vận dụng|đúng sai|ôn tập|phương pháp", re.I)
def heading(line: str):
    l=line.strip()
    if len(l) < 4 or len(l) > 110: return None
    m=re.match(r"^(?:PHẦN\s+)?([A-H])\s*[\.\-–]\s*(.+)$", l)
    if m:
        rest=m.group(2)
        letters=[c for c in rest if c.isalpha()]
        upper = letters and sum(c.isupper() for c in letters)/len(letters) > 0.8
        if re.search(r"[=+−{}()√,;∈⊂Ω]|\.\s*[A-D]\.", rest): return None
        words=[w for w in rest.split() if len(w)>=3 and w.isalpha()]
        if (upper and len(words) >= 2) or (KEYWORDS.search(rest) and len(rest) < 60):
            return (1, f"{m.group(1)}. {rest.strip().rstrip('.').upper() if upper else rest.strip()}")
    m=re.match(r"^ĐỀ SỐ\s*(\d+)", l, re.I)
    if m: return (1, f"Đề số {m.group(1)}")
    m=re.match(r"^Dạng\s*(\d+)\s*[\.:]\s*(.+)$", l)
    if m: return (2, f"Dạng {m.group(1)}. {m.group(2).strip()}")
    m=re.match(r"^(PHẦN|Phần)\s+(I{1,3}|IV|\d)\s*[\.:]\s*(.+)$", l)
    if m: return (2, f"Phần {m.group(2)}. {m.group(3).strip()[:80]}")
    return None

def page_text(pno):  # 1-based
    r=subprocess.run(["pdftotext","-q","-f",str(pno),"-l",str(pno),PDF,"-"],capture_output=True,text=True)
    return r.stdout

doc = pymupdf.open(PDF)
for idx,(num,slug,title,start,kind,chapter) in enumerate(TOPICS):
    end = (TOPICS[idx+1][3]-1) if idx+1 < len(TOPICS) else LAST_PAGE
    folder=os.path.join(OUT, f"chu-de-{num:02d}-{slug}")
    pdir=os.path.join(folder,"pages"); os.makedirs(pdir, exist_ok=True)
    pages=[]; outline=[]
    for i,pno in enumerate(range(start,end+1), start=1):
        raw=page_text(pno)
        lines=[clean(x).strip() for x in raw.splitlines()]
        lines=[x for x in lines if x]
        # bỏ số trang cuối
        if lines and re.fullmatch(r"\d{1,3}", lines[-1]): lines=lines[:-1]
        for ln in lines:
            h=heading(ln)
            if h and not (outline and outline[-1]["title"]==h[1]):
                outline.append({"level":h[0],"title":h[1],"page":i})
        text=" ".join(lines)
        pg=doc[pno-1]
        fname=f"{i:03d}.webp"
        if not SKIP_IMAGES:
            pix=pg.get_pixmap(dpi=130)
            img=Image.frombytes("RGB",(pix.width,pix.height),pix.samples)
            img.save(os.path.join(pdir,fname),"WEBP",quality=60,method=5)
            w,h=img.size
        else:
            r=pg.rect; w,h=round(r.width*130/72),round(r.height*130/72)
        pages.append({"n":i,"bookPage":pno,"image":f"pages/{fname}","width":w,"height":h,"text":text})
    meta={
      "id": f"toan{GRADE}-chu-de-{num:02d}",
      "grade": GRADE, "topicNumber": num, "slug": slug, "title": title,
      "description": "", "subject": "Toán học", "chapter": chapter, "type": kind,
      "level": ["Cơ bản","Vận dụng","Nâng cao"] if kind=="chuyen-de" else ["Ôn tập"],
      "source": {"file": os.path.basename(PDF), "pages": [start, end]},
      "cover": "", "order": num, "status": "published", "updatedAt": __import__("datetime").date.today().isoformat()
    }
    mpath=os.path.join(folder,"metadata.json")
    if os.path.exists(mpath):  # giữ chỉnh sửa tay
        old=json.load(open(mpath,encoding="utf-8")); old["source"]=meta["source"]; meta=old
    json.dump(meta,open(mpath,"w",encoding="utf-8"),ensure_ascii=False,indent=2)
    json.dump({"outline":outline,"pages":pages},open(os.path.join(folder,"pages.json"),"w",encoding="utf-8"),ensure_ascii=False)
    print(num, slug, start, end, len(pages), "outline", len(outline), flush=True)
