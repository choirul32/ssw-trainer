import Link from "next/link";
import { cardTap, Chip, ErrorNote, Icon, Kembali, muted, Screen } from "@/components/ui";
import { khususAdmin } from "../penjaga";

type Paket = { id: string; sektor: string; judul: string; published: boolean; total: number; draft: number; terbit: number };

export const metadata = { title: "Review soal" };

export default async function Review() {
  const supabase = await khususAdmin();
  const { data, error } = await supabase.rpc("admin_daftar_paket");
  const paket = (data ?? []) as Paket[];
  return (
    <Screen>
      <Kembali href="/admin">Admin</Kembali>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Review soal</h1>
        <p className={`text-body-md ${muted}`}>Setujui soal draft, lalu terbitkan paket ke siswa.</p>
      </header>
      {error && <ErrorNote>Daftar paket gagal dimuat. Muat ulang halaman ini.</ErrorNote>}
      {!error && paket.length === 0 && <p className={`text-body-md ${muted}`}>Belum ada paket. Impor soal dulu.</p>}
      {paket.map((p) => (
        <Link key={p.id} href={`/admin/review/${p.id}`} className={`${cardTap} flex-col gap-gutter-sm`}>
          <span className={`font-label text-label-sm ${muted}`}>{p.sektor}</span>
          <span className="flex items-center justify-between gap-gutter-sm">
            <span className="font-title text-title-md">{p.judul}</span>
            <Icon name="arrow_forward" className={`text-[20px] ${muted}`} />
          </span>
          <span className="flex flex-wrap gap-gutter-xs">
            <Chip tone={p.published ? "ok" : "netral"}>{p.published ? "Terbit" : "Belum terbit"}</Chip>
            <Chip>{p.terbit}/{p.total} soal terbit</Chip>
            {p.draft > 0 && <Chip tone="warn">{p.draft} menunggu review</Chip>}
          </span>
          {p.total > 0 && (
            <span role="progressbar" aria-label="Soal terbit" aria-valuenow={Math.round((p.terbit / p.total) * 100)} aria-valuemin={0} aria-valuemax={100} className="h-2 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container">
              <span className="block h-full rounded-full bg-light-primary dark:bg-dark-primary" style={{ width: `${Math.round((p.terbit / p.total) * 100)}%` }} />
            </span>
          )}
        </Link>
      ))}
    </Screen>
  );
}
