"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { registerAction } from "@/app/lich-hoc/actions";

export function RegisterButton({ classId, title }: { classId: string; title: string }) {
  const [state, action] = useActionState(registerAction, null);
  if (state?.ok) {
    return (
      <p role="status" className="rounded-xl bg-green-50 px-3 py-2 text-sm text-green-900 dark:bg-green-500/10 dark:text-green-200">
        {state.message}
      </p>
    );
  }
  return (
    <details className="group">
      <summary className="flex h-11 cursor-pointer list-none items-center justify-center rounded-xl bg-brand font-semibold text-white hover:bg-brand-dark [&::-webkit-details-marker]:hidden">
        Đăng ký
      </summary>
      <form action={action} className="mt-3 space-y-2 rounded-xl border border-line bg-surface-2 p-3">
        <input type="hidden" name="class_id" value={classId} />
        <p className="text-sm">
          Xác nhận đăng ký <b>{title}</b>?
        </p>
        <textarea name="note" rows={2} placeholder="Ghi chú cho thầy (không bắt buộc)" className="w-full rounded-lg border border-line bg-card px-3 py-2 text-sm outline-none focus:border-brand" />
        {state && !state.ok && (
          <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-900 dark:bg-red-500/10 dark:text-red-200">
            {state.message}
          </p>
        )}
        <Confirm />
      </form>
    </details>
  );
}

function Confirm() {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="h-10 w-full rounded-lg bg-brand text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60">
      {pending ? "Đang gửi…" : "Xác nhận đăng ký"}
    </button>
  );
}
