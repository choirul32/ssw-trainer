import Link from "next/link";
import { Chip, ErrorNote, Icon, type IconName, Kembali, muted, Screen } from "@/components/ui";
import ThemeToggle from "@/components/theme-toggle";
import { BuatAkun } from "./buat-akun";
import { khususAdmin } from "./penjaga";
import { type BarisSiswa, DaftarSiswa } from "./siswa";

type Siswa = { id: string; username: string; nama: string; no_wa: string | null; aktif_sampai: string | null; sesi_aktif: boolean; ganti_7h: number };
const HARI = 86_400_000;
const tgl = (d: string) => new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

function status(sampai: string | null): Pick<BarisSiswa, "aktif" | "status" | "tone"> {
  if (!sampai) return { aktif: false, status: "Hanya paket gratis", tone: "netral" };
  const sisa = new Date(sampai).getTime() - Date.now();
  if (sisa <= 0) return { aktif: false, status: `Habis ${tgl(sampai)}`, tone: "bahaya" };
  if (sisa <= 7 * HARI) return { aktif: true, status: `Sisa ${Math.ceil(sisa / HARI)} hari`, tone: "warn" };
  return { aktif: true, status: `Aktif s/d ${tgl(sampai)}`, tone: "ok" };
}

export const metadata = { title: "Admin" };

export default async function Admin() {
  const supabase = await khususAdmin();
  const [{ data, error }, { data: paket }, { data: laporan }] = await Promise.all([
    supabase.rpc("admin_daftar_siswa"),
    supabase.rpc("admin_daftar_paket"),
    supabase.rpc("admin_daftar_laporan"),
  ]);
  const siswa: BarisSiswa[] = ((data ?? []) as Siswa[]).map((s) => ({
    id: s.id, nama: s.nama, username: s.username, no_wa: s.no_wa, login: s.sesi_aktif, ganti: s.ganti_7h, ...status(s.aktif_sampai),
  }));
  const nDraft = ((paket ?? []) as { draft: number }[]).reduce((n, p) => n + Number(p.draft), 0);
  const nLapor = ((laporan ?? []) as unknown[]).length;

  const menu: { href: string; ikon: IconName; judul: string; ket: string; tanda?: string }[] = [
    { href: "/admin/laporan", ikon: "flag", judul: "Laporan soal", ket: "Soal yang dilaporkan siswa", tanda: nLapor ? `${nLapor} soal` : undefined },
    { href: "/admin/review", ikon: "check_circle", judul: "Review & terbit", ket: "Setujui soal, terbitkan paket", tanda: nDraft ? `${nDraft} draft` : undefined },
    { href: "/admin/impor", ikon: "upload", judul: "Impor soal", ket: "JSON / CSV, masuk sebagai draft" },
    { href: "/admin/impor-istilah", ikon: "menu_book", judul: "Impor istilah", ket: "Kosakata untuk kartu istilah" },
  ];

  return (
    <Screen>
      <header className="flex flex-col">
        <div className="flex items-center justify-between gap-gutter-sm">
          <Kembali href="/app">Aplikasi siswa</Kembali>
          <ThemeToggle />
        </div>
        <h1 className="font-headline text-headline-lg">Admin</h1>
      </header>

      <section aria-labelledby="daftar-siswa" className="flex flex-col gap-gutter-md">
        <div className="flex items-baseline justify-between gap-gutter-md">
          <h2 id="daftar-siswa" className="font-title text-title-lg">Siswa</h2>
          {!error && <span className={`font-label text-label-sm tabular-nums ${muted}`}>{siswa.filter((s) => s.aktif).length} aktif dari {siswa.length}</span>}
        </div>
        <BuatAkun />
        {error ? <ErrorNote>Daftar siswa gagal dimuat. Muat ulang halaman ini.</ErrorNote> : <DaftarSiswa siswa={siswa} />}
      </section>

      <nav aria-labelledby="konten" className="flex flex-col gap-gutter-md">
        <h2 id="konten" className="font-title text-title-lg">Konten</h2>
        <ul className="flex flex-col divide-y-2 divide-light-outline-variant overflow-hidden rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest dark:divide-dark-outline-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
          {menu.map((m) => (
            <li key={m.href}>
              <Link href={m.href} className="flex min-h-14 items-center gap-gutter-md p-gutter-md hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-light-primary dark:hover:bg-dark-surface-container-low dark:focus-visible:outline-dark-primary">
                <Icon name={m.ikon} className="text-[24px] text-light-primary dark:text-dark-primary" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-title text-title-md">{m.judul}</span>
                  <span className={`text-body-md ${muted}`}>{m.ket}</span>
                </span>
                {m.tanda && <Chip tone="warn">{m.tanda}</Chip>}
                <Icon name="arrow_forward" className={`text-[20px] ${muted}`} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Screen>
  );
}
