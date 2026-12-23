"use client";
import Link from "next/link";
import { btnPrimary, muted, Screen } from "@/components/ui";

// Muat ulang penuh, bukan reset(): reset() tidak mengambil ulang data server yang gagal.
export default function Galat({ error }: { error: Error & { digest?: string } }) {
  return (
    <Screen>
      <title>Ada gangguan · SSW Trainer</title>
      <div role="alert" className="flex flex-col gap-2">
        <h1 className="font-headline text-headline-lg">Halaman gagal dimuat</h1>
        <p className={`text-body-md ${muted}`}>Periksa koneksi internet, lalu coba lagi. Jawaban yang sudah tersimpan tidak hilang.</p>
        {error.digest && <p className={`text-body-md ${muted}`}>Kode galat untuk admin: {error.digest}</p>}
      </div>
      <button type="button" onClick={() => location.reload()} className={btnPrimary}>Coba lagi</button>
      <Link href="/" className="flex min-h-11 items-center justify-center font-bold underline">Kembali ke beranda</Link>
    </Screen>
  );
}
