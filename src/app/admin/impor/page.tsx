import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { card, Screen } from "@/components/ui";
import { FormImpor } from "./form";

export default async function Impor() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  return (
    <Screen>
      <Link href="/admin" className="text-body-md underline">← Admin</Link>
      <h1 className="font-headline text-headline-lg">Impor soal</h1>
      <section className={`${card} flex flex-col gap-gutter-sm text-body-md`}>
        <p><b>JSON:</b> daftar soal <code>{`{"teks","opsi":[...],"kunci":2,"penjelasan","terjemahan":{"teks","opsi":[...]}}`}</code></p>
        <p><b>CSV</b> (baris pertama header): <code>teks, opsi1..opsi6, kunci, penjelasan, terjemahan_teks, terjemahan_opsi1..6</code></p>
        <p><code>kunci</code> = nomor pilihan benar mulai 1 (atau huruf A, B, …). Furigana pakai format <code>漢字[かんじ]</code>. Soal masuk sebagai draft, maksimal 500 per impor. Impor ulang ke paket yang sama mengganti semua soal draft paket itu; soal yang sudah terbit tidak disentuh.</p>
        <p><a href="/template-soal.csv" download className="underline">Unduh template CSV soal</a> (header + 2 contoh; buka di Sheets/Excel, hapus contoh, isi soal).</p>
      </section>
      <FormImpor />
    </Screen>
  );
}
