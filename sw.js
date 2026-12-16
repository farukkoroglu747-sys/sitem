/* Önce internetten taze fiyatları alır, bağlantı yoksa son kaydedilen sürümü gösterir. */
const DEPO = "uc-ayar-5";
const DOSYALAR = ["./index.html", "./css/stil.css", "./js/urunler.js", "./js/fiyatlar.js", "./js/hesap.js", "./js/cizimler.js", "./js/kart.js", "./js/uygulama.js", "./js/reklam.js", "./bilgi.html", "./js/bilgi.js", "./yazi/figtree.woff2", "./yazi/figtree-ek.woff2", "./yazi/gabarito.woff2", "./yazi/gabarito-ek.woff2", "./manifest.webmanifest", "./ikon/192.png"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(DEPO).then((d) => d.addAll(DOSYALAR)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((a) => a !== DEPO).map((a) => caches.delete(a)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((y) => { if (y.ok) { const kopya = y.clone(); e.waitUntil(caches.open(DEPO).then((d) => d.put(e.request, kopya))); } return y; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((y) => y || caches.match("./index.html")))
  );
});
