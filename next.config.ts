import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Toàn bộ trang được dựng tĩnh lúc build; không đưa ảnh trang sách vào serverless function.
  // Hàm mở khoá lời giải (server action của trang ebook) cần đọc file nội dung (.mdx, .json) và mã băm mật khẩu lúc chạy.
  // Các trang chạy lúc có người truy cập (lịch học, tài khoản, đăng nhập...) vẫn dùng thanh menu đọc content/grades.json.
  outputFileTracingIncludes: {
    "*": ["./content/grades.json"],
    "/ebook/[slug]": ["./content/**/*.mdx", "./content/**/*.json", "./lib/khoa-loi-giai.json"],
  },
  outputFileTracingExcludes: {
    "*": ["content/**/pages/**", "content/**/images/**", "public/content/**"],
  },
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
