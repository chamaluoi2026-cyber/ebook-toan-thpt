import type { Metadata } from "next";
import Link from "next/link";
import { FileText, MapPin, Users, Video } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { RegisterButton } from "@/components/lop-hoc/RegisterButton";
import { DAYS, MODE_LABEL, SEMESTER_LABEL, STATUS_LABEL, dayLong, dmy, hhmm, scheduleText } from "@/lib/lop-hoc/format";
import { addDays, ddmm, mondayOf, todayVN } from "@/lib/lop-hoc/dates";
import type { ClassPrivate, ClassRow, Profile, Registration, Session } from "@/lib/lop-hoc/types";
import { cancelAction } from "./actions";

export const metadata: Metadata = {
  title: "Lịch học",
  description: "Đăng ký ca học Online/Offline và xem thời khóa biểu, link vào lớp của Lớp Toán Thầy Thế.",
};
export const dynamic = "force-dynamic";

type Search = { khoi?: string; hoc_ky?: string; hinh_thuc?: string; con_cho?: string; them?: string };
type RegWithClass = Registration & { class: ClassRow };

export default async function LichHocPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data: clsData }, { data: seatData }] = await Promise.all([
    supabase.from("classes").select("*").eq("is_active", true).order("grade").order("sort_order").order("title"),
    supabase.from("class_seats").select("class_id, remaining_seats, used_seats"),
  ]);
  const seats = new Map((seatData ?? []).map((s) => [s.class_id as string, s.remaining_seats as number]));

  let profile: Profile | null = null;
  let regs: RegWithClass[] = [];
  if (user) {
    const [{ data: p }, { data: r }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("registrations").select("*, class:classes(*)").eq("student_id", user.id).order("created_at", { ascending: false }),
    ]);
    profile = p as Profile | null;
    regs = (r ?? []) as RegWithClass[];
  }
  const active = regs.filter((r) => r.status === "pending" || r.status === "approved");
  const activeByClass = new Map(active.map((r) => [r.class_id, r]));

  // Bộ lọc: đã đăng nhập thì mặc định khối của em.
  const khoi = sp.khoi ?? (profile?.grade ? String(profile.grade) : "");
  const classes = ((clsData ?? []) as ClassRow[]).filter(
    (c) =>
      (!khoi || String(c.grade) === khoi) &&
      (!sp.hoc_ky || c.semester === sp.hoc_ky) &&
      (!sp.hinh_thuc || c.mode === sp.hinh_thuc) &&
      (!sp.con_cho || (seats.get(c.id) ?? c.max_students) > 0),
  );

  const conflictWith = (c: ClassRow) =>
    active.find(
      (r) =>
        r.class_id !== c.id &&
        r.class.school_year === c.school_year &&
        (r.class.semester === c.semester || r.class.semester === "CA_NAM" || c.semester === "CA_NAM") &&
        r.class.days_of_week.some((d) => c.days_of_week.includes(d)) &&
        r.class.start_time < c.end_time &&
        c.start_time < r.class.end_time,
    );

  return (
    <>
      <section className="relative overflow-hidden border-b border-line">
        <div className="grid-paper absolute inset-0 opacity-70" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Lịch học</h1>
          <p className="mt-2 max-w-2xl text-soft">Chọn ca học Online hoặc Offline để đăng ký. Thầy duyệt xong, link vào lớp và lịch các buổi sẽ hiện ở phần “Lịch học của em”.</p>
          {user && (
            <a href="#lich-cua-em" className="mt-4 inline-flex h-10 items-center rounded-xl border border-line bg-card px-4 text-sm font-semibold hover:bg-surface-2">
              Xem lịch học của em ↓
            </a>
          )}
        </div>
      </section>

      {/* ===== Phần 1: danh sách ca học ===== */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <form method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-card p-4">
          <Select name="khoi" label="Khối" value={khoi} options={[["", "Tất cả"], ["10", "Lớp 10"], ["11", "Lớp 11"], ["12", "Lớp 12"]]} />
          <Select name="hoc_ky" label="Học kỳ" value={sp.hoc_ky ?? ""} options={[["", "Tất cả"], ["HK1", "HK1"], ["HK2", "HK2"], ["CA_NAM", "Cả năm"]]} />
          <Select name="hinh_thuc" label="Hình thức" value={sp.hinh_thuc ?? ""} options={[["", "Tất cả"], ["online", "Online"], ["offline", "Offline"]]} />
          <label className="flex h-10 items-center gap-2 text-sm">
            <input type="checkbox" name="con_cho" value="1" defaultChecked={!!sp.con_cho} className="h-4 w-4" /> Chỉ lớp còn chỗ
          </label>
          <button className="h-10 rounded-xl bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark">Lọc</button>
        </form>

        {classes.length === 0 ? (
          <p className="mt-6 rounded-2xl border border-line bg-card p-8 text-center text-soft">Hiện chưa có ca học nào phù hợp. Em thử đổi bộ lọc nhé.</p>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((c) => {
              const left = seats.get(c.id) ?? c.max_students;
              const used = c.max_students - left;
              const mine = activeByClass.get(c.id);
              const conflict = !mine && user ? conflictWith(c) : undefined;
              return (
                <article key={c.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="text-soft">
                      Toán {c.grade} · {SEMESTER_LABEL[c.semester]} {c.school_year}
                    </span>
                    <ModeTag mode={c.mode} />
                  </div>
                  <h2 className="text-lg font-bold">{c.title}</h2>
                  <div className="text-sm">
                    {scheduleText(c)}
                    {c.start_date && <span className="text-soft"> · khai giảng {dmy(c.start_date)}</span>}
                  </div>
                  {c.description && <p className="text-sm text-soft">{c.description}</p>}
                  {c.schedule_note && <p className="text-xs text-soft">{c.schedule_note}</p>}
                  <div>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-soft">Sĩ số</span>
                      <span className="font-semibold">{left > 0 ? `Còn ${left}/${c.max_students} chỗ` : "Đã đủ sĩ số"}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                      <div className={`h-full rounded-full ${left > 0 ? "bg-brand" : "bg-red-600"}`} style={{ width: `${Math.min(100, Math.round((used / c.max_students) * 100))}%` }} />
                    </div>
                  </div>
                  <div className="mt-auto pt-1">
                    {!user ? (
                      <Link href={`/dang-nhap?next=${encodeURIComponent("/lich-hoc")}`} className="flex h-11 items-center justify-center rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark">
                        Đăng nhập để đăng ký
                      </Link>
                    ) : !profile?.phone ? (
                      <Link href="/hoan-tat-ho-so?next=/lich-hoc" className="flex h-11 items-center justify-center rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark">
                        Hoàn tất hồ sơ để đăng ký
                      </Link>
                    ) : mine ? (
                      <Disabled>{mine.status === "approved" ? "Đã duyệt · em đang học lớp này" : "Đã đăng ký · Chờ thầy duyệt"}</Disabled>
                    ) : left <= 0 ? (
                      <Disabled>Đã đủ sĩ số – vui lòng chọn lớp khác</Disabled>
                    ) : conflict ? (
                      <Disabled>Trùng lịch với {conflict.class.title}</Disabled>
                    ) : (
                      <>
                        {profile.grade && profile.grade !== c.grade && (
                          <p className="mb-2 text-xs text-amber-700 dark:text-amber-300">Lưu ý: lớp này dành cho khối {c.grade}, hồ sơ của em là khối {profile.grade}.</p>
                        )}
                        <RegisterButton classId={c.id} title={`${c.title} (Toán ${c.grade})`} />
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ===== Phần 2: lịch học của em ===== */}
      <section id="lich-cua-em" className="border-t border-line bg-surface-2">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <h2 className="text-2xl font-bold">Lịch học của em</h2>
          {!user ? (
            <div className="mt-4 rounded-2xl border border-line bg-card p-6">
              <p className="text-soft">Đăng nhập để xem lịch học, link vào lớp và record các buổi.</p>
              <Link href="/dang-nhap?next=/lich-hoc" className="mt-4 inline-flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-dark">
                Đăng nhập
              </Link>
            </div>
          ) : (
            <MySchedule regs={regs} them={Number(sp.them) || 0} />
          )}
        </div>
      </section>
    </>
  );
}

async function MySchedule({ regs, them }: { regs: RegWithClass[]; them: number }) {
  const supabase = await createClient();
  const approved = regs.filter((r) => r.status === "approved");
  const pending = regs.filter((r) => r.status === "pending");
  const old = regs.filter((r) => r.status === "rejected" || r.status === "cancelled");

  const today = todayVN();
  const start = addDays(mondayOf(today), -14 - them * 28);
  const end = addDays(mondayOf(today), 13);
  const classIds = approved.map((r) => r.class_id);

  // RLS chỉ trả link/buổi học của lớp đã được duyệt.
  const [{ data: privData }, { data: sessData }, { data: nextData }] = classIds.length
    ? await Promise.all([
        supabase.from("class_private").select("*").in("class_id", classIds),
        supabase.from("class_sessions").select("*").in("class_id", classIds).gte("session_date", start).lte("session_date", end).order("start_time"),
        supabase.from("class_sessions").select("*").in("class_id", classIds).eq("is_cancelled", false).gte("session_date", today).order("session_date").order("start_time").limit(10),
      ])
    : [{ data: [] }, { data: [] }, { data: [] }];
  const privs = new Map(((privData ?? []) as ClassPrivate[]).map((p) => [p.class_id, p]));
  const sessions = (sessData ?? []) as Session[];
  const upcoming = (nextData ?? []) as Session[];
  const classOf = new Map(approved.map((r) => [r.class_id, r.class]));
  const byDate = new Map<string, Session[]>();
  sessions.forEach((s) => byDate.set(s.session_date, [...(byDate.get(s.session_date) ?? []), s]));
  const weeks = Array.from({ length: 4 + them * 4 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  const todays = (byDate.get(today) ?? []).filter((s) => !s.is_cancelled);

  return (
    <div className="mt-6 space-y-6">
      {regs.length === 0 && (
        <p className="rounded-2xl border border-line bg-card p-6 text-soft">Em chưa đăng ký lớp nào. Xem các ca học đang mở ở trên nhé.</p>
      )}

      {todays.map((s) => (
        <p key={s.id} className="rounded-2xl border-2 border-red-700 bg-card px-5 py-3 font-medium">
          Hôm nay em có lớp {classOf.get(s.class_id)?.title} lúc {hhmm(s.start_time)}.{" "}
          {privs.get(s.class_id)?.meeting_link && (
            <a href={privs.get(s.class_id)!.meeting_link!} target="_blank" rel="noreferrer" className="font-semibold text-brand underline dark:text-blue-300">
              Vào lớp →
            </a>
          )}
        </p>
      ))}

      {/* Khối vào lớp cho từng lớp đã duyệt */}
      {approved.map((r) => {
        const c = r.class;
        const p = privs.get(c.id);
        const next = upcoming.find((s) => s.class_id === c.id);
        return (
          <article key={r.id} className="flex flex-wrap items-center gap-5 rounded-2xl border border-line bg-card p-5">
            <div className="min-w-64 flex-1">
              <div className="text-sm text-soft">
                Toán {c.grade} · {c.title} · {scheduleText(c)}
              </div>
              {c.mode === "online" ? (
                <>
                  <div className="mt-1 text-xs text-soft">Link học cố định · Google Meet</div>
                  <div className="break-all text-lg font-semibold">{p?.meeting_link ?? "Thầy chưa cập nhật link học"}</div>
                  {(p?.meeting_id || p?.meeting_pass) && (
                    <div className="text-sm text-soft">
                      {p.meeting_id && `ID: ${p.meeting_id}`} {p.meeting_pass && ` · Mật khẩu: ${p.meeting_pass}`}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="mt-1 text-xs text-soft">Địa chỉ phòng học</div>
                  <div className="text-lg font-semibold">{p?.location ?? "Thầy chưa cập nhật địa chỉ"}</div>
                </>
              )}
              {next && (
                <div className="mt-1 text-sm">
                  Buổi tiếp theo:{" "}
                  <b>
                    Buổi {next.session_no} · {dayLong(next.session_date)} {dmy(next.session_date).slice(0, 5)} · {hhmm(next.start_time)} – {hhmm(next.end_time)}
                  </b>
                </div>
              )}
              {p?.private_note && <p className="mt-1 text-sm text-soft">{p.private_note}</p>}
            </div>
            <div className="flex flex-wrap gap-2">
              {c.mode === "online" && p?.meeting_link && (
                <a href={p.meeting_link} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl bg-green-700 px-6 font-bold text-white hover:bg-green-800">
                  <Video className="h-5 w-5" /> Vào lớp ngay
                </a>
              )}
              {c.mode === "offline" && p?.map_link && (
                <a href={p.map_link} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl bg-green-700 px-6 font-bold text-white hover:bg-green-800">
                  <MapPin className="h-5 w-5" /> Chỉ đường
                </a>
              )}
              {p?.group_link && (
                <a href={p.group_link} target="_blank" rel="noreferrer" className="inline-flex h-12 items-center gap-2 rounded-xl border border-line bg-card px-5 font-semibold text-brand hover:bg-surface-2 dark:text-blue-300">
                  <Users className="h-5 w-5" /> Vào nhóm lớp (Zalo)
                </a>
              )}
            </div>
          </article>
        );
      })}

      {/* Lịch dạng bảng tuần – giống bảng Lịch học trên Google Sheets */}
      {approved.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <Link href={`/lich-hoc?them=${them + 1}#lich-cua-em`} className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-sm hover:bg-surface-2">
              ↑ Xem các tuần trước
            </Link>
            <span className="text-sm text-soft">
              {dmy(start)} – {dmy(end)}
            </span>
          </div>

          {/* Máy tính: bảng 7 cột */}
          <div className="hidden overflow-x-auto md:block">
            <div className="min-w-[980px]">
              <div className="grid grid-cols-7 bg-[#10275c] text-center text-sm font-bold text-white">
                {DAYS.map((d) => (
                  <div key={d.value} className="py-2.5 uppercase">
                    {d.long}
                  </div>
                ))}
              </div>
              {weeks.map((week) => (
                <div key={week[0]} className="grid grid-cols-7 border-t border-line">
                  {week.map((date) => {
                    const list = byDate.get(date) ?? [];
                    const isToday = date === today;
                    return (
                      <div key={date} className={`min-h-36 border-r border-line last:border-r-0 ${list.length ? "bg-blue-50/60 dark:bg-blue-500/5" : ""} ${isToday ? "ring-2 ring-inset ring-red-700" : ""}`}>
                        <div className={`py-1 text-center text-sm font-semibold ${isToday ? "bg-red-800 text-white" : list.length ? "bg-red-700 text-white" : "bg-surface-2 text-soft"}`}>
                          {ddmm(date)}
                          {isToday && " · Hôm nay"}
                        </div>
                        {list.map((s) => (
                          <SessionCell key={s.id} s={s} today={today} cls={classOf.get(s.class_id)} meet={privs.get(s.class_id)?.meeting_link} multi={approved.length > 1} />
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Điện thoại: danh sách theo ngày */}
          <div className="divide-y divide-[var(--line)] md:hidden">
            {[
              ...weeks.flat().filter((d) => d >= today && (d === today || byDate.has(d))),
              ...weeks.flat().filter((d) => d < today && byDate.has(d)).reverse(),
            ].map((date) => (
                <div key={date} className={`p-4 ${date === today ? "bg-red-50 dark:bg-red-500/5" : ""}`}>
                  <div className="font-semibold">
                    {date === today ? "Hôm nay · " : ""}
                    {dayLong(date)} {dmy(date).slice(0, 5)}
                  </div>
                  {(byDate.get(date) ?? []).length === 0 && <div className="text-sm text-soft">Không có buổi học</div>}
                  {(byDate.get(date) ?? []).map((s) => (
                    <SessionCell key={s.id} s={s} today={today} cls={classOf.get(s.class_id)} meet={privs.get(s.class_id)?.meeting_link} multi={approved.length > 1} left />
                  ))}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Đơn chờ duyệt */}
      {pending.map((r) => (
        <article key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5">
          <div>
            <div className="font-semibold">
              {r.class.title} · Toán {r.class.grade} · {MODE_LABEL[r.class.mode]}
            </div>
            <div className="text-sm text-soft">
              Mã đơn <b className="font-mono">{r.registration_code}</b> · {scheduleText(r.class)} · <span className="text-amber-700 dark:text-amber-300">Chờ thầy duyệt</span>
            </div>
            <div className="text-sm text-soft">Link học sẽ hiện sau khi thầy duyệt.</div>
          </div>
          <form action={cancelAction}>
            <input type="hidden" name="id" value={r.id} />
            <button className="h-10 rounded-xl border border-line px-4 text-sm font-medium text-red-700 hover:bg-surface-2 dark:text-red-300">Hủy đơn</button>
          </form>
        </article>
      ))}

      {old.length > 0 && (
        <details className="rounded-2xl border border-line bg-card p-5">
          <summary className="cursor-pointer font-semibold">Đơn cũ ({old.length})</summary>
          <ul className="mt-3 space-y-2 text-sm">
            {old.map((r) => (
              <li key={r.id}>
                <b className="font-mono">{r.registration_code}</b> · {r.class.title} (Toán {r.class.grade}) · {STATUS_LABEL[r.status]}
                {r.admin_note && <span className="text-soft"> · Thầy ghi: {r.admin_note}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function SessionCell({ s, today, cls, meet, multi, left }: { s: Session; today: string; cls?: ClassRow; meet?: string | null; multi: boolean; left?: boolean }) {
  const past = s.session_date < today;
  const isToday = s.session_date === today;
  const chip = "inline-flex max-w-full items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-xs hover:bg-surface-2";
  return (
    <div className={`flex flex-col gap-1.5 p-2.5 text-sm ${left ? "mt-2 items-start" : "items-center text-center"} ${s.is_cancelled ? "opacity-60" : ""}`}>
      {multi && cls && <div className="text-xs text-soft">{cls.title}</div>}
      <div className={`font-semibold ${s.is_cancelled ? "line-through" : ""}`}>
        {hhmm(s.start_time).replace(":", "h")} – {hhmm(s.end_time).replace(":", "h")}
      </div>
      <div className={s.is_cancelled ? "line-through" : ""}>Buổi {s.session_no}</div>
      {s.is_cancelled && <span className="text-xs font-semibold text-red-700 dark:text-red-300">Nghỉ</span>}
      {s.is_makeup && <span className="rounded bg-amber-100 px-2 text-xs font-semibold text-amber-900 dark:bg-amber-500/15 dark:text-amber-300">Học bù</span>}
      {s.record_url && (
        <a href={s.record_url} target="_blank" rel="noreferrer" className={chip}>
          <Video className="h-3.5 w-3.5 shrink-0 text-red-600" />
          <span className="truncate">{s.record_label || `Record buổi ${s.session_no}`}</span>
        </a>
      )}
      {s.material_url && (
        <a href={s.material_url} target="_blank" rel="noreferrer" className={chip}>
          <FileText className="h-3.5 w-3.5 shrink-0 text-red-700" />
          <span className="truncate">{s.material_label || `Slide buổi ${s.session_no}`}</span>
        </a>
      )}
      {isToday && !s.is_cancelled && meet && (
        <a href={meet} target="_blank" rel="noreferrer" className="rounded-lg bg-green-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800">
          Vào lớp
        </a>
      )}
      {!past && !isToday && !s.is_cancelled && !s.record_url && <span className="text-xs text-soft">Record sẽ có sau buổi học</span>}
      {s.note && <span className="text-xs text-soft">{s.note}</span>}
    </div>
  );
}

function ModeTag({ mode }: { mode: "online" | "offline" }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${mode === "online" ? "bg-blue-100 text-blue-900 dark:bg-blue-500/15 dark:text-blue-200" : "bg-violet-100 text-violet-900 dark:bg-violet-500/15 dark:text-violet-200"}`}>
      {MODE_LABEL[mode]}
    </span>
  );
}

function Disabled({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface-2 px-3 text-center text-sm font-medium text-soft">{children}</div>;
}

function Select({ name, label, value, options }: { name: string; label: string; value: string; options: [string, string][] }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-soft">
      {label}
      <select name={name} defaultValue={value} className="h-10 rounded-xl border border-line bg-card px-3 text-sm text-[var(--fg)] outline-none focus:border-brand">
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
