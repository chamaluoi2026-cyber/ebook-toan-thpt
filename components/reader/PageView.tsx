"use client";
import { useEffect, useRef, useState } from "react";
import type { BookPage } from "@/types/ebook";

interface Props {
  pages: BookPage[];
  scale: number;
  eager: boolean;
  title: string;
  onPageChange: (n: number) => void;
}

/** Hiển thị các trang sách gốc (ảnh), tải dần khi cuộn, theo dõi trang đang đọc. */
export function PageView({ pages, scale, eager, title, onPageChange }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [invert, setInvert] = useState(true);

  useEffect(() => {
    try { setInvert(localStorage.getItem("reader:invert") !== "0"); } catch {}
  }, []);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const ratios = new Map<number, number>();
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.set(Number((e.target as HTMLElement).dataset.n), e.intersectionRatio);
        let best = 0, bestN = 0;
        ratios.forEach((r, n) => { if (r > best) { best = r; bestN = n; } });
        if (bestN) onPageChange(bestN);
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    root.querySelectorAll<HTMLElement>(".book-page").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [pages, onPageChange]);

  return (
    // Trên màn hình hẹp, phóng to sẽ làm trang rộng hơn khung và cho phép cuộn ngang.
    <div className="-mx-1.5 overflow-x-auto sm:mx-0">
    <div ref={ref} className="print-full mx-auto" style={{ width: `min(${Math.round(860 * scale)}px, ${Math.max(100, Math.round(scale * 100))}%)` }}>
      <label className="no-print mb-4 hidden items-center justify-end gap-2 text-xs text-soft dark:flex">
        <input
          type="checkbox"
          checked={invert}
          onChange={(e) => {
            setInvert(e.target.checked);
            try { localStorage.setItem("reader:invert", e.target.checked ? "1" : "0"); } catch {}
          }}
        />
        Đảo màu trang khi ở chế độ tối
      </label>
      {pages.map((p, i) => (
        <figure
          key={p.n}
          id={`trang-${p.n}`}
          data-n={p.n}
          className={`book-page relative mb-5 scroll-mt-32 overflow-hidden rounded-md border border-line bg-white shadow-sm ${invert ? "invert-dark" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.image}
            width={p.width}
            height={p.height}
            alt={`${title} – trang ${p.n}`}
            loading={eager || i < 2 ? "eager" : "lazy"}
            decoding="async"
            style={{ aspectRatio: `${p.width} / ${p.height}` }}
          />
          <figcaption className="no-print absolute bottom-2 right-3 rounded bg-black/55 px-1.5 py-0.5 text-[11px] tabular-nums text-white">
            {p.n}/{pages.length}
          </figcaption>
        </figure>
      ))}
    </div>
    </div>
  );
}
