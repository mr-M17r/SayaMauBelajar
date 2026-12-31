const DATA = "smb-data-v1", SITUS = "smb-situs-v1";
const LUAR = /quranenc\.com\/api\/v1\/|cdn\.jsdelivr\.net\/gh\/fawazahmed0|fonts\.gstatic\.com|hisnmuslim\.com\/api/;
self.addEventListener("install", e => e.waitUntil(caches.open(SITUS).then(c => c.addAll(["./", "index.html", "manifest.json", "logo.svg", "logo.png", "logo-192.png"])).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || r.headers.has("range")) return;
  const simpan = async (nama, res) => { if (res.ok) await (await caches.open(nama)).put(r, res.clone()); return res; };
  if (LUAR.test(r.url)) {
    // Data bacaan: pakai simpanan dulu, perbarui di belakang layar
    const baru = fetch(r).then(res => simpan(DATA, res));
    e.respondWith(caches.match(r).then(lama => lama || baru));
    e.waitUntil(baru.catch(() => {}));
  } else if (new URL(r.url).origin === location.origin) {
    // Halaman situs: selalu ambil versi terbaru, simpanan hanya saat offline
    e.respondWith(fetch(r.url, { cache: "no-cache" }).then(res => simpan(SITUS, res)).catch(() => caches.match(r)));
  }
});
