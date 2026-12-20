// Exact decimal rational arithmetic: the intermediate Vmax is never rounded.
function decimal(raw) {
  const text=String(raw??"").trim().replace(",",".");
  if(text.length>24||!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text))return null;
  const [whole,fraction=""]=text.split(".");
  const n=BigInt((whole||"0")+fraction);
  return n>0n?{n,d:10n**BigInt(fraction.length)}:null;
}
function format(n,d,p=3) {
  const sign=n<0n?"−":"";
  const a=n<0n?-n:n;
  const scale=10n**BigInt(p), rounded=(2n*a*scale+d)/(2n*d);
  return sign+(rounded/scale)+","+String(rounded%scale).padStart(p,"0");
}
export function calculateKuzuha(kohaku,kuzuha) {
  const k=decimal(kohaku), c=decimal(kuzuha);
  const kOK=!!k,cOK=!!c;
  const h=k?k.n+60n*k.d:null, buff=c?c.n+75n*c.d:null;
  const display={kohaku:k?format(h,k.d):"—",kuzuha:c?format(buff,c.d):"—"};
  if(!k||!c)return {valid:false,reason:"input",kOK,cOK,display};
  if(h*c.d<=c.n*k.d)return {valid:false,reason:"opener",kOK,cOK,display};
  const n=h*buff, d=c.d*(h+75n*k.d);
  const minN=3n*n,minD=5n*d;
  // Strictly greater than Vmin: next 0.1 step, including when already an exact tenth.
  const recommendedTenths=(minN*10n)/minD+1n;
  const diff=n-284n*d;
  return {
    valid:true,kOK,cOK,compareEnma:diff>0n?1:diff<0n?-1:0,
    display:{...display,base:format(c.n,c.d),max:format(n,d),min:format(minN,minD),
      recommended:format(recommendedTenths,10n,1),advantage:format(n*c.d-c.n*d,d*c.d),
      enmaDifference:format(diff,d),denominator:format(h+75n*k.d,k.d)}
  };
}
