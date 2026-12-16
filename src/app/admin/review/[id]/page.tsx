import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, btnSecondary, card, Screen } from "@/components/ui";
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
      <Link href="/admin/review" className="text-body-md underline">← Review</Link>
      <h1 className="font-headline text-headline-lg">{pk.judul}</h1>
      <p className="text-body-md">{pk.published ? "Paket terbit." : "Paket belum terbit."} {belum.length} soal menunggu review.</p>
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
        <p className="text-body-md">
          {pk.gratis ? "Paket ini dipakai untuk coba gratis (20 soal terbit pertama)." : "Paket biasa. Coba gratis memakai paket bertanda gratis."}
        </p>
        <SubmitButton className={btnSecondary}>{pk.gratis ? "Hapus tanda gratis" : "Tandai paket gratis"}</SubmitButton>
      </form>
      {soal.map((s) => (
        <section key={s.id} className={`${card} flex flex-col gap-gutter-sm text-body-md`}>
          <p className="font-label text-label-md">#{s.urutan} · {s.status === "published" ? "Terbit" : "Draft"}</p>
          <p className="font-title text-title-lg"><Furigana text={s.teks_ja} /></p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {s.gambar_url && <img src={s.gambar_url} alt="Gambar soal" className="w-full max-w-sm rounded-md bg-white" />}
          <ol className="list-decimal pl-5">
            {s.opsi.map((o, i) => (
              <li key={i} className={i === s.kunci ? "font-bold" : ""}><Furigana text={o} />{i === s.kunci ? " ✓" : ""}</li>
            ))}
          </ol>
          {s.kunci === null && <p role="alert">Kunci jawaban belum ada.</p>}
          {s.penjelasan && <p>Penjelasan: {s.penjelasan}</p>}
          {s.terj_teks ? (
            <p>ID: {s.terj_teks}{s.terj_opsi?.length ? ` — ${s.terj_opsi.map((o, i) => `${i + 1}. ${o}`).join("; ")}` : ""}</p>
          ) : <p>Belum ada terjemahan Indonesia.</p>}
          <form action={setStatusSoal}>
            <input type="hidden" name="id" value={s.id} />
            <input type="hidden" name="status" value={s.status === "published" ? "draft" : "published"} />
            <SubmitButton className={btnSecondary}>{s.status === "published" ? "Tarik ke draft" : "Setujui"}</SubmitButton>
          </form>
        </section>
      ))}
    </Screen>
  );
}
