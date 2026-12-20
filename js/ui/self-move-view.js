import {filterSelfLibrary, effectLabel, triggerLabels} from "../../data/self-move-library.js";
import {calculateSelfMove} from "../engines/self-move-engine.js";
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
const fmt=n=>n.toFixed(3).replace(/\.0+$/,"").replace(/(\.\d*?[1-9])0+$/,"$1");
function avatar(unit){
  const box=make("span","ml-avatar sm-avatar");
  const fallback=make("span","ml-avatar-placeholder","Ảnh");
  box.append(fallback);
  if(unit.image){
    const img=make("img");img.alt="";img.loading="lazy";img.decoding="async";img.width=60;img.height=60;
    img.addEventListener("load",()=>{fallback.hidden=true;});
    img.addEventListener("error",()=>{img.remove();fallback.hidden=false;});
    box.append(img);img.src=unit.image;
  }
  return box;
}
function rowFor(item,onChoose,popup){
  const {unit,effect}=item;
  const row=make(popup?"button":"article","ml-row sm-row");
  if(popup){row.type="button";row.addEventListener("click",()=>onChoose(item));}
  const info=make("span","ml-info");
  const line=make("span","ml-name-line");line.append(make("span","ml-rarity ml-rarity-"+unit.rarity.toLowerCase(),unit.rarity),make("strong","ml-name",unit.nameVi));
  info.append(line,make("span","ml-en",unit.nameEn));
  const scope=make("span","ml-scope");
  scope.append(make("strong","sm-trigger",triggerLabels[effect.triggerType]),make("span","sm-condition",effect.condition));
  if(!effect.calculatorApplicable)scope.append(make("small","sm-inapplicable","Không áp dụng công thức phản công đầu trận."));
  const mag=make("span","ml-magnitude pull sm-magnitude");
  const track=make("span","ml-track");track.setAttribute("aria-hidden","true");
  const fill=make("span","ml-fill");fill.style.width=effect.maxValue+"%";
  if(effect.maxValue!==effect.minValue){fill.classList.add("sm-range");fill.style.setProperty("--sm-range-start",(effect.minValue/effect.maxValue*100)+"%");}
  track.append(fill);mag.append(track,make("strong","ml-value","+"+effectLabel(effect)));
  row.append(avatar(unit),info,scope,mag);
  if(!popup){
    const action=make("button","sm-use","Dùng hiệu ứng này để tính tốc");action.type="button";
    action.addEventListener("click",()=>onChoose(item));row.append(action);
  }
  return row;
}
function mount(root,choose,popup=false){
  const search=root.querySelector("[data-sm-search]");
  const rarity=root.querySelector("[data-sm-rarity]");
  const trigger=root.querySelector("[data-sm-trigger]");
  const results=root.querySelector("[data-sm-results]");
  const count=root.querySelector("[data-sm-count]");
  const state={query:"",rarity:"all",trigger:popup?"enemy_turn_end":"all"};
  function render(){
    const items=filterSelfLibrary(state);
    count.textContent=new Set(items.map(i=>i.unit.id)).size+" thức thần · "+items.length+" hiệu ứng";
    results.replaceChildren(...(items.length?items.map(item=>rowFor(item,choose,popup)):[make("p","ml-empty","Không tìm thấy thức thần phù hợp.")]));
  }
  function sync(group,key){
    for(const btn of group.querySelectorAll("button"))btn.setAttribute("aria-pressed",String(btn.dataset.value===state[key]));
  }
  for(const [group,key] of [[rarity,"rarity"],[trigger,"trigger"]]){
    for(const btn of group.querySelectorAll("button"))btn.addEventListener("click",()=>{state[key]=btn.dataset.value;sync(group,key);render();});
  }
  search.addEventListener("input",()=>{state.query=search.value;render();});
  function resetFilters(){search.value="";state.query="";state.rarity="all";state.trigger=popup?"enemy_turn_end":"all";sync(rarity,"rarity");sync(trigger,"trigger");render();}
  let rendered=false;
  root.addEventListener("lutus:view-open",()=>{if(!rendered){rendered=true;resetFilters();}});
  return {search,resetFilters};
}
export function initSelfMove(){
  const dialog=$("self-library-dialog"),open=$("self-library-open"),percent=$("self-percent");
  const modeField=$("self-mode-value"),selectionField=$("self-effect-key"),own=$("self-own-speed"),enemy=$("self-enemy-speed");
  const selection=$("self-selection"),result=$("self-result"),formula=$("self-formula"),status=$("self-status"),advice=$("self-advice");
  const modes=[...$("view-self-move").querySelectorAll("[data-self-mode]")];
  let mode=modeField.value==="required"?"required":"threshold";
  let selected=filterSelfLibrary().find(i=>i.key===selectionField.value)||null;
  const signal=el=>el.dispatchEvent(new Event("input",{bubbles:true}));
  function update(){
    const input=mode==="threshold"?own:enemy;
    const number=el=>el.value.trim()===""||el.validity.badInput?NaN:Number(el.value);
    const speed=number(input),p=number(percent);
    const r=calculateSelfMove({mode,speed,percent:p,effect:selected?.effect});
    $("self-result-label").textContent=mode==="threshold"?"Ngưỡng tốc đối thủ phải thấp hơn":"Ngưỡng tốc tối thiểu lý thuyết";
    result.textContent="—";formula.textContent="";advice.textContent="";status.className="pp-status";
    if(!r.valid){
      status.classList.add("sm-warning");
      status.textContent=r.reason==="trigger"?"Hiệu ứng đã chọn không áp dụng mô hình phản công đầu trận. Chỉ tra cứu điều kiện kích hoạt; không suy ra ngưỡng tốc.":r.reason==="range"?"Tỷ lệ phải nằm trong khoảng "+effectLabel(selected.effect)+".":"Nhập tốc độ không âm và tỷ lệ từ 0 đến 100%.";
      return;
    }
    const name=selected?.unit.nameVi||"Thức thần";
    status.classList.add("sm-valid");
    if(mode==="threshold"){
      if(r.full){result.textContent="Đầy thanh";formula.textContent=fmt(speed)+" ÷ (1 − 100/100): không có ngưỡng hữu hạn.";status.textContent=name+" tự kéo 100% thanh hành động. Không đảm bảo được ưu tiên khi có nhiều thức thần cùng đầy thanh.";return;}
      result.textContent=fmt(r.value);
      formula.textContent=fmt(speed)+" ÷ (1 − "+fmt(p)+"/100) = "+fmt(r.value);
      advice.textContent="Đối thủ cần thấp hơn ngưỡng chính xác (hiển thị tối đa 3 số lẻ).";
      status.textContent="Với "+fmt(speed)+" tốc đầu trận và "+fmt(p)+"% tự kéo thanh hành động, "+name+" có khả năng vượt lượt các thức thần chưa hành động có tốc độ thấp hơn "+fmt(r.value)+" sau khi hiệu ứng được kích hoạt.";
    }else{
      result.textContent=fmt(r.value);
      formula.textContent=fmt(speed)+" × (1 − "+fmt(p)+"/100) = "+fmt(r.value);
      advice.textContent="Khuyến nghị: từ "+r.recommended.toFixed(1)+" tốc (bước 0.1).";
      status.textContent=r.full?"Tự kéo 100% làm đầy thanh; ngưỡng lý thuyết bằng 0. Không đảm bảo ưu tiên lượt.":name+" cần tốc đầu trận lớn hơn ngưỡng lý thuyết để có khả năng vượt địch "+fmt(speed)+" tốc khi hiệu ứng kích hoạt.";
    }
  }
  function renderMode(){
    modeField.value=mode;
    for(const btn of modes){const active=btn.dataset.selfMode===mode;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));}
    $("self-own-label").hidden=mode!=="threshold";$("self-enemy-label").hidden=mode!=="required";
    update();
  }
  function renderSelection(){
    selection.hidden=!selected;
    selection.replaceChildren();
    percent.min=String(selected?.effect.minValue??0);
    percent.max=String(selected?.effect.maxValue??100);
    percent.readOnly=!!selected&&selected.effect.minValue===selected.effect.maxValue;
    $("self-percent-note").textContent=selected?(percent.readOnly?"Tỷ lệ cố định theo hiệu ứng đã chọn.":"Có thể chỉnh trong khoảng "+effectLabel(selected.effect)+"."):"Nhập tỷ lệ thủ công (0–100%).";
    if(!selected)return;
    const {unit,effect}=selected;
    const info=make("div","sm-selected-info");
    info.append(make("strong","ml-selected-name",unit.nameVi+" · "+effectLabel(effect)),make("span","ml-en",unit.nameEn),make("span","sm-condition",effect.condition));
    if(!effect.calculatorApplicable)info.append(make("small","sm-inapplicable","Không áp dụng công thức phản công đầu trận."));
    const clear=make("button","sm-use","Bỏ chọn / nhập thủ công");clear.type="button";clear.addEventListener("click",()=>{selected=null;selectionField.value="";renderSelection();update();signal(selectionField);percent.focus();});
    selection.append(avatar(unit),info,clear);
  }
  function close(){if(dialog.open)dialog.close();}
  function choose(item,fromPopup){
    selected=item;selectionField.value=item.key;percent.value=String(item.effect.effectValue);
    renderSelection();update();signal(selectionField);signal(percent);
    if(fromPopup)close();else{
      document.querySelector('[data-view="self-move"]').click();
      (mode==="threshold"?own:enemy).focus({preventScroll:true});
    }
  }
  mount($("view-self-library"),item=>choose(item,false));
  const popup=mount(dialog,item=>choose(item,true),true);
  open.addEventListener("click",()=>{
    if(dialog.open||document.querySelector("dialog[open]"))return;
    popup.resetFilters();dialog.showModal();popup.search.focus({preventScroll:true});
  });
  $("self-library-close").addEventListener("click",close);
  dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
  dialog.addEventListener("click",e=>{if(e.target===dialog)close();});
  dialog.addEventListener("close",()=>open.focus({preventScroll:true}));
  for(const btn of modes)btn.addEventListener("click",()=>{mode=btn.dataset.selfMode;renderMode();signal(modeField);});
  for(const input of [own,enemy,percent])input.addEventListener("input",update);
  $("reset-self").addEventListener("click",()=>{
    mode="threshold";selected=null;selectionField.value="";own.value="205";enemy.value="290";percent.value="30";
    renderSelection();renderMode();signal(modeField);own.focus();
  });
  if(selected&&(percent.value===""||Number(percent.value)<selected.effect.minValue||Number(percent.value)>selected.effect.maxValue))percent.value=String(selected.effect.effectValue);
  selectionField.value=selected?.key||"";
  renderSelection();renderMode();
}
