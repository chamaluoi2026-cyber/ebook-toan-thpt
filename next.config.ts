import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Trang được dựng sẵn lúc build và tự làm mới mỗi phút (để nhận "Cài đặt trang" của thầy),
  // nên máy chủ cần đọc được file nội dung (.mdx, .json). Ảnh trang sách thì không đưa vào.
  outputFileTracingIncludes: {
    "*": ["./content/**/*.json", "./content/**/*.mdx"],
    // Hàm mở khoá lời giải cần thêm mã băm mật khẩu.
    "/ebook/[slug]": ["./content/**/*.mdx", "./content/**/*.json", "./lib/khoa-loi-giai.json"],
  },
  outputFileTracingExcludes: {
    "*": ["content/**/pages/**", "content/**/images/**", "public/content/**"],
  },
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
