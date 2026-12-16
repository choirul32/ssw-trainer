import Link from "next/link";
import { btnPrimary, btnSecondary, Icon, Tunas } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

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
