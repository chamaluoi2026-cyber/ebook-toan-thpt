import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Ebook, EbookMetadata, GradeInfo, PagesData, TextPart } from "@/types/ebook";

/**
 * Tầng đọc nội dung: mọi trang của website lấy dữ liệu qua file này.
 * Nội dung nằm trong /content/lop-XX/chu-de-YY-ten/ — thêm thư mục mới là website tự nhận.
 */
export const CONTENT_DIR = path.join(process.cwd(), "content");

/** Các phần văn bản được hỗ trợ, theo thứ tự hiển thị. */
const TEXT_PARTS: Omit<TextPart, "file">[] = [
  { key: "noi-dung", title: "Kiến thức cần nhớ" },
  { key: "bai-tap", title: "Bài tập" },
  { key: "loi-giai", title: "Lời giải" },
];

const readJson = <T,>(file: string): T => JSON.parse(fs.readFileSync(file, "utf8")) as T;

export function getGrades(): GradeInfo[] {
  return readJson<GradeInfo[]>(path.join(CONTENT_DIR, "grades.json"));
}

export function getGrade(grade: number): GradeInfo | undefined {
  return getGrades().find((g) => g.grade === grade);
}

export function makeUrlSlug(meta: Pick<EbookMetadata, "grade" | "topicNumber" | "slug">) {
  return `toan${meta.grade}-chu-de-${String(meta.topicNumber).padStart(2, "0")}-${meta.slug}`;
}

let cache: Ebook[] | null = null;

/** Đọc toàn bộ ebook (kể cả bản nháp nếu includeDrafts). */
export function getAllEbooks(includeDrafts = false): Ebook[] {
  if (!cache || process.env.NODE_ENV === "development") cache = loadEbooks();
  return includeDrafts ? cache : cache.filter((e) => e.status === "published");
}

function loadEbooks(): Ebook[] {
  const result: Ebook[] = [];
  const gradeDirs = fs
    .readdirSync(CONTENT_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^lop-\d+$/.test(d.name));

  for (const gd of gradeDirs) {
    const gradePath = path.join(CONTENT_DIR, gd.name);
    for (const td of fs.readdirSync(gradePath, { withFileTypes: true })) {
      if (!td.isDirectory()) continue;
      const dir = path.join(gradePath, td.name);
      const metaFile = path.join(dir, "metadata.json");
      if (!fs.existsSync(metaFile)) continue;

      const meta = readJson<EbookMetadata>(metaFile);
      const pagesFile = path.join(dir, "pages.json");
      const hasPages = fs.existsSync(pagesFile);
      const pageCount = hasPages ? readJson<PagesData>(pagesFile).pages.length : 0;
      const textParts: TextPart[] = TEXT_PARTS.filter((p) => fs.existsSync(path.join(dir, `${p.key}.mdx`))).map(
        (p) => ({ ...p, file: `${p.key}.mdx` }),
      );
      const rel = `${gd.name}/${td.name}`;
      result.push({
        ...meta,
        urlSlug: makeUrlSlug(meta),
        dir: rel,
        hasPages,
        pageCount,
        textParts,
        coverUrl: meta.cover ? `/content/${rel}/${meta.cover}` : undefined,
      });
    }
  }
  return result.sort((a, b) => a.grade - b.grade || a.order - b.order);
}

export function getEbooksByGrade(grade: number): Ebook[] {
  return getAllEbooks().filter((e) => e.grade === grade);
}

export function getEbook(urlSlug: string): Ebook | undefined {
  return getAllEbooks().find((e) => e.urlSlug === urlSlug);
}

export function getNeighbors(ebook: Ebook) {
  const list = getEbooksByGrade(ebook.grade);
  const i = list.findIndex((e) => e.urlSlug === ebook.urlSlug);
  return { prev: list[i - 1], next: list[i + 1] };
}

export function getPagesData(ebook: Ebook): PagesData | null {
  if (!ebook.hasPages) return null;
  const data = readJson<PagesData>(path.join(CONTENT_DIR, ebook.dir, "pages.json"));
  return {
    outline: data.outline,
    // Văn bản từng trang không gửi kèm HTML; trình đọc tải /content/<dir>/text.json khi cần tìm kiếm.
    pages: data.pages.map((p) => ({ ...p, text: "", image: `/content/${ebook.dir}/${p.image}` })),
    textUrl: `/content/${ebook.dir}/text.json`,
  };
}

export function getTextPart(ebook: Ebook, key: string): string | null {
  const part = ebook.textParts.find((p) => p.key === key);
  if (!part) return null;
  return fs.readFileSync(path.join(CONTENT_DIR, ebook.dir, part.file), "utf8");
}

/** Gom chủ đề theo chương (nếu metadata có trường chapter). */
export function groupByChapter(list: Ebook[]) {
  const groups: { chapter: string; items: Ebook[] }[] = [];
  for (const e of list) {
    const name = e.chapter ?? "Chủ đề";
    const last = groups[groups.length - 1];
    if (last && last.chapter === name) last.items.push(e);
    else groups.push({ chapter: name, items: [e] });
  }
  return groups;
}
