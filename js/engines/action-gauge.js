// Mô hình cộng/trừ thanh dùng để kiểm tra giao diện.
// Không dùng làm quy tắc tổng quát cho kỹ năng Onmyoji khi chưa xác minh.
export function calculateGaugeModel({ current, amount, type }) {
  if (![current, amount].every(Number.isFinite) ||
      current < 0 || current > 100 || amount < 0 || amount > 100) {
    return { valid: false };
  }
  const raw = type === "pull" ? current + amount : current - amount;
  const value = Math.min(100, Math.max(0, raw));
  return {
    valid: true,
    value: Number(value.toFixed(2)),
    explanation: `${current}% ${type === "pull" ? "+" : "−"} ${amount}% = ${Number(raw.toFixed(2))}%; giới hạn hiển thị 0–100%.`
  };
}
