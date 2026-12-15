import { createClient } from "@/lib/supabase/server";
import Coba from "./coba";

export const dynamic = "force-dynamic";

export default async function CobaPage() {
  const supabase = await createClient();
  const { data } = await supabase.rpc("trial_questions");
  const rows = (data ?? []) as { id: string; teks_ja: string; opsi: string[]; terj_teks: string | null; terj_opsi: string[] | null }[];
  const soal = rows.map((r) => ({ id: r.id, teks_ja: r.teks_ja, opsi: r.opsi }));
  const terjemahan = Object.fromEntries(
    rows.filter((r) => r.terj_teks).map((r) => [r.id, { teks: r.terj_teks!, opsi: r.terj_opsi }]),
  );
  return <Coba soal={soal} terjemahan={terjemahan} wa={process.env.NEXT_PUBLIC_ADMIN_WA ?? ""} />;
}
