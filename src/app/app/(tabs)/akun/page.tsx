import { createClient } from "@/lib/supabase/server";
import { btnSecondary, card, Icon } from "@/components/ui";
import { logout } from "@/app/login/actions";
import Pengaturan from "@/components/pengaturan";

export default async function Akun() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: p } = await supabase.from("profiles").select("nama, role, aktif_sampai").eq("id", user!.id).single();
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
      <Pengaturan />
      <form action={logout}>
        <button className={btnSecondary}>
          <Icon name="logout" className="text-[20px]" /> Keluar
        </button>
      </form>
    </>
  );
}
