import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { card, Icon, Kembali, muted, Screen } from "@/components/ui";
import { FormIstilah } from "./form";

export default async function ImporIstilah() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  return (
    <Screen>
      <Kembali href="/admin">Admin</Kembali>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Impor istilah</h1>
        <p className={`text-body-md ${muted}`}>Istilah langsung terbit; duplikat (kanji + arti sama) dilewati.</p>
      </header>
      <details className={`${card} group text-body-md`}>
        <summary className="flex min-h-touch-min cursor-pointer list-none items-center gap-gutter-sm font-title text-title-md [&::-webkit-details-marker]:hidden">
          <Icon name="info" className="text-[22px] text-light-primary dark:text-dark-primary" /> Format file
          <Icon name="arrow_forward" className={`ml-auto text-[20px] transition-transform group-open:rotate-90 ${muted}`} />
        </summary>
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm [&_code]:break-all [&_code]:rounded [&_code]:bg-light-surface-container [&_code]:px-1 dark:[&_code]:bg-dark-surface-container">
          <p><b>CSV</b> (baris pertama header): <code>kanji, furigana, arti, kategori</code></p>
          <p><b>JSON:</b> <code>{`[{"kanji":"収穫","furigana":"しゅうかく","arti":"panen","kategori":"pertanian"}]`}</code></p>
          <p>Kanji dan arti wajib. Pengecoh kartu diambil dari kategori yang sama, jadi isi <code>kategori</code>. Maksimal 2000 per impor.</p>
        </div>
      </details>
      <div className="flex flex-col">
        <a href="/admin/impor-istilah/kandidat" download className="inline-flex min-h-touch-min items-center gap-gutter-xs self-start font-label text-label-md text-light-primary dark:text-dark-primary">
          <Icon name="upload" className="rotate-180 text-[20px]" /> Unduh CSV kandidat istilah
        </a>
        <p className={`text-body-md ${muted}`}>Kanji + furigana unik dari semua soal. Isi kolom arti dan kategori di Sheets, simpan sebagai CSV, lalu impor di sini.</p>
      </div>
      <FormIstilah />
    </Screen>
  );
}
