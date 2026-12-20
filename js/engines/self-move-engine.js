// Linear first-round model: only at the enemy's turn, not displayed SPD.
export function calculateSelfMove({mode="threshold",speed,percent,effect=null}){
  if(!["threshold","required"].includes(mode)||!Number.isFinite(speed)||speed<0||!Number.isFinite(percent)||percent<0||percent>100)return {valid:false,reason:"input"};
  if(effect&&(percent<effect.minValue||percent>effect.maxValue))return {valid:false,reason:"range"};
  if(effect&&!effect.calculatorApplicable)return {valid:false,reason:"trigger"};
  const factor=(100-percent)/100;
  if(mode==="threshold"&&percent===100)return {valid:true,full:true,mode,value:null};
  const value=mode==="threshold"?speed/factor:speed*factor;
  if(!Number.isFinite(value))return {valid:false,reason:"input"};
  // Next tenth strictly above the threshold; correct floating-point artifacts near an integer.
  let recommended=null;
  if(mode==="required"){
    const scaled=value*10;
    if(!Number.isSafeInteger(Math.floor(scaled)))return {valid:false,reason:"input"};
    const rounded=Math.round(scaled);
    const base=Math.abs(scaled-rounded)<=Number.EPSILON*Math.max(1,Math.abs(scaled))*4?rounded:Math.floor(scaled);
    recommended=(base+1)/10;
    if(!(recommended>value))return {valid:false,reason:"input"};
  }
  return {valid:true,mode,value,recommended,full:percent===100};
}
