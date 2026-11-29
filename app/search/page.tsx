import type { Metadata } from "next";
import { Suspense } from "react";
import { GlobalSearch } from "@/components/navigation/GlobalSearch";

export const metadata: Metadata = { title: "Tìm kiếm", description: "Tìm chủ đề và nội dung trong toàn bộ ebook Toán THPT." };

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold">Tìm kiếm</h1>
      <p className="mt-2 text-soft">Tìm theo tên chủ đề hoặc nội dung trong tất cả ebook. Có thể gõ không dấu.</p>
      <Suspense>
        <GlobalSearch />
      </Suspense>
    </div>
  );
}
