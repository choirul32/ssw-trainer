import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { btnPrimary, btnSecondary, card, cardTap, Chip, Icon, muted, Screen } from "@/components/ui";
import { HARGA, MASA_AKTIF, waAdmin } from "@/lib/harga";

export const metadata = { title: "Detail paket" };

// Detail paket: pilih Latihan (belajar) atau Simulasi (ukur diri), tiap mode dengan satu kalimat "kapan dipakai".
export default async function PaketDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: paket }, { data: profil }, { data: selesai }, { data: berjalan }] = await Promise.all([
    supabase.from("packages").select("id, judul, gratis, durasi_menit, questions(count)").eq("id", id).maybeSingle(),
    supabase.from("profiles").select("role, aktif_sampai").eq("id", user!.id).single(),
    supabase.from("attempts").select("mode, skor").eq("package_id", id).in("mode", ["latihan", "simulasi"]).not("selesai", "is", null).order("selesai", { ascending: false }),
    supabase.from("attempts").select("answers(count)").eq("package_id", id).eq("mode", "latihan").is("selesai", null).order("mulai", { ascending: false }).limit(1),
  ]);
  if (!paket) notFound();

  const n = (paket.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
  const berbayarOk = profil?.role === "admin" || (!!profil?.aktif_sampai && new Date(profil.aktif_sampai) > new Date());
  const terkunci = !paket.gratis && !berbayarOk;

  const latihan = (selesai ?? []).filter((r) => r.mode === "latihan");
  const sim = (selesai ?? []).filter((r) => r.mode === "simulasi");
  const skorLatihan = latihan[0]?.skor ?? null;
  const terbaikSim = sim.length ? Math.max(...sim.map((r) => r.skor ?? 0)) : null;
  const b = berjalan?.[0] as unknown as { answers: { count: number }[] } | undefined;
  const terjawab = b ? (b.answers?.[0]?.count ?? 0) : null;

  // Latihan disarankan sampai skor latihan >= 80%; setelah itu simulasi.
  const siapSim = skorLatihan !== null && n > 0 && skorLatihan / n >= 0.8 && terjawab === null;
  const kemajuan = terjawab ?? skorLatihan;
  const persen = kemajuan !== null && n ? Math.round((kemajuan / n) * 100) : null;
  const sorot = "!border-light-primary dark:!border-dark-primary";

  return (
    <Screen>
      <header className="-mx-gutter-sm flex items-center gap-gutter-xs">
        <Link href="/app/paket" aria-label="Kembali ke daftar paket"
          className={`inline-flex size-11 shrink-0 items-center justify-center rounded-md text-[22px] ${muted} hover:bg-light-surface-container dark:hover:bg-dark-surface-container`}>
          <Icon name="arrow_back" />
        </Link>
        <h1 className="font-headline text-headline-md">{paket.judul}</h1>
      </header>

      {terkunci ? (
        <section className={`${card} flex flex-col gap-gutter-md`}>
          <Chip><Icon name="lock" className="text-[14px]" /> Terkunci</Chip>
          <p className={`text-body-md ${muted}`}>Paket ini khusus akun aktif. Aktifkan {HARGA} untuk {MASA_AKTIF}, semua paket terbuka. Riwayat latihanmu tetap tersimpan.</p>
          {waAdmin() && <a href={waAdmin("Halo admin, saya mau mengaktifkan akun SSW Trainer.")} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Hubungi admin lewat WhatsApp</a>}
          <Link href="/app/paket" className={btnSecondary}>Kembali ke paket</Link>
        </section>
      ) : n === 0 ? (
        <p className={`text-body-md ${muted}`}>Paket ini belum punya soal.</p>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <p className={`text-body-md ${muted}`}>{n} soal{paket.gratis ? " · Gratis" : ""}</p>
            {persen !== null && (
              <>
                <div role="progressbar" aria-label={terjawab !== null ? "Kemajuan latihan" : "Skor latihan terakhir"} aria-valuenow={persen} aria-valuemin={0} aria-valuemax={100}
                  className="h-2 overflow-hidden rounded-full bg-light-surface-container dark:bg-dark-surface-container">
                  <div className="h-full rounded-full bg-light-primary dark:bg-dark-primary" style={{ width: `${persen}%` }} />
                </div>
                <span className={`font-label text-label-sm tabular-nums ${muted}`}>
                  {terjawab !== null ? `${terjawab} dari ${n} terjawab di latihan` : `Skor latihan terakhir ${skorLatihan}/${n} (${persen}%)`}
                </span>
              </>
            )}
          </div>

          <Link href={`/app/latihan/${paket.id}`} className={`${cardTap} flex-col gap-gutter-sm ${siapSim ? "" : sorot}`}>
            {!siapSim && <span><Chip tone="ok">Disarankan</Chip></span>}
            <span className="font-headline text-headline-md">Latihan</span>
            <span className={`text-body-md ${muted}`}>Untuk belajar. Tiap soal langsung dinilai dan ada penjelasannya. Boleh berhenti kapan saja, lanjut lagi nanti.</span>
            <span className={`${siapSim ? btnSecondary : btnPrimary} mt-gutter-xs`}>
              <Icon name="play_arrow" className="text-[20px]" />
              {terjawab !== null ? `Lanjutkan dari soal ${Math.min(terjawab + 1, n)}` : skorLatihan !== null ? "Ulangi latihan" : "Mulai latihan"}
            </span>
          </Link>

          <Link href={`/app/simulasi/${paket.id}`} className={`${cardTap} flex-col gap-gutter-sm ${siapSim ? sorot : ""}`}>
            {siapSim && <span><Chip tone="ok">Disarankan</Chip></span>}
            <span className="font-headline text-headline-md">Simulasi ujian</span>
            <span className={`text-body-md ${muted}`}>Untuk mengukur kesiapan. Waktu {paket.durasi_menit} menit, jawaban dinilai setelah selesai. Kerjakan setelah latihan.</span>
            <span className={`flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs font-label text-label-sm tabular-nums ${muted}`}>
              <span className="inline-flex items-center gap-gutter-xs"><Icon name="timer" className="text-[16px]" /> {paket.durasi_menit} menit</span>
              <span>{n} soal</span>
              <span>terbaik: {terbaikSim === null ? "–" : `${terbaikSim}/${n}`}</span>
            </span>
            {siapSim && <span className={`${btnPrimary} mt-gutter-xs`}><Icon name="timer" className="text-[20px]" /> Mulai simulasi</span>}
          </Link>
        </div>
      )}
    </Screen>
  );
}
