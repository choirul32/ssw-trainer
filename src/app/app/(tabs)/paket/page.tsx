import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Icon } from "@/components/ui";

export default async function PaketPage() {
  const supabase = await createClient();
  const { data: paket } = await supabase
    .from("packages")
    .select("id, judul, gratis, questions(count)")
    .order("urutan");

  return (
    <>
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Paket materi</h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Ujian SSW · Tokutei Ginou</p>
      </header>
      <main className="flex flex-col gap-gutter-md">
        {paket?.length ? (
          paket.map((p) => {
            const n = (p.questions as unknown as { count: number }[])?.[0]?.count ?? 0;
            return (
              <Link
                key={p.id}
                href={`/app/latihan/${p.id}`}
                className="flex flex-col gap-gutter-sm rounded-lg border-2 border-b-4 border-light-outline-variant border-b-light-outline-shade bg-light-surface-container-lowest p-gutter-lg transition-all duration-150 hover:bg-light-surface-container-low active:translate-y-[2px] active:border-b-2 dark:border-dark-outline-variant dark:border-b-dark-outline-shade dark:bg-dark-surface-container-lowest dark:hover:bg-dark-surface-container-low"
              >
                <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {n} soal{p.gratis ? " · Gratis" : ""}
                </span>
                <h2 className="font-title text-title-md">{p.judul}</h2>
                <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-primary dark:text-dark-primary">
                  <Icon name="play_arrow" className="text-[20px]" /> Mulai latihan
                </span>
              </Link>
            );
          })
        ) : (
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Belum ada paket.</p>
        )}
      </main>
    </>
  );
}
