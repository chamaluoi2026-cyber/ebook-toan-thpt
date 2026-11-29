"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlignLeft, ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronLeft, FileImage, FileText, List, Lock, Minus, Plus, Printer, Search, X,
} from "lucide-react";
import type { PagesData } from "@/types/ebook";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { PageView } from "./PageView";
import { ReaderSearch, type SearchResult } from "./ReaderSearch";
import { findHits } from "@/lib/search";
import { moLoiGiai } from "@/app/ebook/[slug]/actions";

export interface TextSection {
  key: string;
  title: string;
  headings: { id: string; title: string; level: number }[];
  /** null: phần bị khoá hoàn toàn (chỉ hiện sau khi nhập mật khẩu) */
  content: ReactNode | null;
  /** Phần có lời giải được khoá bằng mật khẩu */
  locked?: boolean;
}

type Unlocked = Record<string, { content: ReactNode; headings: TextSection["headings"] }>;

interface NavLink { href: string; title: string; n: number }
interface Props {
  ebook: { urlSlug: string; title: string; grade: number; topicNumber: number; chapter?: string; description: string };
  pages: PagesData | null;
  textSections: TextSection[];
  prev: NavLink | null;
  next: NavLink | null;
}

type View = "text" | "pages";
const SCALES = [0.8, 0.9, 1, 1.15, 1.3, 1.5];

export function EbookReader({ ebook, pages, textSections, prev, next }: Props) {
  const hasText = textSections.length > 0;
  const hasPages = !!pages && pages.pages.length > 0;
  // Chủ đề chỉ có lời giải (đề bài là ảnh trang gốc): mặc định mở đề bài
  const onlySolutions = hasText && textSections.every((s) => s.key === "loi-giai");
  const textLabel = onlySolutions ? "Lời giải" : "Văn bản";
  const pagesLabel = onlySolutions ? "Đề bài" : "Bản gốc";
  const [view, setView] = useState<View>(hasText && !onlySolutions ? "text" : "pages");
  const [scaleIdx, setScaleIdx] = useState(2);
  const [tocOpen, setTocOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [current, setCurrent] = useState(1); // trang hiện tại (bản gốc)
  const [activeHeading, setActiveHeading] = useState<string>("");
  const [resume, setResume] = useState<number | null>(null);
  const [printing, setPrinting] = useState(false);
  const [hasSolutions, setHasSolutions] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const pageTexts = useRef<string[] | null>(null);
  const storeKey = `ebook:${ebook.urlSlug}`;
  const hasLocked = textSections.some((s) => s.locked);
  const [unlocked, setUnlocked] = useState<Unlocked | null>(null);
  const pwKey = `loigiai:${ebook.urlSlug}`;

  /** Gửi mật khẩu lên máy chủ; đúng thì nhận HTML lời giải. Trả về thông báo lỗi (nếu có). */
  const unlock = useCallback(
    async (matKhau: string, silent = false): Promise<string | null> => {
      try {
        const kq = await moLoiGiai(ebook.urlSlug, matKhau);
        if (!kq.ok) {
          if (silent) { try { localStorage.removeItem(pwKey); } catch {} }
          return kq.loi;
        }
        const map: Unlocked = {};
        for (const p of kq.parts) map[p.key] = { content: p.content, headings: p.headings };
        setUnlocked(map);
        try { localStorage.setItem(pwKey, matKhau); } catch {}
        return null;
      } catch {
        return "Không kết nối được máy chủ, vui lòng thử lại.";
      }
    },
    [ebook.urlSlug, pwKey],
  );

  // Đã nhập đúng mật khẩu trước đó trên máy này: tự mở lời giải
  useEffect(() => {
    if (!hasLocked) return;
    try {
      const saved = localStorage.getItem(pwKey);
      if (saved) unlock(saved, true);
    } catch {}
  }, [hasLocked, pwKey, unlock]);

  // Khôi phục tuỳ chọn + chế độ xem từ URL
  useEffect(() => {
    try {
      const s = Number(localStorage.getItem("reader:scale"));
      if (s >= 0 && s < SCALES.length && localStorage.getItem("reader:scale") !== null) setScaleIdx(s);
    } catch {}
    const params = new URLSearchParams(location.search);
    const xem = params.get("xem");
    if (xem === "ban-goc" && hasPages) setView("pages");
    if (xem === "van-ban" && hasText) setView("text");
    const m = location.hash.match(/^#trang-(\d+)$/);
    if (m && hasPages) {
      setView("pages");
      requestAnimationFrame(() => scrollToPage(Number(m[1]), false));
    } else if (hasPages) {
      try {
        const last = Number(localStorage.getItem(storeKey));
        if (last > 1) setResume(last);
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    try { localStorage.setItem("reader:scale", String(scaleIdx)); } catch {}
  }, [scaleIdx]);

  const switchView = (v: View) => {
    setView(v);
    const url = new URL(location.href);
    url.searchParams.set("xem", v === "pages" ? "ban-goc" : "van-ban");
    url.hash = "";
    history.replaceState(null, "", url);
    window.scrollTo({ top: 0 });
  };

  const scrollToPage = useCallback((n: number, smooth = true) => {
    const el = document.getElementById(`trang-${n}`);
    if (el) el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    setTocOpen(false);
  }, []);

  const onPageChange = useCallback(
    (n: number) => {
      setCurrent(n);
      try { localStorage.setItem(storeKey, String(n)); } catch {}
      if (n > 1) history.replaceState(null, "", `${location.pathname}${location.search}#trang-${n}`);
    },
    [storeKey],
  );

  // Theo dõi tiêu đề đang đọc ở bản văn bản
  useEffect(() => {
    if (view !== "text") return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".ebook-text h2[id], .ebook-text h3[id]"));
    const obs = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActiveHeading(vis[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [view]);

  // Liên kết “Xem đề bài phần này” trong lời giải: chuyển sang bản gốc, cuộn tới trang
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-goto-page]");
      if (!a || !hasPages) return;
      e.preventDefault();
      const n = Number(a.dataset.gotoPage);
      switchView("pages");
      setTimeout(() => scrollToPage(n, false), 60);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPages]);

  // Có lời giải trong bản văn bản không?
  useEffect(() => {
    setHasSolutions(view === "text" && !!document.querySelector(".ebook-text details.loi-giai"));
  }, [view, unlocked]);

  const toggleSolutions = () => {
    const open = !solutionsOpen;
    document.querySelectorAll<HTMLDetailsElement>(".ebook-text details.loi-giai").forEach((d) => (d.open = open));
    setSolutionsOpen(open);
  };

  // Phím tắt: Ctrl/⌘+F mở tìm kiếm trong ebook
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === "Escape") { setSearchOpen(false); setTocOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const runSearch = useCallback(
    async (q: string): Promise<SearchResult[]> => {
      if (view === "pages" && pages) {
        if (!pageTexts.current && pages.textUrl) {
          const res = await fetch(pages.textUrl);
          pageTexts.current = res.ok ? await res.json() : [];
        }
        const texts = pageTexts.current ?? [];
        const out: SearchResult[] = [];
        texts.forEach((t, i) => {
          for (const h of findHits(t, q, 2)) out.push({ id: `p${i + 1}-${h.index}`, label: `Trang ${i + 1}`, snippet: h.snippet, mark: h.mark, target: { page: i + 1 } });
        });
        return out.slice(0, 200);
      }
      const blocks = Array.from(document.querySelectorAll<HTMLElement>(".ebook-text :is(p, li, h2, h3, h4, td, .cau)"));
      const out: SearchResult[] = [];
      blocks.forEach((el, i) => {
        if (el.querySelector("p, li, .cau")) return; // chỉ khối lá
        const text = (el.textContent ?? "").replace(/\s+/g, " ");
        for (const h of findHits(text, q, 1)) {
          const sec = el.closest("section[data-part]")?.getAttribute("data-title") ?? "";
          out.push({ id: `b${i}`, label: sec, snippet: h.snippet, mark: h.mark, target: { el } });
        }
      });
      return out.slice(0, 200);
    },
    [view, pages],
  );

  const goResult = (r: SearchResult) => {
    if (r.target.page) scrollToPage(r.target.page);
    if (r.target.el) {
      const det = r.target.el.closest("details");
      if (det) det.open = true;
      r.target.el.scrollIntoView({ behavior: "smooth", block: "center" });
      r.target.el.classList.add("ring-2", "ring-accent", "rounded");
      setTimeout(() => r.target.el?.classList.remove("ring-2", "ring-accent", "rounded"), 2200);
    }
    if (window.innerWidth < 1024) setSearchOpen(false);
  };

  const handlePrint = () => {
    if (view === "pages") {
      setPrinting(true);
      // Chờ tất cả ảnh tải xong rồi mới in
      setTimeout(async () => {
        const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".book-page img"));
        await Promise.all(imgs.map((im) => (im.complete ? null : new Promise((r) => { im.onload = im.onerror = r; }))));
        window.print();
        setPrinting(false);
      }, 50);
    } else window.print();
  };

  const activeOutline = useMemo(() => {
    if (!pages) return -1;
    let idx = -1;
    pages.outline.forEach((o, i) => { if (o.page <= current) idx = i; });
    return idx;
  }, [pages, current]);

  const scale = SCALES[scaleIdx];

  const toc = (
    <nav aria-label="Mục lục" className="text-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-bold uppercase tracking-wider text-soft">Mục lục</div>
        <button className="lg:hidden" onClick={() => setTocOpen(false)} aria-label="Đóng mục lục"><X className="h-4 w-4" /></button>
      </div>
      {view === "pages" && pages ? (
        <>
          <ul className="space-y-0.5">
            {pages.outline.map((o, i) => (
              <li key={i}>
                <button
                  onClick={() => scrollToPage(o.page)}
                  className={`flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left hover:bg-surface-2 ${o.level > 1 ? "pl-5 text-[13px]" : "font-semibold"} ${i === activeOutline ? "bg-blue-50 text-brand dark:bg-blue-950/40 dark:text-blue-300" : ""}`}
                >
                  <span className="flex-1">{o.title}</span>
                  <span className="shrink-0 text-xs tabular-nums text-soft">{o.page}</span>
                </button>
              </li>
            ))}
          </ul>
          <PageJump total={pages.pages.length} current={current} onGo={scrollToPage} />
        </>
      ) : (
        <ul className="space-y-0.5">
          {textSections.map((s) => (
            <li key={s.key}>
              <a href={`#phan-${s.key}`} onClick={() => setTocOpen(false)} className="block rounded-md px-2 py-1.5 font-semibold hover:bg-surface-2">{s.title}</a>
              <ul>
                {(unlocked?.[s.key]?.headings ?? s.headings).map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      onClick={() => setTocOpen(false)}
                      className={`block rounded-md px-2 py-1 hover:bg-surface-2 ${h.level === 3 ? "pl-7 text-[13px]" : "pl-4"} ${activeHeading === h.id ? "bg-blue-50 text-brand dark:bg-blue-950/40 dark:text-blue-300" : "text-soft"}`}
                    >
                      {h.title}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );

  return (
    <div className="relative">
      {/* Thanh công cụ */}
      <div className="no-print sticky top-16 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-2 px-3 sm:px-4">
          <button onClick={() => setTocOpen(true)} className="tool lg:hidden" aria-label="Mở mục lục"><List className="h-4 w-4" /></button>
          <Link href={`/lop/${ebook.grade}`} className="tool hidden sm:inline-flex" aria-label="Về danh sách chủ đề"><ChevronLeft className="h-4 w-4" /></Link>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[11px] text-soft">Toán {ebook.grade} · Chủ đề {String(ebook.topicNumber).padStart(2, "0")}</div>
            <h1 className="truncate text-sm font-bold sm:text-base">{ebook.title}</h1>
          </div>
          {hasText && hasPages && (
            <div className="flex rounded-lg border border-line p-0.5 text-xs font-medium">
              <button onClick={() => switchView("text")} className={`seg ${view === "text" ? "seg-on" : ""}`} title="Bản văn bản có công thức KaTeX">
                <FileText className="h-3.5 w-3.5" /><span className={onlySolutions ? "" : "hidden md:inline"}>{textLabel}</span>
              </button>
              <button onClick={() => switchView("pages")} className={`seg ${view === "pages" ? "seg-on" : ""}`} title="Bản gốc theo trang">
                <FileImage className="h-3.5 w-3.5" /><span className={onlySolutions ? "" : "hidden md:inline"}>{pagesLabel}</span>
              </button>
            </div>
          )}
          {view === "pages" && hasPages && (
            <span className="hidden text-xs tabular-nums text-soft md:inline">Trang {current}/{pages!.pages.length}</span>
          )}
          <div className="flex items-center">
            <button onClick={() => setScaleIdx((i) => Math.max(0, i - 1))} disabled={scaleIdx === 0} className="tool rounded-r-none" aria-label="Thu nhỏ"><Minus className="h-4 w-4" /></button>
            <span className="hidden h-9 w-12 items-center justify-center border-y border-line text-xs tabular-nums sm:inline-flex">{Math.round(scale * 100)}%</span>
            <button onClick={() => setScaleIdx((i) => Math.min(SCALES.length - 1, i + 1))} disabled={scaleIdx === SCALES.length - 1} className="tool rounded-l-none -ml-px sm:ml-0" aria-label="Phóng to"><Plus className="h-4 w-4" /></button>
          </div>
          {hasSolutions && (
            <button
              onClick={toggleSolutions}
              className={`tool w-auto gap-1.5 px-2.5 text-xs font-semibold ${solutionsOpen ? "bg-emerald-600 text-white hover:!bg-emerald-700" : "text-emerald-700 dark:text-emerald-300"}`}
              title={solutionsOpen ? "Ẩn tất cả lời giải" : "Hiện tất cả lời giải"}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span className="hidden lg:inline">{solutionsOpen ? "Ẩn lời giải" : "Hiện lời giải"}</span>
            </button>
          )}
          <button onClick={() => setSearchOpen((v) => !v)} className={`tool ${searchOpen ? "bg-surface-2" : ""}`} aria-label="Tìm trong ebook" title="Tìm trong ebook (Ctrl+F)"><Search className="h-4 w-4" /></button>
          <button onClick={handlePrint} className="tool hidden sm:inline-flex" aria-label="In" title="In / Lưu PDF"><Printer className="h-4 w-4" /></button>
          <ThemeToggle className="hidden sm:inline-flex" />
        </div>
      </div>

      {resume && (
        <div className="no-print fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm shadow-xl">
          <BookOpen className="h-4 w-4 text-brand" />
          <span>Bạn đang đọc dở ở trang {resume}.</span>
          <button className="font-semibold text-brand" onClick={() => { setView("pages"); setTimeout(() => scrollToPage(resume), 50); setResume(null); }}>Đọc tiếp</button>
          <button onClick={() => setResume(null)} aria-label="Đóng"><X className="h-4 w-4 text-soft" /></button>
        </div>
      )}

      <div className="mx-auto flex max-w-[1600px]">
        {/* Mục lục trái */}
        <aside className="no-print sticky top-[7.5rem] hidden h-[calc(100dvh-7.5rem)] w-72 shrink-0 overflow-y-auto border-r border-line p-4 lg:block">{toc}</aside>
        {tocOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden" onClick={() => setTocOpen(false)}>
            <div className="absolute inset-0 bg-black/40" />
            <aside className="absolute inset-y-0 left-0 w-[85%] max-w-sm overflow-y-auto bg-surface p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>{toc}</aside>
          </div>
        )}

        {/* Nội dung */}
        <div className="min-w-0 flex-1 px-3 py-6 sm:px-6">
          {view === "pages" && pages ? (
            <PageView pages={pages.pages} scale={scale} eager={printing} onPageChange={onPageChange} title={ebook.title} />
          ) : (
            <article
              className="ebook-text print-full prose prose-slate mx-auto max-w-3xl dark:prose-invert prose-headings:font-bold prose-h2:mt-10 prose-h2:border-b prose-h2:border-line prose-h2:pb-2 prose-p:my-2"
              style={{ ["--reader-size" as string]: `${1.0625 * scale}rem` }}
            >
              {textSections.map((s) => (
                <section key={s.key} id={`phan-${s.key}`} data-part={s.key} data-title={s.title}>
                  {unlocked?.[s.key] ? (
                    unlocked[s.key].content
                  ) : s.locked ? (
                    <>
                      <KhoaLoiGiai onUnlock={unlock} full={s.content === null} />
                      {s.content}
                    </>
                  ) : (
                    s.content
                  )}
                </section>
              ))}
              {hasPages && (
                <p className="no-print mt-12 rounded-xl border border-line bg-surface-2 p-4 font-sans text-sm not-prose">
                  Muốn xem đúng bố cục sách gốc (hình vẽ, bảng biểu)?{" "}
                  <button onClick={() => switchView("pages")} className="font-semibold text-brand">Mở bản gốc theo trang →</button>
                </p>
              )}
            </article>
          )}

          {/* Chủ đề trước / sau */}
          <nav className="no-print mx-auto mt-12 grid max-w-3xl gap-3 sm:grid-cols-2" aria-label="Chuyển chủ đề">
            {prev ? (
              <Link href={prev.href} className="group rounded-xl border border-line bg-card p-4 hover:shadow-md">
                <div className="flex items-center gap-1 text-xs text-soft"><ArrowLeft className="h-3.5 w-3.5" /> Chủ đề trước · {String(prev.n).padStart(2, "0")}</div>
                <div className="mt-1 font-semibold group-hover:text-brand">{prev.title}</div>
              </Link>
            ) : <span />}
            {next && (
              <Link href={next.href} className="group rounded-xl border border-line bg-card p-4 text-right hover:shadow-md">
                <div className="flex items-center justify-end gap-1 text-xs text-soft">Chủ đề tiếp theo · {String(next.n).padStart(2, "0")} <ArrowRight className="h-3.5 w-3.5" /></div>
                <div className="mt-1 font-semibold group-hover:text-brand">{next.title}</div>
              </Link>
            )}
          </nav>
        </div>

        {/* Tìm kiếm phải */}
        {searchOpen && (
          <ReaderSearch
            onClose={() => setSearchOpen(false)}
            onSearch={runSearch}
            onPick={goResult}
            scopeLabel={view === "pages" ? "bản gốc" : "bản văn bản"}
          />
        )}
      </div>

      {/* Nút mục lục nổi trên điện thoại */}
      <button
        onClick={() => setTocOpen(true)}
        className="no-print fixed bottom-5 right-5 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-lg lg:hidden"
        aria-label="Mục lục"
      >
        <AlignLeft className="h-5 w-5" />
      </button>
    </div>
  );
}

function PageJump({ total, current, onGo }: { total: number; current: number; onGo: (n: number) => void }) {
  const [v, setV] = useState("");
  return (
    <form
      className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        const n = Math.min(total, Math.max(1, Number(v)));
        if (n) onGo(n);
        setV("");
      }}
    >
      <span className="text-soft">Đến trang</span>
      <input
        value={v}
        onChange={(e) => setV(e.target.value.replace(/\D/g, ""))}
        inputMode="numeric"
        placeholder={String(current)}
        className="h-8 w-16 rounded-md border border-line bg-card px-2 text-center"
      />
      <span className="text-soft">/ {total}</span>
    </form>
  );
}

/** Ô nhập mật khẩu để xem lời giải của chủ đề. */
function KhoaLoiGiai({ onUnlock, full }: { onUnlock: (pw: string) => Promise<string | null>; full: boolean }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className={`no-print not-prose my-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 font-sans dark:border-emerald-900 dark:bg-emerald-950/25 ${full ? "px-6 py-8 text-center" : "px-4 py-4"}`}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!pw.trim() || busy) return;
        setBusy(true);
        setErr(await onUnlock(pw.trim()));
        setBusy(false);
      }}
    >
      <div className={`flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300 ${full ? "justify-center text-lg" : ""}`}>
        <Lock className={full ? "h-5 w-5" : "h-4 w-4"} /> Lời giải của chủ đề này được khoá
      </div>
      <p className="mt-1 text-sm text-soft">Nhập mật khẩu của chủ đề để xem lời giải và đáp án. Mật khẩu được nhớ trên máy này cho lần sau.</p>
      <div className={`mt-3 flex flex-wrap gap-2 ${full ? "justify-center" : ""}`}>
        <input
          value={pw}
          onChange={(e) => { setPw(e.target.value); setErr(null); }}
          placeholder="Mật khẩu, ví dụ ABCD-2345"
          autoComplete="off"
          spellCheck={false}
          aria-label="Mật khẩu lời giải"
          className="h-10 w-56 rounded-lg border border-line bg-card px-3 text-sm uppercase tracking-wider"
        />
        <button type="submit" disabled={busy} className="h-10 rounded-lg bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
          {busy ? "Đang mở…" : "Mở lời giải"}
        </button>
      </div>
      {err && <p className="mt-2 text-sm font-medium text-red-600 dark:text-red-400" role="alert">{err}</p>}
    </form>
  );
}
