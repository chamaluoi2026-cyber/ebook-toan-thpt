import "server-only";
import { SITE } from "@/lib/site";

/** Thông tin trang thầy tự sửa ở web quản lý → mục "Cài đặt trang". */
export type SiteSettings = {
  site_name: string;
  logo_subtitle: string;
  logo_url: string | null;
  hero_intro: string;
  footer_about: string;
  address: string | null;
  map_url: string | null;
  phone: string | null;
  zalo: string | null;
  email: string | null;
  facebook_url: string | null;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  site_name: SITE.name,
  logo_subtitle: "Học Toán theo chủ đề",
  logo_url: null,
  hero_intro:
    "Ebook Toán 10, 11, 12 đọc trực tiếp trên web: kiến thức cần nhớ, bài tập tự luận theo dạng, trắc nghiệm, đúng sai và trả lời ngắn.",
  footer_about: `${SITE.tagline}.`,
  address: null,
  map_url: null,
  phone: null,
  zalo: null,
  email: null,
  facebook_url: null,
};

/**
 * Đọc cài đặt từ Supabase. Kết quả được giữ 60 giây, nên trang vẫn tải nhanh như trang tĩnh
 * và thay đổi của thầy hiện ra sau khoảng 1 phút. Lỗi mạng hoặc chưa cấu hình → dùng mặc định.
 */
export async function getSiteSettings(): Promise<SiteSettings> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return DEFAULT_SETTINGS;
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?id=eq.1&select=*`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      next: { revalidate: 60, tags: ["site-settings"] },
    });
    if (!res.ok) return DEFAULT_SETTINGS;
    const [row] = (await res.json()) as Partial<SiteSettings>[];
    if (!row) return DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS };
    for (const k of Object.keys(DEFAULT_SETTINGS) as (keyof SiteSettings)[]) {
      const v = row[k];
      if (typeof v === "string" && v.trim()) (merged as Record<string, string | null>)[k] = v.trim();
    }
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Link Zalo từ số điện thoại: 0912 345 678 → https://zalo.me/0912345678 */
export function zaloLink(zalo: string) {
  const digits = zalo.replace(/[^\d]/g, "");
  return /^https?:\/\//.test(zalo) ? zalo : `https://zalo.me/${digits}`;
}
