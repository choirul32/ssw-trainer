import { ambilKartu } from "./actions";
import Kartu from "./kartu";

export default async function KartuPage() {
  const { kartu, error } = await ambilKartu(20);
  return <Kartu awal={kartu ?? []} error={error ?? null} />;
}
