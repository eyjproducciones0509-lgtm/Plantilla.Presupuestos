const CACHE_NAME = 'ej-presupuesto-v3';
const ASSETS = [
    './',
    './index.html',
    './template.html',
    './css/style.css',
    './css/template.css',
    './css/responsive.css',
    './css/print.css',
    './js/app.js',
    './js/ui.js',
    './js/utils.js',
    './js/validation.js',
    './js/storage.js',
    './js/pdf.js',
    './js/presupuesto.js',
    './js/template.js'
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
        ))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const request = event.request;

    if (request.method !== 'GET') {
        return;
    }

    const isSameOrigin = new URL(request.url).origin === self.location.origin;

    if (isSameOrigin) {
        event.respondWith(
            fetch(request)
                .then(response => {
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(request, responseClone));
                    return response;
                })
                .catch(() => caches.match(request).then(cachedResponse => cachedResponse || caches.match('./index.html')))
        );
        return;
    }

    event.respondWith(
        caches.match(request).then(cachedResponse => cachedResponse || fetch(request))
    );
});
