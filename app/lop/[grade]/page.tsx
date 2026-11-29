import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getEbooksByGrade, getGrade, getGrades, groupByChapter } from "@/lib/content";
import { GradeBrowser } from "@/components/ebook/GradeBrowser";

type Props = { params: Promise<{ grade: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return getGrades().map((g) => ({ grade: String(g.grade) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGrade(Number((await params).grade));
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: `/lop/${g.grade}` } };
}

export default async function GradePage({ params }: Props) {
  const grade = Number((await params).grade);
  const info = getGrade(grade);
  if (!info) notFound();
  const ebooks = getEbooksByGrade(grade);
  const groups = groupByChapter(ebooks);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-soft"><Link href="/" className="hover:text-brand">Trang chủ</Link> / {info.title}</nav>
      <header className="mt-4 flex flex-col gap-6 rounded-2xl border border-line bg-card p-6 md:flex-row md:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl font-serif text-4xl font-bold text-white" style={{ background: info.color }}>
          {grade}
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">{info.title}</h1>
          <p className="mt-2 max-w-3xl text-soft">{info.description}</p>
        </div>
        <div className="flex gap-6 text-center">
          <div><div className="text-3xl font-bold">{ebooks.length}</div><div className="text-xs text-soft">chủ đề</div></div>
          <div><div className="text-3xl font-bold">{groups.length}</div><div className="text-xs text-soft">chương</div></div>
        </div>
      </header>

      {ebooks.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-line p-12 text-center">
          <h2 className="text-xl font-semibold">Nội dung {info.title} đang được biên soạn</h2>
          <p className="mt-2 text-soft">Các chủ đề sẽ tự động xuất hiện tại đây khi được thêm vào thư mục nội dung.</p>
          <Link href="/lop/10" className="mt-6 inline-block rounded-lg bg-brand px-4 py-2 font-medium text-white">Xem Toán lớp 10</Link>
        </div>
      ) : (
        <GradeBrowser
          groups={groups.map((g) => ({ chapter: g.chapter, items: g.items }))}
        />
      )}
    </div>
  );
}
