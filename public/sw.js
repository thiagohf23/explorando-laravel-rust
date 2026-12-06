const CACHE_VERSION = 'lojarust-v1';
const STATIC_CACHE = `static-${CACHE_VERSION}`;
const SHELL_CACHE = `shell-${CACHE_VERSION}`;

const APP_SHELL = ['/offline.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(STATIC_CACHE)
            .then((cache) => cache.addAll(APP_SHELL))
            .catch(() => undefined),
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((names) =>
                Promise.all(
                    names
                        .filter((name) => name !== STATIC_CACHE && name !== SHELL_CACHE)
                        .map((name) => caches.delete(name)),
                ),
            ),
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    if (request.method !== 'GET' || url.origin !== self.location.origin) {
        return;
    }

    if (
        request.headers.has('X-Inertia') ||
        url.pathname.startsWith('/_laravel/') ||
        url.pathname.startsWith('/@') ||
        url.pathname.startsWith('/resources/') ||
        url.pathname.startsWith('/node_modules/') ||
        url.pathname.startsWith('/api/')
    ) {
        return;
    }

    if (
        url.pathname.startsWith('/build/') ||
        url.pathname.startsWith('/icons/') ||
        url.pathname === '/favicon.ico' ||
        url.pathname === '/manifest.json'
    ) {
        event.respondWith(cacheFirst(request));
        return;
    }

    if (request.mode === 'navigate') {
        event.respondWith(networkFirstNavigation(request, url.pathname));
    }
});

async function cacheFirst(request) {
    const cached = await caches.match(request);
    if (cached) {
        return cached;
    }

    const response = await fetch(request);
    if (response.ok) {
        const cache = await caches.open(STATIC_CACHE);
        void cache.put(request, response.clone());
    }
    return response;
}

async function networkFirstNavigation(request, pathname) {
    try {
        const response = await fetch(request);
        if (response.ok && pathname === '/') {
            const cache = await caches.open(SHELL_CACHE);
            void cache.put(request, response.clone());
        }
        return response;
    } catch {
        const cached = await caches.match(request);
        if (cached) {
            return cached;
        }
        const offline = await caches.match('/offline.html');
        return offline || new Response('Offline', { status: 503 });
    }
}
