import Link from "next/link";
import { MaskotSapi } from "@/components/sapi";
import { btnPrimary, btnSecondary, Icon } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";
import { HARGA, ISI_PAKET, MASA_AKTIF } from "@/lib/harga";

export default async function Home() {
  const wa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "";
  // Jumlah soal coba mengikuti paket gratis yang terbit (maks 20, trial_questions).
  const { data } = await (await createClient()).rpc("trial_questions");
  const jumlah = Array.isArray(data) ? data.length : 0;
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <div className="flex flex-1 flex-col justify-center gap-gutter-xl px-page-margin py-gutter-xl">
        <div className="flex flex-col gap-gutter-md">
          <MaskotSapi className="w-36" />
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
