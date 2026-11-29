import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="font-serif text-7xl font-bold text-brand">∄</div>
      <h1 className="mt-4 text-2xl font-bold">Không tìm thấy trang</h1>
      <p className="mt-2 text-soft">Trang bạn tìm không tồn tại hoặc đã được chuyển đi.</p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-brand px-4 py-2 font-medium text-white">Về trang chủ</Link>
    </div>
  );
}
