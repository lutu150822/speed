export function renderShikigami(items, container) {
  container.innerHTML = "";
  if (!Array.isArray(items) || items.length === 0) {
    container.textContent = "Chưa có dữ liệu thức thần.";
    return;
  }
  items.forEach(item => {
    const row = document.createElement("div");
    row.className = "shiki-row";
    const info = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.name;
    const detail = document.createElement("small");
    detail.textContent = item.note;
    const status = document.createElement("span");
    status.className = "shiki-status";
    status.textContent = item.status;
    info.append(name, detail);
    row.append(info, status);
    container.append(row);
  });
}
