// Chạy tự động trước "dev" và "build".
// 1) Sao chép ảnh (pages/, images/, ảnh bìa) từ content/ sang public/content/ để website phục vụ.
// 2) Tạo public/search-index.json cho trang tìm kiếm.
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content");
const PUBLIC_CONTENT = path.join(ROOT, "public", "content");
const ASSET_EXT = /\.(webp|png|jpe?g|gif|svg|avif)$/i;

let copied = 0, skipped = 0;
function copyAssets(src, dest) {
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyAssets(s, d);
    else if (ASSET_EXT.test(entry.name)) {
      fs.mkdirSync(dest, { recursive: true });
      const st = fs.statSync(s);
      if (fs.existsSync(d) && fs.statSync(d).size === st.size) { skipped++; continue; }
      fs.copyFileSync(s, d);
      copied++;
    }
  }
}

const docs = [];
const problems = [];
for (const grade of fs.readdirSync(CONTENT).filter((n) => /^lop-\d+$/.test(n))) {
  const gdir = path.join(CONTENT, grade);
  for (const topic of fs.readdirSync(gdir)) {
    const tdir = path.join(gdir, topic);
    if (!fs.statSync(tdir).isDirectory()) continue;
    const metaFile = path.join(tdir, "metadata.json");
    if (!fs.existsSync(metaFile)) { problems.push(`${grade}/${topic}: thiếu metadata.json`); continue; }
    let meta;
    try { meta = JSON.parse(fs.readFileSync(metaFile, "utf8")); }
    catch (e) { problems.push(`${grade}/${topic}: metadata.json lỗi cú pháp – ${e.message}`); continue; }
    for (const k of ["id", "grade", "topicNumber", "slug", "title", "status"]) {
      if (meta[k] === undefined || meta[k] === "") problems.push(`${grade}/${topic}: metadata thiếu "${k}"`);
    }
    copyAssets(tdir, path.join(PUBLIC_CONTENT, grade, topic));
    if (meta.status !== "published") continue;
    const urlSlug = `toan${meta.grade}-chu-de-${String(meta.topicNumber).padStart(2, "0")}-${meta.slug}`;
    const pagesFile = path.join(tdir, "pages.json");
    const p = [];
    if (fs.existsSync(pagesFile)) {
      const data = JSON.parse(fs.readFileSync(pagesFile, "utf8"));
      fs.mkdirSync(path.join(PUBLIC_CONTENT, grade, topic), { recursive: true });
      fs.writeFileSync(path.join(PUBLIC_CONTENT, grade, topic, "text.json"), JSON.stringify(data.pages.map((pg) => pg.text)));
      for (const pg of data.pages) {
        p.push([pg.n, pg.text]);
        if (!fs.existsSync(path.join(tdir, pg.image))) problems.push(`${grade}/${topic}: thiếu ảnh ${pg.image}`);
      }
    }
    docs.push({ s: urlSlug, t: meta.title, g: meta.grade, n: meta.topicNumber, p });
  }
}

fs.mkdirSync(path.join(ROOT, "public"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "public", "search-index.json"), JSON.stringify(docs));
console.log(`[sync-content] ${docs.length} ebook | ảnh: ${copied} sao chép, ${skipped} đã có sẵn`);
if (problems.length) {
  console.warn("[sync-content] Cảnh báo nội dung:\n  - " + problems.join("\n  - "));
}
