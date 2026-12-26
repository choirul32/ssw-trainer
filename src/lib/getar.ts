// Getar halus. Saklar di Akun (per perangkat); Safari iPhone tidak punya API-nya.
export const KUNCI_GETAR = "ssw-getar";

const boleh = () => { try { return localStorage.getItem(KUNCI_GETAR) !== "off"; } catch { return true; } };

export function getar(pola: number | number[]) {
  if (typeof navigator.vibrate === "function" && boleh()) navigator.vibrate(pola);
}

export const getarJawaban = (benar: boolean, kombo: number) =>
  getar(!benar ? [28, 45, 28] : kombo >= 3 ? [12, 40, 12] : 12);
