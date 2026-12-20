// The original clip is transcoded with an alpha mask, not redrawn.
// Animated WebP preserves transparency and does not require video autoplay on mobile.
export function initCompactLogoMotion(compact, reduced) {
  const image=document.querySelector(".brand-logo .logo-mobile");
  if(!image)return;
  const holder=image.closest(".logo-motion");
  let visible=true,active=false,failed=false;
  const sync=()=>{
    const shouldPlay=compact.matches&&visible&&!document.hidden&&!reduced.matches&&!failed;
    if(shouldPlay===active)return;
    active=shouldPlay;
    if(active){
      image.src=image.dataset.src;
    }else{
      image.removeAttribute("src");
      holder.classList.remove("mobile-motion-playing");
    }
  };
  image.addEventListener("load",()=>{if(active)holder.classList.add("mobile-motion-playing");});
  image.addEventListener("error",()=>{if(active){failed=true;sync();}});
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{for(const entry of entries)visible=entry.isIntersecting;sync();});
    observer.observe(holder);
  }
  document.addEventListener("visibilitychange",sync);
  compact.addEventListener?.("change",sync);
  reduced.addEventListener?.("change",sync);
  sync();
}
export function initLogoMotion(){
  const videos=Array.from(document.querySelectorAll(".logo-video"));
  if(!videos.length)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const compact=window.matchMedia("(max-width: 1100px)");
  initCompactLogoMotion(compact,reduced);
  // WebKit versions that play VP9 but discard alpha retain the original PNG.
  const ua=navigator.userAgent||"";
  const compatible=/Firefox|Chrome|Chromium|Edg|OPR/.test(ua)&&!/iPhone|iPad|iPod/.test(ua);
  if(!compatible)return;
  const visible=new Map();
  const ready=new Set();
  const failed=new Set();
  let selected=null;
  const sync=()=>{
    // Prefer the larger hero logo when visible; otherwise animate only the sidebar.
    const allowed=!document.hidden&&!reduced.matches&&!compact.matches;
    const preferred=allowed?videos.find(v=>v.closest(".hero-logo")&&visible.get(v)&&!failed.has(v))||videos.find(v=>visible.get(v)&&!failed.has(v)):null;
    selected=preferred;
    for(const v of videos){
      if(v===preferred){
        if(!v.getAttribute("src"))v.src=v.dataset.src;
        if(v.paused)v.play().catch(error=>{if(error?.name==="AbortError"||selected!==v)return;failed.add(v);v.closest(".logo-motion").classList.remove("motion-playing");sync();});
        else if(ready.has(v))v.closest(".logo-motion").classList.add("motion-playing");
      }else{
        v.pause();
        v.closest(".logo-motion").classList.remove("motion-playing");
      }
    }
  };
  for(const v of videos){
    v.muted=true;
    if(!v.canPlayType('video/webm; codecs="vp9"')){failed.add(v);continue;}
    v.addEventListener("playing",()=>{
      ready.add(v);
      if(selected===v&&!document.hidden&&!reduced.matches&&!compact.matches)v.closest(".logo-motion").classList.add("motion-playing");
    });
    v.addEventListener("error",()=>{failed.add(v);v.closest(".logo-motion").classList.remove("motion-playing");sync();});
    v.addEventListener("pause",()=>v.closest(".logo-motion").classList.remove("motion-playing"));
  }
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>{for(const e of entries)visible.set(e.target,e.isIntersecting&&e.intersectionRatio>0);sync();},{threshold:[0,.1]});
    videos.forEach(v=>observer.observe(v));
  }else{
    const detect=()=>{for(const v of videos){const r=v.getBoundingClientRect();visible.set(v,r.width>0&&r.height>0&&r.bottom>0&&r.top<window.innerHeight);}sync();};
    window.addEventListener("resize",detect);window.addEventListener("scroll",detect,{passive:true});document.addEventListener("click",()=>requestAnimationFrame(detect));detect();
  }
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener?.("change",sync);
  compact.addEventListener?.("change",sync);
}
