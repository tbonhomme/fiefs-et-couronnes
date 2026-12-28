// Changer VERSION à chaque mise en ligne : les joueurs reçoivent la nouvelle version au lancement suivant.
const VERSION='fiefs-1',FICHIERS=["/", "regles.js", "rendu.js", "manifest.webmanifest", "icone-192.png", "icone-512.png", "alegreya-500.woff2", "alegreya-700.woff2", "alegreya-800.woff2", "grenze-600.woff2", "grenze-800.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FICHIERS.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('fiefs-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(VERSION).then(c=>c.match(e.request.mode==='navigate'?'/':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
