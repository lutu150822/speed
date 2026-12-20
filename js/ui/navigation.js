const titles = {
  overview: "Tổng quan", pullpush: "Kéo / Đẩy tốc",
  "self-move": "Tính tốc tự nhảy", team: "Tính tốc đội hình",
  nekogawa: "Tính tốc Miêu Xuyên", menreiki: "Tính Tốc Diện",
  kuzuha: "Tính Tốc Cát Diệp", "move-library": "Thư viện kéo/đẩy tốc",
  "self-library": "Thư viện tự nhảy tốc"
};
const groups={tools:["self-move","team","nekogawa","menreiki","kuzuha"],library:["move-library","self-library"]};
export function initNavigation() {
  const menu=document.getElementById("mobile-menu");
  let trigger=null, current="overview";
  const mark = (item,active,page=false) => {
    item.classList.toggle("active",active);
    if(active) item.setAttribute("aria-current",page?"page":"true");
    else item.removeAttribute("aria-current");
  };
  const update = name => {
    document.querySelectorAll(".navigation .nav-item").forEach(item=>mark(item,item.dataset.view===name,true));
    document.querySelectorAll(".mobile-tab").forEach(item=>mark(item,item.dataset.go===name||!!groups[item.dataset.mobileGroup]?.includes(name),!!item.dataset.go));
  };
  const show = name => {
    if(!Object.hasOwn(titles,name))return;
    if(menu.open)menu.close();
    current=name;
    document.querySelectorAll(".view").forEach(view=>view.classList.toggle("active",view.id===`view-${name}`));
    update(name);
    document.getElementById("view-"+name)?.dispatchEvent(new Event("lutus:view-open"));
    document.getElementById("page-title").textContent=titles[name];
    window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  };
  update(current);
  document.querySelector(".brand")?.addEventListener("click",e=>{e.preventDefault();show("overview");});
  document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>show(button.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>show(button.dataset.go)));
  document.querySelectorAll("[data-mobile-group]").forEach(button=>button.addEventListener("click",()=>{
    if(document.querySelector("dialog[open]"))return;
    trigger=button;
    const group=button.dataset.mobileGroup;
    document.getElementById("mobile-menu-title").textContent=group==="tools"?"Tính tốc":"Thư viện";
    const list=document.getElementById("mobile-menu-items");
    list.replaceChildren(...groups[group].map(name=>{
      const item=document.querySelector(`.navigation [data-view="${name}"]`).cloneNode(true);
      item.removeAttribute("data-view");
      mark(item,current===name,true);
      item.addEventListener("click",()=>show(name));
      return item;
    }));
    trigger.setAttribute("aria-expanded","true");
    menu.showModal();
  }));
  document.getElementById("mobile-menu-close").addEventListener("click",()=>menu.close());
  menu.addEventListener("click",e=>{if(e.target===menu)menu.close();});
  menu.addEventListener("close",()=>{trigger?.setAttribute("aria-expanded","false");trigger?.focus({preventScroll:true});trigger=null;});
  matchMedia("(min-width:701px)").addEventListener("change",e=>{if(e.matches&&menu.open)menu.close();});
}
