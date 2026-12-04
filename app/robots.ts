import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Trang tài khoản cá nhân không cho Google lập chỉ mục (mục 9 đặc tả).
    rules: { userAgent: "*", allow: "/", disallow: ["/tai-khoan", "/hoan-tat-ho-so", "/dang-nhap", "/auth/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
