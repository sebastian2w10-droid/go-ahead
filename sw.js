// Guarda la app en el celular para que abra sin internet
const V = 'goahead-v12';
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

// Recordatorios: el celular despierta la app de vez en cuando y aviso lo que ya tocaba. Nada sale del celular.
function leerAvisos() {
  return new Promise(res => {
    const rq = indexedDB.open('goahead', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('kv');
    rq.onerror = () => res(null);
    rq.onsuccess = () => { const db = rq.result, g = db.transaction('kv').objectStore('kv').get('avisos'); g.onsuccess = () => { db.close(); res(g.result || null); }; g.onerror = () => { db.close(); res(null); }; };
  });
}
function guardarVistos(d) {
  return new Promise(res => { const rq = indexedDB.open('goahead', 1); rq.onsuccess = () => { const db = rq.result, tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(d, 'avisos'); tx.oncomplete = () => { db.close(); res(); }; }; rq.onerror = () => res(); });
}
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'recordatorios') return;
  e.waitUntil(leerAvisos().then(async d => {
    if (!d) return;
    const ahora = Date.now(), hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    for (const a of d.lista || []) {
      if (a.at > ahora || a.at < hoy.getTime() || d.vistos[a.key]) continue;
      d.vistos[a.key] = ahora;
      await self.registration.showNotification(a.titulo, { body: a.cuerpo, icon: 'icons/icono-192.png', badge: 'icons/icono-192.png', tag: a.key, data: { ir: a.ir } });
    }
    await guardarVistos(d);
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const ir = (e.notification.data && e.notification.data.ir) || 'inicio';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) { if ('focus' in c) { c.navigate ? c.navigate('./#' + ir).catch(() => {}) : 0; return c.focus(); } }
    return self.clients.openWindow('./?ir=' + ir);
  }));
});
