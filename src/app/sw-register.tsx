"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Halaman sesi soal: jangan tampilkan ajakan pasang (menutupi pilihan jawaban).
const SESI = /^\/(coba|app\/(latihan|simulasi|kartu|harian))/;
const DISMISS_KEY = "ssw-install-dismissed";

// Daftarkan SW + 3 hal PWA: tombol pasang, pemberitahuan versi baru, indikator offline.
export function SwRegister() {
  const [installEv, setInstallEv] = useState<InstallEvent | null>(null);
  const [iosHint, setIosHint] = useState(false);
  const [updateReady, setUpdateReady] = useState(false);
  const [offline, setOffline] = useState(false);
  const pathname = usePathname();
  const sesi = SESI.test(pathname);

  useEffect(() => {
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    let dismissed = false;
    try { dismissed = localStorage.getItem(DISMISS_KEY) === "1"; } catch {}

    setOffline(!navigator.onLine);
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);

    const onPrompt = (e: Event) => {
      e.preventDefault();
      if (!standalone && !dismissed) setInstallEv(e as InstallEvent);
    };
    const onInstalled = () => setInstallEv(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    // iOS Safari tidak punya beforeinstallprompt: tampilkan petunjuk manual.
    const ua = navigator.userAgent;
    if (!standalone && !dismissed && /iPad|iPhone|iPod/.test(ua) && /Safari/.test(ua) && !/CriOS|FxiOS/.test(ua)) setIosHint(true);

    let reloading = false;
    const onControllerChange = () => {
      if (reloading) return;
      // Hanya muat ulang otomatis bila ini pembaruan (sudah ada controller sebelumnya) dan pengguna setuju lewat toast.
      setUpdateReady(true);
    };
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register("/sw.js").catch(() => {});
      if (hadController) navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    }
    return () => {
      reloading = true;
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      if ("serviceWorker" in navigator) navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, "1"); } catch {}
    setInstallEv(null);
    setIosHint(false);
  };
  const install = async () => {
    if (!installEv) return;
    await installEv.prompt();
    await installEv.userChoice.catch(() => null);
    setInstallEv(null);
  };

  const bar = "pointer-events-auto flex items-center gap-3 rounded-2xl bg-[#1C2420] px-4 py-3 text-sm font-semibold text-white shadow-lg";
  const btn = "min-h-11 rounded-full bg-[#2F7A4A] px-5 font-bold text-white";
  const x = "flex size-11 items-center justify-center opacity-70";

  const showInstall = !!installEv && !sesi;
  const showIos = iosHint && !sesi;
  if (!offline && !updateReady && !showInstall && !showIos) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(80px+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      {offline && <div className={bar}>Offline. Latihan butuh internet.</div>}
      {updateReady && (
        <div className={bar}>
          <span>Versi baru tersedia</span>
          <button className={btn} onClick={() => location.reload()}>Muat ulang</button>
        </div>
      )}
      {showInstall && (
        <div className={bar}>
          <span>Pasang SSW Trainer di perangkat</span>
          <button className={btn} onClick={install}>Pasang</button>
          <button aria-label="Tutup" className={x} onClick={dismiss}>✕</button>
        </div>
      )}
      {showIos && (
        <div className={bar}>
          <span>Untuk memasang: ketuk Bagikan lalu Tambah ke Layar Utama</span>
          <button aria-label="Tutup" className={x} onClick={dismiss}>✕</button>
        </div>
      )}
    </div>
  );
}
