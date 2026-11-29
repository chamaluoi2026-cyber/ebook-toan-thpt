import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, FileImage, Lightbulb, ListChecks } from "lucide-react";

/** Các khối dùng trong file .mdx của ebook. */

export function KienThuc({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="my-5 rounded-xl border-l-4 border-brand bg-blue-50/70 px-5 py-4 dark:bg-blue-950/30">
      {title && <div className="mb-1 font-sans text-sm font-bold text-brand dark:text-blue-300">{title}</div>}
      {children}
    </div>
  );
}

export function ChuY({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 flex gap-3 rounded-xl bg-amber-50 px-4 py-3 dark:bg-amber-950/30">
      <Lightbulb className="mt-1 h-5 w-5 shrink-0 text-accent" />
      <div className="[&>p]:my-1">{children}</div>
    </div>
  );
}

export function PhuongPhap({ children }: { children: ReactNode }) {
  return (
    <div className="my-4 rounded-xl border border-line bg-surface-2 px-5 py-3">
      <div className="font-sans text-xs font-bold uppercase tracking-wider text-soft">Phương pháp giải</div>
      <div className="[&>p]:my-1.5">{children}</div>
    </div>
  );
}

/** Một câu hỏi. so = số câu, nguon = (KNTT 10)… */
export function Cau({ so, nguon, children }: { so: number | string; nguon?: string; children: ReactNode }) {
  return (
    <div className="cau my-5 grid grid-cols-1 gap-x-3 sm:grid-cols-[auto_1fr]" id={`cau-${so}`}>
      <div className="font-sans font-bold text-brand dark:text-blue-300">
        Câu {so}.
        {nguon && <span className="ml-2 text-sm font-semibold text-[var(--fg)] sm:hidden">({nguon})</span>}
      </div>
      <div className="min-w-0 [&>p:first-child]:mt-0 [&>p]:my-1.5">
        {nguon && <span className="mr-1 hidden font-sans text-sm font-semibold sm:inline">({nguon})</span>}
        {children}
      </div>
    </div>
  );
}

/** Các phương án trắc nghiệm A–D. */
export function LuaChon({ children, cot = "2" }: { children: ReactNode; cot?: "1" | "2" | "4" }) {
  const n = String(cot);
  const cls = n === "4" ? "sm:grid-cols-2 lg:grid-cols-4" : n === "2" ? "sm:grid-cols-2" : "";
  return <div className={`my-2 grid grid-cols-1 gap-x-6 gap-y-1 ${cls} [&>p]:my-0`}>{children}</div>;
}

/** Phần chưa đọc rõ từ bản gốc — cần người kiểm tra. */
export function CanKiemTra({ children }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded bg-red-100 px-1.5 text-sm text-red-800 dark:bg-red-900/40 dark:text-red-200">
      <AlertTriangle className="h-3.5 w-3.5" /> {children ?? "Cần kiểm tra"}
    </span>
  );
}

/** Lời giải ẩn/hiện dưới mỗi câu (dùng thẻ <details>, không cần JavaScript). */
export function LoiGiai({ children, title = "Lời giải" }: { children: ReactNode; title?: string }) {
  return (
    <details className="loi-giai group my-3 rounded-xl border border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/25">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 font-sans text-sm font-semibold text-emerald-800 select-none dark:text-emerald-300 [&::-webkit-details-marker]:hidden">
        <CheckCircle2 className="h-4 w-4" />
        <span className="group-open:hidden">Xem {title.toLowerCase()}</span>
        <span className="hidden group-open:inline">{title}</span>
        <ChevronDown className="ml-auto h-4 w-4 transition group-open:rotate-180" />
      </summary>
      <div className="border-t border-emerald-200 px-4 pb-3 pt-2 dark:border-emerald-900 [&>p]:my-1.5 [&>ul]:my-1.5">{children}</div>
    </details>
  );
}

/** Bảng đáp án nhanh cuối mỗi phần. */
export function DapAnNhanh({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="loi-giai group my-6 rounded-xl border border-line bg-surface-2">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 font-sans font-semibold select-none [&::-webkit-details-marker]:hidden">
        <ListChecks className="h-5 w-5 text-brand dark:text-blue-300" /> {title}
        <ChevronDown className="ml-auto h-4 w-4 transition group-open:rotate-180" />
      </summary>
      <div className="px-4 pb-3 font-sans text-sm [&_table]:my-0 [&_td]:py-1 [&_td]:whitespace-nowrap [&_th]:py-1">{children}</div>
    </details>
  );
}

/** Liên kết tới trang đề bài trong bản gốc (trình đọc tự chuyển tab). */
export function DeBai({ trang }: { trang: string }) {
  return (
    <a
      href={`?xem=ban-goc#trang-${trang}`}
      data-goto-page={trang}
      className="not-prose mb-4 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-3 py-1.5 font-sans text-sm font-medium text-brand no-underline hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-950/40"
    >
      <FileImage className="h-4 w-4" /> Xem đề bài phần này (trang {trang})
    </a>
  );
}

export const mdxComponents = { KienThuc, ChuY, PhuongPhap, Cau, LuaChon, CanKiemTra, LoiGiai, DapAnNhanh, DeBai };
