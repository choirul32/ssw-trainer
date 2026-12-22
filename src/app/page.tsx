import Link from "next/link";
import { btnPrimary, btnSecondary, Icon, Tunas } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

// Harga & isi paket (keputusan 2026-12-22). Ubah di sini bila angka berganti.
const HARGA = "Rp 99.000";
const MASA_AKTIF = "6 bulan";
const ISI_PAKET = [
  "5 paket soal peternakan (畜産業), Paket 1 gratis",
  "Simulasi ujian dengan timer + pembahasan tiap soal",
  "Kartu istilah 240 kata, furigana + terjemahan Indonesia",
  "Pengingat harian dan progres belajar",
];

export default async function Home() {
  const wa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "";
  // Jumlah soal coba mengikuti paket gratis yang terbit (maks 20, trial_questions).
  const { data } = await (await createClient()).rpc("trial_questions");
  const jumlah = Array.isArray(data) ? data.length : 0;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <div className="flex flex-1 flex-col justify-center gap-gutter-xl px-page-margin py-gutter-xl">
        <div className="flex flex-col gap-gutter-md">
          <Tunas className="text-[72px]" />
          <h1 className="font-headline text-headline-lg">Latihan soal ujian SSW</h1>
          <p className="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Soal bahasa Jepang dengan furigana dan terjemahan Indonesia. Coba dulu, tanpa daftar.
          </p>
        </div>
        <div className="flex flex-col gap-gutter-md">
          <Link href="/coba" className={btnPrimary}>
            <Icon name="play_arrow" className="text-[20px]" /> Coba {jumlah > 0 ? `${jumlah} ` : ""}soal gratis
          </Link>
          <Link href="/login" className={btnSecondary}>
            <Icon name="login" className="text-[20px]" /> Masuk
          </Link>
        </div>
        <div className="flex flex-col gap-gutter-md rounded-2xl border border-light-outline-variant p-gutter-lg dark:border-dark-outline-variant">
          <h2 className="font-headline text-headline-md">Paket lengkap</h2>
          <p className="text-headline-md font-headline">
            {HARGA} <span className="text-body-md font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">sekali bayar, aktif {MASA_AKTIF}</span>
          </p>
          <ul className="flex flex-col gap-2 text-body-md">
            {ISI_PAKET.map((t) => (
              <li key={t} className="flex gap-2">
                <Icon name="check_circle" className="text-[20px]" /> {t}
              </li>
            ))}
          </ul>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Bayar lewat transfer manual, akun diaktifkan admin.
          </p>
        </div>
        {wa && (
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Mau beli paket lengkap?{" "}
            <a href={`https://wa.me/${wa}`} className="underline" target="_blank" rel="noopener noreferrer">
              Hubungi admin lewat WhatsApp
            </a>
            .
          </p>
        )}
      </div>
    </main>
  );
}
