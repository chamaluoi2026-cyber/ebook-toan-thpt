"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function MobileNav({ grades }: { grades: number[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line"
        aria-label="Mở menu"
        aria-expanded={open}
      >
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>
      {open && (
        <div className="absolute inset-x-0 top-16 border-b border-line bg-surface px-4 py-3 shadow-lg">
          <Link href="/" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-surface-2">Trang chủ</Link>
          {grades.map((g) => (
            <Link key={g} href={`/lop/${g}`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-surface-2">
              Toán lớp {g}
            </Link>
          ))}
          <Link href="/search" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-surface-2">Tìm kiếm</Link>
        </div>
      )}
    </div>
  );
}
