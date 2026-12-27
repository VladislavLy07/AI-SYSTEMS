/* Each worker serves its complete static build, independently of the next rollout. */
const CACHE = 'bankflow-shell-__VERSION__';
const SHELL = __ASSETS__;
const paths = new Set(SHELL.map(path => new URL(path, self.registration.scope).pathname));

self.addEventListener('install', event => event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map(path => new Request(new URL(path, self.registration.scope), {cache: 'reload'})));
    await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
    const keys = await caches.keys();
    const previous = keys.filter(key => key.startsWith('bankflow-shell-') && key !== CACHE);
    await Promise.all(previous.map(key => caches.delete(key)));
    await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
    const url = new URL(event.request.url);
    if (event.request.method !== 'GET' || !url.href.startsWith(self.registration.scope) || url.pathname.includes('/api/')) return;
    // Core is precached; optional same-origin assets can be fetched on demand.
    if (!paths.has(url.pathname) && event.request.mode !== 'navigate') return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE);
        if (paths.has(url.pathname)) {
            const cached = await cache.match(event.request, {ignoreSearch: true});
            if (cached) return cached;
        }
        try {
            const response = await fetch(event.request);
            if (response.ok || event.request.mode !== 'navigate') return response;
        } catch {
            if (event.request.mode !== 'navigate') return Response.error();
        }
        return await cache.match(new URL('./index.html', self.registration.scope)) || Response.error();
    })());
});
