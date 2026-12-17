import { createClient } from "@/lib/supabase/server";
import { btnSecondary, card, Icon } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { logout } from "@/app/login/actions";
import Pengaturan from "@/components/pengaturan";
import Pengingat from "@/components/pengingat";
import { inputCls } from "@/components/ui";
import { simpanTarget } from "./actions";

export default async function Akun() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: p } = await supabase.from("profiles").select("nama, role, aktif_sampai").eq("id", user!.id).single();
  const { data: st } = await supabase.from("user_settings").select("target_kartu, target_soal, pengingat_jam").eq("user_id", user!.id).maybeSingle();
  const aktif = p?.aktif_sampai
    ? new Date(p.aktif_sampai).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
    : null;
  const inisial = (p?.nama ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]!.toUpperCase()).join("");
  return (
    <>
      <h1 className="font-headline text-headline-lg">Akun</h1>
      <section className={`${card} flex items-center gap-gutter-md`}>
        <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-light-primary-container font-title text-title-md text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container">{inisial}</span>
        <div className="flex min-w-0 flex-col">
          <p className="truncate font-title text-title-lg">{p?.nama}</p>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span className="capitalize">{p?.role}</span> · {aktif ? `Aktif sampai ${aktif}` : "Paket gratis"}
          </p>
        </div>
      </section>
      <form action={simpanTarget} className={`${card} flex flex-col gap-gutter-md`}>
        <div className="flex flex-col">
          <h2 className="font-title text-title-md">Target harian</h2>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Jumlah kartu dan soal per hari (0–200)</p>
        </div>
        <div className="grid grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs font-label text-label-sm">Kartu
            <input name="kartu" type="number" inputMode="numeric" min={0} max={200} defaultValue={st?.target_kartu ?? 20} className={inputCls} />
          </label>
          <label className="flex flex-col gap-gutter-xs font-label text-label-sm">Soal
            <input name="soal" type="number" inputMode="numeric" min={0} max={200} defaultValue={st?.target_soal ?? 10} className={inputCls} />
          </label>
        </div>
        <SubmitButton className={btnSecondary} pendingLabel="Menyimpan…">Simpan target</SubmitButton>
      </form>
      <Pengingat jamAwal={st?.pengingat_jam ?? null} />
      <Pengaturan />
      <form action={logout}>
        <SubmitButton className={btnSecondary} pendingLabel="Keluar…">
          <Icon name="logout" className="text-[20px]" /> Keluar
        </SubmitButton>
      </form>
    </>
  );
}
