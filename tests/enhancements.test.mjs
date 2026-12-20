import assert from "node:assert/strict";
import { readStoredState, restoreState, resultText, initEnhancements } from "../js/ui/enhancements.js";
const saved={values:{"base-speed":"250","pp-enemy":""},mode:"push",collapsed:true,leaves:false};
const storage={getItem:()=>JSON.stringify(saved)};
assert.deepEqual(readStoredState(storage),saved);
assert.deepEqual(readStoredState({getItem:()=>"invalid"}),{});
assert.deepEqual(readStoredState({getItem:()=>"[1]"}),{});
assert.deepEqual(readStoredState(null),{});
const inputs=[{id:"base-speed",value:"120"},{id:"pp-enemy",value:"279.9"},{id:"flat-speed",value:"0"}];
const elements={"cat-max":{textContent:"284,354 SPD"},"cat-min":{textContent:"170,613 SPD"},"cat-recommended":{textContent:"Từ 170,7 SPD"},"cat-verdict":{textContent:"Có thể vượt Enma 284 tốc."},"pp-result":{textContent:"> 195.93"},"pp-status":{textContent:"Mô hình tham khảo."},"speed-result":{textContent:"—"}};
globalThis.window={localStorage:storage};
globalThis.document={querySelectorAll:s=>s===".view input[id]"?inputs:[],getElementById:id=>elements[id]};
assert.deepEqual(restoreState(),saved);
assert.equal(inputs[0].value,"250");assert.equal(inputs[1].value,"");assert.equal(inputs[2].value,"0");
assert.match(resultText("kuzuha"),/284,354 SPD/);assert.match(resultText("kuzuha"),/170,613 SPD/);assert.match(resultText("kuzuha"),/cần đối chiếu trong game/);
assert.match(resultText("pullpush"),/> 195\.93/);assert.equal(resultText("speed"),"");assert.equal(resultText("unknown"),"");
console.log("14 kiểm thử lưu dữ liệu và sao chép đạt");

// Old saved UI options must not disable the default effects or shrink the menu.
const toggles=[],listeners={};let modeClicks=0;
globalThis.document={
  hidden:false,
  body:{classList:{toggle:(name,on)=>toggles.push([name,on])}},
  getElementById:id=>{assert.equal(id,"app-feedback");return {hidden:true};},
  querySelector:()=>({click:()=>modeClicks++}),
  querySelectorAll:()=>[],
  addEventListener:(name,fn)=>listeners[name]=fn
};
initEnhancements(saved);
assert.deepEqual(toggles,[["page-hidden",false]]);
assert.equal(modeClicks,1);
globalThis.document.hidden=true;listeners.visibilitychange();
assert.deepEqual(toggles.at(-1),["page-hidden",true]);
assert.ok(listeners.input&&listeners.click);
console.log("4 kiểm thử tương thích dữ liệu cũ và giao diện tinh giản đạt");
