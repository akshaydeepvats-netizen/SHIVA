/* Registers the offline service worker. Only runs on https or localhost. */
(function(){
  try{
    var ok=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1';
    if(ok&&'serviceWorker' in navigator)window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});
  }catch(e){}
})();
