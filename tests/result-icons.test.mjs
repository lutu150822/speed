import assert from 'node:assert/strict';
import {initMenreiki} from '../js/ui/menreiki-view.js';
import {initKuzuha} from '../js/ui/kuzuha-view.js';
class Node {
 constructor(){this.value='';this.style={};this.events={};this.classes=new Set();this.classList={add:(...xs)=>xs.forEach(x=>this.classes.add(x)),contains:x=>this.classes.has(x)};this.textContent='';}
 set className(x){this.classes=new Set(x.split(' '));}
 setAttribute(){}
 replaceChildren(...items){this.textContent=items.map(x=>typeof x==='string'?x:x.textContent).join('');}
 addEventListener(k,f){this.events[k]=f;}
 focus(){}
}
const nodes=new Map();
const get=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id)};
globalThis.document={getElementById:get,querySelectorAll:()=>[],createElement:()=>new Node(),createTextNode:x=>x};
const input=(id,value)=>{get(id).value=String(value);get(id).events.input()};
const assertClass=(id,expected)=>{for(const x of ['dien-win','dien-loss','result-uncertain'])assert.equal(get(id).classes.has(x),x===expected,id+' '+x)};
get('dien-kohaku').value='260';get('dien-menreiki').value='280';initMenreiki();
assertClass('dien-verdict','dien-win');
input('dien-menreiki','255');assertClass('dien-verdict','dien-loss');
input('dien-menreiki','277.25');assertClass('dien-verdict','result-uncertain');
input('dien-menreiki','');assertClass('dien-verdict','result-uncertain');
input('dien-menreiki','280');input('dien-kohaku','220');assertClass('dien-verdict','result-uncertain');
get('cat-kohaku').value='260';get('cat-kuzuha').value='276';initKuzuha();
assertClass('cat-verdict','dien-win');
input('cat-kohaku','240');input('cat-kuzuha','280');assertClass('cat-verdict','result-uncertain');
input('cat-kuzuha','279');assertClass('cat-verdict','dien-loss');
input('cat-kuzuha','321');assertClass('cat-verdict','result-uncertain');
input('cat-kuzuha','');assertClass('cat-verdict','result-uncertain');
console.log('Diện/Cát Diệp: pass, fail, tie, invalid and opener states passed');
