/* Grande Montessori · Staff: this small file only keeps the staff page itself on this phone (Version 71), so it opens also with weak or no internet. */
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(fetch('./').then(function (r) { if (!r.ok || r.redirected) return; return caches.open('gm-staff-page').then(function (k) { return k.put(new URL(self.registration.scope).pathname, r); }); }).catch(function () {})); });   /* the page is there from the first day (no internet needed the next time) */
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
/* Version 71 (27 Dec 2026): the first page (the staff page) also stands on this phone. The newest one is asked for each time; when no answer came after 1.5 seconds, or there is no
   internet, the one from last time opens, and the newest is put in its place for the next opening. No name, no amount and no answer of the school system is kept here. */
var PAGES = 'gm-staff-page', ROOT = new URL(self.registration.scope).pathname;
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET') return;
  var p = new URL(e.request.url); if (p.origin !== self.location.origin || (p.pathname !== ROOT && p.pathname !== ROOT + 'index.html')) return;
  var net = fetch(ROOT, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok || r.redirected) return r; var c = r.clone();
    return caches.open(PAGES).then(function (k) { return k.put(ROOT, c); }).then(function () { return r; }, function () { return r; });
  });
  e.waitUntil(net.then(function () {}, function () {}));
  e.respondWith(caches.open(PAGES).then(function (k) { return k.match(ROOT); }).catch(function () { return null; }).then(function (old) {
    if (!old) return net;
    return new Promise(function (ok) {
      var done = false, end = function (r) { if (done) return; done = true; clearTimeout(t); ok(r); }, t = setTimeout(function () { end(old); }, 1500);
      net.then(function (r) { end(r.ok ? r : old); }, function () { end(old); });
    });
  }));
});
