import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, btnSecondary, card, Chip, Icon, Kembali, muted, Screen } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { Furigana } from "@/lib/furigana";
import { gratisPaket, setStatusSoal, terbitPaket } from "../actions";

type Soal = {
  id: string; urutan: number; teks_ja: string; opsi: string[]; gambar_url: string | null; status: string;
  kunci: number | null; penjelasan: string | null; terj_teks: string | null; terj_opsi: string[] | null;
};

export default async function ReviewPaket({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  const { data: pk } = await supabase.from("packages").select("id, judul, published, gratis").eq("id", id).maybeSingle();
  if (!pk) notFound();
  const { data } = await supabase.rpc("admin_soal_paket", { p_paket: id });
  const soal = (data ?? []) as Soal[];
  const belum = soal.filter((s) => s.status !== "published").map((s) => s.id);

  return (
    <Screen>
      <Kembali href="/admin/review">Review</Kembali>
      <header className="flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg">{pk.judul}</h1>
        <div className="flex flex-wrap gap-gutter-xs">
          <Chip tone={pk.published ? "ok" : "netral"}>{pk.published ? "Paket terbit" : "Belum terbit"}</Chip>
          {pk.gratis && <Chip tone="ok">Gratis</Chip>}
          <Chip tone={belum.length ? "warn" : "netral"}>{belum.length} menunggu review</Chip>
        </div>
      </header>

      <section aria-label="Tindakan paket" className={`${card} flex flex-col gap-gutter-md`}>
        {belum.length > 0 && (
          <form action={setStatusSoal}>
            {belum.map((i) => <input key={i} type="hidden" name="id" value={i} />)}
            <input type="hidden" name="status" value="published" />
            <SubmitButton className={btnPrimary} pendingLabel="Menyetujui…">Setujui semua ({belum.length})</SubmitButton>
          </form>
        )}
        <form action={terbitPaket}>
          <input type="hidden" name="paket" value={id} />
          <input type="hidden" name="terbit" value={pk.published ? "0" : "1"} />
          <SubmitButton className={btnSecondary}>{pk.published ? "Tarik paket dari siswa" : "Terbitkan paket"}</SubmitButton>
        </form>
        <form action={gratisPaket} className="flex flex-col gap-gutter-sm">
          <input type="hidden" name="paket" value={id} />
          <input type="hidden" name="gratis" value={pk.gratis ? "0" : "1"} />
          <p className={`text-body-md ${muted}`}>
            {pk.gratis ? "Paket ini dipakai untuk coba gratis (maks. 20 soal terbit pertama)." : "Paket biasa. Coba gratis memakai paket bertanda gratis."}
          </p>
          <SubmitButton className={btnSecondary}>{pk.gratis ? "Hapus tanda gratis" : "Tandai paket gratis"}</SubmitButton>
        </form>
      </section>

      {soal.map((s) => (
        <article key={s.id} className={`${card} flex flex-col gap-gutter-md text-body-md`}>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className={`font-label text-label-sm tabular-nums ${muted}`}>Soal {s.urutan}</span>
            <Chip tone={s.status === "published" ? "ok" : "warn"}>{s.status === "published" ? "Terbit" : "Draft"}</Chip>
          </div>
          <p className="font-title text-title-md"><Furigana text={s.teks_ja} /></p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.gambar_url && <img src={s.gambar_url} alt="Gambar soal" className="w-full max-w-sm rounded-md bg-white" />}
          <ol className="flex flex-col gap-gutter-xs">
            {s.opsi.map((o, i) => (
              <li
                key={i}
                className={`flex items-start gap-gutter-sm rounded-md border-2 p-gutter-sm ${i === s.kunci ? "border-light-success bg-light-success-container text-light-on-success-container dark:border-dark-success dark:bg-dark-success-container dark:text-dark-on-success-container" : "border-light-outline-variant dark:border-dark-outline-variant"}`}
              >
                <span className="font-label text-label-md tabular-nums">{i + 1}.</span>
                <span className="flex-1"><Furigana text={o} /></span>
                {i === s.kunci && <Icon name="check_circle" className="mt-0.5 text-[18px]" />}
                {i === s.kunci && <span className="sr-only">(kunci)</span>}
              </li>
            ))}
          </ol>
          {s.kunci === null && <p role="alert" className="font-label text-label-md text-light-error dark:text-dark-error">Kunci jawaban belum ada.</p>}
          {s.penjelasan && <p><span className="font-label text-label-md">Penjelasan:</span> {s.penjelasan}</p>}
          {s.terj_teks ? (
            <div className={`flex flex-col gap-gutter-xs rounded-md bg-light-surface-container-low p-gutter-sm dark:bg-dark-surface-container-low`}>
              <span className={`inline-flex items-center gap-gutter-xs font-label text-label-sm ${muted}`}><Icon name="translate" className="text-[16px]" /> Terjemahan</span>
              <p>{s.terj_teks}</p>
              {s.terj_opsi?.length ? <p className={muted}>{s.terj_opsi.map((o, i) => `${i + 1}. ${o}`).join("; ")}</p> : null}
            </div>
          ) : <p className={muted}>Belum ada terjemahan Indonesia.</p>}
          <form action={setStatusSoal}>
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="status" value={s.status === "published" ? "draft" : "published"} />
            <SubmitButton className={s.status === "published" ? btnSecondary : btnPrimary}>{s.status === "published" ? "Tarik ke draft" : "Setujui"}</SubmitButton>
          </form>
        </article>
      ))}
    </Screen>
  );
}
