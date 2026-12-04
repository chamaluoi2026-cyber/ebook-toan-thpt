"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateMyProfile, changePassword, type FormState } from "@/app/tai-khoan/actions";

type P = { full_name: string; phone: string | null; grade: number | null; school: string | null; parent_phone: string | null };

const inputCls = "mt-1 h-11 w-full rounded-xl border border-line bg-card px-3 outline-none focus:border-brand disabled:bg-surface-2 disabled:text-soft";

export function ProfileForm({ profile, next, submitLabel = "Lưu hồ sơ" }: { profile: P; next?: string; submitLabel?: string }) {
  const [state, action] = useActionState(updateMyProfile, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      {next && <input type="hidden" name="next" value={next} />}
      <label className="block text-sm sm:col-span-2">
        <span className="text-soft">Họ và tên *</span>
        <input name="full_name" defaultValue={profile.full_name} required autoComplete="name" className={inputCls} />
      </label>
      <label className="block text-sm">
        <span className="text-soft">Số điện thoại / Zalo của em *</span>
        <input
          name="phone"
          defaultValue={profile.phone ?? ""}
          disabled={!!profile.phone}
          required={!profile.phone}
          inputMode="tel"
          autoComplete="tel"
          placeholder="09xx xxx xxx"
          className={inputCls}
        />
        {profile.phone && <span className="mt-1 block text-xs text-soft">Muốn đổi số điện thoại, em nhờ thầy đổi giúp.</span>}
      </label>
      <label className="block text-sm">
        <span className="text-soft">Khối lớp *</span>
        <select name="grade" defaultValue={profile.grade ?? ""} required className={inputCls}>
          <option value="" disabled>
            Chọn khối
          </option>
          <option value="10">Lớp 10</option>
          <option value="11">Lớp 11</option>
          <option value="12">Lớp 12</option>
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-soft">Trường đang học</span>
        <input name="school" defaultValue={profile.school ?? ""} className={inputCls} />
      </label>
      <label className="block text-sm">
        <span className="text-soft">SĐT phụ huynh</span>
        <input name="parent_phone" defaultValue={profile.parent_phone ?? ""} inputMode="tel" className={inputCls} />
      </label>
      <div className="space-y-3 sm:col-span-2">
        <Note state={state} />
        <Submit>{submitLabel}</Submit>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-3">
      <label className="block text-sm">
        <span className="text-soft">Mật khẩu hiện tại</span>
        <input name="old_password" type="password" autoComplete="current-password" className={inputCls} />
      </label>
      <label className="block text-sm">
        <span className="text-soft">Mật khẩu mới</span>
        <input name="new_password" type="password" autoComplete="new-password" className={inputCls} />
      </label>
      <label className="block text-sm">
        <span className="text-soft">Nhập lại mật khẩu mới</span>
        <input name="new_password2" type="password" autoComplete="new-password" className={inputCls} />
      </label>
      <div className="space-y-3 sm:col-span-3">
        <Note state={state} />
        <Submit>Đổi mật khẩu</Submit>
      </div>
    </form>
  );
}

function Submit({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="h-11 rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
      {pending ? "Đang lưu…" : children}
    </button>
  );
}

function Note({ state }: { state: FormState }) {
  if (!state) return null;
  return (
    <p role="status" className={`rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-green-50 text-green-900 dark:bg-green-500/10 dark:text-green-200" : "bg-red-50 text-red-900 dark:bg-red-500/10 dark:text-red-200"}`}>
      {state.message}
    </p>
  );
}
