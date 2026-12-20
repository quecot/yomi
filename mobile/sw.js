// Network-first for the app and authentication. Never keep lyrics or session data in Cache Storage.
self.addEventListener("install", (event) =>
  event.waitUntil(self.skipWaiting()),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate")
    event.respondWith(
      fetch(event.request).catch(
        () =>
          new Response(
            '<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Yomi</title><body style="background:#111315;color:white;font:20px system-ui;text-align:center;padding-top:35vh"><span id="offline">Sin conexión</span><br><br><a id="retry" style="color:#d9fe75" href="/">Reintentar</a><script>' + accessScript + '</script>',
            { headers: { "Content-Type": "text/html;charset=utf-8" } },
          ),
      ),
    );
});
