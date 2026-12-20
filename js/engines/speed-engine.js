// Engine này tính giá trị hiển thị theo mô hình đầu vào hiện tại.
// Chưa khẳng định đây là thứ tự áp dụng chỉ số chính thức trong mọi tình huống game.
export function calculateDisplayedSpeed({ base, flat, buffPercent }) {
  if (![base, flat, buffPercent].every(Number.isFinite) || base < 0) {
    return { valid: false };
  }
  const value = (base + flat) * (1 + buffPercent / 100);
  return {
    valid: true,
    value: Number(value.toFixed(4)),
    rawValue: value,
    explanation: `(${base} + ${flat}) × (1 + ${buffPercent} / 100) = ${Number(value.toFixed(4))}`
  };
}
