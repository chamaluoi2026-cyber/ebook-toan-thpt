// Tạo mật khẩu xem lời giải cho các chủ đề chưa có mật khẩu.
//   node scripts/tao-mat-khau.mjs                 -> tạo cho chủ đề mới (giữ nguyên mật khẩu cũ)
//   node scripts/tao-mat-khau.mjs --doi <url-slug>  -> đổi mật khẩu một chủ đề
// Mã băm lưu ở lib/khoa-loi-giai.json (an toàn để đưa lên GitHub).
// Mật khẩu gốc chỉ in ra màn hình và ghi vào .work/mat-khau-moi.csv (không đưa lên GitHub) — hãy cất giữ cẩn thận.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FILE = path.join(ROOT, "lib", "khoa-loi-giai.json");
const map = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
const doi = process.argv.indexOf("--doi") > -1 ? process.argv[process.argv.indexOf("--doi") + 1] : null;
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function taoMatKhau() {
  let s = "";
  for (let i = 0; i < 8; i++) s += ABC[crypto.randomInt(ABC.length)];
  return s.slice(0, 4) + "-" + s.slice(4);
}
function bam(pw) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pw.replace(/[\s\-_.]/g, "").toUpperCase(), salt, 32, { N: 16384, r: 8, p: 1 });
  return `s1$${salt.toString("base64")}$${h.toString("base64")}`;
}

const rows = [];
const CONTENT = path.join(ROOT, "content");
for (const g of fs.readdirSync(CONTENT).filter((n) => /^lop-\d+$/.test(n)).sort()) {
  for (const t of fs.readdirSync(path.join(CONTENT, g)).sort()) {
    const dir = path.join(CONTENT, g, t);
    const mf = path.join(dir, "metadata.json");
    if (!fs.existsSync(mf)) continue;
    const meta = JSON.parse(fs.readFileSync(mf, "utf8"));
    const slug = `toan${meta.grade}-chu-de-${String(meta.topicNumber).padStart(2, "0")}-${meta.slug}`;
    const coLoiGiai = fs.existsSync(path.join(dir, "loi-giai.mdx")) ||
      ["noi-dung.mdx", "bai-tap.mdx"].some((f) => fs.existsSync(path.join(dir, f)) && /<(LoiGiai|DapAnNhanh)\b/.test(fs.readFileSync(path.join(dir, f), "utf8")));
    if (!coLoiGiai) continue;
    if (map[slug] && slug !== doi) continue;
    const pw = taoMatKhau();
    map[slug] = bam(pw);
    rows.push([meta.grade, meta.topicNumber, meta.title, slug, pw]);
  }
}
const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(FILE, JSON.stringify(sorted, null, 2) + "\n");
if (rows.length) {
  fs.mkdirSync(path.join(ROOT, ".work"), { recursive: true });
  const csv = "Lop,Chu de,Ten,Duong dan,Mat khau\n" + rows.map((r) => r.map((x) => `"${x}"`).join(",")).join("\n") + "\n";
  fs.writeFileSync(path.join(ROOT, ".work", "mat-khau-moi.csv"), "﻿" + csv);
  console.log("Mật khẩu mới (đã ghi vào .work/mat-khau-moi.csv):");
  for (const r of rows) console.log(`  Lớp ${r[0]} – Chủ đề ${String(r[1]).padStart(2, "0")} ${r[2]}: ${r[4]}`);
} else console.log("Không có chủ đề mới cần tạo mật khẩu.");
