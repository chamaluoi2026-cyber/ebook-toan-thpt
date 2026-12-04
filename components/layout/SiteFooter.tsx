import Link from "next/link";
import { SITE } from "@/lib/site";
import { LogoMark } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface-2">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 font-bold"><LogoMark className="h-7 w-7" /> {SITE.name}</div>
          <p className="mt-3 max-w-sm text-sm text-soft">{SITE.tagline}.</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Chương trình</h3>
          <ul className="mt-3 space-y-2 text-sm text-soft">
            {[10, 11, 12].map((g) => (
              <li key={g}><Link className="hover:text-brand" href={`/lop/${g}`}>Toán lớp {g}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Công cụ</h3>
          <ul className="mt-3 space-y-2 text-sm text-soft">
            <li><Link className="hover:text-brand" href="/lich-hoc">Đăng ký lịch học</Link></li>
            <li><Link className="hover:text-brand" href="/search">Tìm kiếm nội dung</Link></li>
            <li><Link className="hover:text-brand" href="/chinh-sach-bao-mat">Chính sách bảo mật</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-soft">© {new Date().getFullYear()} {SITE.name}. Tài liệu dùng cho mục đích học tập.</div>
    </footer>
  );
}
