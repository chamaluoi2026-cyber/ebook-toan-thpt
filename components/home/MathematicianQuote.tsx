"use client";

import { useState, useRef, type MouseEvent } from "react";
import { Award, Quote, Sparkles, ChevronRight, CheckCircle2, Landmark, BookOpen } from "lucide-react";

interface AchievementNote {
  year: string;
  title: string;
  detail: string;
}

interface Mathematician {
  id: string;
  name: string;
  era: string;
  title: string;
  badge: string;
  quote: string;
  subQuote: string;
  formula: string;
  formulaLabel: string;
  avatarUrl: string;
  initials: string;
  accentColor: string;
  highlightNote: string;
  achievements: AchievementNote[];
}

const MATHEMATICIANS: Mathematician[] = [
  {
    id: "ngo-bao-chau",
    name: "GS. Ngô Bảo Châu",
    era: "Sinh năm 1972 · Hà Nội, Việt Nam",
    title: "Nhà Toán học Việt Nam đầu tiên giành Huy chương Fields (2010)",
    badge: "Huy chương Fields 2010 · Giáo sư Đại học Chicago",
    quote:
      "Làm Toán không chỉ là áp dụng công thức có sẵn để giải một bài kiểm tra, mà là hành trình khám phá vẻ đẹp của sự thật, của trật tự ẩn giấu đằng sau những cấu trúc tưởng chừng hỗn độn.",
    subQuote:
      "Khi một học sinh tự mình hiểu được bản chất của một định lý thay vì học thuộc lòng, đó chính là khoảnh khắc tư duy Toán học thực sự nảy mầm.",
    formula: "∫_{G(F)\\G(𝔸)} f(x) dx  ⟷  Bổ đề cơ bản Langlands",
    formulaLabel: "Chứng minh Bổ đề cơ bản (Fundamental Lemma) trong Chương trình Langlands",
    avatarUrl: "/images/ngo-bao-chau.jpg",
    initials: "NBC",
    accentColor: "#1d4ed8",
    highlightNote: "2 lần Huy chương Vàng IMO tuyệt đối (42/42 điểm) & Huy chương Fields 2010",
    achievements: [
      {
        year: "1988 & 1989",
        title: "Kỷ lục 2 Huy chương Vàng Olympic Toán Quốc tế (IMO)",
        detail: "Người Việt Nam đầu tiên giành 2 HCV IMO liên tiếp, trong đó năm 1988 đạt điểm tuyệt đối 42/42.",
      },
      {
        year: "2008 – 2009",
        title: "Chứng minh “Bổ đề cơ bản” (Fundamental Lemma)",
        detail: "Giải quyết thành công giả thuyết tồn tại suốt 30 năm của Robert Langlands; được tạp chí Time bình chọn là 1 trong 10 phát kiến khoa học vĩ đại nhất năm 2009.",
      },
      {
        year: "2010 – nay",
        title: "Huy chương Fields & Viện Nghiên cứu Cao cấp về Toán (VIASM)",
        detail: "Nhận giải thưởng danh giá nhất thế giới Toán học tại Ấn Độ (2010) và sáng lập VIASM nhằm ươm mầm tài năng Toán học Việt Nam.",
      },
    ],
  },
  {
    id: "le-van-thiem",
    name: "GS. Lê Văn Thiêm",
    era: "1918 – 1991 · Hà Tĩnh, Việt Nam",
    title: "Người đặt nền móng cho nền Toán học hiện đại Việt Nam",
    badge: "Viện trưởng đầu tiên Viện Toán học Việt Nam · Giải thưởng Hồ Chí Minh",
    quote:
      "Toán học rèn luyện cho con người bản lĩnh suy nghĩ độc lập, chặt chẽ và kiên trì trước mọi bài toán lớn của cuộc đời cũng như của đất nước.",
    subQuote:
      "Mỗi bài toán khó được giải quyết bằng sự kiên nhẫn đều mở ra một chân trời nhận thức mới cho người học.",
    formula: "w = f(z),  z ∈ ℂ  ⟷  Lý thuyết hàm phân hình Nevanlinna",
    formulaLabel: "Giải quyết bài toán ngược của Lý thuyết phân bố giá trị hàm phân hình",
    avatarUrl: "/images/le-van-thiem.webp",
    initials: "LVT",
    accentColor: "#0f766e",
    highlightNote: "Tiến sĩ Toán học đầu tiên của Việt Nam · Khai sinh Viện Toán học & kỳ thi IMO Việt Nam",
    achievements: [
      {
        year: "1945 – 1949",
        title: "Tiến sĩ Toán học đầu tiên của Việt Nam tại Châu Âu",
        detail: "Bảo vệ xuất sắc luận án Tiến sĩ tại Đại học Göttingen (Đức) và Tiến sĩ Quốc gia tại Đại học Paris (Pháp) dưới sự hướng dẫn của Rolf Nevanlinna.",
      },
      {
        year: "1949 – 1950",
        title: "Công trình Bài toán ngược hàm phân hình (Định lý Lê Văn Thiêm)",
        detail: "Một trong những người đầu tiên trên thế giới giải quyết trọn vẹn bài toán ngược của lý thuyết phân bố giá trị Nevanlinna.",
      },
      {
        year: "1970 – 1974",
        title: "Chủ tịch đầu tiên Hội Toán học & Đưa Việt Nam dự thi IMO",
        detail: "Sáng lập Viện Toán học Việt Nam, tạp chí Acta Mathematica Vietnamica và dẫn đoàn học sinh Việt Nam lần đầu dự thi IMO (1974).",
      },
    ],
  },
  {
    id: "carl-gauss",
    name: "Carl Friedrich Gauss",
    era: "1777 – 1855 · Brunswick, Đức",
    title: "“Hoàng tử của các nhà Toán học” (Princeps Mathematicorum)",
    badge: "Số học · Giải tích · Hình học vi phân · Xác suất thống kê",
    quote:
      "Toán học là nữ hoàng của các ngành khoa học, và Số học chính là vương miện rực rỡ nhất của nữ hoàng ấy. Điều mang lại hạnh phúc lớn nhất không phải là đã biết, mà là quá trình học để biết.",
    subQuote:
      "Sự quyến rũ của một chứng minh Toán học nằm ở chỗ: từ những tiên đề giản dị nhất, ta chạm tới những quy luật vĩnh cửu của vũ trụ.",
    formula: "1 + 2 + … + n = n(n + 1)/2   ·   f(x) = (1 / σ√2π)·e^{-(x-μ)²/2σ²}",
    formulaLabel: "Tổng cấp số cộng (Toán 11) & Phân phối chuẩn hình chuông Gauss (Xác suất thống kê)",
    avatarUrl: "/images/carl-friedrich-gauss.webp",
    initials: "CFG",
    accentColor: "#b45309",
    highlightNote: "Định lý cơ bản của Đại số · Cấp số cộng · Phân phối chuẩn Gauss & Số học đồng dư",
    achievements: [
      {
        year: "1796 (19 tuổi)",
        title: "Dựng đa giác đều 17 cạnh & Số học đồng dư",
        detail: "Chứng minh khả năng dựng hình thất thập giác đều bằng thước và compa — bài toán làm bó tay giới Toán học suốt hơn 2.000 năm từ thời Hy Lạp cổ đại.",
      },
      {
        year: "1799 – 1801",
        title: "Định lý cơ bản của Đại số & Kiệt tác Disquisitiones Arithmeticae",
        detail: "Chứng minh mọi đa thức bậc n đều có đủ n nghiệm phức và xây dựng toàn bộ nền tảng Lý thuyết Số hiện đại.",
      },
      {
        year: "1809 – 1827",
        title: "Phân phối chuẩn Gauss, Bình phương tối thiểu & Hình học vi phân",
        detail: "Phát minh phương pháp bình phương tối thiểu, hàm mật độ xác suất chuẩn (hình chuông Gauss) và Định lý Tuyệt diệu (Theorema Egregium).",
      },
    ],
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

        {/* Thanh chọn nhanh Nhà toán học có kèm ảnh avatar thu nhỏ */}
        <div className="relative z-10 mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-line/80 pb-5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-brand/10 text-brand dark:bg-blue-400/20 dark:text-blue-300">
              <Landmark className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-bold sm:text-lg">Gương mặt &amp; Thành tựu Toán học Vĩ đại</h2>
              <p className="text-xs text-soft">Chọn nhà Toán học để xem chân dung, danh ngôn và các cột mốc lịch sử</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {MATHEMATICIANS.map((m, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex cursor-pointer items-center gap-2 rounded-full border py-1 pl-1.5 pr-3.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-brand bg-brand text-white shadow-sm shadow-brand/25 dark:border-blue-500 dark:bg-blue-600"
                      : "border-line bg-surface-2/80 text-soft hover:border-brand/40 hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.avatarUrl}
                    alt={m.name}
                    className="h-6 w-6 rounded-full object-cover object-top ring-1 ring-white/40"
                  />
                  <span>{m.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 grid items-start gap-8 lg:grid-cols-[270px_1fr]">
          {/* Cột trái: Chân dung nhà toán học & Note tóm tắt thành tựu nổi bật */}
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              {/* Vòng quỹ đạo toán học xoay nhẹ quanh ảnh */}
              <div
                className="math-orbit-cw pointer-events-none absolute -inset-3 rounded-full border border-dashed border-brand/35 dark:border-blue-400/35"
                aria-hidden
              />
              <div
                className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-tr from-brand/25 via-accent/20 to-transparent blur-sm transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden
              />

              <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-card bg-surface-2 shadow-xl transition-transform duration-500 group-hover:scale-[1.03]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={current.avatarUrl}
                  src={current.avatarUrl}
                  alt={`Chân dung ${current.name}`}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* Huy chương góc dưới ảnh */}
              <div className="absolute -bottom-2.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-amber-400/40 bg-amber-500 px-3 py-1 text-[11px] font-bold text-white shadow-md">
                <Award className="h-3.5 w-3.5" />
                <span>Tinh hoa Toán học</span>
              </div>
            </div>

            <h3 className="mt-6 text-xl font-bold tracking-tight">{current.name}</h3>
            <span className="mt-0.5 text-[11px] font-medium text-brand dark:text-blue-300">
              {current.era}
            </span>
            <p className="mt-1.5 max-w-[250px] text-xs leading-relaxed text-soft">{current.title}</p>

            {/* Note nhỏ tóm tắt dưới chân dung */}
            <div className="mt-4 w-full rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-3 text-left dark:border-amber-400/25 dark:bg-amber-400/10">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span>Dấu ấn lớn nhất</span>
              </div>
              <p className="mt-1 text-xs font-medium leading-relaxed text-ink/90 dark:text-slate-200">
                {current.highlightNote}
              </p>
            </div>
          </div>

          {/* Cột phải: Lời nói trích dẫn, Note 3 thành tựu lớn nhất & Công thức tiêu biểu */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3 py-1 text-xs font-semibold text-brand dark:text-blue-300">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  {current.badge}
                </span>
              </div>

              {/* Khối trích dẫn chính */}
              <blockquote className="relative mt-4">
                <Quote
                  className="mb-1.5 h-7 w-7 text-brand/25 transition-transform duration-300 group-hover:scale-110 group-hover:text-brand/45 dark:text-blue-400/30"
                  aria-hidden
                />
                <p className="font-serif text-lg font-medium leading-relaxed text-ink sm:text-xl dark:text-slate-100">
                  “{current.quote}”
                </p>
                <p className="mt-2.5 text-sm leading-relaxed text-soft">
                  {current.subQuote}
                </p>
              </blockquote>

              {/* Note các thành tựu lớn nhất của Nhà toán học */}
              <div className="mt-6">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-soft">
                    Ghi chú các thành tựu lớn nhất của {current.name}
                  </span>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {current.achievements.map((ach) => (
                    <div
                      key={ach.title}
                      className="rounded-2xl border border-line bg-surface-2/65 p-3.5 transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:bg-surface-2"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 rounded-md bg-brand/10 px-2 py-0.5 font-mono text-[11px] font-bold text-brand dark:bg-blue-400/20 dark:text-blue-300">
                          {ach.year}
                        </span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <h4 className="mt-2 text-xs font-bold leading-snug text-ink dark:text-white">
                        {ach.title}
                      </h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-soft">
                        {ach.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Thanh công thức biểu tượng gắn với nhà toán học */}
            <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface-2/80 px-4 py-3 sm:flex-row sm:items-center">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-soft">
                  Công thức &amp; Định lý gắn liền tên tuổi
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
                <span>Nhà Toán học tiếp theo</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
