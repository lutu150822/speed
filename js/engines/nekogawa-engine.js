// Mô hình ngưỡng 70% theo mô tả người dùng. Dùng số nguyên thập phân
// để không làm tròn ngưỡng và không khuyến nghị giá trị bằng ngưỡng.
function decimalText(scaled, places) {
  if (places === 0) return scaled.toString();
  const digits = scaled.toString().padStart(places + 1, "0");
  const whole = digits.slice(0, -places);
  const tail = digits.slice(-places).replace(/0+$/, "");
  return tail ? whole + "." + tail : whole;
}
export function calculateNekogawa(rawSpeed) {
  const speed = String(rawSpeed ?? "").trim().replace(",", ".");
  if (speed.length > 32 || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(speed)) return {valid:false};
  const [whole, fractional = ""] = speed.split(".");
  const n = BigInt((whole || "0") + fractional);
  if (n <= 0n) return {valid:false};
  const places = fractional.length + 1;
  const numerator = n * 7n;
  const denominator = 10n ** BigInt(places);
  // Giá trị cao nhất trên lưới 0,1 hoặc 0,01 thỏa mãn bất đẳng thức nghiêm ngặt.
  const topTenths = (numerator * 10n - 1n) / denominator;
  const topHundredths = (numerator * 100n - 1n) / denominator;
  // Gợi ý thận trọng: chừa thêm 0,1 so với giá trị 1 chữ số cao nhất.
  const cautious = topTenths - 1n;
  const low = cautious / 10n * 10n;
  const recommended = cautious > 0n ? {
    low:decimalText(low > 0n ? low : 1n,1),
    high:decimalText(cautious,1)
  } : null;
  return {
    valid:true,
    reference:decimalText(n,places-1),
    threshold:decimalText(numerator,places),
    maxOneDecimal:topTenths>0n?decimalText(topTenths,1):null,
    maxTwoDecimals:topHundredths>0n?decimalText(topHundredths,2):null,
    recommended
  };
}
