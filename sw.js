// Guarda la app en el celular para que abra sin internet
const V = 'goahead-v5';
const BASE = ['./', 'index.html', 'estilos.css', 'manifest.webmanifest', 'js/caras-datos.js', 'js/caras.js', 'js/fondo.js', 'js/intro.js', 'js/universidad-objetivos.js', 'js/app.js', 'assets/personaje_gafas2.png', 'assets/brillo_gafas.png', 'icons/icono-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.includes('script.google')) return;
  if (u.origin === location.origin) {
    // primero la red (para recibir cambios), si no hay, lo guardado
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else if (u.hostname.includes('fonts.')) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; })));
  }
});
