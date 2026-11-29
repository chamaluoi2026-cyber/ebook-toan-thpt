"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import type { SearchDoc } from "@/types/ebook";
import { findHits, normalize } from "@/lib/search";

interface Result { doc: SearchDoc; titleMatch: boolean; hits: { page: number; snippet: string; mark: [number, number] }[]; total: number }

export function GlobalSearch() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [grade, setGrade] = useState<number | 0>(0);
  const [index, setIndex] = useState<SearchDoc[] | null>(null);

  useEffect(() => {
    fetch("/search-index.json").then((r) => r.json()).then(setIndex).catch(() => setIndex([]));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => router.replace(q ? `/search?q=${encodeURIComponent(q)}` : "/search", { scroll: false }), 400);
    return () => clearTimeout(t);
  }, [q, router]);

  const results = useMemo<Result[]>(() => {
    if (!index || normalize(q).length < 2) return [];
    const nq = normalize(q);
    const out: Result[] = [];
    for (const doc of index) {
      if (grade && doc.g !== grade) continue;
      const titleMatch = normalize(doc.t).includes(nq);
      const hits: Result["hits"] = [];
      let total = 0;
      for (const [page, text] of doc.p) {
        const h = findHits(text, q, 1);
        if (h.length) {
          total++;
          if (hits.length < 3) hits.push({ page, snippet: h[0].snippet, mark: h[0].mark });
        }
      }
      if (titleMatch || total) out.push({ doc, titleMatch, hits, total });
    }
    return out.sort((a, b) => Number(b.titleMatch) - Number(a.titleMatch) || b.total - a.total);
  }, [index, q, grade]);

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-soft" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Nhập từ khoá, ví dụ: tích vô hướng"
            className="h-12 w-full rounded-xl border border-line bg-card pl-11 pr-3 outline-none focus:border-brand"
          />
        </div>
        <select value={grade} onChange={(e) => setGrade(Number(e.target.value))} className="h-12 rounded-xl border border-line bg-card px-3">
          <option value={0}>Tất cả lớp</option>
          <option value={10}>Lớp 10</option>
          <option value={11}>Lớp 11</option>
          <option value={12}>Lớp 12</option>
        </select>
      </div>

      {!index && <div className="mt-8 flex items-center gap-2 text-soft"><Loader2 className="h-4 w-4 animate-spin" /> Đang tải chỉ mục…</div>}
      {index && normalize(q).length >= 2 && (
        <p className="mt-6 text-sm text-soft">{results.length ? `Tìm thấy trong ${results.length} ebook` : "Không có kết quả phù hợp."}</p>
      )}

      <ul className="mt-4 space-y-4">
        {results.map((r) => (
          <li key={r.doc.s} className="rounded-xl border border-line bg-card p-4">
            <Link href={`/ebook/${r.doc.s}`} className="block">
              <div className="text-xs text-soft">Toán {r.doc.g} · Chủ đề {String(r.doc.n).padStart(2, "0")}</div>
              <div className="text-lg font-semibold hover:text-brand">{r.doc.t}</div>
            </Link>
            {r.total > 0 && <div className="mt-1 text-xs text-soft">{r.total} trang có kết quả</div>}
            <ul className="mt-2 space-y-1.5">
              {r.hits.map((h) => (
                <li key={h.page}>
                  <Link href={`/ebook/${r.doc.s}?xem=ban-goc#trang-${h.page}`} className="block rounded-lg px-2 py-1.5 text-sm hover:bg-surface-2">
                    <span className="mr-2 text-xs font-semibold text-brand dark:text-blue-300">Trang {h.page}</span>
                    {h.snippet.slice(0, h.mark[0])}
                    <mark className="hit">{h.snippet.slice(h.mark[0], h.mark[1])}</mark>
                    {h.snippet.slice(h.mark[1])}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
