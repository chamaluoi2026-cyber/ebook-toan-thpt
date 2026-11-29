import type { Ebook } from "@/types/ebook";

// Bảng màu theo chương — mỗi chương một gam để danh sách dễ phân biệt.
const PALETTE = [
  ["#1d4ed8", "#93c5fd"],
  ["#0f766e", "#5eead4"],
  ["#b45309", "#fcd34d"],
  ["#7c3aed", "#c4b5fd"],
  ["#be123c", "#fda4af"],
  ["#0369a1", "#7dd3fc"],
  ["#4d7c0f", "#bef264"],
  ["#9333ea", "#f0abfc"],
  ["#c2410c", "#fdba74"],
  ["#0e7490", "#67e8f9"],
];

function chapterIndex(e: Ebook) {
  const m = e.chapter?.match(/Chương\s+(\d+)/);
  return m ? Number(m[1]) - 1 : e.topicNumber;
}

const MOTIFS = ["∀x", "∑", "√", "π", "∫", "Δ", "→", "≤", "∞", "%"];

/** Bìa sách tự vẽ (SVG) khi metadata không có ảnh bìa riêng. */
export function EbookCover({ ebook, className = "" }: { ebook: Ebook; className?: string }) {
  if (ebook.coverUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={ebook.coverUrl} alt={`Bìa ${ebook.title}`} className={`aspect-[3/4] w-full object-cover ${className}`} />;
  }
  const idx = chapterIndex(ebook) % PALETTE.length;
  const [c1, c2] = PALETTE[idx];
  const motif = MOTIFS[idx];
  const isReview = ebook.type === "de-on-tap";
  return (
    <div className={`relative aspect-[3/4] w-full overflow-hidden transition-transform duration-500 group-hover:scale-[1.03] ${className}`} style={{ background: c1 }}>
      <svg viewBox="0 0 300 400" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id={`g${ebook.topicNumber}-${ebook.grade}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="white" strokeOpacity="0.09" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="300" height="400" fill={`url(#g${ebook.topicNumber}-${ebook.grade})`} />
        <circle cx="250" cy="80" r="110" fill={c2} fillOpacity="0.22" className="transition-transform duration-700 group-hover:scale-110" />
        <circle cx="40" cy="380" r="80" fill={c2} fillOpacity="0.15" className="transition-transform duration-700 group-hover:translate-x-2 group-hover:-translate-y-2" />
        <text
          x="285"
          y="370"
          textAnchor="end"
          fontSize="150"
          fontFamily="Noto Serif, serif"
          fontStyle="italic"
          fill="white"
          fillOpacity="0.14"
          className="origin-bottom-right transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-6 group-hover:scale-110"
        >
          {motif}
        </text>
        <rect x="0" y="0" width="10" height="400" fill="black" fillOpacity="0.18" />
      </svg>
      <div className="absolute inset-0 flex flex-col p-[9%] text-white">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] opacity-90">
          <span>Toán {ebook.grade}</span>
          <span>{isReview ? "Ôn tập" : "Chuyên đề"}</span>
        </div>
        <div className="mt-[14%] font-serif text-[clamp(2.2rem,7vw,3.4rem)] leading-none font-bold opacity-95 transition-transform duration-300 group-hover:translate-x-1">
          {String(ebook.topicNumber).padStart(2, "0")}
        </div>
        <div className="mt-auto">
          <div className="mb-2 h-0.5 w-8 transition-all duration-300 group-hover:w-14" style={{ background: c2 }} />
          <div className="text-[clamp(0.85rem,2.4vw,1.05rem)] font-bold leading-snug [text-wrap:balance]">{ebook.title}</div>
        </div>
      </div>
    </div>
  );
}
