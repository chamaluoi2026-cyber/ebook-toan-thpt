import type { MetadataRoute } from "next";
import { getAllEbooks, getGrades } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, priority: 1 },
    ...getGrades().map((g) => ({ url: `${SITE.url}/lop/${g.grade}`, priority: 0.8 })),
    ...getAllEbooks().map((e) => ({ url: `${SITE.url}/ebook/${e.urlSlug}`, lastModified: e.updatedAt, priority: 0.7 })),
  ];
}
