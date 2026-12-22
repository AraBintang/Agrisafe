/**
 * AgriSafe Kids — service worker
 * Precache aset inti aplikasi (termasuk kedua model 3D Pak Tani)
 * agar aplikasi tetap bisa dibuka saat offline.
 */
'use strict';

const CACHE_NAME = 'agrisafe-kids-v3.1.2';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './assets/images/icon-192.png',
  './assets/images/icon-512.png',
  './assets/images/leaf_logo.svg',
  './assets/models/petani_apd_benar.glb?v=3.1.1',
  './assets/models/petani_apd_salah.glb?v=3.1.1'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Navigasi halaman: jaringan dulu, jatuh ke index tersimpan saat offline
  // (hash routing membuat semua layar hidup di index.html yang sama).
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Aset lain: sajikan cache sambil memperbarui di latar belakang.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
