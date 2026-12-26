/* UniShape PWA: static, same-origin assets only. */
'use strict';
importScripts('./precache-manifest.js');
const VERSION = '0.2.2-i18n-20261226';
const PREFIX = 'unishape-pwa:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const scope = new URL('./', self.location.href);
const urls = self.UNISHAPE_PRECACHE.map(path => new URL(path, scope).href);
const allowed = new Set(urls);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      // An incomplete new version must never replace the working offline version.
      await cache.addAll(urls.map(url => new Request(url, {cache: 'reload'})));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'ACTIVATE_UPDATE') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
  url.search = '';
  url.hash = '';
  if (url.href === scope.href) url.pathname += 'index.html';
  if (!allowed.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url.href);
    if (cached) return cached;
    // No arbitrary runtime caching, query strings, user text or external requests.
    return fetch(event.request);
  })());
});
