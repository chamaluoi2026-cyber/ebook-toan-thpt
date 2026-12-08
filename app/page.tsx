import Link from "next/link";
import { ArrowRight, BookOpenCheck, Calculator, MoonStar, Search, Smartphone, Sigma } from "lucide-react";
import { getAllEbooks, getEbooksByGrade, getGrades } from "@/lib/content";
import { EbookCard } from "@/components/ebook/EbookCard";
import { OpenClasses } from "@/components/lop-hoc/OpenClasses";
import { InteractiveMathHero } from "@/components/home/InteractiveMathHero";
import { MathematicianQuote } from "@/components/home/MathematicianQuote";
import { MathFormulaTicker, MathMotionLab } from "@/components/home/MathMotionLab";
import { getSiteSettings } from "@/lib/site-settings";

const FLOATING_SYMBOLS = [
  { char: "∫", top: "12%", left: "6%", size: "text-3xl", delay: "0s" },
  { char: "∑", top: "22%", left: "48%", size: "text-2xl", delay: "1.4s" },
  { char: "π", top: "74%", left: "9%", size: "text-2xl", delay: "2.8s" },
  { char: "√x", top: "82%", left: "44%", size: "text-xl", delay: "0.9s" },
  { char: "∞", top: "14%", left: "92%", size: "text-2xl", delay: "2.1s" },
  { char: "Δ = b² - 4ac", top: "64%", left: "28%", size: "text-sm", delay: "1.8s" },
  { char: "lim f(x)", top: "10%", left: "34%", size: "text-base", delay: "3.2s" },
  { char: "sin²α + cos²α = 1", top: "88%", left: "78%", size: "text-xs", delay: "0.5s" },
];

export default async function HomePage() {
  const settings = await getSiteSettings();
  const grades = getGrades();
  const all = getAllEbooks();
  const featured = all.filter((e) => e.featured).slice(0, 6);
  const recent = [...all]
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "") || b.grade - a.grade || a.order - b.order)
    .slice(0, 4);
  const totalPages = all.reduce((s, e) => s + e.pageCount, 0);

  return (
    <>
      {/* Banner chính có chuyển động Toán học & tương tác chuột */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-paper absolute inset-0 opacity-75" aria-hidden />

        {/* Các ký hiệu Toán học & hình học tọa độ chuyển động trên nền giấy kẻ ô */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          {/* Vòng tròn lượng giác lớn xoay chậm ở góc trái */}
          <div className="math-orbit-ccw absolute -left-24 -top-24 h-80 w-80 rounded-full border border-dashed border-brand/15 dark:border-blue-400/15" />
          <div className="math-orbit-cw absolute -bottom-28 right-1/4 h-72 w-72 rounded-full border border-dashed border-accent/15" />

          {/* Vectơ hình học & hệ trục tọa độ mờ */}
          <svg
            viewBox="0 0 800 400"
            className="absolute inset-0 h-full w-full opacity-[0.08] dark:opacity-[0.11]"
          >
            <defs>
              <marker id="hero-vec-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
              </marker>
            </defs>
            <path
              d="M 60 320 Q 240 120 420 260 T 760 110"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <line
              x1="120"
              y1="290"
              x2="260"
              y2="190"
              stroke="currentColor"
              strokeWidth="2"
              markerEnd="url(#hero-vec-arrow)"
            />
            <polygon points="480,95 535,175 430,175" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          {FLOATING_SYMBOLS.map((item, idx) => (
            <span
              key={idx}
              style={{ top: item.top, left: item.left, animationDelay: item.delay }}
              className={`math-bg-symbol absolute select-none font-serif font-bold text-brand/15 dark:text-blue-400/15 ${item.size}`}
            >
              {item.char}
            </span>
          ))}
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 md:py-18 lg:grid-cols-[1.12fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3.5 py-1.5 text-xs font-semibold text-soft shadow-2xs transition hover:border-brand/50">
              <Sigma className="h-3.5 w-3.5 text-accent" /> Chương trình GDPT 2018 · Tương tác trực quan
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl">
              {settings.site_name} <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-brand via-blue-600 to-accent bg-clip-text text-transparent dark:from-blue-400 dark:via-sky-300 dark:to-amber-300">
                Học Toán THPT theo từng chủ đề
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-soft">
              {settings.hero_intro}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/lich-hoc" className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-white shadow-md shadow-brand/20 transition-all hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-lg">
                Đăng ký ca học <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/lich-hoc#lich-cua-em" className="inline-flex h-12 items-center rounded-xl border border-line bg-card px-6 font-semibold transition-all hover:-translate-y-0.5 hover:bg-surface-2">
                Xem lịch học của em
              </Link>
            </div>
            <form action="/search" className="mt-6 flex max-w-xl gap-2.5">
              <div className="group relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-soft transition-colors group-focus-within:text-brand" />
                <input
                  name="q"
                  placeholder="Ví dụ: mệnh đề phủ định, tích vô hướng, hàm số bậc hai…"
                  className="h-12 w-full rounded-xl border border-line bg-card pl-11 pr-3 outline-none transition-all focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
              <button className="h-12 cursor-pointer rounded-xl bg-brand px-6 font-semibold text-white shadow-md shadow-brand/20 transition-all hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-lg">
                Tìm kiếm
              </button>
            </form>

            {/* Gợi ý từ khóa nhanh */}
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 text-xs text-soft">
              <span>Gợi ý nhanh:</span>
              {["Mệnh đề", "Tập hợp", "Hàm số bậc hai", "Vectơ", "Hệ thức lượng"].map((kw) => (
                <Link
                  key={kw}
                  href={`/search?q=${encodeURIComponent(kw)}`}
                  className="rounded-full border border-line bg-card/80 px-2.5 py-0.5 font-medium transition-all hover:-translate-y-0.5 hover:border-brand hover:text-brand dark:hover:text-blue-300"
                >
                  {kw}
                </Link>
              ))}
            </div>

            <dl className="mt-8 grid max-w-lg grid-cols-3 gap-3 text-sm">
              {[
                { label: "Chuyên đề & Đề", value: all.length, suffix: "ebook" },
                { label: "Trang nội dung", value: totalPages.toLocaleString("vi-VN"), suffix: "trang" },
                { label: "Khối lớp THPT", value: "10 · 11 · 12", suffix: "GDPT 2018" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="group rounded-xl border border-line bg-card/85 p-3.5 backdrop-blur-xs transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-md"
                >
                  <dt className="text-xs text-soft">{stat.label}</dt>
                  <dd className="mt-1 text-xl font-bold tracking-tight transition-colors group-hover:text-brand sm:text-2xl dark:group-hover:text-blue-300">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Khối Đồ thị & Thẻ Toán học tương tác khi đưa chuột vào */}
          <InteractiveMathHero />
        </div>
      </section>

      {/* Dải băng chuyền Công thức Toán học THPT chuyển động liên tục */}
      <MathFormulaTicker />

      {/* Ca học đang mở (mục 8.1 đặc tả) */}
      <OpenClasses />

      {/* Chọn lớp */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold">Chọn khối lớp</h2>
            <p className="mt-1 text-sm text-soft">Lộ trình chuyên đề và đề ôn tập phân theo từng chương sách giáo khoa mới</p>
          </div>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {grades.map((g) => {
            const count = getEbooksByGrade(g.grade).length;
            const gradeSymbol = g.grade === 10 ? "∀x ∈ ℝ" : g.grade === 11 ? "lim f(x)" : "∫ f(x)dx";
            return (
              <Link
                key={g.grade}
                href={`/lop/${g.grade}`}
                className="group relative overflow-hidden rounded-2xl border border-line bg-card p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-brand/45 hover:shadow-xl"
              >
                <div
                  className="pointer-events-none absolute -right-4 -top-6 select-none font-serif text-[7rem] font-bold leading-none opacity-[0.08] transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6"
                  style={{ color: g.color }}
                >
                  {g.grade}
                </div>

                {/* Đồ họa hình học mini động theo từng khối lớp */}
                <svg
                  viewBox="0 0 120 48"
                  className="pointer-events-none absolute bottom-12 right-4 h-11 w-28 opacity-25 transition-all duration-500 group-hover:scale-110 group-hover:opacity-55"
                  aria-hidden
                >
                  {g.grade === 10 && (
                    <>
                      <path d="M 8 40 Q 60 -12 112 40" fill="none" stroke={g.color} strokeWidth="2.2" />
                      <circle cx="60" cy="14" r="3.5" fill={g.color} />
                    </>
                  )}
                  {g.grade === 11 && (
                    <path
                      d="M 6 24 C 24 4, 42 4, 60 24 C 78 44, 96 44, 114 24"
                      fill="none"
                      stroke={g.color}
                      strokeWidth="2.2"
                    />
                  )}
                  {g.grade === 12 && (
                    <>
                      <path d="M 10 38 C 35 36, 55 8, 110 10 L 110 42 L 10 42 Z" fill={g.color} fillOpacity="0.18" />
                      <path d="M 10 38 C 35 36, 55 8, 110 10" fill="none" stroke={g.color} strokeWidth="2.2" />
                    </>
                  )}
                </svg>

                <div className="flex items-center justify-between">
                  <div
                    className="inline-flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white shadow-md transition-transform duration-300 group-hover:scale-110"
                    style={{ background: g.color }}
                  >
                    {g.grade}
                  </div>
                  <span className="rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-serif text-xs font-semibold text-soft transition-colors group-hover:border-brand/30 group-hover:text-brand dark:group-hover:text-blue-300">
                    {gradeSymbol}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-bold transition-colors group-hover:text-brand dark:group-hover:text-blue-300">
                  {g.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-soft">{g.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line/70 pt-4 text-sm">
                  <span className={count ? "font-semibold" : "text-soft"}>
                    {count ? `${count} chủ đề chuyên sâu` : "Sắp ra mắt"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-brand dark:text-blue-300">
                    <span>Khám phá</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Phòng thí nghiệm chuyển động Toán học trực quan */}
      <MathMotionLab />

      {/* Góc Truyền cảm hứng & Trích dẫn của Nhà Toán học nổi tiếng */}
      <MathematicianQuote />

      {/* Nổi bật */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 pt-4 sm:px-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold">Chủ đề nổi bật</h2>
              <p className="mt-1 text-sm text-soft">Các chuyên đề trọng tâm kèm lời giải chi tiết từng bước</p>
            </div>
            <Link
              href="/lop/10"
              className="group inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline dark:text-blue-300"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {featured.map((e) => <EbookCard key={e.urlSlug} ebook={e} compact />)}
          </div>
        </section>
      )}

      {/* Mới cập nhật */}
      <section className="border-y border-line bg-surface-2">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold">Mới cập nhật</h2>
          <div className="mt-6 grid gap-3.5 md:grid-cols-2">
            {recent.map((e) => (
              <Link
                key={e.urlSlug}
                href={`/ebook/${e.urlSlug}`}
                className="group flex min-w-0 items-center gap-4 rounded-xl border border-line bg-card p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/45 hover:shadow-md"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand font-serif text-lg font-bold text-white transition-transform duration-300 group-hover:scale-105">
                  {String(e.topicNumber).padStart(2, "0")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold transition-colors group-hover:text-brand dark:group-hover:text-blue-300">
                    {e.title}
                  </div>
                  <div className="truncate text-xs text-soft">Toán {e.grade} · {e.chapter} · {e.pageCount} trang</div>
                </div>
                <ArrowRight className="ml-auto h-4 w-4 shrink-0 text-soft transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Giới thiệu */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-2xl font-bold">Về nền tảng</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: BookOpenCheck, t: "Đọc ngay trên web", d: "Không cần tải PDF. Mục lục, nhảy trang, ghi nhớ vị trí đang đọc." },
            { icon: Calculator, t: "Công thức chuẩn", d: "Giữ nguyên trang gốc; bản văn bản hiển thị công thức bằng KaTeX." },
            { icon: Smartphone, t: "Mọi thiết bị", d: "Tối ưu cho điện thoại, máy tính bảng và máy tính." },
            { icon: MoonStar, t: "Đọc thoải mái", d: "Chế độ tối, phóng to – thu nhỏ, tìm kiếm trong từng ebook." },
          ].map(({ icon: Icon, t, d }) => (
            <div
              key={t}
              className="group rounded-2xl border border-line bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-lg"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent transition-transform duration-300 group-hover:scale-110 group-hover:bg-accent group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 font-semibold transition-colors group-hover:text-brand dark:group-hover:text-blue-300">{t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-soft">{d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
