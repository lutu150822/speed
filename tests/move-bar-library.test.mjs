import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { moveBarLibrary, filterMoveBarLibrary, normalizeSearch, targetLabel, selectedScope } from "../data/move-bar-library.js";
import { initPullPush } from "../js/ui/pull-push-view.js";
import { initMoveBarLibrary } from "../js/ui/move-bar-library-view.js";
assert.equal(moveBarLibrary.length,9);
assert.equal(new Set(moveBarLibrary.map(x=>x.id)).size,9);
assert.deepEqual(moveBarLibrary.map(x=>[x.id,x.rarity,x.effectType,x.effectValue]),[
  ["void-menreiki","SP","pull",25],["demoniac-shuten-doji","SP","push",40],["menreiki","SSR","pull",30],
  ["sakuya","SSR","pull",20],["kuzunoha","SSR","pull",40],["kamaitachi","SR","pull",30],
  ["kujira","SR","pull",30],["yamausagi","R","pull",30],["kamikui","R","push",30]
]);
for(const item of moveBarLibrary){assert.ok(item.image.startsWith("assets/") && existsSync(new URL("../"+item.image, import.meta.url)));assert.ok(item.nameVi&&item.nameEn&&item.description&&targetLabel(item));assert.equal(typeof item.condition,"string");}
assert.equal(normalizeSearch("  ĐIỆN   LINH KHÍ "),"dien linh khi");
assert.equal(filterMoveBarLibrary({query:"liem duu"})[0].id,"kamaitachi");
assert.equal(filterMoveBarLibrary({query:"KUZUNOHA"})[0].id,"kuzunoha");
assert.equal(filterMoveBarLibrary({query:"dien linh khi",rarity:"SP",effect:"pull"})[0].id,"void-menreiki");
assert.equal(filterMoveBarLibrary({rarity:"R",effect:"push"})[0].id,"kamikui");
assert.equal(filterMoveBarLibrary({rarity:"SSR",effect:"push"}).length,0);
assert.equal(filterMoveBarLibrary({effect:"pull"}).length,7);
assert.equal(filterMoveBarLibrary({effect:"push"}).length,2);
assert.match(selectedScope(moveBarLibrary[4]),/không phải toàn đội/);

// Minimal DOM test fixture: mount the actual calculator and library together, dispatch the same events as the UI.
class El {
  constructor(tag="div"){this.tagName=tag;this.children=[];this.events={};this.dataset={};this.style={};this.attrs={};this.hidden=false;this.value="";this.validity={badInput:false};this._text="";this.open=false;this.classes=new Set();this.classList={add:x=>this.classes.add(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x),contains:x=>this.classes.has(x)};}
  set className(s){this.classes=new Set(s.split(" "));}
  get textContent(){return this._text+this.children.map(x=>x.textContent||"").join("");}
  set textContent(s){this._text=String(s);this.children=[];}
  get firstChild(){return this.children[0];}
  append(...els){this.children.push(...els);for(const x of els)x.parent=this;}
  replaceChildren(...els){this._text="";this.children=[];this.append(...els);}
  addEventListener(k,f){(this.events[k]??=[]).push(f);}
  dispatchEvent(e){for(const f of this.events[e.type]||[])f({target:this,preventDefault(){},stopPropagation(){},...e});return true;}
  click(){this.dispatchEvent(new Event("click"));}
  setAttribute(k,v){this.attrs[k]=v;}
  getAttribute(k){return this.attrs[k];}
  showModal(){this.open=true;}
  close(){this.open=false;this.dispatchEvent(new Event("close"));}
  focus(){this.focused=true;}
  querySelector(s){return this.q?.[s];}
  querySelectorAll(s){return s==="button"?this.children:[];}
  remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}
}
const el=()=>new El();
const ids=Object.fromEntries(["pp-ally","pp-enemy","pp-percent","pp-candidate","pp-enemy-note","pp-bars","pp-order","pp-warning","pp-target","pp-status","pp-result","pp-formula","pp-percent-label","reset-pullpush","pp-library-open","pp-library-selection","pp-character-art","move-library-dialog","move-library-close","support-dialog","view-move-library"].map(id=>[id,el()]));
ids["pp-percent-label"].append(el());
Object.assign(ids["pp-ally"],{value:"280"});Object.assign(ids["pp-enemy"],{value:"279"});Object.assign(ids["pp-percent"],{value:"30"});Object.assign(ids["pp-candidate"],{value:"210"});
const modes=["pull","push"].map(mode=>{const b=el();b.dataset.mode=mode;return b;});modes[0].classList.add("active");
const presets=["10","20","30","40"].map(percent=>{const b=el();b.dataset.percent=percent;return b;});
function setup(root){
  root.q={"[data-ml-search]":el(),"[data-ml-rarity]":el(),"[data-ml-effect]":el(),"[data-ml-count]":el(),"[data-ml-results]":el()};
  for(const [key,values] of [["rarity",["all","SP","SSR","SR","R"]],["effect",["all","pull","push"]]])for(const value of values){const b=el();b.dataset[key]=value;root.q["[data-ml-"+key+"]"].append(b);}
}
const page=ids["view-move-library"],dialog=ids["move-library-dialog"];setup(page);setup(dialog);
globalThis.document={getElementById:id=>ids[id],createElement:tag=>new El(tag),querySelectorAll:s=>s==="[data-mode]"?modes:s==="[data-percent]"?presets:s==="[data-mode],[data-percent]"?[...modes,...presets]:[],querySelector:s=>s==="[data-mode].active"?modes.find(x=>x.classList.contains("active")):modes.find(x=>s.includes('"'+x.dataset.mode+'"'))};
initPullPush();ids["pp-character-art"].hidden=true;initMoveBarLibrary();assert.equal(ids["pp-character-art"].hidden,true);
const list=(root)=>root.q["[data-ml-results]"].children;
const search=(root,value)=>{const input=root.q["[data-ml-search]"];input.value=value;input.dispatchEvent(new Event("input"));};
const filter=(root,key,value)=>root.q["[data-ml-"+key+"]"].children.find(x=>x.dataset[key]===value).click();
assert.equal(list(page).length,0);assert.equal(list(dialog).length,0);
page.dispatchEvent(new Event("lutus:view-open"));assert.equal(list(page).length,9);
ids["pp-library-open"].click();assert.equal(list(dialog).length,9);ids["move-library-close"].click();
const avatar=list(page)[0].children[0],placeholder=avatar.children[0],portrait=avatar.children[1];
assert.equal(portrait.src,moveBarLibrary[0].image);
portrait.dispatchEvent(new Event("load"));assert.equal(placeholder.hidden,true);
portrait.dispatchEvent(new Event("error"));assert.equal(placeholder.hidden,false);assert.equal(avatar.children.length,1);

filter(page,"rarity","SSR");filter(page,"effect","push");assert.match(list(page)[0].textContent,/Không tìm thấy/);
assert.equal(page.q["[data-ml-count]"].textContent,"0 thức thần");
filter(page,"effect","pull");search(page,"cat diep");assert.equal(list(page).length,1);assert.match(list(page)[0].textContent,/Cát Diệp/);
assert.equal(list(dialog).length,9);
ids["pp-library-open"].click();assert.equal(dialog.open,true);
search(dialog,"liem duu");list(dialog)[0].click();assert.equal(dialog.open,false);assert.equal(ids["pp-percent"].value,"30");assert.equal(ids["pp-result"].textContent,"> 195.3");assert.match(ids["pp-library-selection"].textContent,/Liêm Dứu/);assert.equal(ids["pp-character-art"].hidden,false);assert.equal(ids["pp-character-art"].children[0].src,"assets/library/kamaitachi.webp");
assert.equal(ids["pp-ally"].value,"280");assert.equal(ids["pp-enemy"].value,"279");assert.equal(ids["pp-candidate"].value,"210");
ids["pp-library-open"].click();search(dialog,"demoniac");list(dialog)[0].click();assert.equal(modes[1].classList.contains("active"),true);assert.equal(ids["pp-percent"].value,"40");assert.match(ids["pp-library-selection"].textContent,/Toàn thể địch/);assert.equal(ids["pp-character-art"].children[0].src,"assets/library/demoniac-shuten-doji.webp");
ids["pp-library-open"].click();search(dialog,"cat diep");list(dialog)[0].click();assert.equal(modes[0].classList.contains("active"),true);assert.equal(ids["pp-percent"].value,"40");assert.match(ids["pp-library-selection"].textContent,/không phải toàn đội/);assert.equal(ids["pp-result"].textContent,"> 167.4");
const catArt=ids["pp-character-art"].children[0];assert.equal(catArt.src,"assets/characters/kuzunoha.webp");
ids["pp-percent"].value="35";ids["pp-percent"].dispatchEvent(new Event("input"));assert.match(ids["pp-library-selection"].textContent,/Đã chỉnh/);assert.equal(ids["pp-result"].textContent,"> 181.35");assert.equal(ids["pp-character-art"].children[0],catArt);
presets[0].click();assert.match(ids["pp-library-selection"].textContent,/Đã chỉnh/);assert.equal(ids["pp-percent"].value,"10");
modes[1].click();assert.equal(ids["pp-library-selection"].hidden,true);assert.equal(ids["pp-character-art"].hidden,true);
ids["pp-library-open"].click();search(dialog,"sakuya");list(dialog)[0].click();assert.equal(ids["pp-percent"].value,"20");assert.match(ids["pp-library-selection"].textContent,/điều kiện/);assert.equal(ids["pp-character-art"].children[0].src,"assets/library/sakuya.webp");ids["pp-character-art"].children[0].dispatchEvent(new Event("error"));assert.equal(ids["pp-character-art"].hidden,true);
ids["pp-library-open"].click();search(dialog,"thuc phat quy");list(dialog)[0].click();assert.equal(ids["pp-percent"].value,"30");assert.equal(modes[1].classList.contains("active"),true);
ids["reset-pullpush"].click();assert.equal(ids["pp-library-selection"].hidden,true);assert.equal(ids["pp-character-art"].hidden,true);assert.equal(ids["pp-character-art"].children.length,0);assert.equal(ids["pp-percent"].value,"");
ids["pp-library-open"].click();ids["move-library-close"].click();assert.equal(dialog.open,false);
ids["pp-library-open"].click();dialog.dispatchEvent(new Event("cancel"));assert.equal(dialog.open,false);
ids["pp-library-open"].click();dialog.dispatchEvent(new Event("click"));assert.equal(dialog.open,false);
ids["support-dialog"].open=true;ids["pp-library-open"].click();assert.equal(dialog.open,false);
console.log("Move Bar Library: data, filters, search, selected scope, manual edit, calculation integration, reset, modal and Donate guard passed");

// Outcome icons follow actual comparisons, never a rounded display.
modes[0].click();
const speed=(id,value)=>{ids[id].value=String(value);ids[id].dispatchEvent(new Event("input"));};
speed("pp-ally",280);speed("pp-enemy",250);speed("pp-percent",20);
for(const [value,status] of [[240,"good"],[190,"bad"],[200,"result-uncertain"],["","result-uncertain"]]){
  speed("pp-candidate",value);
  assert.ok(ids["pp-status"].classList.contains(status),String(value)+" expected "+status);
  for(const other of ["good","bad","result-uncertain"].filter(x=>x!==status))assert.ok(!ids["pp-status"].classList.contains(other));
}
console.log("Kéo/đẩy: pass/fail/tie/missing icon states passed");
