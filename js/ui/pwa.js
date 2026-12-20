export function initPwa(){
  if(!["https:","http:"].includes(location.protocol)||!window.isSecureContext||!("serviceWorker" in navigator))return;
  const install=document.getElementById("pwa-install"),update=document.getElementById("pwa-update"),help=document.getElementById("pwa-help"),offline=document.getElementById("pwa-offline");
  let deferred=null,reload=false;
  const installed=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone;
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;install.hidden=!!installed();});
  window.addEventListener("appinstalled",()=>{deferred=null;install.hidden=true;help.hidden=true;});
  install.addEventListener("click",async()=>{
    if(deferred){const prompt=deferred;deferred=null;try{await prompt.prompt();await prompt.userChoice;}catch{help.hidden=false;}}
    else help.hidden=!help.hidden;
  });
  const status=()=>offline.hidden=navigator.onLine;
  addEventListener("online",status);addEventListener("offline",status);status();
  navigator.serviceWorker.addEventListener("controllerchange",()=>{if(reload)location.reload();});
  const register=()=>navigator.serviceWorker.register(new URL("sw.js",document.baseURI),{scope:"./",updateViaCache:"none"}).then(reg=>{
    install.hidden=!!installed();
    const check=()=>update.hidden=!(reg.waiting&&navigator.serviceWorker.controller);
    check();
    reg.addEventListener("updatefound",()=>{reg.installing?.addEventListener("statechange",check);});
    update.addEventListener("click",()=>{if(reg.waiting){reload=true;reg.waiting.postMessage("SKIP_WAITING");}});
  }).catch(err=>console.warn("LUTUS: offline cache unavailable",err));
  const warm=()=>{if("requestIdleCallback" in window)window.requestIdleCallback(register,{timeout:1200});else setTimeout(register,200);};
  if(document.readyState==="complete")warm();else window.addEventListener("load",warm,{once:true});
}
