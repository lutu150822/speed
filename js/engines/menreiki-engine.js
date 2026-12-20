// Model Beta: use exact decimal fractions for strict comparison, then round
// only for presentation. H = Kohaku + 60; M = Menreiki; B = 60.
function decimal(raw) {
  const text = String(raw ?? "").trim().replace(",", ".");
  if (text.length > 24 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return null;
  const [whole, fraction = ""] = text.split(".");
  const n = BigInt((whole || "0") + fraction);
  return n > 0n ? {n, d:10n ** BigInt(fraction.length)} : null;
}
function format3(n,d) {
  const sign=n<0n?"−":"";
  const a=n<0n?-n:n;
  const milli=(2n*a*1000n+d)/(2n*d);
  return sign+(milli/1000n)+","+(milli%1000n).toString().padStart(3,"0");
}
const compare=(a,b)=>a>b?1:a<b?-1:0;
export function calculateMenreiki(kohaku,menreiki) {
  const k=decimal(kohaku), m=decimal(menreiki);
  if(!k||!m)return {valid:false};
  const h=k.n+60n*k.d;
  const mask=m.n+60n*m.d;
  const n=h*mask, d=m.d*(h+60n*k.d);
  const advantageN=n*m.d-m.n*d, advantageD=d*m.d;
  const enmaN=n-284n*d;
  const compareEnma=compare(n,284n*d);
  const kohakuOpens=compare(h,284n*k.d)>0 && compare(h*m.d,m.n*k.d)>0;
  const maxExceedsOpener=compare(n*k.d,h*d)>=0;
  const toNumber=(a,b)=>Number(a)/Number(b);
  return {
    valid:true, compareEnma,kohakuOpens,maxExceedsOpener,
    values:{kohaku:toNumber(h,k.d),base:toNumber(m.n,m.d),menreiki:toNumber(mask,m.d),threshold:toNumber(n,d),enma:284},
    display:{kohaku:format3(h,k.d),base:format3(m.n,m.d),menreiki:format3(mask,m.d),threshold:format3(n,d),
      advantage:format3(advantageN,advantageD),enmaDifference:format3(enmaN,d),denominator:format3(h+60n*k.d,k.d),enma:"284,000"},
  };
}
