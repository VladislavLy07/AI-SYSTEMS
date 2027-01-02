/* Each worker serves its complete static build, independently of the next rollout. */
const CACHE = 'bankflow-shell-business-informatics-20270102-b';
const SHELL = ["./","./assets/catalog.js","./src/campus-data.js","./modules/06-server/exercises.js","./modules/06-server/lab-solutions.js","./src/financial.js","./src/workspace.js","./src/standards.js","./src/studio.js","./src/visuals.js","./src/access.js","./src/laboratory.js","./src/app.js","./src/style.css","./src/studio.css","./index.html","./dgtu.html","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./assets/content/design-0ec71a809cbb50ae.js","./assets/content/design-0f5e814d1dc1af88.js","./assets/content/design-847afbd6be606831.js","./assets/content/design-8c9c8905cf3fa895.js","./assets/content/design-e278f2761fbc2714.js","./assets/content/iis-5cd005ef75ae8751.js","./assets/content/std-2b4f19307ad6197d.js","./assets/fonts/inter-cyrillic-wght-normal.woff2","./assets/fonts/inter-latin-wght-normal.woff2"];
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
