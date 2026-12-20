export function initPwa(){
  if(!["https:","http:"].includes(location.protocol)||!window.isSecureContext||!("serviceWorker" in navigator))return;
  // No custom install button. Leave native browser installation available.
  const update=document.getElementById("pwa-update"),offline=document.getElementById("pwa-offline");
  let reload=false;
  const status=()=>offline.hidden=navigator.onLine;
  addEventListener("online",status);addEventListener("offline",status);status();
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reload)location.reload();});
  const register=()=>navigator.serviceWorker.register(new URL("sw.js",document.baseURI),{scope:"./",updateViaCache:"none"}).then(reg=>{
    const check=()=>update.hidden=!(reg.waiting&&navigator.serviceWorker.controller);
    check();
    reg.addEventListener("updatefound",()=>{reg.installing?.addEventListener("statechange",check);});
    update.addEventListener("click",()=>{if(reg.waiting){reload=true;reg.waiting.postMessage("SKIP_WAITING");}});
  }).catch(err=>console.warn("LUTUS: offline cache unavailable",err));
  const warm=()=>{if("requestIdleCallback" in window)window.requestIdleCallback(register,{timeout:1200});else setTimeout(register,200);};
  if(document.readyState==="complete")warm();else window.addEventListener("load",warm,{once:true});
}
