import Link from "next/link";
import { notFound } from "next/navigation";
import { btnPrimary, btnSecondary, card, Chip, ErrorNote, Icon, Kembali, muted, Screen } from "@/components/ui";
import { Furigana, TeksCampur } from "@/lib/furigana";
import { FormAksi, Konfirmasi } from "../../form-aksi";
import { khususAdmin } from "../../penjaga";
import { gratisPaket, setStatusSoal, terbitPaket } from "../actions";

type Soal = {
  id: string; urutan: number; teks_ja: string; opsi: string[]; gambar_url: string | null; status: string;
  kunci: number | null; penjelasan: string | null; terj_teks: string | null; terj_opsi: string[] | null;
};
const huruf = (n: number) => String.fromCharCode(65 + n);

function KartuSoal({ s }: { s: Soal }) {
  const terbit = s.status === "published";
  return (
    <article id={`soal-${s.id}`} aria-label={`Soal ${s.urutan}`} className={`${card} flex scroll-mt-gutter-lg flex-col gap-gutter-md text-body-md target:border-light-primary dark:target:border-dark-primary`}>
      <div className="flex items-center justify-between gap-gutter-sm">
        <span lang="ja" aria-hidden="true" className="inline-flex items-baseline gap-1 font-jp font-bold text-light-primary dark:text-dark-primary">問<span className="text-[22px]">{s.urutan}</span></span>
        <Chip tone={terbit ? "ok" : "warn"}>{terbit ? "Terbit" : "Draft"}</Chip>
      </div>
      <div className="flex flex-col items-start gap-gutter-xs">
        <p lang="ja" className="font-jp font-medium text-[18px] leading-9 text-light-ink-jp dark:text-dark-ink-jp"><Furigana text={s.teks_ja} /></p>
        {s.terj_teks ? <p className={muted}><TeksCampur text={s.terj_teks} /></p> : <Chip tone="warn">Belum ada terjemahan</Chip>}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {s.gambar_url && <img src={s.gambar_url} alt="Gambar soal" loading="lazy" className="aspect-[4/3] w-full max-w-sm object-contain rounded-md bg-white" />}
      <ol className="flex flex-col gap-gutter-xs">
        {s.opsi.map((o, i) => (
          <li
            key={i}
            className={`flex items-start gap-gutter-sm rounded-md border-2 p-gutter-sm ${i === s.kunci ? "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container" : "border-light-outline-variant dark:border-dark-outline-variant"}`}
          >
            <span className="font-label text-label-md leading-8">{huruf(i)}.</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span lang="ja" className="font-jp font-medium text-[17px] leading-8"><Furigana text={o} /></span>
              {s.terj_opsi?.[i] && <span className={i === s.kunci ? "" : muted}><TeksCampur text={s.terj_opsi[i]} /></span>}
            </span>
            {i === s.kunci && <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm leading-8"><Icon name="check_circle" className="text-[18px]" /> Kunci</span>}
          </li>
        ))}
      </ol>
      {s.penjelasan && <p><span className="font-label text-label-md">Penjelasan:</span> <TeksCampur text={s.penjelasan} /></p>}
      {s.kunci === null && <ErrorNote>Kunci jawaban belum ada. Impor ulang soal ini.</ErrorNote>}
      {(terbit || s.kunci !== null) && (
        <FormAksi aksi={setStatusSoal} nilai={{ id: s.id, status: terbit ? "draft" : "published" }}
          tombol={terbit ? "Tarik ke draft" : "Setujui"} tombolCls={terbit ? btnSecondary : btnPrimary} />
      )}
    </article>
  );
}

export const metadata = { title: "Review paket" };

export default async function ReviewPaket({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saring?: string }> }) {
  const { id } = await params;
  const { saring } = await searchParams;
  const supabase = await khususAdmin();
  const [{ data: pk }, { data, error }] = await Promise.all([
    supabase.from("packages").select("id, judul, published, gratis").eq("id", id).maybeSingle(),
    supabase.rpc("admin_soal_paket", { p_paket: id }),
  ]);
  if (!pk) notFound();
  const soal = (data ?? []) as Soal[];
  const draft = soal.filter((s) => s.status !== "published");
  const siap = draft.filter((s) => s.kunci !== null).map((s) => s.id);
  const hanyaDraft = saring !== "semua" && draft.length > 0;

  return (
    <Screen>
      <Kembali href="/admin/review">Review</Kembali>
      <header className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg">{pk.judul}</h1>
        <div className="flex flex-wrap gap-gutter-xs">
          <Chip tone={pk.published ? "ok" : "netral"}>{pk.published ? "Terbit ke siswa" : "Belum terbit"}</Chip>
          {pk.gratis && <Chip tone="ok">Gratis</Chip>}
          {draft.length > 0 && <Chip tone="warn">{draft.length} menunggu review</Chip>}
        </div>
      </header>
      {error && <ErrorNote>Soal gagal dimuat. Muat ulang halaman ini.</ErrorNote>}

      <section aria-label="Tindakan paket" className="flex flex-col gap-gutter-md">
        {siap.length > 0 && (
          <Konfirmasi key="setujui" label={`Setujui semua (${siap.length})`} judul={`Setujui ${siap.length} soal?`}>
            <p className="text-body-md">Terjemahannya ikut ditandai sudah direview.{pk.published ? " Paket sudah terbit, jadi soal langsung terlihat siswa." : ""}</p>
            <FormAksi aksi={setStatusSoal} nilai={{ id: siap, status: "published" }} tombol="Ya, setujui semua" menunggu="Menyetujui…" tombolCls={btnPrimary} />
          </Konfirmasi>
        )}
        {pk.published ? (
          <Konfirmasi key="tarik" label="Tarik paket dari siswa" judul="Tarik paket ini?">
            <p className="text-body-md">Siswa tidak bisa membuka {pk.judul} sampai diterbitkan lagi. Soal dan nilai lama tidak dihapus.</p>
            <FormAksi aksi={terbitPaket} nilai={{ paket: id, terbit: "0" }} tombol="Ya, tarik paket" menunggu="Menarik…" tombolCls={btnPrimary} />
          </Konfirmasi>
        ) : (
          <FormAksi key="terbit" aksi={terbitPaket} nilai={{ paket: id, terbit: "1" }} tombol="Terbitkan paket" menunggu="Menerbitkan…" tombolCls={btnPrimary} />
        )}
        <FormAksi aksi={gratisPaket} nilai={{ paket: id, gratis: pk.gratis ? "0" : "1" }} tombol={pk.gratis ? "Hapus tanda gratis" : "Jadikan paket gratis"}>
          <p className={`text-body-md ${muted}`}>
            {pk.gratis ? "Dipakai untuk coba gratis (maks. 20 soal terbit pertama)." : "Coba gratis memakai paket bertanda gratis."}
          </p>
        </FormAksi>
      </section>

      {draft.length > 0 && draft.length < soal.length && (
        <nav aria-label="Saring soal" className="grid grid-cols-2 gap-gutter-xs rounded-md bg-light-surface-container p-gutter-xs dark:bg-dark-surface-container">
          {([["draft", `Draft ${draft.length}`, hanyaDraft], ["semua", `Semua ${soal.length}`, !hanyaDraft]] as const).map(([x, label, aktif]) => (
            <Link key={x} href={`/admin/review/${id}?saring=${x}`} scroll={false} aria-current={aktif ? "true" : undefined}
              className={`flex min-h-touch-min items-center justify-center rounded-[9px] font-label text-label-md tabular-nums ${aktif ? "bg-light-surface-container-lowest shadow-sm dark:bg-dark-surface-container-lowest" : muted}`}>{label}</Link>
          ))}
        </nav>
      )}
      {!error && soal.length === 0 && <p className={`text-body-md ${muted}`}>Paket ini belum punya soal.</p>}
      {(hanyaDraft ? draft : soal).map((s) => <KartuSoal key={s.id} s={s} />)}
    </Screen>
  );
}
