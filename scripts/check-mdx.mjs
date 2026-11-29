// Kiểm tra cú pháp các file .mdx và công thức KaTeX. Dùng: node scripts/check-mdx.mjs <file.mdx>...
import { compile } from "@mdx-js/mdx";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import fs from "node:fs";
for (const f of process.argv.slice(2)) {
  const warns = [];
  try {
    await compile(fs.readFileSync(f, "utf8"), { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [[rehypeKatex, { strict: (code, msg) => { warns.push(msg); return "ignore"; }, throwOnError: true }]] });
    console.log("OK", f, warns.length ? warns : "");
  } catch (e) { console.log("ERR", f, e.message); process.exitCode = 1; }
}
