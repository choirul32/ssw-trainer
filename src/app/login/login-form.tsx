"use client";

import { useActionState } from "react";
import { btnPrimary, ErrorNote, inputCls, Icon, Spinner, Tunas } from "@/components/ui";
import { login } from "./actions";

export function LoginForm({ sesiBerakhir }: { sesiBerakhir: boolean }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <div className="flex flex-1 flex-col justify-center gap-gutter-xl px-page-margin py-gutter-lg">
        <header className="flex flex-col gap-gutter-xs">
          <Tunas className="mb-gutter-sm text-[56px]" />
          <h1 className="font-headline text-headline-lg">Masuk ke SSW Trainer</h1>
          <p className="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Pakai akun dari admin.</p>
        </header>
        <form action={action} className="flex flex-col gap-gutter-lg">
          <label className="flex flex-col gap-gutter-xs font-label text-label-md">
            Username / No WA
            <input name="id" autoComplete="username" required className={inputCls} />
          </label>
          <label className="flex flex-col gap-gutter-xs font-label text-label-md">
            Password
            <input name="password" type="password" autoComplete="current-password" required className={inputCls} />
          </label>
          {!error && sesiBerakhir && <ErrorNote>Sesi berakhir atau akun dipakai di perangkat lain. Silakan masuk lagi.</ErrorNote>}
          {error && (
            <div key={error} className="animate-getar">
              <ErrorNote>{error}</ErrorNote>
            </div>
          )}
          <button disabled={pending} className={btnPrimary}>
            {pending ? <Spinner /> : <Icon name="login" className="text-[20px]" />} {pending ? "Memproses…" : "Masuk"}
          </button>
        </form>
      </div>
    </main>
  );
}
