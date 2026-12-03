/* SHIVA service worker: caches the app shell so it opens offline. Bump VERSION when files change. */
var VERSION='shiva-v2';
var FILES=['./','index.html','css/styles.css','js/data.js','js/app.js','js/bg.js','assets/logo.svg','assets/icon-192.png','assets/icon-512.png','manifest.webmanifest'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==VERSION;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.open(VERSION).then(function(c){return c.match(e.request).then(function(hit){
    var net=fetch(e.request).then(function(r){if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(function(){return hit;});
    return hit||net;});}));
});
