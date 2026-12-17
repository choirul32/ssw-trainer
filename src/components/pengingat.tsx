"use client";

import { useEffect, useState } from "react";
import { simpanPengingat } from "@/app/app/(tabs)/akun/actions";
import { inputCls } from "@/components/ui";

const muted = "text-light-on-surface-variant dark:text-dark-on-surface-variant";
const kunci = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function keBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

// Pengingat harian lewat web push. Jam (WIB) + langganan perangkat ini disimpan lewat server action.
export default function Pengingat({ jamAwal }: { jamAwal: number | null }) {
  const [jam, setJam] = useState(jamAwal ?? 19);
  const [on, setOn] = useState(false);
  const [pesan, setPesan] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [didukung, setDidukung] = useState(true);

  useEffect(() => {
    const ok = !!kunci && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    setDidukung(ok);
    if (!ok || jamAwal === null) return;
    navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => setOn(!!s && Notification.permission === "granted"));
  }, [jamAwal]);

  async function terapkan(nyala: boolean, jamBaru: number) {
    setSibuk(true); setPesan("");
    try {
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      if (nyala) {
        if ((await Notification.requestPermission()) !== "granted") { setPesan("Izin notifikasi ditolak. Aktifkan lewat pengaturan browser."); return; }
        sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keBytes(kunci!) });
        const j = sub.toJSON();
        const r = await simpanPengingat(jamBaru, { endpoint: sub.endpoint, p256dh: j.keys!.p256dh!, auth: j.keys!.auth! });
        if (!r.ok) { setPesan("Gagal menyimpan, coba lagi."); return; }
        setOn(true); setPesan(`Pengingat aktif setiap ${String(jamBaru).padStart(2, "0")}:00 WIB bila target belum tercapai.`);
      } else {
        await simpanPengingat(null, sub ? { endpoint: sub.endpoint, p256dh: "", auth: "" } : null);
        await sub?.unsubscribe();
        setOn(false); setPesan("Pengingat dimatikan.");
      }
    } catch { setPesan("Gagal mengatur pengingat di perangkat ini."); } finally { setSibuk(false); }
  }

  return (
    <section aria-labelledby="pengingat" className="flex flex-col gap-gutter-md rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg dark:border-dark-outline-variant dark:bg-dark-surface-container-lowest">
      <div className="flex items-center justify-between gap-gutter-md">
        <div className="flex min-w-0 flex-col">
          <h2 id="pengingat" className="font-title text-title-md">Pengingat harian</h2>
          <p className={`text-body-md ${muted}`}>{didukung ? "Notifikasi bila target hari ini belum tercapai" : "Tidak didukung di browser ini (di iPhone, pasang app ke layar utama dulu)"}</p>
        </div>
        <button
          type="button" role="switch" aria-checked={on} aria-label="Pengingat harian" disabled={!didukung || sibuk} onClick={() => terapkan(!on, jam)}
          className={`relative h-8 w-14 shrink-0 rounded-full transition-colors duration-150 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary ${on ? "bg-light-primary dark:bg-dark-primary" : "bg-light-surface-container-high dark:bg-dark-surface-container-high"}`}
        >
          <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all duration-150 ${on ? "left-7" : "left-1"}`} />
        </button>
      </div>
      {didukung && (
        <label className="flex flex-col gap-gutter-xs font-label text-label-sm">Jam (WIB)
          <select value={jam} disabled={sibuk} onChange={(e) => { const j = Number(e.target.value); setJam(j); if (on) terapkan(true, j); }} className={inputCls}>
            {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{String(h).padStart(2, "0")}:00</option>)}
          </select>
        </label>
      )}
      {pesan && <p role="status" className={`text-body-md ${muted}`}>{pesan}</p>}
    </section>
  );
}
