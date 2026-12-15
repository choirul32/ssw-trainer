"use client";

import { useActionState } from "react";
import { gantiPassword } from "./actions";

export default function GantiPasswordPage() {
  const [error, action, pending] = useActionState(gantiPassword, null);
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">Ganti password</h1>
      <p className="text-sm">Password awal dari admin harus diganti sebelum lanjut.</p>
      <form action={action} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Password baru
          <input name="password" type="password" autoComplete="new-password" minLength={8} required className="h-12 rounded border px-3 text-base" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Ulangi password baru
          <input name="ulang" type="password" autoComplete="new-password" minLength={8} required className="h-12 rounded border px-3 text-base" />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="h-12 rounded bg-foreground text-background font-medium disabled:opacity-60">
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </form>
    </main>
  );
}
