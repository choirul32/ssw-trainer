import { ambilKartu, ambilSektor } from "./actions";
import Kartu from "./kartu";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function KartuPage({ searchParams }: { searchParams: Promise<{ sektor?: string; mode?: string }> }) {
  const sp = await searchParams;
  const sektor = sp.sektor && UUID.test(sp.sektor) ? sp.sektor : null;
  const balik = sp.mode === "balik";
  const [{ kartu, error }, daftarSektor] = await Promise.all([ambilKartu(20, sektor, balik), ambilSektor()]);
  return (
    <Kartu
      key={`${sektor ?? "semua"}-${balik}`}
      awal={kartu ?? []}
      error={error ?? null}
      balik={balik}
      sektor={sektor}
      daftarSektor={daftarSektor}
    />
  );
}
