import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../login/actions";

export default async function AppHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase.from("profiles").select("nama, role").eq("id", user!.id).single();
  const { data: paket } = await supabase.from("packages").select("id, judul, gratis").order("urutan");
  return (
    <main className="mx-auto flex max-w-sm flex-col gap-6 p-6">
      <p>Halo, {profil?.nama} ({profil?.role})</p>
      <section className="flex flex-col gap-2">
        <h2 className="font-bold">Paket latihan</h2>
        {paket?.length ? (
          paket.map((p) => (
            <Link key={p.id} href={`/app/latihan/${p.id}`} className="flex min-h-12 items-center justify-between rounded border px-3 py-2">
              <span>{p.judul}</span>
              {p.gratis && <span className="text-xs">Gratis</span>}
            </Link>
          ))
        ) : (
          <p className="text-sm">Belum ada paket.</p>
        )}
      </section>
      <form action={logout}>
        <button className="h-12 rounded border px-4">Keluar</button>
      </form>
    </main>
  );
}
