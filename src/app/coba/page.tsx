import { createClient } from "@/lib/supabase/server";
import Coba from "./coba";

export const dynamic = "force-dynamic";

export const metadata = { title: "Coba soal gratis" };

export default async function CobaPage() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("trial_questions");
  const rows = (data ?? []) as { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null; terj_teks: string | null; terj_opsi: string[] | null }[];
  const soal = rows.map((r) => ({ id: r.id, teks_ja: r.teks_ja, opsi: r.opsi, gambar_url: r.gambar_url }));
  const terjemahan = Object.fromEntries(
    rows.filter((r) => r.terj_teks).map((r) => [r.id, { teks: r.terj_teks!, opsi: r.terj_opsi }]),
  );
  return <Coba soal={soal} terjemahan={terjemahan} benih={crypto.randomUUID()} />;
}
