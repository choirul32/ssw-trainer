import { labelCls } from "@/components/hasil-impor";
import { card, Icon, inputCls, Kembali, muted, Screen } from "@/components/ui";
import { FormImpor } from "../form-impor";
import { khususAdmin } from "../penjaga";
import { imporSoal } from "./actions";

export const metadata = { title: "Impor soal" };

export default async function Impor() {
  await khususAdmin();
  return (
    <Screen>
      <Kembali href="/admin">Admin</Kembali>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Impor soal</h1>
        <p className={`text-body-md ${muted}`}>Soal masuk sebagai draft, maksimal 500 per impor.</p>
      </header>
      <details className={`${card} group text-body-md`}>
        <summary className="flex min-h-touch-min cursor-pointer list-none items-center gap-gutter-sm font-title text-title-md [&::-webkit-details-marker]:hidden">
          <Icon name="info" className="text-[22px] text-light-primary dark:text-dark-primary" /> Format file
          <Icon name="arrow_forward" className={`ml-auto text-[20px] transition-transform group-open:rotate-90 ${muted}`} />
        </summary>
        <div className="flex flex-col gap-gutter-sm pt-gutter-sm [&_code]:break-all [&_code]:rounded [&_code]:bg-light-surface-container [&_code]:px-1 dark:[&_code]:bg-dark-surface-container">
          <p><b>JSON:</b> daftar soal <code>{`{"teks","opsi":[...],"kunci":2,"penjelasan","terjemahan":{"teks","opsi":[...]}}`}</code></p>
          <p><b>CSV</b> (baris pertama header): <code>teks, opsi1..opsi6, kunci, penjelasan, terjemahan_teks, terjemahan_opsi1..6</code></p>
          <p><code>kunci</code> = nomor pilihan benar mulai 1 (atau huruf A, B, …). Furigana pakai format <code>漢字[かんじ]</code>. Impor ulang ke paket yang sama mengganti semua soal draft paket itu; soal yang sudah terbit tidak disentuh.</p>
        </div>
      </details>
      <a href="/template-soal.csv" download className="inline-flex min-h-touch-min items-center gap-gutter-xs self-start font-label text-label-md text-light-primary dark:text-dark-primary">
        <Icon name="upload" className="rotate-180 text-[20px]" /> Unduh template CSV soal
      </a>
      <FormImpor aksi={imporSoal} lanjut={{ href: "/admin/review", label: "Buka Review" }}>
        <label className={labelCls}>Sektor
          <input name="sektor" placeholder="mis. 畜産業" required className={inputCls} />
        </label>
        <label className={labelCls}>Judul paket
          <input name="paket" required className={inputCls} />
        </label>
      </FormImpor>
    </Screen>
  );
}
