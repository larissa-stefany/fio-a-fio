const CACHE='fioafio-cache-v16';
const FILES=['./','./index.html','./style.css?v=15','./app.js?v=16','./manifest.json','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Arquivos do próprio app: busca a versão nova na internet primeiro e usa o cache só quando estiver offline.
// Assim as atualizações publicadas aparecem sozinhas, sem precisar de "?refresh=" no link.
// Arquivos externos (fontes, leitor de PDF) não mudam: usa o cache primeiro.
function put(req,res){if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);
 if(url.origin===self.location.origin){e.respondWith(fetch(req).then(res=>put(req,res)).catch(()=>caches.match(req,{ignoreSearch:req.mode==='navigate'}).then(c=>c||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));return}
 e.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>put(req,res))))});
self.addEventListener('push',event=>{let data={};try{data=event.data?event.data.json():{}}catch{};const title=data.title||'Fio a Fio';const options={body:data.body||'Hoje tem cuidado no seu cronograma capilar.',icon:'./icon-192.png',badge:'./icon-192.png',tag:data.tag||'fio-a-fio-cronograma',data:{url:data.url||'./'}};event.waitUntil(self.registration.showNotification(title,options))});
self.addEventListener('notificationclick',event=>{event.notification.close();const target=new URL(event.notification.data?.url||'./',self.location.origin).href;event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{for(const client of list)if(client.url.startsWith(self.location.origin)&&'focus'in client)return client.focus();return self.clients.openWindow?self.clients.openWindow(target):undefined}))});
