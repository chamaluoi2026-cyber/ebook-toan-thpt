"""python scripts/loi-giai/build.py N
Ghép .work/solNN/{B,C,D,E,F}.txt thành content/lop-10/chu-de-NN-.../loi-giai.mdx rồi kiểm tra cú pháp MDX."""
import sys, os, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import ROOT, WORK, topic_dir
n = int(sys.argv[1]); d = topic_dir(n); sol = os.path.join(WORK, f"sol{n:02d}")
subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "pdf-to-ebook", "build_sol.py"), d, sol], check=True)
subprocess.run(["node", os.path.join(ROOT, "scripts", "check-mdx.mjs"), os.path.join(d, "loi-giai.mdx")], check=True, shell=(os.name == "nt"))
