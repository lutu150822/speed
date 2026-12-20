import { initMoveBarLibrary } from "./ui/move-bar-library-view.js";
import { calculateDisplayedSpeed } from "./engines/speed-engine.js";
import { initPullPush } from "./ui/pull-push-view.js";
import { updateTeamPlanner, buildTeamActionOrder } from "./engines/team-planner.js";
import { afterEffect, compareTime } from "./engines/turn-threshold.js";
import { initKuzuha } from "./ui/kuzuha-view.js";
import { initMenreiki } from "./ui/menreiki-view.js";
import { initNekogawa } from "./ui/nekogawa-view.js";
import { initNavigation } from "./ui/navigation.js";

import { restoreState, initEnhancements } from "./ui/enhancements.js";

import { initLogoMotion } from "./ui/logo-motion.js";

const savedState = restoreState();
initNavigation();

const $ = (id) => document.getElementById(id);
const speedInputs = ["base-speed", "flat-speed", "speed-buff"];
function updateSpeed() {
  const result = calculateDisplayedSpeed({
    base: $("base-speed").value === "" ? NaN : Number($("base-speed").value),
    flat: Number($("flat-speed").value),
    buffPercent: Number($("speed-buff").value)
  });
  $("speed-result").textContent = result.valid ? result.value : "—";
  $("speed-formula").textContent = result.valid
    ? result.explanation
    : "Kiểm tra lại dữ liệu đầu vào.";
}
speedInputs.forEach(id => $(id).addEventListener("input", updateSpeed));
$("reset-speed").addEventListener("click", () => {
  [...speedInputs, "speed-note"].forEach(id => $(id).value = "");
  updateSpeed();
  $("base-speed").focus();
});
updateSpeed();

initPullPush();

initNekogawa();
initMenreiki();
initKuzuha();


// Team Speed Planner: provisional conversion model, explicitly labeled as an estimate.
const teamIds = ["team-speed-0","team-speed-1","team-speed-2","team-speed-3","team-speed-4"];
const teamNameIds = ["team-name-0","team-name-1","team-name-2","team-name-3","team-name-4"];
const teamInputs = [...teamIds, ...teamNameIds, "enemy-speed", "team-pull", "team-push"];
function refreshTeamPlanner() {
  const team = teamIds.map((id, index) => ({
    name: $(teamNameIds[index]).value.trim() || `Thức thần ${index + 1}`,
    speed: $(id).value === "" ? NaN : Number($(id).value),
    slot: index + 1
  }));
  const autoEnemy = Number((team[0].speed - 0.1).toFixed(10));
  $("enemy-speed").placeholder = Number.isFinite(autoEnemy) && autoEnemy > 0 ? `${autoEnemy} (tự động)` : "Phe ta − 0.1";
  const result = updateTeamPlanner({
    team,
    enemySpeed: $("enemy-speed").validity.badInput ? NaN : $("enemy-speed").value === "" ? autoEnemy : Number($("enemy-speed").value),
    pullPercent: $("team-pull").validity.badInput ? NaN : Number($("team-pull").value),
    pushPercent: $("team-push").validity.badInput ? NaN : Number($("team-push").value)
  });
  $("team-min-speed").textContent = result.valid ? "> " + Number(result.minimum.toFixed(8)) : "—";
  $("team-threshold-detail").textContent = result.valid
    ? `Đối thủ ${result.enemySpeed} · hệ số mô hình ${(result.factor * 100).toFixed(2)}%`
    : result.reason==="opener" ? "Thức thần số 1 phải nhanh hơn đồng đội và địch." : "Kiểm tra lại tốc độ và tỷ lệ hiệu ứng (0–100%).";
  $("team-formula").textContent = result.valid
    ? `Mô hình: ${result.enemySpeed} × (1 − ${result.pullPercent}% / 100) ÷ (1 + ${Number((result.effectivePush*100).toFixed(8))}% / 100) = ${result.minimum.toFixed(4)}`
    : "Dữ liệu không hợp lệ.";
  const results = $("team-member-results");
  const bar = $("team-action-bar");
  results.replaceChildren();
  bar.replaceChildren();
  const note = $("team-order-note");
  note.textContent = "";
  if (!result.valid) {
    note.textContent = "Nhập đủ tốc độ hợp lệ để hiển thị thanh hành động.";
    return;
  }
  result.team.slice(1).forEach(member => {
    const row = document.createElement("div");
    row.className = "member-result";
    const label = document.createElement("span");
    label.textContent = member.name;
    const value = document.createElement("strong");
    const cmp = compareTime(afterEffect(member.speed, result.team[0].speed, result.pull).time, result.enemyTime);
    value.className = cmp < 0 ? "" : "below";
    value.textContent = `${member.speed.toFixed(2)} · ${cmp < 0 ? "Vượt địch" : cmp === 0 ? "Bằng ngưỡng" : "Chưa vượt địch"}`;
    row.append(label, value);
    results.append(row);
  });
  const units = buildTeamActionOrder(result);
  note.textContent = "Thứ tự dự kiến: " + units.map((unit, i) =>
    (i === 0 ? "" : unit.rank === units[i-1].rank ? " / " : " → ") + unit.name
  ).join("") + (units.some(unit=>unit.tied) ? " · Cùng hạng: chưa xác định thứ tự phân xử." : "");
  units.forEach(unit => {
    const card = document.createElement("div");
    card.className = `team-turn-row ${unit.kind === "enemy" ? "enemy-unit" : ""}`;
    const rank = document.createElement("span");
    rank.className = "turn-rank";
    rank.textContent = String(unit.rank).padStart(2, "0") + (unit.tied ? "=" : "");
    const info = document.createElement("div");
    info.className = "turn-info";
    const name = document.createElement("strong");
    name.textContent = unit.name;
    const speed = document.createElement("span");
    speed.className = "turn-speed";
    speed.textContent = `${Number(unit.speed).toFixed(2)} tốc · ${unit.opener ? "Mở lượt" : unit.kind === "enemy" ? "Phe địch" : "Phe ta"}`;
    info.append(name,speed);
    const gauge = document.createElement("div");
    gauge.className = "turn-gauges";
    for (const [label,value,kind] of [["Trước",unit.before,"before"],["Sau",unit.after,"after"]]) {
      const line=document.createElement("div"); line.className="pp-bar-line";
      const text=document.createElement("span"); text.textContent=label;
      const track=document.createElement("div"); track.className="pp-track";
      const fill=document.createElement("div"); fill.className="pp-fill "+kind;
      fill.style.width=Math.max(0,Math.min(100,value*100))+"%"; track.append(fill);
      const number=document.createElement("span"); number.textContent=(value*100).toFixed(2)+"%";
      line.append(text,track,number); gauge.append(line);
    }
    card.append(rank, info, gauge); bar.append(card);
  });
}
teamInputs.forEach(id => $(id).addEventListener("input", refreshTeamPlanner));
$("use-near-fastest").addEventListener("click", () => {
  $("enemy-speed").value = "";
  refreshTeamPlanner();
});
$("reset-team").addEventListener("click", () => {
  teamInputs.forEach(id => $(id).value = "");
  refreshTeamPlanner();
  $("team-speed-0").focus();
});
refreshTeamPlanner();

initEnhancements(savedState);
initMoveBarLibrary();
initLogoMotion();
