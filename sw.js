/*  عشان أي ريفريش يجيب الكود الجديد: الشبكة الأول، والكاش احتياطي بس.
    وأي كاش قديم بيتمسح أول ما النسخة الجديدة تشتغل.  */
const VERSION = '2026-12-30-2';
const CACHE = 'lolo-' + VERSION;

self.addEventListener('install', function () {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        (async function () {
            const keys = await caches.keys();
            await Promise.all(keys.filter(function (key) { return key !== CACHE; }).map(function (key) { return caches.delete(key); }));
            await self.clients.claim();
        })()
    );
});

self.addEventListener('fetch', function (event) {
    const request = event.request;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    event.respondWith(
        (async function () {
            try {
                const fresh = await fetch(request, { cache: 'no-store' });
                const cache = await caches.open(CACHE);
                if (fresh && fresh.ok) cache.put(request, fresh.clone());
                return fresh;
            } catch (error) {
                const cached = await caches.match(request);
                if (cached) return cached;
                throw error;
            }
        })()
    );
});
