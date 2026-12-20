import { calculateNekogawa } from "../engines/nekogawa-engine.js";
const $=id=>document.getElementById(id);
const vi = value => value.replace(".", ",");
export function initNekogawa() {
  const input=$("neko-reference");
  const refresh=()=>{
    const result=calculateNekogawa(input.value);
    input.setAttribute("aria-invalid",String(!result.valid && input.value.trim()!==""));
    $("neko-result").textContent=result.valid?"< "+vi(result.threshold):"—";
    $("neko-formula").textContent=result.valid?vi(result.reference)+" × 70% = "+vi(result.threshold):"";
    $("neko-recommended").textContent=result.valid && result.recommended ?
      (result.recommended.low===result.recommended.high?vi(result.recommended.high):vi(result.recommended.low)+" – "+vi(result.recommended.high))+" tốc":"—";
    $("neko-max").textContent=result.valid?
      "Tốc cao nhất dưới ngưỡng: "+(result.maxOneDecimal?vi(result.maxOneDecimal)+" (1 chữ số)":"không có tốc dương với 1 chữ số")+
      (result.maxTwoDecimals?" · "+vi(result.maxTwoDecimals)+" (2 chữ số)":"")+".":"";
    $("neko-status").textContent=!result.valid?"Nhập tốc độ dương hợp lệ để tính kết quả.":
      result.recommended?"":"Ngưỡng quá thấp để đưa ra khoảng gợi ý chừa 0,1 tốc.";
  };
  input.addEventListener("input",refresh);
  $("reset-neko").addEventListener("click",()=>{input.value=""; refresh(); input.focus();});
  refresh();
}
