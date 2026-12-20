// Dữ liệu khởi tạo do người dùng cung cấp. Chỉnh sửa tại đây để tab và cửa sổ chọn nhanh cùng cập nhật.
// image: đường dẫn tương đối từ index.html, ví dụ "assets/library/kamaitachi.webp".
export const moveBarLibrary = [
  {id:"void-menreiki",rarity:"SP",nameVi:"Diện Linh Khí SP",nameEn:"Void Menreiki",effectType:"pull",effectValue:25,target:"all_allies",image:"assets/library/void-menreiki.webp",description:"Kéo 25% thanh hành động toàn đội.",condition:""},
  {id:"demoniac-shuten-doji",rarity:"SP",nameVi:"Tửu Thôn Đồng Tử SP",nameEn:"Demoniac Shuten Doji",effectType:"push",effectValue:40,target:"all_enemies",image:"assets/library/demoniac-shuten-doji.webp",description:"Đẩy lùi 40% thanh hành động toàn thể địch.",condition:""},
  {id:"menreiki",rarity:"SSR",nameVi:"Diện Linh Khí",nameEn:"Menreiki",effectType:"pull",effectValue:30,target:"good_mask_allies",image:"assets/characters/menreiki.webp",description:"Kéo 30% thanh hành động đồng minh đủ điều kiện.",condition:"Chỉ đồng minh có mặt nạ thiện."},
  {id:"sakuya",rarity:"SSR",nameVi:"Sakuya",nameEn:"Sakuya",effectType:"pull",effectValue:20,target:"skill_dependent",image:"assets/library/sakuya.webp",description:"Kéo 20% thanh hành động theo kỹ năng.",condition:"Kiểm tra mục tiêu và điều kiện kỹ năng trong game."},
  {id:"kuzunoha",rarity:"SSR",nameVi:"Cát Diệp",nameEn:"Kuzunoha",effectType:"pull",effectValue:40,target:"single_ally",image:"assets/characters/kuzunoha.webp",description:"Kéo 40% thanh hành động một đồng minh.",condition:"Chỉ một đồng minh được chỉ định."},
  {id:"kamaitachi",rarity:"SR",nameVi:"Liêm Dứu",nameEn:"Kamaitachi",effectType:"pull",effectValue:30,target:"all_allies",image:"assets/library/kamaitachi.webp",description:"Kéo 30% thanh hành động toàn đội.",condition:""},
  {id:"kujira",rarity:"SR",nameVi:"Cửu Thứ Lương",nameEn:"Kujira",effectType:"pull",effectValue:30,target:"all_allies",image:"assets/library/kujira.webp",description:"Kéo 30% thanh hành động toàn đội.",condition:""},
  {id:"yamausagi",rarity:"R",nameVi:"Sơn Thố",nameEn:"Yamausagi",effectType:"pull",effectValue:30,target:"all_allies",image:"assets/library/yamausagi.webp",description:"Kéo 30% thanh hành động toàn đội.",condition:""},
  {id:"kamikui",rarity:"R",nameVi:"Thực Phát Quỷ",nameEn:"Kamikui",effectType:"push",effectValue:30,target:"all_enemies",image:"assets/library/kamikui.webp",description:"Đẩy lùi 30% thanh hành động toàn thể địch.",condition:""}
];

export const targetLabels = {
  all_allies:"Toàn đội",
  all_enemies:"Toàn thể địch",
  good_mask_allies:"Đồng minh có mặt nạ thiện",
  skill_dependent:"Theo kỹ năng",
  single_ally:"Đơn mục tiêu"
};
export function normalizeSearch(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[đĐ]/g,"d").toLowerCase().trim().replace(/\s+/g," ");
}
export function filterMoveBarLibrary({query="",rarity="all",effect="all"}={}) {
  const words=normalizeSearch(query).split(" ").filter(Boolean);
  return moveBarLibrary.filter(item=>(rarity==="all"||item.rarity===rarity)&&(effect==="all"||item.effectType===effect)&&words.every(word=>normalizeSearch(item.nameVi+" "+item.nameEn).includes(word)));
}
export function targetLabel(item) {return targetLabels[item.target] || item.target;}
export function selectedScope(item) {
  if(item.target==="single_ally")return "Chỉ áp dụng kết quả cho đồng minh được chỉ định, không phải toàn đội.";
  if(item.target==="good_mask_allies")return "Chỉ áp dụng cho đồng minh có mặt nạ thiện; không mặc định áp dụng toàn đội.";
  if(item.target==="skill_dependent")return "Chỉ áp dụng cho mục tiêu đủ điều kiện kỹ năng. Hãy đối chiếu trong game.";
  if(item.effectType==="push")return "Kết quả giả định địch đang xét chịu hiệu ứng đẩy lùi.";
  return "Kết quả giả định đồng minh đang xét nhận hiệu ứng kéo.";
}
