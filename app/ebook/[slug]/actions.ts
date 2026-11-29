"use server";
import type { ReactNode } from "react";
import { getEbook, getTextPart } from "@/lib/content";
import { extractHeadings, renderMdx, SOLUTION_TAGS, type Heading } from "@/lib/mdx";
import { kiemTraMatKhau } from "@/lib/khoa";

export type KetQuaMoKhoa =
  | { ok: true; parts: { key: string; content: ReactNode; headings: Heading[] }[] }
  | { ok: false; loi: string };

/** Kiểm tra mật khẩu trên máy chủ; đúng thì trả về nội dung lời giải của chủ đề. */
export async function moLoiGiai(urlSlug: string, matKhau: string): Promise<KetQuaMoKhoa> {
  const ebook = getEbook(String(urlSlug));
  if (!ebook) return { ok: false, loi: "Không tìm thấy chủ đề." };
  if (!kiemTraMatKhau(ebook.urlSlug, String(matKhau ?? "").slice(0, 64))) {
    await new Promise((r) => setTimeout(r, 600));
    return { ok: false, loi: "Mật khẩu không đúng." };
  }
  const parts: { key: string; content: ReactNode; headings: Heading[] }[] = [];
  for (const part of ebook.textParts) {
    const src = getTextPart(ebook, part.key);
    if (!src || (part.key !== "loi-giai" && !SOLUTION_TAGS.test(src))) continue;
    parts.push({ key: part.key, content: await renderMdx(src), headings: extractHeadings(src) });
  }
  return { ok: true, parts };
}
