'use strict';

const CACHE_PREFIX = 'jandy-app-shell-';
const CACHE_NAME = 'jandy-app-shell-v53';
const RELEASE = {
  version: '2.3.0',
  summaryEn: "Progress now shows your personal rhythm, rest days and suggestions for the next session.",
  summary: 'Прогресс теперь показывает личный ритм, дни отдыха и подсказки для следующего подхода.'
};
const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './about.html',
  './en.html',
  './english.html',
  './app.en.js',
  './privacy.en.html',
  './manifest.en.webmanifest',
  './promo.css',
  './styles.css',
  './fonts/Onest.woff2',
  './icons/icon-maskable-192.png',
  './ml-model.js',
  './app.js',
  './progress.js',
  './progress.css',
  './ml-client.js',
  './ml.worker.js',
  './timer.worker.js',
  './manifest.webmanifest',
  './favicon.ico',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

const APP_SHELL_URLS = APP_SHELL_ASSETS.map(asset => new URL(asset, self.registration.scope).href);
const APP_SHELL_PATHS = new Set(APP_SHELL_URLS.map(url => new URL(url).pathname));
const INDEX_URL = new URL('./index.html', self.registration.scope);
const ROOT_URL = new URL('./', self.registration.scope);
const PRIVACY_URL = new URL('./privacy.html', self.registration.scope);
const TAB_PATHS = new Set(['focus', 'tasks', 'progress'].map(tab => new URL(tab, self.registration.scope).pathname));

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_URLS.map(url => new Request(url, { cache: 'reload' }))))
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    event.waitUntil(self.skipWaiting());
  } else if (event.data?.type === 'GET_RELEASE' && event.ports[0]) {
    event.ports[0].postMessage(RELEASE);
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  let key;
  if (event.request.mode === 'navigate') {
    if (reqUrl.pathname === ROOT_URL.pathname || reqUrl.pathname === INDEX_URL.pathname || TAB_PATHS.has(reqUrl.pathname)) key = INDEX_URL.href;
    else if (reqUrl.pathname === PRIVACY_URL.pathname) key = PRIVACY_URL.href;
    else if (['about.html', 'en.html', 'english.html', 'privacy.en.html'].some(file => new URL(file, self.registration.scope).pathname === reqUrl.pathname)) key = reqUrl.origin + reqUrl.pathname;
    // Unknown pages must use the network instead of overwriting or impersonating the app shell.
  } else if (APP_SHELL_PATHS.has(reqUrl.pathname)) {
    // Keep the active worker's HTML and assets pinned to the same release until the user updates.
    key = reqUrl.origin + reqUrl.pathname;
  }

  if (key) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      return (await cache.match(key)) || fetch(event.request);
    })());
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
      for (const client of clientsList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(event.notification.data?.lang === 'en' ? './english.html' : './index.html');
      return undefined;
    })
  );
});
