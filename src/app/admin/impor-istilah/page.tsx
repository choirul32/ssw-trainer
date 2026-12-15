import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { card, Screen } from "@/components/ui";
import { FormIstilah } from "./form";

export default async function ImporIstilah() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  return (
    <Screen>
      <Link href="/admin" className="text-body-md underline">← Admin</Link>
      <h1 className="font-headline text-headline-lg">Impor istilah</h1>
      <section className={`${card} flex flex-col gap-gutter-sm text-body-md`}>
        <p><b>CSV</b> (baris pertama header): <code>kanji, furigana, arti, kategori</code></p>
        <p><b>JSON:</b> <code>{`[{"kanji":"収穫","furigana":"しゅうかく","arti":"panen","kategori":"pertanian"}]`}</code></p>
        <p>Kanji dan arti wajib. Pengecoh kartu diambil dari kategori yang sama, jadi isi <code>kategori</code>. Istilah langsung terbit; duplikat (kanji + arti sama) dilewati. Maksimal 2000 per impor.</p>
        <p><a href="/admin/impor-istilah/kandidat" download className="underline">Unduh CSV kandidat istilah</a> (kanji + furigana unik dari semua soal; isi kolom arti dan kategori di Sheets, simpan sebagai CSV, lalu impor di sini).</p>
      </section>
      <FormIstilah />
    </Screen>
  );
}
