const VERSION="3.9.4";
const scope=new URL(self.registration.scope);
const prefix="lutus-speed:"+scope.pathname+":";
const cacheName=prefix+VERSION;
const core=[
  "index.html",
  "manifest.webmanifest",
  "css/main.css?v=3.9.4",
  "assets/characters/enma.webp",
  "assets/characters/kohaku.webp",
  "assets/characters/kuzunoha.webp",
  "assets/characters/menreiki.webp",
  "assets/characters/nekogawa.webp",
  "assets/fonts/Lora_400Regular.woff2",
  "assets/fonts/Lora_400Regular_Italic.woff2",
  "assets/fonts/Lora_700Bold.woff2",
  "assets/fonts/Lora_700Bold_Italic.woff2",
  "assets/fonts/Nunito_400Regular.woff2",
  "assets/fonts/Nunito_400Regular_Italic.woff2",
  "assets/fonts/Nunito_700Bold.woff2",
  "assets/fonts/Nunito_700Bold_Italic.woff2",
  "assets/library/demoniac-shuten-doji.webp",
  "assets/library/kamaitachi.webp",
  "assets/library/kamikui.webp",
  "assets/library/kujira.webp",
  "assets/library/sakuya.webp",
  "assets/library/void-menreiki.webp",
  "assets/library/yamausagi.webp",
  "assets/logo/lutus-logo-animated.webm",
  "assets/logo/lutus-logo-mobile.webp",
  "assets/logo/lutus-logo.png",
  "assets/logo/pwa-192.png",
  "assets/logo/pwa-512.png",
  "assets/shikigami/SP/Greenwarden Shishio.webp",
  "assets/shikigami/SP/Nostalgic Enenra.webp",
  "assets/shikigami/SP/Onikiri Reforged.webp",
  "assets/shikigami/SP/Valiant Yamakaze.webp",
  "assets/shikigami/SP/Waverider Lord Arakawa.webp",
  "assets/shikigami/SP/Yamalord Enma.webp",
  "assets/shikigami/SSR/Kagamine Rin_Len.webp",
  "assets/shikigami/SSR/Lord Arakawa.webp",
  "assets/shikigami/SSR/Senhime.webp",
  "assets/shikigami/SSR/Tsukuyomi.webp",
  "assets/shikigami/SSR/Yamakaze.webp",
  "assets/shikigami/UR/UR Otengu.webp",
  "assets/shikigami/UR/Yoto Hime.webp",
  "assets/support/vietqr-gold.png",
  "assets/support/vietqr.png",
  "assets/theme/ginkgo-frame.webp",
  "js/app.js",
  "js/engines/action-gauge.js",
  "js/engines/kuzuha-engine.js",
  "js/engines/menreiki-engine.js",
  "js/engines/nekogawa-engine.js",
  "js/engines/self-move-engine.js",
  "js/engines/shikigami-engine.js",
  "js/engines/speed-engine.js",
  "js/engines/team-planner.js",
  "js/engines/turn-threshold.js",
  "js/ui/enhancements.js",
  "js/ui/kuzuha-view.js",
  "js/ui/logo-motion.js",
  "js/ui/menreiki-view.js",
  "js/ui/move-bar-library-view.js",
  "js/ui/navigation.js",
  "js/ui/nekogawa-view.js",
  "js/ui/pull-push-view.js",
  "js/ui/pwa.js",
  "js/ui/self-move-view.js",
  "js/ui/shikigami-view.js",
  "data/move-bar-library.js",
  "data/self-move-library.js",
  "data/shikigami.json"
];
const urls=core.map(p=>new URL(p,scope).href);
const known=new Set(urls);
const index=new URL("index.html",scope).href;
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 // Limit simultaneous background requests; validate cached responses against the server.
 try{
  for(let i=0;i<urls.length;i+=5)await cache.addAll(urls.slice(i,i+5).map(url=>new Request(url,{cache:"no-cache"})));
 }catch(error){await caches.delete(cacheName);throw error;}
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener("message",event=>{if(event.data==="SKIP_WAITING")self.skipWaiting();});
self.addEventListener("fetch",event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==scope.origin)return;
 const nav=req.mode==="navigate"&&(url.pathname===scope.pathname||url.pathname===new URL(index).pathname);
 if(!nav&&!known.has(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(cacheName);return (await cache.match(nav?index:req))||fetch(req);})());
});
