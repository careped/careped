// Service worker do CarePed.
// ponytail: cache mínimo escrito à mão — sem Workbox. Assets com hash vão para
// cache-first; navegação é network-first com fallback para a última versão vista.
// Não guarda respostas de server functions: ficha de paciente nunca sai desatualizada.
const VERSAO = "careped-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSAO).then((cache) => cache.addAll([OFFLINE])).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c !== VERSAO).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

const ehAssetImutavel = (url) =>
  url.pathname.startsWith("/assets/") ||
  url.pathname.startsWith("/icons/") ||
  url.pathname === "/manifest.webmanifest";

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/_serverFn")) return;

  if (ehAssetImutavel(url)) {
    event.respondWith(
      caches.match(request).then(
        (cacheado) =>
          cacheado ??
          fetch(request).then((resposta) => {
            if (resposta.ok) {
              const copia = resposta.clone();
              void caches.open(VERSAO).then((cache) => cache.put(request, copia));
            }
            return resposta;
          }),
      ),
    );
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((resposta) => {
          if (resposta.ok) {
            const copia = resposta.clone();
            void caches.open(VERSAO).then((cache) => cache.put(request, copia));
          }
          return resposta;
        })
        .catch(async () => (await caches.match(request)) ?? (await caches.match(OFFLINE))),
    );
  }
});
