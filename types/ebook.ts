export type EbookType = "chuyen-de" | "de-on-tap";
export type EbookStatus = "published" | "draft";

/** Nội dung metadata.json của mỗi chủ đề */
export interface EbookMetadata {
  id: string;
  grade: number;
  topicNumber: number;
  slug: string;
  title: string;
  description: string;
  subject: string;
  type: EbookType;
  chapter?: string;
  level?: string[];
  sections?: string[];
  /** Đường dẫn ảnh bìa tương đối trong thư mục chủ đề (vd "cover.webp"); để trống sẽ tự vẽ bìa */
  cover?: string;
  order: number;
  status: EbookStatus;
  updatedAt?: string;
  featured?: boolean;
  source?: { file: string; pages: [number, number] };
}

export interface OutlineItem {
  level: number;
  title: string;
  page: number;
}

export interface BookPage {
  n: number;
  bookPage: number;
  image: string;
  width: number;
  height: number;
  text: string;
}

export interface PagesData {
  outline: OutlineItem[];
  pages: BookPage[];
  /** URL file JSON chứa văn bản từng trang (dùng cho tìm kiếm trong ebook) */
  textUrl?: string;
}

/** Một phần văn bản MDX (noi-dung.mdx, bai-tap.mdx, loi-giai.mdx …) */
export interface TextPart {
  key: string;
  title: string;
  file: string;
}

export interface Ebook extends EbookMetadata {
  /** URL slug đầy đủ: toan10-chu-de-01-menh-de */
  urlSlug: string;
  /** Thư mục nội dung: lop-10/chu-de-01-menh-de */
  dir: string;
  pageCount: number;
  hasPages: boolean;
  textParts: TextPart[];
  coverUrl?: string;
}

export interface GradeInfo {
  grade: number;
  title: string;
  description: string;
  color: string;
}

export interface SearchDoc {
  /** urlSlug */ s: string;
  /** title */ t: string;
  /** grade */ g: number;
  /** topic number */ n: number;
  /** pages: [số trang, văn bản] */ p: [number, string][];
}
