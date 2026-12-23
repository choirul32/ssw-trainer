import Link from "next/link";
import { btnPrimary, card, Chip, ErrorNote, Kembali, muted, Screen } from "@/components/ui";
import { Furigana } from "@/lib/furigana";
import { FormAksi } from "../form-aksi";
import { khususAdmin } from "../penjaga";
import { selesaiLaporan } from "./actions";

type Laporan = { question_id: string; package_id: string; paket: string; urutan: number; teks_ja: string; jumlah: number; alasan: string[]; catatan: string[]; terbaru: string };

const LABEL: Record<string, string> = { kunci: "Kunci salah", ketik: "Salah ketik", terjemahan: "Terjemahan", gambar: "Gambar", lain: "Lainnya" };
const waktu = (d: string) => new Date(d).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });

export const metadata = { title: "Laporan soal" };

export default async function DaftarLaporan() {
  const supabase = await khususAdmin();
  const { data, error } = await supabase.rpc("admin_daftar_laporan");
  const laporan = (data ?? []) as Laporan[];
  return (
    <Screen>
      <Kembali href="/admin">Admin</Kembali>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Laporan soal</h1>
        <p className={`text-body-md ${muted}`}>Soal yang dilaporkan siswa. Cek di Review, tarik ke draft bila salah, lalu tandai selesai.</p>
      </header>
      {error && <ErrorNote>Laporan gagal dimuat. Muat ulang halaman ini.</ErrorNote>}
      {!error && laporan.length === 0 && <p className={`text-body-md ${muted}`}>Tidak ada laporan terbuka.</p>}
      {laporan.map((l) => (
        <article key={l.question_id} className={`${card} flex flex-col gap-gutter-sm`}>
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <span className="font-title text-title-md">{l.paket} · Soal {l.urutan}</span>
            <span className={`font-label text-label-sm ${muted}`}>{waktu(l.terbaru)}</span>
          </div>
          <p lang="ja" className="font-jp font-medium text-[17px] leading-8 text-light-ink-jp dark:text-dark-ink-jp"><Furigana text={l.teks_ja} /></p>
          <div className="flex flex-wrap gap-gutter-xs">
            <Chip tone="warn">{l.jumlah} laporan</Chip>
            {l.alasan.map((a) => <Chip key={a}>{LABEL[a] ?? a}</Chip>)}
          </div>
          {l.catatan.length > 0 && (
            <ul className={`flex list-disc flex-col gap-gutter-xs pl-gutter-lg text-body-md ${muted}`}>
              {l.catatan.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          )}
          <Link href={`/admin/review/${l.package_id}?saring=semua#soal-${l.question_id}`} className={btnPrimary}>Lihat soal di Review</Link>
          <FormAksi aksi={selesaiLaporan} nilai={{ soal: l.question_id }} tombol="Tandai selesai" />
        </article>
      ))}
    </Screen>
  );
}
