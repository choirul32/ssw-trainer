"use client";

import { useActionState } from "react";
import { btnPrimary, ErrorNote, inputCls, Spinner } from "@/components/ui";
import { buatAkun } from "./actions";

const label = "flex flex-col gap-gutter-xs font-label text-label-sm";

export function BuatAkun() {
  const [error, action, pending] = useActionState(buatAkun, null);
  return (
    <form action={action} className="flex flex-col gap-gutter-md">
      <label className={label}>Nama siswa
        <input name="nama" required autoComplete="off" className={inputCls} />
      </label>
      <div className="grid grid-cols-2 gap-gutter-md">
        <label className={label}>Username
          <input name="username" required minLength={3} autoCapitalize="none" autoComplete="off" className={inputCls} />
        </label>
        <label className={label}>Masa aktif (hari)
          <input name="hari" type="number" inputMode="numeric" min={0} defaultValue={30} className={inputCls} />
        </label>
      </div>
      <label className={label}>No WA (opsional)
        <input name="no_wa" type="tel" inputMode="tel" placeholder="62812…" className={inputCls} />
      </label>
      <label className={label}>Password awal (min. 8)
        <input name="password" required minLength={8} autoComplete="new-password" className={inputCls} />
      </label>
      {error && <ErrorNote>{error}</ErrorNote>}
      <button disabled={pending} className={btnPrimary}>{pending && <Spinner />}{pending ? "Membuat…" : "Buat akun"}</button>
    </form>
  );
}
