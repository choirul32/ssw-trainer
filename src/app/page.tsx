import Link from "next/link";
import { btnPrimary, btnSecondary, Icon } from "@/components/ui";

export default function Home() {
  const wa = process.env.NEXT_PUBLIC_ADMIN_WA ?? "";
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-gutter-lg px-page-margin py-gutter-lg">
      <div className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg">Latihan soal ujian SSW</h1>
        <p className="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Soal bahasa Jepang dengan furigana dan terjemahan Indonesia. Coba dulu, tanpa daftar.
        </p>
      </div>
      <div className="flex flex-col gap-gutter-md">
        <Link href="/coba" className={btnPrimary}>
          <Icon name="play_arrow" className="text-[20px]" /> Coba 20 soal gratis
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
    </main>
  );
}
