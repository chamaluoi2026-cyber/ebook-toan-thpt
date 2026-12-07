import Link from "next/link";
import { MapPin, Phone, Mail, MessageCircle, Globe } from "lucide-react";
import { getSiteSettings, zaloLink } from "@/lib/site-settings";
import { LogoMark } from "./Logo";

export async function SiteFooter() {
  const s = await getSiteSettings();
  const hasContact = s.address || s.phone || s.zalo || s.email || s.facebook_url;

  return (
    <footer className="mt-16 border-t border-line bg-surface-2">
      <div className={`mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-2 ${hasContact ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
        <div>
          <div className="flex items-center gap-2 font-bold"><LogoMark className="h-7 w-7" src={s.logo_url} /> {s.site_name}</div>
          <p className="mt-3 max-w-sm text-sm text-soft">{s.footer_about}</p>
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
        {hasContact && (
          <div>
            <h3 className="text-sm font-semibold">Liên hệ</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-soft">
              {s.address && (
                <li className="flex gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  {s.map_url ? (
                    <a className="hover:text-brand" href={s.map_url} target="_blank" rel="noopener noreferrer">{s.address}</a>
                  ) : (
                    <span>{s.address}</span>
                  )}
                </li>
              )}
              {s.phone && (
                <li className="flex gap-2">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" />
                  <a className="hover:text-brand" href={`tel:${s.phone.replace(/[^\d+]/g, "")}`}>{s.phone}</a>
                </li>
              )}
              {s.zalo && (
                <li className="flex gap-2">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <a className="hover:text-brand" href={zaloLink(s.zalo)} target="_blank" rel="noopener noreferrer">Zalo: {s.zalo}</a>
                </li>
              )}
              {s.email && (
                <li className="flex gap-2">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" />
                  <a className="break-all hover:text-brand" href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              )}
              {s.facebook_url && (
                <li className="flex gap-2">
                  <Globe className="mt-0.5 h-4 w-4 shrink-0" />
                  <a className="hover:text-brand" href={s.facebook_url} target="_blank" rel="noopener noreferrer">Facebook</a>
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-soft">© {new Date().getFullYear()} {s.site_name}. Tài liệu dùng cho mục đích học tập.</div>
    </footer>
  );
}
