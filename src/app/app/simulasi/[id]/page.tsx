import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Bahas } from "../actions";
import Simulasi from "./simulasi";

export default async function SimulasiPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ hasil?: string }> }) {
  const { id } = await params;
  const { hasil: hasilId } = await searchParams;
  const supabase = await createClient();
  const { data: paket } = await supabase.from("packages").select("id, judul, durasi_menit").eq("id", id).maybeSingle();
  if (!paket) notFound();
  const { data: soal } = await supabase
    .from("questions")
    .select("id, teks_ja, opsi, gambar_url")
    .eq("package_id", id)
    .order("urutan");
  const daftar = (soal ?? []) as { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null }[];
  const { data: terj } = daftar.length
    ? await supabase.from("translations").select("question_id, teks, opsi").eq("lang", "id").in("question_id", daftar.map((q) => q.id))
    : { data: [] };
  const terjemahan = Object.fromEntries(
    (terj ?? []).map((t) => [t.question_id, { teks: t.teks, opsi: t.opsi as string[] | null }]),
  );

  // ?hasil=<attempt>: hasil + pembahasan tetap tampil setelah muat ulang (attempt_review hanya attempt sendiri yang selesai).
  if (hasilId) {
    const { data: a } = await supabase
      .from("attempts")
      .select("skor")
      .eq("id", hasilId)
      .eq("package_id", id)
      .not("selesai", "is", null)
      .maybeSingle();
    if (a) {
      const { data: bahas } = await supabase.rpc("attempt_review", { p_attempt: hasilId });
      const hasil = { skor: a.skor as number, bahas: (bahas ?? []) as Bahas[] };
      return <Simulasi packageId={paket.id} judul={paket.judul} durasiMenit={paket.durasi_menit} soal={daftar} terjemahan={terjemahan} lanjut={null} hasil={hasil} />;
    }
  }

  // X.09: simulasi yang sedang berjalan dilanjutkan; sisa waktu dihitung server (attempt_state).
  let lanjut: { id: string; sisa: number; dijawab: Record<string, number> } | null = null;
  const { data: buka } = await supabase
    .from("attempts")
    .select("id")
    .eq("package_id", id)
    .eq("mode", "simulasi")
    .is("selesai", null)
    .order("mulai", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (buka) {
    const { data } = await supabase.rpc("attempt_state", { p_attempt: buka.id });
    const row = Array.isArray(data) ? data[0] : data;
    if (row && row.sisa_detik > 0) lanjut = { id: buka.id, sisa: row.sisa_detik, dijawab: row.dijawab };
  }

  return <Simulasi packageId={paket.id} judul={paket.judul} durasiMenit={paket.durasi_menit} soal={daftar} terjemahan={terjemahan} lanjut={lanjut} hasil={null} />;
}
