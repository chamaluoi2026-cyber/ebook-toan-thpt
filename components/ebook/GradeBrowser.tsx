"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Ebook } from "@/types/ebook";
import { EbookCard } from "./EbookCard";
import { normalize } from "@/lib/search";

type Filter = "all" | "chuyen-de" | "de-on-tap";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "chuyen-de", label: "Chuyên đề" },
  { key: "de-on-tap", label: "Đề ôn tập" },
];

export function GradeBrowser({ groups }: { groups: { chapter: string; items: Ebook[] }[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const shown = useMemo(() => {
    const nq = normalize(q);
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (e) =>
            (filter === "all" || e.type === filter) &&
            (!nq || normalize(`${e.title} ${e.chapter ?? ""} ${e.topicNumber}`).includes(nq)),
        ),
      }))
      .filter((g) => g.items.length);
  }, [groups, q, filter]);

  return (
    <>
      <div className="sticky top-16 z-30 -mx-4 mt-6 flex flex-col gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Lọc theo tên chủ đề…"
            className="h-10 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm outline-none focus:border-brand"
          />
        </div>
        <div className="flex gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${filter === f.key ? "bg-brand text-white" : "border border-line hover:bg-surface-2"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 && <p className="mt-10 text-center text-soft">Không tìm thấy chủ đề phù hợp.</p>}
      {shown.map((g) => (
        <section key={g.chapter} className="mt-10">
          <h2 className="flex items-center gap-3 text-lg font-bold">
            <span className="h-5 w-1 rounded bg-accent" /> {g.chapter}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {g.items.map((e) => <EbookCard key={e.urlSlug} ebook={e} />)}
          </div>
        </section>
      ))}
    </>
  );
}
