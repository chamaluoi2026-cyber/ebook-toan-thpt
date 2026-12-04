-- =====================================================================
-- LỚP TOÁN THẦY THẾ – CƠ SỞ DỮ LIỆU SUPABASE
-- File 001: tạo bảng, phân quyền (RLS), hàm đăng ký lớp, view sĩ số.
-- Chạy MỘT LẦN trong Supabase → SQL Editor → New query → dán → Run.
-- Đặc tả: mục 4 (bảng), mục 6 (quy tắc nghiệp vụ), mục 9 (bảo mật).
-- Dùng chung cho cả web học sinh (EBOOK-TOAN-THPT) và web quản lý
-- (QUAN-LY-LOP-HOC).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Hàm tiện ích
-- ---------------------------------------------------------------------

-- Tự cập nhật cột updated_at khi sửa một dòng.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. profiles – hồ sơ người dùng (mục 4.1)
-- ---------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text not null default '',
  -- SĐT dạng chuẩn 0xxxxxxxxx. Có thể trống lúc mới đăng ký bằng
  -- Google/Facebook; web bắt điền ở màn hình "Hoàn tất hồ sơ".
  phone         text unique check (phone ~ '^0[0-9]{9}$'),
  grade         smallint check (grade in (10, 11, 12)),
  school        text,
  parent_phone  text check (parent_phone is null or parent_phone ~ '^0[0-9]{9}$'),
  email         text,
  avatar_url    text,
  login_method  text check (login_method in ('google', 'facebook', 'phone')),
  role          text not null default 'student' check (role in ('student', 'admin')),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Người đang đăng nhập có phải admin không.
-- security definer để đọc được profiles mà không bị RLS chặn vòng lặp.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Tự tạo hồ sơ khi có tài khoản mới (Google, Facebook hoặc SĐT).
-- Tài khoản SĐT: web tạo bằng email nội bộ 0912345678@hocsinh.lopthaythe.local
-- và gửi kèm metadata { full_name, phone, grade }.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_provider text := coalesce(new.raw_app_meta_data ->> 'provider', 'email');
  v_grade    text := new.raw_user_meta_data ->> 'grade';
begin
  insert into public.profiles (id, full_name, phone, grade, email, avatar_url, login_method)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    case when v_grade in ('10', '11', '12') then v_grade::smallint end,
    case when v_provider = 'email' then null else new.email end,
    new.raw_user_meta_data ->> 'avatar_url',
    case v_provider
      when 'google'   then 'google'
      when 'facebook' then 'facebook'
      else 'phone'
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Chặn học sinh tự đổi role, và tự đổi SĐT khi đã có SĐT (mục 4.1, 8.4).
-- auth.uid() trống = đang chạy trong SQL Editor/khóa server → cho phép.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    if old.phone is not null then
      new.phone := old.phone;
    end if;
    new.login_method := old.login_method;
  end if;
  return new;
end;
$$;

create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ---------------------------------------------------------------------
-- 2. classes – ca học (mục 4.2). Ai cũng xem được.
-- ---------------------------------------------------------------------
create table public.classes (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  grade          smallint not null check (grade in (10, 11, 12)),
  school_year    text not null check (school_year ~ '^[0-9]{4}-[0-9]{4}$'),
  semester       text not null check (semester in ('HK1', 'HK2', 'CA_NAM')),
  mode           text not null check (mode in ('online', 'offline')),
  -- 2 = Thứ 2 … 7 = Thứ 7, 8 = Chủ nhật
  days_of_week   smallint[] not null default '{}'
                   check (days_of_week <@ array[2, 3, 4, 5, 6, 7, 8]::smallint[]),
  start_time     time not null,
  end_time       time not null,
  start_date     date,
  end_date       date,
  schedule_note  text,
  description    text,
  max_students   int not null check (max_students > 0),
  is_active      boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  check (end_time > start_time),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create trigger classes_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 3. class_private – link học, nhóm lớp, địa chỉ (mục 4.3).
--    Chỉ học sinh ĐÃ DUYỆT ở lớp đó mới đọc được.
-- ---------------------------------------------------------------------
create table public.class_private (
  class_id      uuid primary key references public.classes (id) on delete cascade,
  meeting_link  text,
  meeting_id    text,
  meeting_pass  text,
  group_link    text,
  location      text,
  map_link      text,
  private_note  text,
  updated_at    timestamptz not null default now()
);

create trigger class_private_updated_at
  before update on public.class_private
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 4. registrations – đơn đăng ký (mục 4.4)
-- ---------------------------------------------------------------------
create table public.registrations (
  id                 uuid primary key default gen_random_uuid(),
  registration_code  text not null unique,
  student_id         uuid not null references public.profiles (id) on delete cascade,
  class_id           uuid not null references public.classes (id) on delete restrict,
  status             text not null default 'pending'
                       check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  student_note       text,
  admin_note         text,
  decided_at         timestamptz,
  sheet_synced       boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- Một học sinh chỉ có tối đa 1 đơn đang chờ/đã duyệt cho cùng một lớp.
create unique index registrations_one_active_per_class
  on public.registrations (student_id, class_id)
  where status in ('pending', 'approved');

create index registrations_class_status on public.registrations (class_id, status);
create index registrations_student on public.registrations (student_id);

create trigger registrations_updated_at
  before update on public.registrations
  for each row execute function public.set_updated_at();

-- Ghi lại thời điểm thầy duyệt / từ chối.
create or replace function public.registrations_set_decided_at()
returns trigger
language plpgsql
as $$
begin
  if new.status is distinct from old.status and new.status in ('approved', 'rejected') then
    new.decided_at := now();
  end if;
  -- Mọi thay đổi cần đồng bộ lại Google Sheets.
  if new.status is distinct from old.status
     or new.class_id is distinct from old.class_id
     or new.admin_note is distinct from old.admin_note then
    new.sheet_synced := false;
  end if;
  return new;
end;
$$;

create trigger registrations_decided
  before update on public.registrations
  for each row execute function public.registrations_set_decided_at();

-- ---------------------------------------------------------------------
-- 5. class_sessions – từng buổi học (mục 4.7)
-- ---------------------------------------------------------------------
create table public.class_sessions (
  id              uuid primary key default gen_random_uuid(),
  class_id        uuid not null references public.classes (id) on delete cascade,
  session_no      int not null check (session_no > 0),
  session_date    date not null,
  start_time      time not null,
  end_time        time not null,
  is_makeup       boolean not null default false,
  is_cancelled    boolean not null default false,
  record_url      text,
  record_label    text,
  material_url    text,
  material_label  text,
  note            text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (end_time > start_time)
);

create index class_sessions_class_date on public.class_sessions (class_id, session_date);

create trigger class_sessions_updated_at
  before update on public.class_sessions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 6. Hàm kiểm tra quyền xem link của một lớp
-- ---------------------------------------------------------------------
create or replace function public.is_approved_in(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.registrations
    where class_id = p_class_id
      and student_id = auth.uid()
      and status = 'approved'
  );
$$;

-- ---------------------------------------------------------------------
-- 7. View sĩ số – trang công khai xem số chỗ mà không thấy danh sách
--    học sinh (mục 4.5). Chạy bằng quyền chủ view nên đếm được mọi đơn.
-- ---------------------------------------------------------------------
create or replace view public.class_seats
with (security_invoker = false) as
select
  c.id as class_id,
  c.max_students,
  count(r.id) filter (where r.status in ('pending', 'approved'))::int as used_seats,
  greatest(c.max_students - count(r.id) filter (where r.status in ('pending', 'approved')), 0)::int
    as remaining_seats
from public.classes c
left join public.registrations r on r.class_id = c.id
group by c.id;

-- ---------------------------------------------------------------------
-- 8. Mã đơn ngắn, ví dụ L10-7K4Q (bỏ 0, O, 1, I cho đỡ nhầm)
-- ---------------------------------------------------------------------
create or replace function public.new_registration_code(p_grade smallint)
returns text
language plpgsql
as $$
declare
  v_chars constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code  text;
begin
  loop
    v_code := 'L' || p_grade || '-';
    for i in 1..4 loop
      v_code := v_code || substr(v_chars, 1 + floor(random() * length(v_chars))::int, 1);
    end loop;
    exit when not exists (select 1 from public.registrations where registration_code = v_code);
  end loop;
  return v_code;
end;
$$;

-- ---------------------------------------------------------------------
-- 9. Hàm ĐĂNG KÝ LỚP – mọi đơn đều đi qua đây (mục 4.5, 6.2)
--    Lỗi trả về bằng mã; web đổi sang câu tiếng Việt:
--      NOT_LOGGED_IN, PROFILE_INCOMPLETE, CLASS_NOT_FOUND, CLASS_CLOSED,
--      CLASS_FULL, ALREADY_REGISTERED, TOO_MANY_PENDING,
--      TIME_CONFLICT:<tên lớp bị trùng>
-- ---------------------------------------------------------------------
create or replace function public.register_for_class(p_class_id uuid, p_note text default null)
returns public.registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  c_max_pending constant int := 3;
  v_uid      uuid := auth.uid();
  v_class    public.classes;
  v_used     int;
  v_conflict text;
  v_reg      public.registrations;
begin
  if v_uid is null then
    raise exception 'NOT_LOGGED_IN';
  end if;

  if not exists (select 1 from public.profiles where id = v_uid and phone is not null) then
    raise exception 'PROFILE_INCOMPLETE';
  end if;

  -- Khóa dòng của lớp: hai em bấm cùng lúc vào chỗ cuối thì chỉ một em được.
  select * into v_class from public.classes where id = p_class_id for update;
  if not found then
    raise exception 'CLASS_NOT_FOUND';
  end if;

  if not v_class.is_active then
    raise exception 'CLASS_CLOSED';
  end if;

  if exists (
    select 1 from public.registrations
    where student_id = v_uid and class_id = p_class_id and status in ('pending', 'approved')
  ) then
    raise exception 'ALREADY_REGISTERED';
  end if;

  select count(*) into v_used
  from public.registrations
  where class_id = p_class_id and status in ('pending', 'approved');
  if v_used >= v_class.max_students then
    raise exception 'CLASS_FULL';
  end if;

  if (select count(*) from public.registrations
      where student_id = v_uid and status = 'pending') >= c_max_pending then
    raise exception 'TOO_MANY_PENDING';
  end if;

  -- Trùng giờ với lớp đang chờ/đã duyệt cùng năm học, học kỳ giao nhau.
  select c2.title || ' (khối ' || c2.grade || ')' into v_conflict
  from public.registrations r
  join public.classes c2 on c2.id = r.class_id
  where r.student_id = v_uid
    and r.status in ('pending', 'approved')
    and c2.school_year = v_class.school_year
    and (c2.semester = v_class.semester or 'CA_NAM' in (c2.semester, v_class.semester))
    and c2.days_of_week && v_class.days_of_week
    and c2.start_time < v_class.end_time
    and v_class.start_time < c2.end_time
  limit 1;
  if v_conflict is not null then
    raise exception 'TIME_CONFLICT:%', v_conflict;
  end if;

  insert into public.registrations (registration_code, student_id, class_id, student_note)
  values (public.new_registration_code(v_class.grade), v_uid, p_class_id, nullif(trim(p_note), ''))
  returning * into v_reg;

  return v_reg;
end;
$$;

-- Học sinh tự hủy đơn khi đơn còn đang chờ duyệt (mục 6.3).
create or replace function public.cancel_my_registration(p_registration_id uuid)
returns public.registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reg public.registrations;
begin
  update public.registrations
     set status = 'cancelled'
   where id = p_registration_id
     and student_id = auth.uid()
     and status = 'pending'
  returning * into v_reg;

  if not found then
    raise exception 'CANNOT_CANCEL';
  end if;
  return v_reg;
end;
$$;

-- ---------------------------------------------------------------------
-- 10. PHÂN QUYỀN THEO DÒNG (RLS) – mục 4.6
-- ---------------------------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.classes        enable row level security;
alter table public.class_private  enable row level security;
alter table public.registrations  enable row level security;
alter table public.class_sessions enable row level security;

-- profiles: chính mình hoặc admin
create policy profiles_select on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy profiles_update on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- classes: ai cũng xem; chỉ admin sửa
create policy classes_select on public.classes
  for select to anon, authenticated
  using (true);

create policy classes_admin_write on public.classes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- class_private: học sinh đã duyệt ở lớp đó, hoặc admin
create policy class_private_select on public.class_private
  for select to authenticated
  using (public.is_admin() or public.is_approved_in(class_id));

create policy class_private_admin_write on public.class_private
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- class_sessions: học sinh đã duyệt ở lớp đó, hoặc admin
create policy class_sessions_select on public.class_sessions
  for select to authenticated
  using (public.is_admin() or public.is_approved_in(class_id));

create policy class_sessions_admin_write on public.class_sessions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- registrations: chủ đơn hoặc admin xem; thêm qua hàm register_for_class;
-- hủy qua hàm cancel_my_registration; còn lại chỉ admin.
create policy registrations_select on public.registrations
  for select to authenticated
  using (student_id = auth.uid() or public.is_admin());

create policy registrations_admin_write on public.registrations
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 11. Quyền dùng view và hàm
-- ---------------------------------------------------------------------
grant select on public.class_seats to anon, authenticated;

revoke execute on function public.register_for_class(uuid, text) from public, anon;
grant  execute on function public.register_for_class(uuid, text) to authenticated;

revoke execute on function public.cancel_my_registration(uuid) from public, anon;
grant  execute on function public.cancel_my_registration(uuid) to authenticated;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
