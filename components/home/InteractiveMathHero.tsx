"use client";

import { useState, useRef, useEffect, type MouseEvent } from "react";
import { CheckCircle2, Sparkles, Compass, TrendingUp, FunctionSquare, Play, Pause } from "lucide-react";

type MathMode = "parabola" | "sine" | "circle";

export function InteractiveMathHero() {
  const [mouse, setMouse] = useState({ x: 0.5, y: 0.5, active: false });
  const [autoX, setAutoX] = useState(0.32);
  const [autoPlay, setAutoPlay] = useState(true);
  const [quizAnswer, setQuizAnswer] = useState<"A" | "B" | null>("A");
  const [mode, setMode] = useState<MathMode>("parabola");
  const containerRef = useRef<HTMLDivElement>(null);

  // Tự động quét điểm M(x, y) mượt mà trên đồ thị khi người dùng không rê chuột vào
  useEffect(() => {
    if (mouse.active || !autoPlay) return;
    let frameId: number;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const nextX = 0.5 + 0.38 * Math.sin(elapsed * 1.15);
      setAutoX(nextX);
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [mouse.active, autoPlay]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setMouse({ x, y, active: true });
  };

  const handleMouseLeave = () => {
    setMouse((prev) => ({ ...prev, x: 0.5, y: 0.5, active: false }));
  };

  const activeX = mouse.active ? mouse.x : autoX;
  const activeY = mouse.active ? mouse.y : 0.5 + 0.15 * Math.cos(autoX * Math.PI * 2);

  // Góc nghiêng 3D nhẹ khi di chuột
  const rotateX = mouse.active ? (0.5 - mouse.y) * 10 : 1.5;
  const rotateY = mouse.active ? (mouse.x - 0.5) * 12 : -2;

  // Tọa độ toán học tương ứng vị trí khảo sát [-2, 2]
  const mathX = Number(((activeX - 0.5) * 4).toFixed(2));
  const mathY =
    mode === "parabola"
      ? Number((mathX * mathX - 1).toFixed(2))
      : mode === "sine"
        ? Number(Math.sin(mathX * 1.5).toFixed(2))
        : Number(Math.sqrt(Math.max(0, 4 - mathX * mathX)).toFixed(2));

  // Hệ số góc f'(x) thực tế để hiển thị
  const derivativeVal =
    mode === "parabola"
      ? Number((2 * mathX).toFixed(2))
      : mode === "sine"
        ? Number((1.5 * Math.cos(mathX * 1.5)).toFixed(2))
        : Number((-mathX / Math.max(0.2, Math.sqrt(Math.max(0.04, 4 - mathX * mathX)))).toFixed(2));

  // Điểm di chuyển trên SVG (viewBox 0 0 360 150)
  const svgX = 30 + activeX * 300;
  const tNorm = (activeX - 0.5) * 2; // [-1, 1]
  const svgY =
    mode === "parabola"
      ? 115 - tNorm * tNorm * 78
      : mode === "sine"
        ? 75 - Math.sin(tNorm * Math.PI) * 48
        : 120 - Math.sqrt(Math.max(0, 1 - tNorm * tNorm)) * 85;

  // Hệ số đạo hàm / tiếp tuyến trên hệ tọa độ SVG
  const slope =
    mode === "parabola"
      ? -tNorm * 1.05
      : mode === "sine"
        ? -Math.cos(tNorm * Math.PI) * 0.95
        : (tNorm / Math.max(0.25, Math.sqrt(Math.max(0.05, 1 - tNorm * tNorm)))) * 0.65;

  const tangentDx = 50;
  const tangentDy = slope * tangentDx;

  const floatingBadges = [
    { symbol: "∫ f(x)dx", top: "-6%", left: "-5%", dx: -20, dy: -14, color: "from-blue-600 to-indigo-600" },
    { symbol: "∑ k²", top: "8%", right: "-6%", dx: 24, dy: -16, color: "from-amber-500 to-orange-600" },
    { symbol: "∀x ∈ ℝ", bottom: "14%", left: "-7%", dx: -22, dy: 16, color: "from-emerald-600 to-teal-600" },
    { symbol: "e^{iπ} + 1 = 0", bottom: "-5%", right: "4%", dx: 18, dy: 22, color: "from-purple-600 to-pink-600" },
  ];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-lg select-none py-4 lg:py-2"
      style={{ perspective: "1200px" }}
    >
      {/* Vòng quỹ đạo hình học xoay phía sau thẻ */}
      <div
        className="math-orbit-cw pointer-events-none absolute -right-10 -top-10 hidden h-44 w-44 rounded-full border border-dashed border-brand/25 sm:block dark:border-blue-400/20"
        aria-hidden
      >
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-brand/15 px-1.5 py-0.5 font-serif text-[10px] font-bold text-brand dark:bg-blue-400/20 dark:text-blue-300">
          π
        </span>
        <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-accent/15 px-1.5 py-0.5 font-serif text-[10px] font-bold text-accent">
          φ
        </span>
      </div>

      {/* Hào quang chuyển động theo điểm khảo sát */}
      <div
        className="pointer-events-none absolute -inset-4 rounded-3xl opacity-65 blur-2xl transition-all duration-300"
        style={{
          background: `radial-gradient(320px circle at ${activeX * 100}% ${activeY * 100}%, rgba(29, 78, 216, 0.26), rgba(217, 119, 6, 0.16), transparent 75%)`,
        }}
        aria-hidden
      />

      {/* Các huy hiệu công thức Toán bay lơ lửng tương tác Parallax */}
      {floatingBadges.map((b, idx) => {
        const offsetX = (activeX - 0.5) * b.dx;
        const offsetY = (activeY - 0.5) * b.dy;
        return (
          <div
            key={b.symbol}
            style={{
              top: b.top,
              bottom: b.bottom,
              left: b.left,
              right: b.right,
              transform: `translate3d(${offsetX}px, ${offsetY}px, 30px)`,
            }}
            className={`math-float-badge pointer-events-none absolute z-20 hidden sm:flex items-center gap-1.5 rounded-xl border border-white/25 bg-gradient-to-br ${b.color} px-3 py-1.5 font-serif text-xs font-semibold text-white shadow-lg`}
          >
            <Sparkles className="h-3 w-3 opacity-85" />
            <span>{b.symbol}</span>
          </div>
        );
      })}

      {/* Thẻ chính có hiệu ứng nghiêng 3D & đồ thị tương tác */}
      <div
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
        className="relative z-10 overflow-hidden rounded-2xl border border-line bg-card/95 p-5 shadow-2xl backdrop-blur-md transition-transform duration-200 ease-out sm:p-6"
      >
        {/* Thanh tiêu đề & bộ chuyển hàm số */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand/10 text-brand dark:bg-blue-500/20 dark:text-blue-300">
              <FunctionSquare className="h-4 w-4" />
            </span>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-brand dark:text-blue-400">
                Góc Tương Tác Toán Học
              </div>
              <div className="text-[11px] text-soft">
                Di chuột lên đồ thị để khảo sát tiếp tuyến & tọa độ
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              title={autoPlay ? "Tạm dừng chuyển động tự động" : "Bật chuyển động tự động"}
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-2 text-soft transition hover:border-brand hover:text-brand dark:hover:text-blue-300"
            >
              {autoPlay && !mouse.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <div className="flex items-center gap-1 rounded-lg bg-surface-2 p-1 text-xs font-medium">
              {[
                { id: "parabola" as const, label: "Parabol" },
                { id: "sine" as const, label: "Sin(x)" },
                { id: "circle" as const, label: "Cung tròn" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 transition-all ${
                    mode === item.id
                      ? "bg-brand text-white shadow-xs"
                      : "text-soft hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Màn hình Đồ thị Toán học tương tác */}
        <div className="relative mt-4 overflow-hidden rounded-xl border border-line bg-surface-2/80 p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 text-xs font-medium">
            <span className="font-serif text-soft">
              {mode === "parabola" && "y = f(x) = x² - 1"}
              {mode === "sine" && "y = f(x) = sin(1.5x)"}
              {mode === "circle" && "x² + y² = R² (R = 2)"}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="hidden rounded-full bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-700 sm:inline-block dark:text-amber-300">
                k = f&apos;(x) = {derivativeVal >= 0 ? `+${derivativeVal}` : derivativeVal}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-2.5 py-0.5 font-mono text-[11px] font-semibold text-brand shadow-2xs dark:text-blue-300">
                <Compass className="h-3 w-3 text-accent animate-spin" style={{ animationDuration: "10s" }} />
                M({mathX >= 0 ? `+${mathX}` : mathX}; {mathY >= 0 ? `+${mathY}` : mathY})
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 360 150"
            className="h-36 w-full overflow-visible rounded-lg bg-card/70"
            aria-label="Đồ thị hàm số tương tác khi di chuột"
          >
            <defs>
              <pattern id="math-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.6"
                  className="text-ink/10 dark:text-white/10"
                />
              </pattern>
              <linearGradient id="curve-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1d4ed8" />
                <stop offset="50%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id="area-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Lưới tọa độ */}
            <rect width="360" height="150" fill="url(#math-grid)" />

            {/* Trục tọa độ Ox, Oy */}
            <line x1="15" y1="75" x2="345" y2="75" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
            <line x1="180" y1="10" x2="180" y2="140" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
            <text x="338" y="69" fontSize="9" fill="currentColor" opacity="0.45" fontFamily="serif">x</text>
            <text x="185" y="18" fontSize="9" fill="currentColor" opacity="0.45" fontFamily="serif">y</text>

            {/* Miền tích phân giữa điểm M và gốc tọa độ */}
            <polygon
              points={`180,75 ${svgX},75 ${svgX},${svgY}`}
              fill="url(#area-grad)"
              stroke="#2563eb"
              strokeOpacity="0.2"
              strokeWidth="0.8"
            />

            {/* Đường cong hàm số */}
            {mode === "parabola" && (
              <path
                d="M 30 37 Q 180 193 330 37"
                fill="none"
                stroke="url(#curve-grad)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
            {mode === "sine" && (
              <path
                d="M 30 75 C 80 -5, 130 -5, 180 75 C 230 155, 280 155, 330 75"
                fill="none"
                stroke="url(#curve-grad)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}
            {mode === "circle" && (
              <path
                d="M 30 120 A 155 90 0 0 1 330 120"
                fill="none"
                stroke="url(#curve-grad)"
                strokeWidth="3"
                strokeLinecap="round"
              />
            )}

            {/* Đường gióng tọa độ từ điểm M xuống trục */}
            <line
              x1={svgX}
              y1={svgY}
              x2={svgX}
              y2={75}
              stroke="#d97706"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.7"
            />
            <line
              x1={svgX}
              y1={svgY}
              x2={180}
              y2={svgY}
              stroke="#1d4ed8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.5"
            />

            {/* Đường tiếp tuyến tại điểm M */}
            <line
              x1={svgX - tangentDx}
              y1={svgY - tangentDy}
              x2={svgX + tangentDx}
              y2={svgY + tangentDy}
              stroke="#d97706"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.9"
            />

            {/* Điểm khảo sát M(x, y) phát sáng */}
            <circle cx={svgX} cy={svgY} r="11" fill="#d97706" fillOpacity="0.24" />
            <circle cx={svgX} cy={svgY} r="5.5" fill="#d97706" stroke="#ffffff" strokeWidth="2" />
          </svg>
        </div>

        {/* Thẻ câu hỏi Kiến thức cần nhớ có tương tác */}
        <div className="mt-4 rounded-xl border border-line bg-surface/60 p-4">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand dark:text-blue-400">
              <TrendingUp className="h-3.5 w-3.5" /> Thử thách nhanh · Mệnh đề Toán 10
            </span>
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              Tương tác trực tiếp
            </span>
          </div>

          <div className="mt-2 font-serif text-base leading-relaxed">
            Mệnh đề chứa ký hiệu phổ biến:{" "}
            <span className="rounded-md bg-surface-2 px-2 py-0.5 font-semibold text-brand dark:text-blue-300">
              ∀x ∈ ℝ, x² + 1 &gt; 0
            </span>{" "}
            là mệnh đề đúng hay sai?
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 text-sm">
            {[
              { key: "A" as const, label: "A. Mệnh đề Đúng", correct: true },
              { key: "B" as const, label: "B. Mệnh đề Sai", correct: false },
            ].map((opt) => {
              const selected = quizAnswer === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setQuizAnswer(opt.key)}
                  className={`group/btn flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left font-medium transition-all ${
                    selected
                      ? opt.correct
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 shadow-xs"
                        : "border-rose-500 bg-rose-500/10 text-rose-800 dark:text-rose-200"
                      : "border-line bg-card hover:border-brand/60 hover:bg-surface-2"
                  }`}
                >
                  <span>{opt.label}</span>
                  {selected && (
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        opt.correct ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {quizAnswer && (
            <div className="mt-2.5 rounded-lg bg-surface-2/90 px-3 py-2 text-xs leading-relaxed text-soft">
              {quizAnswer === "A" ? (
                <span>
                  <strong className="text-emerald-700 dark:text-emerald-400">Chính xác!</strong> Vì{" "}
                  <span className="font-serif">x² ≥ 0</span> với mọi <span className="font-serif">x ∈ ℝ</span> nên{" "}
                  <span className="font-serif">x² + 1 ≥ 1 &gt; 0</span> luôn đúng.
                </span>
              ) : (
                <span>
                  <strong className="text-rose-600 dark:text-rose-400">Chưa đúng!</strong> Hãy nhìn đồ thị Parabol phía trên:{" "}
                  <span className="font-serif">x² ≥ 0</span> với mọi số thực <span className="font-serif">x</span>, nên{" "}
                  <span className="font-serif">x² + 1 &gt; 0</span> luôn đúng.
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
