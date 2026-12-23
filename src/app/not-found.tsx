import Link from "next/link";
import { btnPrimary, muted, Screen } from "@/components/ui";

export const metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <Screen>
      <h1 className="font-headline text-headline-lg">Halaman tidak ditemukan</h1>
      <p className={`text-body-md ${muted}`}>Tautannya salah, atau paketnya sudah ditarik.</p>
      <Link href="/" className={btnPrimary}>Kembali ke beranda</Link>
    </Screen>
  );
}
