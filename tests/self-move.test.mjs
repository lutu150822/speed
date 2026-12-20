import assert from "node:assert/strict";
import {existsSync,readFileSync} from "node:fs";
import {selfMoveLibrary,filterSelfLibrary,effectLabel,triggerLabels,rarities} from "../data/self-move-library.js";
import {calculateSelfMove as calc} from "../js/engines/self-move-engine.js";
import {initSelfMove} from "../js/ui/self-move-view.js";
assert.equal(selfMoveLibrary.length,13);
assert.equal(filterSelfLibrary().length,17);
assert.equal(new Set(selfMoveLibrary.map(u=>u.image)).size,13);
assert.deepEqual(rarities.map(r=>selfMoveLibrary.filter(u=>u.rarity===r).length),[2,6,5,0,0]);
for(const u of selfMoveLibrary){
  assert.ok(existsSync(new URL("../"+u.image,import.meta.url)));
  assert.equal(readFileSync(new URL("../"+u.image,import.meta.url)).subarray(8,12).toString(),"WEBP");
  for(const e of u.effects){assert.ok(e.condition&&triggerLabels[e.triggerType]);assert.ok(e.minValue<=e.effectValue&&e.effectValue<=e.maxValue);assert.equal(e.calculatorApplicable,e.triggerType==="enemy_turn_end");}
}
assert.deepEqual(filterSelfLibrary({trigger:"enemy_turn_end"}).map(x=>x.unit.id),["ur-yoto-hime","sp-onikiri","sp-shishio","ssr-tsukuyomi","ssr-senhime"]);
assert.equal(filterSelfLibrary({query:"quy thiet",rarity:"SP"}).length,3);
assert.equal(filterSelfLibrary({query:"Ootengu",rarity:"UR"}).length,1);
assert.equal(filterSelfLibrary({query:"thien co",rarity:"SSR",trigger:"enemy_turn_end"}).length,1);
assert.equal(filterSelfLibrary({query:"quy thiet",rarity:"SSR"}).length,0);
assert.equal(filterSelfLibrary({rarity:"SR"}).length,0);
assert.equal(effectLabel(filterSelfLibrary().find(x=>x.effect.id==="escape").effect),"30–90%");
assert.equal(calc({speed:205,percent:30}).value.toFixed(3),"292.857");
assert.equal(calc({mode:"required",speed:290,percent:30}).value,203);
assert.equal(calc({mode:"required",speed:290,percent:30}).recommended,203.1);
assert.equal(calc({mode:"required",speed:290.01,percent:30}).recommended,203.1);
assert.equal(calc({speed:200,percent:0}).value,200);
assert.equal(calc({speed:205,percent:100}).full,true);
assert.equal(calc({speed:205,percent:100}).value,null);
assert.equal(calc({mode:"required",speed:290,percent:100}).recommended,.1);
for(const [speed,percent] of [[-1,30],[NaN,30],[205,-1],[205,101],[205,NaN],[Infinity,0]])assert.equal(calc({speed,percent}).valid,false);
for(const {effect} of filterSelfLibrary())if(!effect.calculatorApplicable)assert.equal(calc({speed:205,percent:effect.effectValue,effect}).reason,"trigger");
const range=filterSelfLibrary().find(x=>x.effect.id==="escape").effect;
assert.equal(calc({speed:205,percent:91,effect:range}).reason,"range");

class El {
  constructor(tag="div"){this.tagName=tag;this.children=[];this.events={};this.dataset={};this.style={setProperty(k,v){this[k]=v;}};this.attrs={};this.hidden=false;this.value="";this.validity={badInput:false};this._text="";this.open=false;this.classes=new Set();this.classList={add:x=>this.classes.add(x),toggle:(x,on)=>on?this.classes.add(x):this.classes.delete(x),contains:x=>this.classes.has(x)};}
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
  querySelectorAll(s){return this.q?.[s]??(s==="button"?this.children:[]);}
  remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}
}
const el=()=>new El();
const ids=Object.fromEntries(["view-self-move","view-self-library","self-library-dialog","self-library-open","self-library-close","self-percent","self-mode-value","self-effect-key","self-own-speed","self-enemy-speed","self-selection","self-result","self-formula","self-status","self-advice","self-result-label","self-own-label","self-enemy-label","self-percent-note","reset-self","support-dialog","move-library-dialog"].map(k=>[k,el()]));
ids["self-own-speed"].value="205";ids["self-enemy-speed"].value="290";ids["self-percent"].value="30";
ids["self-mode-value"].value="threshold";
const modes=["threshold","required"].map(x=>{const b=el();b.dataset.selfMode=x;return b;});
ids["view-self-move"].q={"[data-self-mode]":modes};
const setup=root=>{
  root.q=Object.fromEntries(["search","rarity","trigger","count","results"].map(k=>["[data-sm-"+k+"]",el()]));
  for(const [key,values] of [["rarity",["all",...rarities]],["trigger",Object.keys(triggerLabels)]])for(const v of values){const b=el();b.dataset.value=v;root.q["[data-sm-"+key+"]"].append(b);}
};
const page=ids["view-self-library"],dialog=ids["self-library-dialog"];setup(page);setup(dialog);
const nav=el();
globalThis.document={getElementById:id=>ids[id],createElement:tag=>new El(tag),querySelector:s=>s==="dialog[open]"?[dialog,ids["support-dialog"],ids["move-library-dialog"]].find(x=>x.open):nav};
initSelfMove();
const list=r=>r.q["[data-sm-results]"].children;
const filter=(r,k,v)=>r.q["[data-sm-"+k+"]"].children.find(x=>x.dataset.value===v).click();
const search=(r,v)=>{const e=r.q["[data-sm-search]"];e.value=v;e.dispatchEvent(new Event("input"));};
const set=(id,v)=>{ids[id].value=v;ids[id].dispatchEvent(new Event("input"));};
assert.equal(ids["self-result"].textContent,"292.857");
assert.equal(list(page).length,0);assert.equal(list(dialog).length,0);
page.dispatchEvent(new Event("lutus:view-open"));assert.equal(list(page).length,17);
ids["self-library-open"].click();assert.equal(list(dialog).length,5);ids["self-library-close"].click();
assert.match(page.q["[data-sm-count]"].textContent,/13 thức thần · 17 hiệu ứng/);
const portrait=list(page)[0].children[0];portrait.children[1].dispatchEvent(new Event("load"));assert.ok(portrait.children[0].hidden);
portrait.children[1].dispatchEvent(new Event("error"));assert.equal(portrait.children[0].hidden,false);
set("self-own-speed","210");ids["self-library-open"].click();assert.equal(dialog.open,true);list(dialog)[0].click();
assert.equal(dialog.open,false);assert.equal(ids["self-own-speed"].value,"210");assert.equal(ids["self-result"].textContent,"300");assert.match(ids["self-selection"].textContent,/Yêu Đao Cơ UR/);
modes[1].click();assert.equal(ids["self-result"].textContent,"203");assert.match(ids["self-advice"].textContent,/203.1/);assert.equal(ids["self-own-label"].hidden,true);
set("self-enemy-speed","300");assert.equal(ids["self-result"].textContent,"210");
ids["self-library-open"].click();search(dialog,"thien co");list(dialog)[0].click();assert.equal(ids["self-enemy-speed"].value,"300");assert.equal(ids["self-result"].textContent,"270");
filter(page,"rarity","SP");search(page,"son phong");assert.equal(list(page).length,3);
filter(page,"trigger","reaction");assert.equal(list(page).length,2);
list(page)[1].children.at(-1).click();assert.equal(ids["self-percent"].value,"30");assert.equal(ids["self-percent"].max,"90");assert.equal(ids["self-percent"].readOnly,false);assert.equal(ids["self-result"].textContent,"—");
set("self-percent","75");assert.match(ids["self-status"].textContent,/không áp dụng/);
set("self-percent","91");assert.match(ids["self-status"].textContent,/khoảng/);
ids["self-selection"].children.at(-1).click();assert.equal(ids["self-selection"].hidden,true);
set("self-percent","100");assert.equal(ids["self-result"].textContent,"0");
modes[0].click();assert.equal(ids["self-result"].textContent,"Đầy thanh");
ids["reset-self"].click();assert.equal(ids["self-result"].textContent,"292.857");assert.equal(ids["self-own-speed"].value,"205");
set("self-own-speed","-1");assert.equal(ids["self-result"].textContent,"—");
ids["self-library-open"].click();ids["self-library-close"].click();assert.equal(dialog.open,false);
ids["self-library-open"].click();dialog.dispatchEvent(new Event("cancel"));assert.equal(dialog.open,false);
ids["self-library-open"].click();dialog.dispatchEvent(new Event("click"));assert.equal(dialog.open,false);
ids["support-dialog"].open=true;ids["self-library-open"].click();assert.equal(dialog.open,false);
console.log("Self Move Bar: 13 units / 17 effects, formulas, strict thresholds, range/trigger validation, image fallback, modes, filters, selection, reset, modal passed");
