"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, Orbit, Activity, Play, Pause, Sparkles, ArrowUpRight } from "lucide-react";

const FORMULA_STREAM = [
  { grade: "Toán 10", label: "Định lý Cosin", expr: "c² = a² + b² - 2ab·cos(C)", href: "/search?q=Hệ+thức+lượng" },
  { grade: "Toán 10", label: "Bất đẳng thức Cauchy", expr: "a + b ≥ 2√(ab)  (∀a, b ≥ 0)", href: "/search?q=Bất+đẳng+thức" },
  { grade: "Toán 10", label: "Tích vô hướng", expr: "u⃗ · v⃗ = |u⃗|·|v⃗|·cos(u⃗, v⃗)", href: "/search?q=Tích+vô+hướng" },
  { grade: "Toán 10", label: "Phương trình đường tròn", expr: "(x - a)² + (y - b)² = R²", href: "/search?q=Đường+tròn" },
  { grade: "Toán 11", label: "Công thức lượng giác", expr: "sin²α + cos²α = 1 · sin(2α) = 2sinα·cosα", href: "/lop/11" },
  { grade: "Toán 11", label: "Giới hạn cơ bản", expr: "lim (x→0) [sin(x) / x] = 1", href: "/lop/11" },
  { grade: "Toán 11", label: "Đạo hàm tiếp tuyến", expr: "y - f(x₀) = f'(x₀)(x - x₀)", href: "/lop/11" },
  { grade: "Toán 12", label: "Định lý Newton–Leibniz", expr: "∫_a^b f(x)dx = F(b) - F(a)", href: "/lop/12" },
  { grade: "Toán 12", label: "Đồng nhất thức Euler", expr: "e^{iπ} + 1 = 0", href: "/lop/12" },
];

export function MathFormulaTicker() {
  const doubled = [...FORMULA_STREAM, ...FORMULA_STREAM];
  return (
    <div className="relative overflow-hidden border-b border-line bg-surface-2/75 py-2.5 backdrop-blur-xs">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-surface-2 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-surface-2 to-transparent" aria-hidden />
      <div className="math-marquee-track items-center gap-3.5 px-3">
        {doubled.map((item, idx) => (
          <Link
            key={`${item.label}-${idx}`}
            href={item.href}
            className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-card/90 px-3.5 py-1 text-xs shadow-2xs transition-all hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-sm"
          >
            <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-bold text-brand dark:bg-blue-400/20 dark:text-blue-300">
              {item.grade}
            </span>
            <span className="font-medium text-soft group-hover:text-ink dark:group-hover:text-white">
              {item.label}:
            </span>
            <span className="font-serif font-semibold text-brand dark:text-amber-300">
              {item.expr}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function MathMotionLab() {
  const [angleDeg, setAngleDeg] = useState(45);
  const [playing, setPlaying] = useState(true);
  const [riemannN, setRiemannN] = useState(8);
  const [freq, setFreq] = useState(2);

  // Chuyển động quay góc lượng giác liên tục
  useEffect(() => {
    if (!playing) return;
    let raf: number;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAngleDeg((prev) => (prev + dt * 38) % 360);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const rad = (angleDeg * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);

  // Tọa độ đường tròn lượng giác trong SVG (tâm 85, 85, bán kính 56)
  const cx = 85;
  const cy = 85;
  const r = 56;
  const px = cx + r * cosVal;
  const py = cy - r * sinVal;

  // Tạo đường sóng Sin từ góc quay hiện tại
  const wavePoints: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const wx = 175 + t * 160;
    const wy = cy - r * Math.sin(rad - t * Math.PI * freq);
    wavePoints.push(`${wx.toFixed(1)},${wy.toFixed(1)}`);
  }

  // Tổng Riemann cho hàm f(x) = -0.22*(x-2)^2 + 1.15 trên đoạn [0, 4]
  const bars = Array.from({ length: riemannN }, (_, i) => {
    const x0 = (i / riemannN) * 4;
    const xMid = ((i + 0.5) / riemannN) * 4;
    const fx = Math.max(0.15, 1.12 - 0.16 * (xMid - 1.8) * (xMid - 1.8) + 0.18 * Math.sin(xMid * 2 + rad));
    return { i, x0, fx };
  });

  const approxArea = bars.reduce((acc, b) => acc + b.fx * (4 / riemannN), 0).toFixed(3);

  // Quỹ đạo Lissajous / Hoa hồng cực (Toán 11 - 12)
  const rosePoints: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const theta = (i / 120) * Math.PI * 2;
    const radius = 56 * Math.cos(freq * theta + rad * 0.5);
    const rx = 110 + radius * Math.cos(theta);
    const ry = 80 - radius * Math.sin(theta);
    rosePoints.push(`${rx.toFixed(1)},${ry.toFixed(1)}`);
  }
  const tracerRadius = 56 * Math.cos(freq * rad + rad * 0.5);
  const tracerX = 110 + tracerRadius * Math.cos(rad);
  const tracerY = 80 - tracerRadius * Math.sin(rad);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-300">
            <Sparkles className="h-3.5 w-3.5 text-accent" /> Mô phỏng Toán học trực quan · Thời gian thực
          </span>
          <h2 className="mt-2.5 text-2xl font-bold sm:text-3xl">
            Chuyển động Toán học từ Lớp 10 đến Lớp 12
          </h2>
          <p className="mt-1 text-sm text-soft">
            Quan sát sự biến thiên liên tục của đường tròn lượng giác, đường cong cực và phép chia tổng tích phân Riemann
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-xl border border-line bg-card px-4 py-2 text-xs font-semibold shadow-2xs transition hover:border-brand hover:text-brand sm:self-auto dark:hover:text-blue-300"
        >
          {playing ? (
            <>
              <Pause className="h-3.5 w-3.5 text-amber-500" />
              <span>Tạm dừng chuyển động</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-emerald-500" />
              <span>Tiếp tục chuyển động</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {/* Card 1: Đường tròn lượng giác & Sóng điều hòa */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/10 px-2.5 py-1 text-xs font-bold text-brand dark:bg-blue-400/15 dark:text-blue-300">
                <Compass className="h-3.5 w-3.5" /> Toán 10 · 11 — Lượng giác
              </span>
              <span className="font-mono text-xs font-semibold text-soft">
                α = {Math.round(angleDeg)}°
              </span>
            </div>

            <h3 className="mt-3 text-lg font-bold">Đường tròn đơn vị &amp; Sóng Sin</h3>
            <p className="mt-1 text-xs leading-relaxed text-soft">
              Hình chiếu của điểm quay trên đường tròn lượng giác bán kính <span className="font-serif">R = 1</span> tạo nên dao động điều hòa <span className="font-serif">y = sin(α)</span>.
            </p>

            <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-surface-2/80 p-2.5">
              <svg viewBox="0 0 350 170" className="h-40 w-full">
                {/* Lưới nhẹ */}
                <line x1="15" y1={cy} x2="340" y2={cy} stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
                <line x1={cx} y1="15" x2={cx} y2="155" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
                <line x1="175" y1="15" x2="175" y2="155" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="3 3" strokeWidth="1" />

                {/* Đường tròn đơn vị */}
                <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.5" />

                {/* Tam giác vuông sin/cos */}
                <polygon
                  points={`${cx},${cy} ${px},${cy} ${px},${py}`}
                  fill="#2563eb"
                  fillOpacity="0.14"
                />
                {/* Cạnh cos (ngang) */}
                <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#2563eb" strokeWidth="2.5" />
                {/* Cạnh sin (đứng) */}
                <line x1={px} y1={cy} x2={px} y2={py} stroke="#d97706" strokeWidth="2.5" />
                {/* Bán kính OM */}
                <line x1={cx} y1={cy} x2={px} y2={py} stroke="currentColor" strokeWidth="1.8" />

                {/* Đường gióng sang đồ thị sóng sin */}
                <line
                  x1={px}
                  y1={py}
                  x2="175"
                  y2={py}
                  stroke="#d97706"
                  strokeWidth="1.3"
                  strokeDasharray="3 3"
                />

                {/* Đồ thị sóng sin chạy theo thời gian thực */}
                <polyline
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  points={wavePoints.join(" ")}
                />

                {/* Điểm M trên đường tròn và đầu sóng */}
                <circle cx={px} cy={py} r="5" fill="#d97706" stroke="#fff" strokeWidth="1.5" />
                <circle cx="175" cy={py} r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs">
            <div className="flex items-center gap-2 font-mono">
              <span className="rounded-md bg-blue-500/10 px-2 py-0.5 font-semibold text-brand dark:text-blue-300">
                cos = {cosVal.toFixed(2)}
              </span>
              <span className="rounded-md bg-amber-500/15 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                sin = {sinVal.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={360}
              value={Math.round(angleDeg)}
              onChange={(e) => {
                setPlaying(false);
                setAngleDeg(Number(e.target.value));
              }}
              aria-label="Chỉnh góc lượng giác"
              className="h-1.5 w-24 cursor-pointer accent-brand"
            />
          </div>
        </div>

        {/* Card 2: Đường cong cực Hoa Hồng & Quỹ đạo Tham số */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-purple-500/10 px-2.5 py-1 text-xs font-bold text-purple-700 dark:bg-purple-400/15 dark:text-purple-300">
                <Orbit className="h-3.5 w-3.5" /> Hình học &amp; Quỹ tích
              </span>
              <span className="font-serif text-xs font-semibold text-soft">
                r(θ) = R·cos({freq}θ)
              </span>
            </div>

            <h3 className="mt-3 text-lg font-bold">Đường cong Cực &amp; Đối xứng</h3>
            <p className="mt-1 text-xs leading-relaxed text-soft">
              Thay đổi tần số góc <span className="font-serif">k</span> để khám phá cách hàm lượng giác tạo nên các cánh hoa đối xứng trong hệ tọa độ cực.
            </p>

            <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-surface-2/80 p-2.5">
              <svg viewBox="0 0 220 160" className="h-40 w-full">
                <circle cx="110" cy="80" r="58" fill="none" stroke="currentColor" strokeOpacity="0.14" strokeDasharray="3 3" />
                <circle cx="110" cy="80" r="32" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="2 2" />
                <line x1="35" y1="80" x2="185" y2="80" stroke="currentColor" strokeOpacity="0.18" />
                <line x1="110" y1="12" x2="110" y2="148" stroke="currentColor" strokeOpacity="0.18" />

                {/* Đường hoa hồng cực */}
                <polyline
                  fill="rgba(147, 51, 234, 0.12)"
                  stroke="#9333ea"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  points={rosePoints.join(" ")}
                />

                {/* Bán kính quét từ tâm tới điểm đang chạy */}
                <line x1="110" y1="80" x2={tracerX} y2={tracerY} stroke="#d97706" strokeWidth="1.6" />
                <circle cx={tracerX} cy={tracerY} r="5" fill="#d97706" stroke="#fff" strokeWidth="1.5" />
              </svg>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs">
            <span className="text-soft">Hệ số cánh k:</span>
            <div className="flex items-center gap-1.5">
              {[2, 3, 4, 5].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFreq(k)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                    freq === k
                      ? "bg-brand text-white shadow-2xs"
                      : "border border-line bg-surface-2 text-soft hover:text-ink dark:hover:text-white"
                  }`}
                >
                  k={k}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3: Tích phân Riemann & Diện tích hình phẳng */}
        <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/45 hover:shadow-xl">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300">
                <Activity className="h-3.5 w-3.5" /> Toán 12 — Giải tích
              </span>
              <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                S ≈ {approxArea}
              </span>
            </div>

            <h3 className="mt-3 text-lg font-bold">Tổng Riemann &amp; Tích phân</h3>
            <p className="mt-1 text-xs leading-relaxed text-soft">
              Khi số hình chữ nhật <span className="font-serif">n</span> tăng lên, tổng diện tích các lát cắt hội tụ về tích phân xác định <span className="font-serif">∫ f(x)dx</span>.
            </p>

            <div className="mt-3.5 overflow-hidden rounded-xl border border-line bg-surface-2/80 p-2.5">
              <svg viewBox="0 0 260 160" className="h-40 w-full">
                <line x1="20" y1="138" x2="245" y2="138" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" />
                <line x1="25" y1="15" x2="25" y2="142" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.2" />

                {/* Các cột chữ nhật Riemann */}
                {bars.map((b) => {
                  const colW = 205 / riemannN;
                  const x = 28 + b.i * colW;
                  const h = Math.min(115, b.fx * 82);
                  const y = 138 - h;
                  return (
                    <rect
                      key={b.i}
                      x={x + 1}
                      y={y}
                      width={Math.max(2, colW - 2)}
                      height={h}
                      rx="2"
                      fill="#10b981"
                      fillOpacity="0.28"
                      stroke="#059669"
                      strokeWidth="1.1"
                    />
                  );
                })}

                {/* Đường cong f(x) phía trên */}
                <path
                  d={`M 28 ${138 - bars[0].fx * 82} ${bars
                    .map((b) => {
                      const colW = 205 / riemannN;
                      const cxBar = 28 + (b.i + 0.5) * colW;
                      const cyBar = 138 - Math.min(115, b.fx * 82);
                      return `L ${cxBar.toFixed(1)} ${cyBar.toFixed(1)}`;
                    })
                    .join(" ")}`}
                  fill="none"
                  stroke="#1d4ed8"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-xs">
            <span className="text-soft">Số lát cắt n = {riemannN}:</span>
            <div className="flex items-center gap-1.5">
              {[4, 8, 16, 28].map((nVal) => (
                <button
                  key={nVal}
                  type="button"
                  onClick={() => setRiemannN(nVal)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                    riemannN === nVal
                      ? "bg-emerald-600 text-white shadow-2xs"
                      : "border border-line bg-surface-2 text-soft hover:text-ink dark:hover:text-white"
                  }`}
                >
                  {nVal}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
