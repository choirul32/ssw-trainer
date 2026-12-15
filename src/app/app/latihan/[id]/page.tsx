import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Kuis from "./kuis";

export default async function LatihanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: paket } = await supabase.from("packages").select("id, judul").eq("id", id).maybeSingle();
  if (!paket) notFound();
  // RLS menyaring soal sesuai akses; kunci tidak ada di tabel ini.
  const { data: soal } = await supabase
    .from("questions")
    .select("id, teks_ja, opsi")
    .eq("package_id", id)
    .order("urutan");
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="mb-4 text-xl font-bold">{paket.judul}</h1>
      <Kuis packageId={paket.id} soal={(soal ?? []) as { id: string; teks_ja: string; opsi: string[] }[]} />
    </main>
  );
}
