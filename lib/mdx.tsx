import "server-only";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import GithubSlugger from "github-slugger";
import { mdxComponents } from "@/components/ebook/MdxComponents";

export interface Heading { id: string; title: string; level: number }

/** Lấy danh sách tiêu đề (##, ###) để làm mục lục — id khớp với rehype-slug. */
export function extractHeadings(source: string): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  let inCode = false;
  for (const line of source.split(/\r?\n/)) {
    if (line.startsWith("```")) inCode = !inCode;
    if (inCode) continue;
    const m = line.match(/^(#{2,3})\s+(.+?)\s*$/);
    if (!m) continue;
    const title = m[2].replace(/\$([^$]+)\$/g, "$1").replace(/[*_`]/g, "");
    out.push({ level: m[1].length, title, id: slugger.slug(m[2].replace(/[*_`]/g, "")) });
  }
  return out;
}

/** Phần có chứa lời giải (cần mật khẩu để xem). */
export const SOLUTION_TAGS = /<(LoiGiai|DapAnNhanh)\b/;

const Hidden = () => null;

/** hideSolutions: bỏ các khối LoiGiai / DapAnNhanh (bản công khai, chưa nhập mật khẩu). */
export async function renderMdx(source: string, opts: { hideSolutions?: boolean } = {}) {
  const { content } = await compileMDX({
    source,
    components: opts.hideSolutions ? { ...mdxComponents, LoiGiai: Hidden, DapAnNhanh: Hidden } : mdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeSlug, [rehypeKatex, { strict: false, throwOnError: false, output: "htmlAndMathml" }]],
      },
    },
  });
  return content;
}
