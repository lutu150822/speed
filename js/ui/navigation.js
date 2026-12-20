const titles = {
  overview: "Tổng quan",
  pullpush: "Kéo / Đẩy tốc",
  "self-move": "Tính tốc tự nhảy",
  team: "Tính tốc đội hình",
  nekogawa: "Tính tốc Miêu Xuyên",
  menreiki: "Tính Tốc Diện",
  kuzuha: "Tính Tốc Cát Diệp",
  "move-library": "Thư viện kéo/đẩy tốc",
  "self-library": "Thư viện tự nhảy tốc"
};
export function initNavigation() {
  const show = (name) => {
    document.querySelectorAll(".view").forEach(view => view.classList.toggle("active", view.id === `view-${name}`));
    document.querySelectorAll(".nav-item").forEach(item => {const active=item.dataset.view===name;item.classList.toggle("active",active);if(active)item.setAttribute("aria-current","page");else item.removeAttribute("aria-current");});
    document.getElementById("page-title").textContent = titles[name] || titles.overview;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  document.querySelector(".nav-item.active")?.setAttribute("aria-current","page");
  document.querySelector(".brand")?.addEventListener("click",e=>{e.preventDefault();show("overview");});
  document.querySelectorAll("[data-view]").forEach(button => button.addEventListener("click", () => show(button.dataset.view)));
  document.querySelectorAll("[data-go]").forEach(button => button.addEventListener("click", () => show(button.dataset.go)));
}
