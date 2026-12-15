import { createClient } from "@/lib/supabase/server";
import { btnSecondary, card, Icon } from "@/components/ui";
import { logout } from "@/app/login/actions";

export default async function Akun() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: p } = await supabase.from("profiles").select("nama, role, aktif_sampai").eq("id", user!.id).single();
  const aktif = p?.aktif_sampai
    ? new Date(p.aktif_sampai).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" })
    : null;
  return (
    <>
      <h1 className="font-headline text-headline-lg">Akun</h1>
      <section className={`${card} flex flex-col gap-gutter-sm`}>
        <p className="font-title text-title-lg">{p?.nama}</p>
        <p className="text-body-md capitalize text-light-on-surface-variant dark:text-dark-on-surface-variant">{p?.role}</p>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {aktif ? `Aktif sampai ${aktif}` : "Paket gratis"}
        </p>
      </section>
      <form action={logout}>
        <button className={btnSecondary}>
          <Icon name="logout" className="text-[20px]" /> Keluar
        </button>
      </form>
    </>
  );
}
