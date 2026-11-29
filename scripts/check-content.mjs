// Kiểm tra toàn bộ nội dung: metadata, ảnh trang, cú pháp MDX + công thức KaTeX.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

execFileSync(process.execPath, ["scripts/sync-content.mjs"], { stdio: "inherit" });
const mdx = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
  const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (p.endsWith(".mdx")) mdx.push(p);
});
walk("content");
if (mdx.length) execFileSync(process.execPath, ["scripts/check-mdx.mjs", ...mdx], { stdio: "inherit" });
