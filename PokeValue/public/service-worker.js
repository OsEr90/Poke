// PokeValue Service Worker
// Strateji: Cache-First (statik varlıklar) + Network-First (API/dinamik)
// Versiyon güncellenmesi için CACHE_NAME'i değiştirin.

const CACHE_NAME = "pokevalue-v1.0.0";
const RUNTIME_CACHE = "pokevalue-runtime-v1";

// Uygulama açılışında önbelleğe alınacak statik varlıklar
const PRECACHE_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  // Vite/CRA build çıktısı için aşağıdaki satırları güncelleyin:
  // "/assets/index-[hash].js",
  // "/assets/index-[hash].css",
];

// ── INSTALL ───────────────────────────────────────────────────
// Service worker kurulurken statik varlıkları önbelleğe al
self.addEventListener("install", (event) => {
  console.log("[SW] Install – cache:", CACHE_NAME);
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("[SW] Precaching static assets");
        // Hata olsa bile kurulumu durdurma (individual failures OK)
        return Promise.allSettled(
          PRECACHE_ASSETS.map((url) =>
            cache.add(url).catch((err) =>
              console.warn("[SW] Precache miss:", url, err.message)
            )
          )
        );
      })
      .then(() => self.skipWaiting()) // Hemen aktif ol, sayfayı bekletme
  );
});

// ── ACTIVATE ─────────────────────────────────────────────────
// Eski cache versiyonlarını temizle
self.addEventListener("activate", (event) => {
  console.log("[SW] Activate – cleaning old caches");
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME && name !== RUNTIME_CACHE)
            .map((name) => {
              console.log("[SW] Deleting old cache:", name);
              return caches.delete(name);
            })
        )
      )
      .then(() => self.clients.claim()) // Tüm sekmeleri bu SW'ye bağla
  );
});

// ── FETCH ─────────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Chrome extension ve non-http isteklerini atla
  if (!request.url.startsWith("http")) return;

  // Google Fonts → Network-First, başarısız olursa cache
  if (
    url.hostname === "fonts.googleapis.com" ||
    url.hostname === "fonts.gstatic.com"
  ) {
    event.respondWith(networkFirst(request, RUNTIME_CACHE));
    return;
  }

  // Navigasyon istekleri (HTML sayfaları) → Cache-First, offline için index.html
  if (request.mode === "navigate") {
    event.respondWith(
      caches
        .match(request)
        .then((cached) => cached || fetch(request))
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  // JS / CSS / İkonlar → Cache-First
  if (
    request.destination === "script" ||
    request.destination === "style"   ||
    request.destination === "image"
  ) {
    event.respondWith(cacheFirst(request, CACHE_NAME));
    return;
  }

  // Diğer her şey → Network-First
  event.respondWith(networkFirst(request, RUNTIME_CACHE));
});

// ── HELPERS ───────────────────────────────────────────────────

/**
 * Cache-First: önce cache'e bak, yoksa ağdan al ve cache'e yaz.
 */
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    console.warn("[SW] Cache-First fetch failed:", request.url);
    return new Response("Offline – varlık bulunamadı.", { status: 503 });
  }
}

/**
 * Network-First: önce ağdan al (ve cache'e yaz), ağ yoksa cache'ten dön.
 */
async function networkFirst(request, cacheName) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    console.warn("[SW] Network-First failed & no cache:", request.url);
    return new Response("Çevrimdışısınız.", { status: 503 });
  }
}

// ── PUSH BİLDİRİMLERİ (ileride kullanım için iskelet) ─────────
// self.addEventListener("push", (event) => {
//   const data = event.data?.json() ?? {};
//   event.waitUntil(
//     self.registration.showNotification(data.title || "PokeValue", {
//       body: data.body || "",
//       icon: "/icons/icon-192.png",
//       badge: "/icons/icon-72.png",
//     })
//   );
// });
