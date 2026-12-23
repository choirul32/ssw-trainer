import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { btnSecondary, Icon, muted } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { logout } from "@/app/login/actions";
import { waAdmin } from "@/lib/harga";
import Pengaturan from "./pengaturan";
import Pengingat from "./pengingat";
import Target from "./target";

export const metadata = { title: "Akun" };

export default async function Akun() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: p }, { data: st }] = await Promise.all([
    supabase.from("profiles").select("nama, role, aktif_sampai").eq("id", user!.id).single(),
    supabase.from("user_settings").select("target_kartu, target_soal, pengingat_jam").eq("user_id", user!.id).maybeSingle(),
  ]);
  const tgl = p?.aktif_sampai
    ? new Date(p.aktif_sampai).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" })
    : null;
  const admin = p?.role === "admin";
  const aktif = !!p?.aktif_sampai && new Date(p.aktif_sampai) > new Date();
  const status = admin ? "Admin" : aktif ? `Aktif s/d ${tgl}` : tgl ? `Masa aktif habis ${tgl}` : "Paket gratis";
  const wa = !admin && !aktif ? waAdmin("Halo admin, saya mau mengaktifkan akun SSW Trainer.") : "";
  const inisial = (p?.nama ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]!.toUpperCase()).join("");
  return (
    <>
      <header className="flex items-center gap-gutter-md">
        <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-light-primary-container font-title text-title-md text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container">{inisial}</span>
        <div className="flex min-w-0 flex-col">
          <h1 className="break-words font-headline text-headline-md">{p?.nama ?? "Akun"}</h1>
          <p className={`text-body-md ${muted}`}>{status}</p>
        </div>
      </header>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className={btnSecondary}>Aktifkan lewat WhatsApp admin</a>
      )}
      {admin && <Link href="/admin" className={btnSecondary}><Icon name="tune" className="text-[20px]" /> Buka panel admin</Link>}
      <section aria-label="Pengaturan" className="flex flex-col divide-y-2 divide-light-outline-variant rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-gutter-lg py-gutter-xs dark:divide-dark-outline-variant dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
        <Pengaturan />
        <Pengingat jamAwal={st?.pengingat_jam ?? null} />
        <Target kartu={st?.target_kartu ?? 20} soal={st?.target_soal ?? 10} />
      </section>
      <form action={logout}>
        <SubmitButton className={btnSecondary} pendingLabel="Keluar…">
          <Icon name="logout" className="text-[20px]" /> Keluar
        </SubmitButton>
      </form>
    </>
  );
}
