import { notFound } from "next/navigation";
import { soalPernahSalah } from "@/lib/harian";
import { createClient } from "@/lib/supabase/server";
import Kuis from "./kuis";

export const metadata = { title: "Latihan" };

export default async function LatihanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: paket } = await supabase.from("packages").select("id, judul").eq("id", id).maybeSingle();
  if (!paket) notFound();
  // RLS menyaring soal sesuai akses; kunci tidak ada di tabel ini.
  const { data: soal } = await supabase
    .from("questions")
    .select("id, teks_ja, opsi, gambar_url")
    .eq("package_id", id)
    .order("urutan");
  const daftar = (soal ?? []) as { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null }[];
  // Terjemahan dibuat saat impor (ADR-04), bukan saat diklik; RLS mengikuti akses soal.
  const { data: terj } = daftar.length
    ? await supabase.from("translations").select("question_id, teks, opsi").eq("lang", "id").in("question_id", daftar.map((q) => q.id))
    : { data: [] };
  const terjemahan = Object.fromEntries(
    (terj ?? []).map((t) => [t.question_id, { teks: t.teks, opsi: t.opsi as string[] | null }]),
  );
  const pernahSalah = await soalPernahSalah(supabase, daftar.map((q) => q.id));
  return <Kuis packageId={paket.id} kembali={`/app/paket/${paket.id}`} judul={paket.judul} soal={daftar} terjemahan={terjemahan} pernahSalah={pernahSalah} />;
}
