"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import { MODE_LABEL, SEMESTER_LABEL, dmy, scheduleText } from "@/lib/lop-hoc/format";
import type { ClassRow } from "@/lib/lop-hoc/types";

type Item = ClassRow & { left: number };

/** Khối "Ca học đang mở" trên trang chủ. Tải ở trình duyệt để trang chủ vẫn là trang tĩnh. */
export function OpenClasses() {
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) return setItems([]);
    const supabase = createClient();
    (async () => {
      const [{ data: cls }, { data: seats }] = await Promise.all([
        supabase.from("classes").select("*").eq("is_active", true).order("grade").order("sort_order"),
        supabase.from("class_seats").select("class_id, remaining_seats"),
      ]);
      const left = new Map((seats ?? []).map((s) => [s.class_id as string, s.remaining_seats as number]));
      setItems(
        ((cls ?? []) as ClassRow[])
          .map((c) => ({ ...c, left: left.get(c.id) ?? c.max_students }))
          .filter((c) => c.left > 0)
          .slice(0, 6),
      );
    })().catch(() => setItems([]));
  }, []);

  if (!items || items.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Ca học đang mở</h2>
          <p className="mt-1 text-sm text-soft">Học Online hoặc Offline, có record và tài liệu sau mỗi buổi.</p>
        </div>
        <Link href="/lich-hoc" className="text-sm font-medium text-brand dark:text-blue-300">
          Xem tất cả →
        </Link>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((c) => (
          <Link key={c.id} href={`/lich-hoc?khoi=${c.grade}`} className="group flex flex-col gap-2 rounded-2xl border border-line bg-card p-5 transition hover:shadow-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-soft">
                Toán {c.grade} · {SEMESTER_LABEL[c.semester]}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.mode === "online" ? "bg-blue-100 text-blue-900 dark:bg-blue-500/15 dark:text-blue-200" : "bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200"}`}>
                {MODE_LABEL[c.mode]}
              </span>
            </div>
            <h3 className="text-lg font-bold">{c.title}</h3>
            <div className="text-sm">
              {scheduleText(c)}
              {c.start_date && <span className="text-soft"> · khai giảng {dmy(c.start_date)}</span>}
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="font-semibold">
                Còn {c.left}/{c.max_students} chỗ
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-brand dark:text-blue-300">
                Đăng ký <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
