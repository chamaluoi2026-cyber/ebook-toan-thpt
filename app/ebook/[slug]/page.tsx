import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllEbooks, getEbook, getNeighbors, getPagesData, getTextPart } from "@/lib/content";
import { extractHeadings, renderMdx, SOLUTION_TAGS } from "@/lib/mdx";
import { EbookReader, type TextSection } from "@/components/reader/EbookReader";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return getAllEbooks().map((e) => ({ slug: e.urlSlug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = getEbook((await params).slug);
  if (!e) return {};
  const title = `Toán ${e.grade} – Chủ đề ${String(e.topicNumber).padStart(2, "0")}: ${e.title}`;
  return {
    title,
    description: e.description,
    alternates: { canonical: `/ebook/${e.urlSlug}` },
    openGraph: { title, description: e.description, type: "book", url: `${SITE.url}/ebook/${e.urlSlug}` },
  };
}

export default async function EbookPage({ params }: Props) {
  const ebook = getEbook((await params).slug);
  if (!ebook) notFound();
  const { prev, next } = getNeighbors(ebook);
  const pagesData = getPagesData(ebook);

  const textSections: TextSection[] = [];
  for (const part of ebook.textParts) {
    const src = getTextPart(ebook, part.key);
    if (!src) continue;
    // Lời giải được khoá bằng mật khẩu: không đưa vào HTML công khai, chỉ tải qua /api/loi-giai sau khi nhập đúng.
    if (part.key === "loi-giai") {
      textSections.push({ key: part.key, title: part.title, headings: [], content: null, locked: true });
    } else if (SOLUTION_TAGS.test(src)) {
      textSections.push({ key: part.key, title: part.title, headings: extractHeadings(src), content: await renderMdx(src, { hideSolutions: true }), locked: true });
    } else {
      textSections.push({ key: part.key, title: part.title, headings: extractHeadings(src), content: await renderMdx(src) });
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: ebook.title,
    description: ebook.description,
    inLanguage: "vi",
    educationalLevel: `Lớp ${ebook.grade}`,
    about: ebook.subject,
    numberOfPages: ebook.pageCount || undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <EbookReader
        ebook={{
          urlSlug: ebook.urlSlug,
          title: ebook.title,
          grade: ebook.grade,
          topicNumber: ebook.topicNumber,
          chapter: ebook.chapter,
          description: ebook.description,
        }}
        pages={pagesData}
        textSections={textSections}
        prev={prev ? { href: `/ebook/${prev.urlSlug}`, title: prev.title, n: prev.topicNumber } : null}
        next={next ? { href: `/ebook/${next.urlSlug}`, title: next.title, n: next.topicNumber } : null}
      />
    </>
  );
}
