import {calculateKuzuha} from "../engines/kuzuha-engine.js";
const $=id=>document.getElementById(id);
const signed=v=>v.startsWith("−")||v==="0,000"?v:"+"+v;
export function initKuzuha(){
 const k=$("cat-kohaku"),c=$("cat-kuzuha"),verdict=$("cat-verdict");
 const set=(id,value)=>{
   const node=$(id);
   if((id==="cat-max"||id==="cat-min")&&value.endsWith(" SPD")){
     const unit=document.createElement("span");
     unit.className="result-unit";unit.textContent=" SPD";
     node.replaceChildren(document.createTextNode(value.slice(0,-4)),unit);
   }else node.textContent=value;
 };
 const render=()=>{
   const r=calculateKuzuha(k.value,c.value), x=r.display;
   k.setAttribute("aria-invalid",String(!r.kOK));c.setAttribute("aria-invalid",String(!r.cOK));
   set("cat-real-kohaku",x.kohaku);set("cat-real-kuzuha",x.kuzuha);
   verdict.className="dien-verdict";
   if(!r.valid){
     ["cat-max","cat-min","cat-recommended","cat-advantage","cat-enma-difference","cat-step-k","cat-step-c","cat-step-a"].forEach(id=>set(id,"—"));
     ["cat-max-formula","cat-min-formula","cat-precision"].forEach(id=>set(id,""));
     verdict.classList.add("result-uncertain");
     verdict.textContent=r.reason==="opener"?"Kohaku phải có tốc thực tế cao hơn tốc ban đầu của Cát Diệp. Chưa thể tính chuỗi hành động.":"Vui lòng nhập hai tốc độ dương hợp lệ.";
     set("cat-chain-warning",r.reason==="opener"?"Điều kiện Kohaku mở lượt chưa thỏa mãn.":"Nhập đủ tốc độ để xem chuỗi hành động.");
     return;
   }
   set("cat-max",x.max+" SPD");set("cat-min",x.min+" SPD");
   set("cat-max-formula",x.kohaku+" × "+x.kuzuha+" ÷ "+x.denominator+" ≈ "+x.max);
   set("cat-min-formula","V(max) chưa làm tròn × 0,6 ≈ "+x.min);
   set("cat-recommended","Từ "+x.recommended+" SPD");
   set("cat-advantage",signed(x.advantage));set("cat-enma-difference",signed(x.enmaDifference));
   set("cat-step-k",x.kohaku+" SPD");set("cat-step-c",x.max+" SPD");set("cat-step-a","≥ "+x.recommended+" SPD");
   verdict.classList.add(r.compareEnma>0?"dien-win":r.compareEnma===0?"result-uncertain":"dien-loss");
   verdict.textContent=r.compareEnma>0?"Theo mô hình tính, Cát Diệp có thể vượt Enma 284 tốc.":r.compareEnma===0?"Bằng ngưỡng Enma 284 tốc — không bảo đảm vượt.":"Cát Diệp không vượt Enma 284 tốc theo mô hình tính.";
   set("cat-precision","Kết quả làm tròn 3 chữ số; V(min) và so sánh sử dụng ngưỡng chưa làm tròn.");
   set("cat-chain-warning","");
 };
 [k,c].forEach(el=>el.addEventListener("input",render));
 $("reset-cat").addEventListener("click",()=>{k.value="260";c.value="276";render();k.focus();});
 document.querySelectorAll("#view-kuzuha .dien-portrait img").forEach(img=>{const hide=()=>img.hidden=true;img.addEventListener("error",hide);if(img.complete&&!img.naturalWidth)hide();});
 render();
}
