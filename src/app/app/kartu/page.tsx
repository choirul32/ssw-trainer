import { ambilKartu, ambilSektor, type Arah } from "./actions";
import Kartu from "./kartu";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: "Kartu istilah" };

export default async function KartuPage({ searchParams }: { searchParams: Promise<{ sektor?: string; mode?: string; arah?: string }> }) {
  const sp = await searchParams;
  const sektor = sp.sektor && UUID.test(sp.sektor) ? sp.sektor : null;
  const balik = sp.mode !== "pilihan"; // bawaan: balik kartu
  const arah: Arah = sp.arah === "arti_kanji" || sp.arah === "kanji_furigana" ? sp.arah : "kanji_arti";
  const [{ kartu, error }, daftarSektor] = await Promise.all([ambilKartu(20, sektor, balik, arah), ambilSektor()]);
  return (
    <Kartu
      key={`${sektor ?? "semua"}-${balik}-${arah}`}
      awal={kartu ?? []}
      error={error ?? null}
      balik={balik}
      arah={arah}
      sektor={sektor}
      daftarSektor={daftarSektor}
    />
  );
}
