import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { btnSecondary, card, Chip, Kembali, muted, Screen } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { Furigana } from "@/lib/furigana";
import { selesaiLaporan } from "./actions";

type Laporan = { question_id: string; package_id: string; paket: string; urutan: number; teks_ja: string; jumlah: number; alasan: string[]; catatan: string[]; terbaru: string };

const LABEL: Record<string, string> = { kunci: "Kunci salah", ketik: "Salah ketik", terjemahan: "Terjemahan", gambar: "Gambar", lain: "Lainnya" };
const waktu = (d: string) => new Date(d).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

export default async function DaftarLaporan() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  const { data } = await supabase.rpc("admin_daftar_laporan");
  const laporan = (data ?? []) as Laporan[];
  return (
    <Screen>
      <Kembali href="/admin">Admin</Kembali>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Laporan soal</h1>
        <p className={`text-body-md ${muted}`}>Soal yang dilaporkan siswa. Perbaiki di Review, lalu tandai selesai.</p>
      </header>
      {laporan.length === 0 && <p className={`text-body-md ${muted}`}>Tidak ada laporan terbuka.</p>}
      {laporan.map((l) => (
        <article key={l.question_id} className={`${card} flex flex-col gap-gutter-sm`}>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-title text-title-md">{l.paket} · Soal {l.urutan}</span>
            <span className={`font-label text-label-sm ${muted}`}>{waktu(l.terbaru)}</span>
          </div>
          <p lang="ja" className="font-jp text-body-md leading-loose line-clamp-3"><Furigana text={l.teks_ja} /></p>
          <div className="flex flex-wrap gap-gutter-xs">
            <Chip tone="warn">{l.jumlah} laporan</Chip>
            {l.alasan.map((a) => <Chip key={a}>{LABEL[a] ?? a}</Chip>)}
          </div>
          {l.catatan.length > 0 && (
            <ul className={`flex list-disc flex-col gap-gutter-xs pl-gutter-lg text-body-md ${muted}`}>
              {l.catatan.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          )}
          <div className="flex flex-wrap gap-gutter-sm">
            <Link href={`/admin/review/${l.package_id}`} className={btnSecondary}>Buka di Review</Link>
            <form action={selesaiLaporan}>
              <input type="hidden" name="soal" value={l.question_id} />
              <SubmitButton className={btnSecondary} pendingLabel="Menyimpan…">Tandai selesai</SubmitButton>
            </form>
          </div>
        </article>
      ))}
    </Screen>
  );
}
