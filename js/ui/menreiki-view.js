import { calculateMenreiki } from "../engines/menreiki-engine.js";
const $=id=>document.getElementById(id);
const signed=value=>value.startsWith("−")||value==="0,000"?value:"+"+value;
export function initMenreiki() {
  const k=$("dien-kohaku"), m=$("dien-menreiki"), verdict=$("dien-verdict");
  const chartKeys=["kohaku","base","threshold","enma"];
  const render=()=>{
    const r=calculateMenreiki(k.value,m.value);
    k.setAttribute("aria-invalid",String(!calculateMenreiki(k.value,"1").valid));
    m.setAttribute("aria-invalid",String(!calculateMenreiki("1",m.value).valid));
    const set=(id,value)=>$(id).textContent=value;
    verdict.className="dien-verdict";
    $("dien-bar-threshold").className="dien-fill threshold";
    if (!r.valid) {
      ["dien-threshold","dien-real-kohaku","dien-real-menreiki","dien-advantage","dien-enma-difference"].forEach(id=>set(id,"—"));
      ["dien-formula","dien-precision","dien-opener"].forEach(id=>set(id,""));
      verdict.classList.add("result-uncertain");
      verdict.textContent="Nhập hai tốc độ dương hợp lệ.";
      chartKeys.forEach(key=>{set("dien-chart-"+key,key==="enma"?"284,000":"—");$("dien-bar-"+key).style.width="0%";});
      set("dien-scale-end","—");return;
    }
    const x=r.display;
    set("dien-threshold","< "+x.threshold);
    set("dien-formula",x.kohaku+" × "+x.menreiki+" ÷ "+x.denominator+" ≈ "+x.threshold);
    set("dien-real-kohaku",x.kohaku);
    set("dien-real-menreiki",x.menreiki);
    set("dien-advantage",signed(x.advantage));
    set("dien-enma-difference",signed(x.enmaDifference));
    const passes=r.compareEnma>0 && r.kohakuOpens;
    verdict.classList.add(passes?"dien-win":!r.kohakuOpens||r.compareEnma===0?"result-uncertain":"dien-loss");
    $("dien-bar-threshold").classList.add(passes?"dien-win":"dien-loss");
    verdict.textContent=!r.kohakuOpens?"Chưa bảo đảm vượt Enma: Kohaku không đủ điều kiện mở lượt trước Enma và Diện (chưa mặt nạ).":r.compareEnma>0?"Theo mô hình tính, Diện Linh Khí có thể vượt Enma 284 tốc.":r.compareEnma===0?"Bằng ngưỡng Enma 284 tốc — không bảo đảm vượt.":"Không vượt Enma 284 tốc theo mô hình tính.";
    set("dien-precision","Hiển thị làm tròn 3 chữ số thập phân; so sánh sử dụng ngưỡng chưa làm tròn.");
    set("dien-opener",r.maxExceedsOpener?"Lưu ý: V(max) ≥ tốc Kohaku. Không suy diễn rằng Diện vượt được đối thủ hành động trước Kohaku.":"");
    const max=Math.max(...chartKeys.map(key=>r.values[key]));
    const scale=Math.ceil(max/50)*50;
    chartKeys.forEach(key=>{set("dien-chart-"+key,x[key]);$("dien-bar-"+key).style.width=(r.values[key]/scale*100)+"%";});
    set("dien-scale-end",scale.toLocaleString("vi-VN")+" tốc");
  };
  [k,m].forEach(input=>input.addEventListener("input",render));
  $("reset-dien").addEventListener("click",()=>{k.value="260";m.value="280";render();k.focus();});
  document.querySelectorAll("#view-menreiki .dien-portrait img").forEach(img=>{
    const hide=()=>img.hidden=true;
    img.addEventListener("error",hide);
    if(img.complete&&!img.naturalWidth)hide();
  });
  render();
}
