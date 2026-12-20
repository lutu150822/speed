// Điểm mở rộng cho quy tắc kỹ năng riêng.
// Mỗi mechanic cần có trigger, target, operation, parameters và nguồn kiểm chứng.
export function applyShikigamiMechanic(state, mechanic) {
  if (!mechanic || !mechanic.operation) {
    throw new Error("Mechanic chưa được định nghĩa đầy đủ.");
  }
  // Chưa tự áp dụng công thức chưa xác minh.
  return {
    state,
    status: "unverified",
    message: "Cần bổ sung và kiểm chứng quy tắc kỹ năng trước khi tính."
  };
}
