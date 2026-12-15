"use client";

import { useActionState } from "react";
import { btnPrimary, ErrorNote, inputCls } from "@/components/ui";
import { buatAkun } from "./actions";

export function BuatAkun() {
  const [error, action, pending] = useActionState(buatAkun, null);
  return (
    <form action={action} className="flex flex-col gap-gutter-md">
      <input name="username" placeholder="Username" required minLength={3} className={inputCls} />
      <input name="nama" placeholder="Nama siswa" required className={inputCls} />
      <input name="no_wa" placeholder="No WA (opsional)" className={inputCls} />
      <input name="password" placeholder="Password awal (min. 8)" required minLength={8} className={inputCls} />
      <input name="hari" type="number" min={0} defaultValue={30} aria-label="Masa aktif (hari)" className={inputCls} />
      {error && <ErrorNote>{error}</ErrorNote>}
      <button disabled={pending} className={btnPrimary}>{pending ? "Membuat…" : "Buat akun"}</button>
    </form>
  );
}
