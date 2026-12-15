import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { card, Screen } from "@/components/ui";

type Paket = { id: string; sektor: string; judul: string; published: boolean; total: number; draft: number; terbit: number };

export default async function Review() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user!.id).single();
  if (me?.role !== "admin") redirect("/app");
  const { data } = await supabase.rpc("admin_daftar_paket");
  const paket = (data ?? []) as Paket[];
  return (
    <Screen>
      <Link href="/admin" className="text-body-md underline">← Admin</Link>
      <h1 className="font-headline text-headline-lg">Review soal</h1>
      {paket.length === 0 && <p className="text-body-md">Belum ada paket. Impor soal dulu.</p>}
      {paket.map((p) => (
        <Link key={p.id} href={`/admin/review/${p.id}`} className={`${card} flex flex-col`}>
          <span className="font-title text-title-lg">{p.judul}</span>
          <span className="text-body-md">
            {p.sektor} · {p.published ? "Terbit" : "Belum terbit"} · {p.terbit}/{p.total} soal terbit
            {p.draft > 0 ? ` · ${p.draft} menunggu review` : ""}
          </span>
        </Link>
      ))}
    </Screen>
  );
}
