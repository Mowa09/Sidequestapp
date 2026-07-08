"use strict";
var CACHE_VERSION = "sq-v5";
var APP_SHELL = [
  "./html_fixed.htm.html",
  "./styles.css",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/favicon-16.png"
];

self.addEventListener("install", function(e){
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_VERSION).then(function(cache){ return cache.addAll(APP_SHELL) })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k!==CACHE_VERSION }).map(function(k){ return caches.delete(k) }));
    }).then(function(){ return self.clients.claim() })
  );
});

// stale-while-revalidate: serve from cache instantly, refresh cache in the background,
// fall back to cache (or the app shell) if the network is unavailable.
self.addEventListener("fetch", function(e){
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function(cached){
      var network = fetch(e.request).then(function(res){
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_VERSION).then(function(cache){ cache.put(e.request, copy) });
        }
        return res;
      }).catch(function(){
        return cached || caches.match("./html_fixed.htm.html");
      });
      return cached || network;
    })
  );
});
