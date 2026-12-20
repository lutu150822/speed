import { filterMoveBarLibrary, targetLabel, selectedScope } from "../../data/move-bar-library.js";
const $=id=>document.getElementById(id);
const make=(tag,cls,content)=>{
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(content!==undefined)el.textContent=content;
  return el;
};
function rowFor(item,onChoose){
  const row=make(onChoose?"button":"article","ml-row");
  if(onChoose){
    row.type="button";
    row.setAttribute("aria-label", "Chọn "+item.nameVi+", "+(item.effectType==="pull"?"kéo ":"đẩy lùi ")+item.effectValue+"%, "+targetLabel(item));
    row.addEventListener("click",()=>onChoose(item));
  }
  const avatar=make("span","ml-avatar");
  const fallback=make("span","ml-avatar-placeholder","Ảnh");
  avatar.append(fallback);avatar.setAttribute("aria-hidden","true");
  if(item.image){
    const image=make("img");image.alt="";image.loading="lazy";image.decoding="async";
    image.addEventListener("load",()=>{fallback.hidden=true;});
    image.addEventListener("error",()=>{image.remove();fallback.hidden=false;});
    avatar.append(image);image.src=item.image;
  }
  const info=make("span","ml-info");
  const line=make("span","ml-name-line");
  line.append(make("span","ml-rarity ml-rarity-"+item.rarity.toLowerCase(),item.rarity),make("strong","ml-name",item.nameVi));
  info.append(line,make("span","ml-en",item.nameEn));
  const scope=make("span","ml-scope");
  scope.append(make("span","ml-effect-name "+item.effectType,item.effectType==="pull"?"Kéo tốc":"Đẩy lùi"),make("span","ml-target",targetLabel(item)));
  if(item.condition)scope.append(make("small","ml-condition",item.condition));
  const magnitude=make("span","ml-magnitude "+item.effectType);
  const bar=make("span","ml-track");
  bar.setAttribute("aria-hidden","true");
  const fill=make("span","ml-fill");
  fill.style.width=Math.max(0,Math.min(100,item.effectValue))+"%";bar.append(fill);
  magnitude.append(bar,make("strong","ml-value",(item.effectType==="pull"?"+":"−")+item.effectValue+"%"));
  row.append(avatar,info,scope,magnitude);
  return row;
}
function mountLibrary(root,onChoose){
  const search=root.querySelector("[data-ml-search]");
  const rarity=root.querySelector("[data-ml-rarity]");
  const effect=root.querySelector("[data-ml-effect]");
  const count=root.querySelector("[data-ml-count]");
  const results=root.querySelector("[data-ml-results]");
  const state={query:search.value,rarity:"all",effect:"all"};
  function update(){
    const items=filterMoveBarLibrary(state);
    count.textContent=items.length+" thức thần";
    if(!items.length){results.replaceChildren(make("p","ml-empty","Không tìm thấy thức thần phù hợp."));return;}
    results.replaceChildren(...items.map(item=>rowFor(item,onChoose)));
  }
  function bind(group,key,attribute){
    for(const button of group.querySelectorAll("button")){
      button.addEventListener("click",()=>{
        state[key]=button.dataset[attribute];
        for(const b of group.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===button));
        update();
      });
    }
  }
  bind(rarity,"rarity","rarity");bind(effect,"effect","effect");
  search.addEventListener("input",()=>{state.query=search.value;update();});
  let rendered=false;
  const ensureRendered=()=>{if(!rendered){rendered=true;update();}};
  root.addEventListener("lutus:view-open",ensureRendered);
  return {search,ensureRendered};
}
export function initMoveBarLibrary(){
  const dialog=$("move-library-dialog");
  const trigger=$("pp-library-open");
  const closeButton=$("move-library-close");
  const ppPercent=$("pp-percent");
  const selection=$("pp-library-selection");
  const art=$("pp-character-art");
  let selected=null;
  let shownItem=null;
  function syncPortrait(item){
    if(shownItem===item)return;
    shownItem=item;
    art.replaceChildren();
    art.hidden=true;
    if(!item?.image)return;
    const image=make("img","pp-character-image");
    image.alt=item.nameVi;
    image.decoding="async";
    image.addEventListener("error",()=>{
      if(shownItem===item){art.replaceChildren();art.hidden=true;}
    });
    art.append(image);
    art.hidden=false;
    image.src=item.image;
  }
  function renderSelection(){
    if(!selected){selection.hidden=true;selection.replaceChildren();syncPortrait(null);return;}
    const mode=document.querySelector("[data-mode].active")?.dataset.mode;
    if(mode!==selected.effectType){selected=null;renderSelection();return;}
    const adjusted=ppPercent.value!==String(selected.effectValue);
    const header=make("strong","ml-selected-name",selected.nameVi+" · "+(selected.effectType==="pull"?"Kéo ":"Đẩy ")+selected.effectValue+"%");
    const desc=make("span","ml-selected-scope","Phạm vi: "+targetLabel(selected)+(adjusted?" · Đã chỉnh phần trăm thủ công":""));
    const note=make("small","ml-selected-note",selectedScope(selected));
    selection.replaceChildren(header,desc,note);selection.hidden=false;
    syncPortrait(selected);
  }
  function closeDialog(){
    if(dialog.open)dialog.close();
    trigger.focus({preventScroll:true});
  }
  function choose(item){
    // Use existing calculator events so the calculation, storage and rendering remain unchanged.
    document.querySelector('[data-mode="'+item.effectType+'"]').click();
    selected=item;
    ppPercent.value=String(item.effectValue);
    ppPercent.dispatchEvent(new Event("input",{bubbles:true}));
    renderSelection();closeDialog();
  }
  mountLibrary($("view-move-library"));
  const popup=mountLibrary(dialog,choose);
  trigger.addEventListener("click",()=>{
    if($("support-dialog").open||dialog.open)return;
    popup.ensureRendered();dialog.showModal();popup.search.focus({preventScroll:true});
  });
  closeButton.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();closeDialog();});
  dialog.addEventListener("click",e=>{if(e.target===dialog)closeDialog();});
  dialog.addEventListener("cancel",e=>{e.preventDefault();closeDialog();});
  dialog.addEventListener("close",()=>trigger.focus({preventScroll:true}));
  ppPercent.addEventListener("input",renderSelection);
  document.querySelectorAll("[data-mode],[data-percent]").forEach(button=>button.addEventListener("click",renderSelection));
  $("reset-pullpush").addEventListener("click",()=>{selected=null;renderSelection();});
}
