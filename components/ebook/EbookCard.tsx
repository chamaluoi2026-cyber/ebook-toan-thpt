import Link from "next/link";
import { BookOpen, FileText } from "lucide-react";
import type { Ebook } from "@/types/ebook";
import { EbookCover } from "./EbookCover";

export function EbookCard({ ebook, compact = false }: { ebook: Ebook; compact?: boolean }) {
  return (
    <Link
      href={`/ebook/${ebook.urlSlug}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-card transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/50 hover:shadow-xl"
    >
      <div className="overflow-hidden">
        <EbookCover ebook={ebook} />
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-brand dark:text-blue-300">
          Chủ đề {String(ebook.topicNumber).padStart(2, "0")}
        </div>
        <h3 className="mt-1 line-clamp-2 font-semibold leading-snug transition-colors group-hover:text-brand dark:group-hover:text-blue-300">{ebook.title}</h3>
        {!compact && <p className="mt-1.5 line-clamp-2 text-sm text-soft">{ebook.description}</p>}
        <div className="mt-auto flex items-center gap-3 pt-3 text-xs text-soft">
          {ebook.pageCount > 0 && (
            <span className="inline-flex items-center gap-1"><FileText className="h-3.5 w-3.5" />{ebook.pageCount} trang</span>
          )}
          {ebook.textParts.length > 0 && (
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">Có lời giải</span>
          )}
          <span className="ml-auto inline-flex items-center gap-1 font-medium text-brand transition-transform duration-200 group-hover:translate-x-0.5 dark:text-blue-300">
            <BookOpen className="h-3.5 w-3.5" /> Đọc
          </span>
        </div>
      </div>
    </Link>
  );
}
