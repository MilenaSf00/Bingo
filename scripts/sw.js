const prefix = 'bingo-' + self.registration.scope;
const key = prefix + version;
self.addEventListener('install', (event) =>
  event.waitUntil(caches.open(key).then((cache) => cache.addAll(files))),
);
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith(prefix) && name !== key) await caches.delete(name);
      await self.clients.claim();
    })(),
  ),
);
async function respond(request) {
  const cache = await caches.open(key);
  const hit = await cache.match(
    request.mode === 'navigate' ? 'index.html' : request,
    { ignoreVary: true },
  );
  if (!hit) return fetch(request);
  const range = request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/);
  if (!range) return hit;
  const data = await hit.blob();
  const start = Number(range[1]);
  const end = Math.min(
    data.size - 1,
    range[2] ? Number(range[2]) : data.size - 1,
  );
  if (start > end) return new Response(null, { status: 416 });
  return new Response(data.slice(start, end + 1, data.type), {
    status: 206,
    headers: {
      'Content-Range': 'bytes ' + start + '-' + end + '/' + data.size,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}
self.addEventListener('fetch', (event) => {
  if (event.request.method === 'GET') event.respondWith(respond(event.request));
});
