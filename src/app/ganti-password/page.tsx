"use client";

import { useActionState } from "react";
import { btnPrimary, ErrorNote, inputCls, Icon, Spinner } from "@/components/ui";
import { gantiPassword } from "./actions";

export default function GantiPasswordPage() {
  const [error, action, pending] = useActionState(gantiPassword, null);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-gutter-xl px-page-margin py-gutter-lg">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg">Ganti password</h1>
        <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Password awal dari admin harus diganti sebelum lanjut.</p>
      </header>
      <form action={action} className="flex flex-col gap-gutter-lg">
        <label className="flex flex-col gap-gutter-xs font-label text-label-md">
          Password baru
          <input name="password" type="password" autoComplete="new-password" minLength={8} required className={inputCls} />
        </label>
        <label className="flex flex-col gap-gutter-xs font-label text-label-md">
          Ulangi password baru
          <input name="ulang" type="password" autoComplete="new-password" minLength={8} required className={inputCls} />
        </label>
        {error && <ErrorNote>{error}</ErrorNote>}
        <button disabled={pending} className={btnPrimary}>
          {pending ? <Spinner /> : <Icon name="lock" className="text-[20px]" />} {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </form>
    </main>
  );
}
