// Device-local preferences only. Calculation engines and reset behavior are untouched.
const KEY = "lutus-v35-state";
const $ = id => document.getElementById(id);
const fields = () => Array.from(document.querySelectorAll(".view input[id]"));
export function readStoredState(storage) {
  try {
    const value = JSON.parse(storage.getItem(KEY) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch { return {}; }
}
function storageOrNull() { try { return window.localStorage; } catch { return null; } }
export function restoreState() {
  const state = readStoredState(storageOrNull());
  for (const input of fields()) {
    if (typeof state.values?.[input.id] === "string") input.value = state.values[input.id].slice(0, 512);
  }
  return state;
}
const text = id => $(id)?.textContent.trim() || "";
const line = (label,id) => {const v=text(id);return v && v!=="—" ? label+": "+v : "";};
const resultSpecs = {
  "self-move":{title:"Tính tốc tự nhảy",primary:"self-result",rows:[["Ngưỡng","self-result"],["Khuyến nghị","self-advice"],["Công thức","self-formula"],["Kết luận","self-status"]]},
  pullpush:{title:"Kéo / Đẩy tốc",primary:"pp-result",rows:[["Ngưỡng tốc","pp-result"],["Khuyến nghị","pp-target"],["Công thức","pp-formula"],["Kết luận","pp-status"],["Cảnh báo","pp-warning"],["Thứ tự","pp-order"]]},
  team:{title:"Tính tốc đội hình",primary:"team-min-speed",rows:[["Ngưỡng tốc","team-min-speed"],["Tham chiếu","team-threshold-detail"],["Công thức","team-formula"],["Thứ tự","team-order-note"]]},
  nekogawa:{title:"Tính tốc Miêu Xuyên",primary:"neko-result",rows:[["Ngưỡng tốc","neko-result"],["Khoảng gợi ý","neko-recommended"],["Chi tiết","neko-max"],["Lưu ý","neko-status"]]},
  menreiki:{title:"Tính tốc Diện",primary:"dien-threshold",rows:[["Ngưỡng đối thủ","dien-threshold"],["Kohaku sau nội tại","dien-real-kohaku"],["Diện sau mặt nạ","dien-real-menreiki"],["Lợi thế tương đương","dien-advantage"],["Kết luận","dien-verdict"],["Lưu ý","dien-opener"]]},
  kuzuha:{title:"Tính tốc Cát Diệp",primary:"cat-max",rows:[["Ngưỡng vượt địch","cat-max"],["Ngưỡng đồng minh","cat-min"],["Khuyến nghị","cat-recommended"],["Kohaku sau nội tại","cat-real-kohaku"],["Cát Diệp sau buff","cat-real-kuzuha"],["Kết luận","cat-verdict"],["Lưu ý","cat-chain-warning"]]}
};
export function resultText(key) {
  const spec=resultSpecs[key];
  if (!spec || !text(spec.primary) || text(spec.primary)==="—") return "";
  const rows=spec.rows.map(([label,id])=>line(label,id)).filter(Boolean);
  if (key==="team") for (const el of document.querySelectorAll("#team-member-results .member-result")) rows.push(Array.from(el.children).map(x=>x.textContent.trim()).join(": "));
  if (key==="menreiki" || key==="kuzuha") rows.push("Kết quả theo mô hình thanh hành động tuyến tính; cần đối chiếu trong game.");
  return ["LUTUS · "+spec.title,...rows].join("\n");
}
async function copyText(value){
  try {if (navigator.clipboard?.writeText) {await navigator.clipboard.writeText(value);return true;}} catch {}
  const el=document.createElement("textarea"); el.value=value;el.setAttribute("readonly","");el.className="clipboard-fallback";document.body.append(el);
  const previous=document.activeElement;el.select();
  let ok=false;try{ok=document.execCommand("copy");}catch{}finally{el.remove();previous?.focus();}
  return ok;
}
export function initEnhancements(state={}) {
  const feedback=$("app-feedback");
  const storage=storageOrNull();let timer;
  const persist=()=>{
    try{storage?.setItem(KEY,JSON.stringify({values:Object.fromEntries(fields().map(input=>[input.id,input.value])),mode:document.querySelector("[data-mode].active")?.dataset.mode}));}catch{}
  };
  const notify=message=>{
    feedback.textContent=message;feedback.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{feedback.hidden=true;},2600);
  };
  const visibility=()=>document.body.classList.toggle("page-hidden",document.hidden);
  document.addEventListener("visibilitychange",visibility);
  visibility();
  if (state.mode==="push")document.querySelector('[data-mode="push"]')?.click();
  document.addEventListener("input",e=>{if(e.target.matches(".view input[id]"))persist();});
  document.addEventListener("click",e=>{if(e.target.closest(".reset-btn,[data-mode],[data-percent],#use-near-fastest"))persist();});
  document.querySelectorAll("[data-copy]").forEach(button=>button.addEventListener("click",async()=>{
    const value=resultText(button.dataset.copy);
    if(!value){notify("Chưa có kết quả hợp lệ để sao chép.");return;}
    if(await copyText(value))notify("Đã sao chép kết quả.");else{window.prompt("Sao chép kết quả bằng Ctrl+C:",value);}
  }));
}
