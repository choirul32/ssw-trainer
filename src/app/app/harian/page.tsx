import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, card } from "@/components/ui";
import { ringkasanHari } from "@/lib/harian";
import { ambilKartu } from "../kartu/actions";
import KartuView from "../kartu/kartu";
import Kuis from "../latihan/[id]/kuis";

export const metadata = { title: "Sesi harian" };

function Pesan({ teks }: { teks: string }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-gutter-lg px-page-margin py-gutter-lg">
      <section className={`${card} flex flex-col gap-gutter-md`}>
        <h1 className="font-headline text-headline-md">Sesi harian</h1>
        <p className="text-body-md">{teks}</p>
        <Link href="/app" className={btnPrimary}>Kembali ke beranda</Link>
      </section>
    </main>
  );
}

// Urutan sesi: kartu sampai target (maksimal 20 per bagian), lalu soal. Bagian berikutnya dibuka AkhirHarian.
export default async function HarianPage() {
  const supabase = await createClient();
  const h = await ringkasanHari(supabase);
  const sisaKartu = h ? Math.max(0, h.target_kartu - h.kartu) : 0;
  const sisaSoal = h ? Math.max(0, h.target_soal - h.soal) : 0;
  if (sisaKartu > 0) {
    const { kartu, error } = await ambilKartu(Math.min(sisaKartu, 20), null, true);
    if (kartu?.length)
      return <KartuView key={kartu.map((k) => k.term_id).join()} awal={kartu} error={null} balik arah="kanji_arti" sektor={null} daftarSektor={[]} harian />;
    if (sisaSoal === 0)
      return <Pesan teks={error ? "Kartu belum bisa dimuat. Pastikan akunmu aktif, lalu coba lagi." : "Semua kartu dan soal untuk hari ini sudah dikerjakan. Kartu berikutnya muncul besok."} />;
  }
  // Target sudah tercapai = sesi tambahan 10 soal.
  const { data: aid, error } = await supabase.rpc("start_daily", { p_jumlah: sisaSoal > 0 ? Math.min(sisaSoal, 50) : 10 });
  if (error || !aid) return <Pesan teks="Sesi harian belum bisa dimulai. Pastikan akunmu aktif dan sudah ada soal terbit." />;
  const { data: ids } = await supabase.rpc("daily_question_ids", { p_attempt: aid as string });
  const urut = (ids ?? []) as string[];
  const { data: soal } = await supabase.from("questions").select("id, teks_ja, opsi, gambar_url").in("id", urut);
  const peta = new Map((soal ?? []).map((q) => [q.id, q as { id: string; teks_ja: string; opsi: string[]; gambar_url: string | null }]));
  const daftar = urut.map((id) => peta.get(id)).filter((q) => !!q);
  const { data: terj } = daftar.length
    ? await supabase.from("translations").select("question_id, teks, opsi").eq("lang", "id").in("question_id", urut)
    : { data: [] };
  const terjemahan = Object.fromEntries(
    (terj ?? []).map((t) => [t.question_id, { teks: t.teks, opsi: t.opsi as string[] | null }]),
  );
  const { data: jwb } = await supabase.from("answers").select("question_id").eq("attempt_id", aid as string);
  const dijawab = (jwb ?? []).map((w) => w.question_id as string);
  return <Kuis key={aid as string} packageId={null} attemptId={aid as string} dijawab={dijawab} judul="Sesi harian" kembali="/app" soal={daftar} terjemahan={terjemahan} />;
}
