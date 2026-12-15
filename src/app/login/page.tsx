"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">Masuk</h1>
      <form action={action} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm">
          Username / No WA
          <input name="id" autoComplete="username" required className="h-12 rounded border px-3 text-base" />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Password
          <input name="password" type="password" autoComplete="current-password" required className="h-12 rounded border px-3 text-base" />
        </label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="h-12 rounded bg-foreground text-background font-medium disabled:opacity-60">
          {pending ? "Memproses…" : "Masuk"}
        </button>
      </form>
    </main>
  );
}
