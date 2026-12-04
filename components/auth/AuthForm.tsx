"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { normalizePhone, phoneToEmail } from "@/lib/lop-hoc/format";

type Tab = "dang-nhap" | "dang-ky";

export function AuthForm({ initialTab, next }: { initialTab: Tab; next: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const oauth = async (provider: "google" | "facebook") => {
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    if (error) setError("Không mở được trang đăng nhập, em thử lại sau nhé.");
  };

  const done = () => {
    router.replace(next);
    router.refresh();
  };

  const login = async (fd: FormData) => {
    const phone = normalizePhone(String(fd.get("phone") ?? ""));
    if (!phone) return setError("Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).");
    setBusy(true);
    const { error } = await createClient().auth.signInWithPassword({ email: phoneToEmail(phone), password: String(fd.get("password") ?? "") });
    setBusy(false);
    if (error) return setError("Sai số điện thoại hoặc mật khẩu.");
    done();
  };

  const signup = async (fd: FormData) => {
    const full_name = String(fd.get("full_name") ?? "").trim();
    const phone = normalizePhone(String(fd.get("phone") ?? ""));
    const grade = String(fd.get("grade") ?? "");
    const password = String(fd.get("password") ?? "");
    if (!full_name) return setError("Em nhập họ tên nhé.");
    if (!phone) return setError("Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).");
    if (!["10", "11", "12"].includes(grade)) return setError("Em chọn khối lớp nhé.");
    if (password.length < 6) return setError("Mật khẩu cần ít nhất 6 ký tự.");
    if (password !== String(fd.get("password2") ?? "")) return setError("Hai mật khẩu chưa giống nhau.");
    setBusy(true);
    const { data, error } = await createClient().auth.signUp({
      email: phoneToEmail(phone),
      password,
      options: { data: { full_name, phone, grade } },
    });
    setBusy(false);
    if (error) {
      const m = error.message.toLowerCase();
      if (m.includes("already") || m.includes("database error") || m.includes("duplicate"))
        return setError("Số này đã có tài khoản, em hãy đăng nhập (bằng cách đã dùng trước đó) hoặc liên hệ thầy.");
      return setError("Tạo tài khoản chưa thành công, em thử lại sau nhé.");
    }
    if (!data.session) return setError("Đã tạo tài khoản. Em đăng nhập bằng số điện thoại và mật khẩu vừa đặt nhé.");
    done();
  };

  return (
    <div>
      <div role="tablist" className="mb-5 grid grid-cols-2 rounded-xl border border-line bg-surface-2 p-1 text-sm font-semibold">
        {(["dang-nhap", "dang-ky"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t);
              setError(null);
            }}
            className={`h-10 rounded-lg ${tab === t ? "bg-card shadow-sm" : "text-soft"}`}
          >
            {t === "dang-nhap" ? "Đăng nhập" : "Đăng ký"}
          </button>
        ))}
      </div>

      <div className="grid gap-2">
        <button type="button" onClick={() => oauth("google")} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-card font-medium hover:bg-surface-2">
          <GoogleIcon /> Tiếp tục với Google
        </button>
        <button type="button" onClick={() => oauth("facebook")} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-card font-medium hover:bg-surface-2">
          <FacebookIcon /> Tiếp tục với Facebook
        </button>
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-soft">
        <span className="h-px flex-1 bg-[var(--line)]" /> hoặc dùng số điện thoại <span className="h-px flex-1 bg-[var(--line)]" />
      </div>

      {tab === "dang-nhap" ? (
        <form action={login} className="space-y-3">
          <Field label="Số điện thoại" name="phone" inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" />
          <Field label="Mật khẩu" name="password" type="password" autoComplete="current-password" />
          {error && <ErrorText text={error} />}
          <Submit busy={busy}>Đăng nhập</Submit>
          <p className="text-center text-xs text-soft">Quên mật khẩu? Em nhắn Zalo thầy để được cấp lại.</p>
        </form>
      ) : (
        <form action={signup} className="space-y-3">
          <Field label="Họ và tên" name="full_name" autoComplete="name" />
          <Field label="Số điện thoại / Zalo" name="phone" inputMode="tel" autoComplete="tel" placeholder="09xx xxx xxx" />
          <label className="block text-sm">
            <span className="text-soft">Khối lớp</span>
            <select name="grade" defaultValue="" className="mt-1 h-11 w-full rounded-xl border border-line bg-card px-3 outline-none focus:border-brand">
              <option value="" disabled>
                Chọn khối
              </option>
              <option value="10">Lớp 10</option>
              <option value="11">Lớp 11</option>
              <option value="12">Lớp 12</option>
            </select>
          </label>
          <Field label="Mật khẩu (ít nhất 6 ký tự)" name="password" type="password" autoComplete="new-password" />
          <Field label="Nhập lại mật khẩu" name="password2" type="password" autoComplete="new-password" />
          {error && <ErrorText text={error} />}
          <Submit busy={busy}>Tạo tài khoản</Submit>
          <p className="text-xs text-soft">
            Thông tin chỉ dùng để liên hệ và xếp lớp. Xem{" "}
            <a href="/chinh-sach-bao-mat" className="underline">
              chính sách bảo mật
            </a>
            .
          </p>
        </form>
      )}
    </div>
  );
}

function Field({ label, ...rest }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm">
      <span className="text-soft">{label}</span>
      <input {...rest} className="mt-1 h-11 w-full rounded-xl border border-line bg-card px-3 outline-none focus:border-brand" />
    </label>
  );
}

function Submit({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button disabled={busy} className="h-11 w-full rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
      {busy ? "Đang xử lý…" : children}
    </button>
  );
}

function ErrorText({ text }: { text: string }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900 dark:bg-red-500/10 dark:text-red-200">
      {text}
    </p>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.8z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
      <path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" />
    </svg>
  );
}
