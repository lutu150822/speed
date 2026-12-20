import { calculateThreshold, afterEffect, compareTime } from "../engines/turn-threshold.js";
const $ = id => document.getElementById(id);
const fmt = n => Number(n.toFixed(8)).toString();
const num = id => $(id).value === "" || $(id).validity.badInput ? NaN : Number($(id).value);
export function initPullPush() {
  let mode = "pull";
  function drawBar(name, speed, before, after, isEnemy = false) {
    const row=document.createElement("div"); row.className="pp-bar-row"+(isEnemy?" enemy-unit":"");
    const title=document.createElement("div"); title.className="pp-bar-title";
    title.textContent=name+" · "+fmt(speed)+" tốc";
    row.append(title);
    for (const [label,value,kind] of [["Trước",before,"before"],["Sau",after,"after"]]) {
      const line=document.createElement("div"); line.className="pp-bar-line";
      const text=document.createElement("span"); text.textContent=label;
      const track=document.createElement("div"); track.className="pp-track";
      const fill=document.createElement("div"); fill.className="pp-fill "+kind;
      fill.style.width=Math.max(0,Math.min(100,value*100))+"%"; track.append(fill);
      const number=document.createElement("span"); number.textContent=(value*100).toFixed(2)+"%";
      line.append(text,track,number); row.append(line);
    }
    $("pp-bars").append(row);
  }
  function refresh() {
    const ally = num("pp-ally");
    const autoEnemy = $("pp-enemy").value === "" && !$("pp-enemy").validity.badInput;
    const enemy = autoEnemy ? Number((ally-0.1).toFixed(10)) : num("pp-enemy");
    const percent = num("pp-percent");
    const candidate = num("pp-candidate");
    $("pp-enemy").placeholder=Number.isFinite(ally)&&ally>0.1 ? fmt(ally-0.1)+" (tự động)" : "Phe ta − 0.1";
    $("pp-enemy-note").textContent = autoEnemy ? "Tự động: "+(Number.isFinite(enemy)&&enemy>0?fmt(enemy):"—") : "Sử dụng tốc địch đã nhập";
    const r=calculateThreshold({allySpeed:ally,enemySpeed:enemy,pullPercent:mode==="pull"?percent:0,pushPercent:mode==="push"?percent:0});
    $("pp-bars").replaceChildren();
    $("pp-order").textContent=""; $("pp-warning").textContent=""; $("pp-target").textContent="";
    $("pp-status").className="pp-status";
    if (!r.valid) {
      $("pp-result").textContent="—";
      $("pp-formula").textContent="";
      $("pp-status").textContent=r.reason==="opener"?"Phe ta chưa chắc giành lượt đầu. Không thể giả định dùng kỹ năng trước địch.":"Nhập tốc độ dương và tỷ lệ từ 0 đến 100%.";
      $("pp-status").classList.add("result-uncertain"); return;
    }
    $("pp-result").textContent="> "+fmt(r.minimum);
    // Suggest next strictly greater speed on a 0.01 grid, accounting for FP error near exact hundredths.
    const scaled=r.minimum*100;
    const nearest=Math.round(scaled);
    const floor=Math.abs(scaled-nearest)<1e-9?nearest:Math.floor(scaled);
    $("pp-target").textContent="Nếu nhập tốc đến 2 chữ số thập phân: ≥ "+((floor+1)/100).toFixed(2);
    $("pp-formula").textContent=mode==="pull" ? fmt(enemy)+" × (1 − "+fmt(percent)+"/100) = "+fmt(r.minimum) : fmt(enemy)+" ÷ (1 + "+fmt(r.effectivePush)+") = "+fmt(r.minimum);
    if(mode==="push" && percent/100>r.effectivePush) $("pp-warning").textContent="Địch chạm đáy thanh: đẩy thực tế chỉ "+fmt(r.effectivePush*100)+"%.";
    drawBar("Mở lượt phe ta (đã tới lượt)",ally,1,1);
    if (Number.isFinite(candidate)&&candidate>0&&candidate<ally) {
      const c=afterEffect(candidate,ally,r.pull);
      drawBar("Đồng đội",candidate,c.before,c.after);
      const cmp=compareTime(c.time,r.enemyTime);
      $("pp-status").textContent=cmp<0?"Đồng đội sẽ vượt lượt địch theo mô hình.":cmp>0?"Đồng đội chưa đủ tốc để vượt địch.":"Đồng thời điểm với địch — không bảo đảm vượt lượt.";
      $("pp-status").classList.add(cmp<0?"good":cmp>0?"bad":"result-uncertain");
      $("pp-order").textContent="Thứ tự dự kiến: Mở lượt phe ta → "+(cmp<0?"Đồng đội → Địch":cmp>0?"Địch → Đồng đội":"Đồng đội / Địch (hòa ngưỡng)");
    } else {
      $("pp-status").textContent="Để mô phỏng đồng đội, nhập tốc dương và thấp hơn tốc mở lượt phe ta.";
      $("pp-status").classList.add("result-uncertain");
    }
    drawBar("Địch nhanh nhất",enemy,r.enemyBefore,r.enemyAfter,true);
  }
  document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{
    mode=b.dataset.mode;
    document.querySelectorAll("[data-mode]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b));});
    $("pp-percent-label").firstChild.textContent=mode==="pull"?"Kéo thanh hành động (%)":"Đẩy lùi thanh hành động (%)";
    refresh();
  }));
  document.querySelectorAll("[data-percent]").forEach(b=>b.addEventListener("click",()=>{$("pp-percent").value=b.dataset.percent;refresh()}));
  ["pp-ally","pp-enemy","pp-percent","pp-candidate"].forEach(id=>$(id).addEventListener("input",refresh));
  $("reset-pullpush").addEventListener("click", () => {
    ["pp-ally","pp-enemy","pp-percent","pp-candidate"].forEach(id => $(id).value = "");
    document.querySelector('[data-mode="pull"]').click();
    $("pp-ally").focus();
  });
  refresh();
}
