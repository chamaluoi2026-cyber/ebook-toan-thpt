import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { safeNext } from "@/lib/lop-hoc/next";

export const metadata: Metadata = { title: "Hoàn tất hồ sơ", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CompleteProfilePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = safeNext((await searchParams).next);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/dang-nhap");
  const { data: p } = await supabase.from("profiles").select("full_name, phone, grade, school, parent_phone").eq("id", user.id).single();
  if (p?.phone) redirect(next);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold">Hoàn tất hồ sơ</h1>
      <p className="mt-2 text-soft">Em điền thêm vài thông tin để thầy liên hệ và xếp lớp. Số điện thoại là bắt buộc.</p>
      <div className="mt-6 rounded-2xl border border-line bg-card p-6">
        <ProfileForm
          profile={p ?? { full_name: "", phone: null, grade: null, school: null, parent_phone: null }}
          next={next}
          submitLabel="Hoàn tất"
        />
      </div>
    </div>
  );
}
