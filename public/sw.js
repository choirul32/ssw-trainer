// Service worker: cache aset statis saja. Halaman & API (login, sesi tunggal, soal) TIDAK di-cache
// supaya sesi dan jawaban selalu dari server. Offline: tampilkan /offline.html.
const CACHE = "ssw-static-v3";
const MAX_ENTRIES = 120;
const PRECACHE = ["/offline.html", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    e.respondWith(
      caches.match(req).then(
        (hit) => hit || fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy).then(() => trim(c))); } return res; }),
      ),
    );
  }
});

// Batasi ukuran cache: buang entri tertua (urutan penyisipan) bila melebihi MAX_ENTRIES.
async function trim(c) {
  const keys = await c.keys();
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) {
    if (!PRECACHE.some((p) => k.url.endsWith(p))) await c.delete(k);
  }
}

// Pengingat harian (web push, dikirim cron /api/cron/pengingat).
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil(self.registration.showNotification(d.judul || "SSW Trainer", { body: d.isi || "", icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", data: { url: d.url || "/app" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || "/app";
  e.waitUntil(clients.matchAll({ type: "window" }).then((cs) => { const c = cs.find((x) => x.url.includes("/app")); return c ? c.focus() : clients.openWindow(url); }));
});
