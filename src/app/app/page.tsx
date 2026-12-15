import { createClient } from "@/lib/supabase/server";
import { logout } from "../login/actions";

export default async function AppHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profil } = await supabase.from("profiles").select("nama, role").eq("id", user!.id).single();
  return (
    <main className="mx-auto max-w-sm p-6">
      <p>Halo, {profil?.nama} ({profil?.role})</p>
      <form action={logout} className="mt-4">
        <button className="h-12 rounded border px-4">Keluar</button>
      </form>
    </main>
  );
}
