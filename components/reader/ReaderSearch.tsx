"use client";
import { useEffect, useRef, useState } from "react";
import { Loader2, Search, X } from "lucide-react";

export interface SearchResult {
  id: string;
  label: string;
  snippet: string;
  mark: [number, number];
  target: { page?: number; el?: HTMLElement };
}

interface Props {
  onClose: () => void;
  onSearch: (q: string) => Promise<SearchResult[]>;
  onPick: (r: SearchResult) => void;
  scopeLabel: string;
}

export function ReaderSearch({ onClose, onSearch, onPick, scopeLabel }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { input.current?.focus(); }, []);
  useEffect(() => {
    if (q.trim().length < 2) { setResults(null); return; }
    let cancel = false;
    setLoading(true);
    const t = setTimeout(async () => {
      const r = await onSearch(q);
      if (!cancel) { setResults(r); setLoading(false); }
    }, 250);
    return () => { cancel = true; clearTimeout(t); };
  }, [q, onSearch]);

  return (
    <aside className="no-print fixed inset-x-0 bottom-0 top-[7.5rem] z-40 flex flex-col border-l border-line bg-surface shadow-2xl lg:sticky lg:inset-auto lg:top-[7.5rem] lg:h-[calc(100dvh-7.5rem)] lg:w-80 lg:shrink-0 lg:shadow-none">
      <div className="flex items-center gap-2 border-b border-line p-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-soft" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Tìm trong ${scopeLabel}…`}
            className="h-9 w-full rounded-lg border border-line bg-card pl-8 pr-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <button onClick={onClose} className="tool" aria-label="Đóng tìm kiếm"><X className="h-4 w-4" /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-2 text-sm">
        {loading && <div className="flex items-center gap-2 p-3 text-soft"><Loader2 className="h-4 w-4 animate-spin" /> Đang tìm…</div>}
        {!loading && results && (
          <div className="px-2 pb-2 text-xs text-soft">{results.length ? `${results.length} kết quả` : "Không tìm thấy kết quả."}</div>
        )}
        {!loading && !results && <p className="p-3 text-xs text-soft">Gõ ít nhất 2 ký tự. Có thể gõ không dấu, ví dụ “menh de phu dinh”.</p>}
        <ul>
          {results?.map((r) => (
            <li key={r.id}>
              <button onClick={() => onPick(r)} className="w-full rounded-lg p-2.5 text-left hover:bg-surface-2">
                <div className="text-[11px] font-semibold text-brand dark:text-blue-300">{r.label}</div>
                <div className="mt-0.5 text-[13px] leading-snug">
                  {r.snippet.slice(0, r.mark[0])}
                  <mark className="hit">{r.snippet.slice(r.mark[0], r.mark[1])}</mark>
                  {r.snippet.slice(r.mark[1])}
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
