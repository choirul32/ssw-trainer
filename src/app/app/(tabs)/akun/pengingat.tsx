"use client";

import { useCallback, useEffect, useState } from "react";
import { Lembar } from "@/components/sesi";
import { btnSecondary, inputCls, muted } from "@/components/ui";
import { simpanPengingat } from "./actions";
import { BarisLembar, Saklar } from "./baris";

const jamTeks = (j: number) => `${String(j).padStart(2, "0")}.00`;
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
  const [buka, setBuka] = useState(false);
  const tutup = useCallback(() => setBuka(false), []);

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
        setOn(true); setPesan(`Pengingat aktif setiap ${jamTeks(jamBaru)} WIB bila target belum tercapai.`);
      } else {
        const r = await simpanPengingat(null, sub ? { endpoint: sub.endpoint, p256dh: "", auth: "" } : null);
        if (!r.ok) { setPesan("Gagal menyimpan, coba lagi."); return; }
        await sub?.unsubscribe();
        setOn(false); setPesan("Pengingat dimatikan.");
      }
    } catch { setPesan("Gagal mengatur pengingat di perangkat ini."); } finally { setSibuk(false); }
  }

  return (
    <>
      <BarisLembar judul="Pengingat harian" nilai={on ? jamTeks(jam) : "Mati"} onBuka={() => { setPesan(""); setBuka(true); }} />
      <Lembar buka={buka} onTutup={tutup} judul="Pengingat harian">
        {didukung ? (
          <>
            <Saklar judul="Ingatkan saya" ket="Notifikasi bila target hari ini belum tercapai" on={on} disabled={sibuk} onChange={(v) => terapkan(v, jam)} />
            <label className="flex flex-col gap-gutter-xs font-label text-label-sm">Jam (WIB)
              <select value={jam} disabled={sibuk} onChange={(e) => { const j = Number(e.target.value); setJam(j); if (on) terapkan(true, j); }} className={inputCls}>
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{jamTeks(h)}</option>)}
              </select>
            </label>
          </>
        ) : (
          <p className={`text-body-md ${muted}`}>Browser ini tidak mendukung pengingat. Di iPhone, pasang app ke layar utama dulu.</p>
        )}
        {pesan && <p role="status" className={`text-body-md ${muted}`}>{pesan}</p>}
        <button type="button" onClick={tutup} className={btnSecondary}>Tutup</button>
      </Lembar>
    </>
  );
}
