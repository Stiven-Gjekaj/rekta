// Keep all files of the page in the browser, so that the page operates with no
// internet. The page asks the network first, so an update arrives immediately.
const CACHE = "rekta-2";

const FILES = [
  "./",
  "css/style.css",
  "css/vendor/overpass/overpass-latin-wght-normal.woff2",
  "data/companies.json",
  "icon.svg",
  "js/app.js",
  "js/camera.js",
  "js/check.js",
  "js/checkPage.js",
  "js/code.js",
  "js/content.js",
  "js/control.js",
  "js/dom.js",
  "js/fix.js",
  "js/i18n.js",
  "js/makePage.js",
  "js/parts.js",
  "js/picture.js",
  "js/pixels.js",
  "js/png.js",
  "js/reader.js",
  "js/route.js",
  "js/save.js",
  "js/vendor/qr/index.js",
  "js/vendor/zxing-wasm/es/reader/index.js",
  "js/vendor/zxing-wasm/es/share.js",
  "js/vendor/zxing-wasm/reader/zxing_reader.wasm",
  "js/view.js",
  "lang/en.json",
  "lang/index.js",
  "lang/sq.json",
  "tests/blur.js",
  "tests/fade.js",
  "tests/index.js",
  "tests/rotate.js",
  "tests/shrink.js",
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      // Other pages on the same host have caches also. Remove only our own.
      .then((names) => Promise.all(names.filter((name) => name.startsWith("rekta-") && name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(answer(request));
});

async function answer(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request.mode === "navigate" ? "./" : request, response.clone());
    return response;
  } catch (error) {
    const kept = await cache.match(request.mode === "navigate" ? "./" : request, { ignoreSearch: true });
    if (kept) return kept;
    throw error;
  }
}
