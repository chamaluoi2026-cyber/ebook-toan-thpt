"use client";

import { useState, useRef, type MouseEvent } from "react";
import { Award, Quote, Sparkles, ChevronRight } from "lucide-react";

interface Mathematician {
  id: string;
  name: string;
  title: string;
  badge: string;
  quote: string;
  subQuote: string;
  formula: string;
  formulaLabel: string;
  avatarUrl?: string;
  initials: string;
  accentColor: string;
}

const MATHEMATICIANS: Mathematician[] = [
  {
    id: "ngo-bao-chau",
    name: "GS. Ngô Bảo Châu",
    title: "Nhà Toán học Việt Nam đầu tiên giành Huy chương Fields (2010)",
    badge: "Huy chương Fields 2010 · Giáo sư Đại học Chicago",
    quote:
      "Làm Toán không chỉ là áp dụng công thức có sẵn để giải một bài kiểm tra, mà là hành trình khám phá vẻ đẹp của sự thật, của trật tự ẩn giấu đằng sau những cấu trúc tưởng chừng hỗn độn.",
    subQuote:
      "Khi một học sinh tự mình hiểu được bản chất của một định lý thay vì học thuộc lòng, đó chính là khoảnh khắc tư duy Toán học thực sự nảy mầm.",
    formula: "∫_{G(F)\\G(𝔸)} f(x) dx  ⟷  Bổ đề cơ bản Langlands",
    formulaLabel: "Công trình Bổ đề cơ bản (Fundamental Lemma) trong Chương trình Langlands",
    avatarUrl: "/images/ngo-bao-chau.jpg",
    initials: "NBC",
    accentColor: "#1d4ed8",
  },
  {
    id: "le-van-thiem",
    name: "GS. Lê Văn Thiêm",
    title: "Người đặt nền móng cho nền Toán học hiện đại Việt Nam",
    badge: "Viện trưởng đầu tiên Viện Toán học Việt Nam",
    quote:
      "Toán học rèn luyện cho con người bản lĩnh suy nghĩ độc lập, chặt chẽ và kiên trì trước mọi bài toán lớn của cuộc đời cũng như của đất nước.",
    subQuote:
      "Mỗi bài toán khó được giải quyết bằng sự kiên nhẫn đều mở ra một chân trời nhận thức mới cho người học.",
    formula: "w = f(z),  z ∈ ℂ  ⟷  Lý thuyết hàm phân hình Nevanlinna",
    formulaLabel: "Công trình nghiên cứu bài toán ngược của Lý thuyết phân bố giá trị hàm phân hình",
    initials: "LVT",
    accentColor: "#0f766e",
  },
  {
    id: "carl-gauss",
    name: "Carl Friedrich Gauss",
    title: "“Hoàng tử của các nhà Toán học” (1777 – 1855)",
    badge: "Số học · Giải tích · Hình học vi phân · Thiên văn",
    quote:
      "Toán học là nữ hoàng của các ngành khoa học, và Số học chính là vương miện rực rỡ nhất của nữ hoàng ấy. Điều mang lại hạnh phúc lớn nhất không phải là đã biết, mà là quá trình học để biết.",
    subQuote:
      "Sự quyến rũ của một chứng minh Toán học nằm ở chỗ: từ những tiên đề giản dị nhất, ta chạm tới những quy luật vĩnh cửu của vũ trụ.",
    formula: "1 + 2 + 3 + … + n = n(n + 1) / 2",
    formulaLabel: "Tổng cấp số cộng nổi tiếng Gauss tìm ra từ năm 7 tuổi",
    initials: "CFG",
    accentColor: "#b45309",
  },
];

export function MathematicianQuote() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, hovered: false });
  const cardRef = useRef<HTMLDivElement>(null);

  const current = MATHEMATICIANS[activeIndex];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSpotlight({ x, y, hovered: true });
  };

  const handleMouseLeave = () => {
    setSpotlight((s) => ({ ...s, hovered: false }));
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="group relative overflow-hidden rounded-3xl border border-line bg-card p-6 shadow-lg transition-all duration-300 hover:border-brand/40 hover:shadow-2xl sm:p-10"
      >
        {/* Hiệu ứng Spotlight phát sáng theo vị trí chuột */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.hovered ? 1 : 0.35,
            background: `radial-gradient(560px circle at ${spotlight.x}% ${spotlight.y}%, rgba(29, 78, 216, 0.11), rgba(217, 119, 6, 0.06), transparent 70%)`,
          }}
          aria-hidden
        />

        {/* Ký hiệu Toán học chìm trang trí chuyển động nhẹ khi hover */}
        <div
          className="pointer-events-none absolute -right-6 -top-8 select-none font-serif text-[9rem] font-bold leading-none text-brand/[0.04] transition-transform duration-500 group-hover:-translate-x-3 group-hover:translate-y-2 dark:text-blue-400/[0.05]"
          aria-hidden
        >
          ∫∑π
        </div>

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[260px_1fr]">
          {/* Cột trái: Chân dung nhà toán học & Huy hiệu danh dự */}
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {/* Vòng quỹ đạo toán học xoay nhẹ quanh ảnh khi đưa chuột vào */}
              <div
                className="pointer-events-none absolute -inset-2.5 rounded-full border border-dashed border-brand/35 transition-transform duration-700 group-hover:rotate-45 group-hover:scale-105 dark:border-blue-400/35"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-tr from-brand/25 via-accent/20 to-transparent blur-sm transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden
              />

              <div className="relative h-44 w-44 overflow-hidden rounded-full border-4 border-card bg-surface-2 shadow-xl transition-transform duration-500 group-hover:scale-[1.03]">
                {current.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current.avatarUrl}
                    alt={`Chân dung ${current.name}`}
                    className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div
                    className="flex h-full w-full flex-col items-center justify-center text-white"
                    style={{
                      background: `linear-gradient(135deg, ${current.accentColor}, #0f172a)`,
                    }}
                  >
                    <span className="font-serif text-4xl font-bold tracking-wider">{current.initials}</span>
                    <span className="mt-1 font-serif text-xs opacity-75">∀x ∈ ℝ</span>
                  </div>
                )}
              </div>

              {/* Huy chương góc dưới ảnh */}
              <div className=" -bottom-2.5 left-1/2 -translate-x-1/2 absolute inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-400/40 bg-amber-500 px-3 py-1 text-[11px] font-bold text-white shadow-md">
                <Award className="h-3.5 w-3.5" />
                <span>Truyền cảm hứng Toán học</span>
              </div>
            </div>

            <h3 className="mt-6 text-xl font-bold tracking-tight">{current.name}</h3>
            <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-soft">{current.title}</p>
          </div>

          {/* Cột phải: Lời nói trích dẫn & Công thức tiêu biểu */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-semibold text-brand dark:text-blue-300">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  {current.badge}
                </span>

                {/* Nút chuyển đổi giữa các nhà toán học lớn */}
                <div className="flex items-center gap-1.5">
                  {MATHEMATICIANS.map((m, idx) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all ${
                        idx === activeIndex
                          ? "bg-brand text-white shadow-xs"
                          : "border border-line bg-surface hover:border-brand/40 text-soft hover:text-ink dark:hover:text-white"
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Khối trích dẫn chính */}
              <blockquote className="relative mt-5">
                <Quote
                  className="mb-2 h-8 w-8 text-brand/25 transition-transform duration-300 group-hover:scale-110 group-hover:text-brand/45 dark:text-blue-400/30"
                  aria-hidden
                />
                <p className="font-serif text-lg font-medium leading-relaxed text-ink sm:text-xl dark:text-slate-100">
                  “{current.quote}”
                </p>
                <p className="mt-3 text-sm leading-relaxed text-soft">
                  {current.subQuote}
                </p>
              </blockquote>
            </div>

            {/* Thanh công thức biểu tượng gắn với nhà toán học */}
            <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface-2/80 px-4 py-3 sm:flex-row sm:items-center">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-soft">
                  Dấu ấn Toán học tiêu biểu
                </div>
                <div className="mt-0.5 font-serif text-sm font-bold text-brand dark:text-blue-300">
                  {current.formula}
                </div>
                <div className="text-xs text-soft">{current.formulaLabel}</div>
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % MATHEMATICIANS.length)}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 self-start rounded-xl border border-line bg-card px-3.5 py-2 text-xs font-semibold transition-all hover:border-brand hover:text-brand sm:self-center dark:hover:text-blue-300"
              >
                <span>Danh ngôn tiếp theo</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
