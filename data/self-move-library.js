// Nguồn duy nhất cho thư viện và bộ chọn. Dữ liệu đã được người dùng duyệt.
export const triggerLabels = {
  all:"Tất cả", enemy_turn_end:"Sau lượt địch", reaction:"Phản ứng theo điều kiện",
  battle_start:"Đầu trận", own_turn:"Sau lượt bản thân"
};
export const rarities = ["UR","SP","SSR","SR","R"];
const effect=(id,triggerType,effectValue,condition,calculatorApplicable=false,maxValue=effectValue)=>({
  id,triggerType,effectValue,minValue:effectValue,maxValue,condition,calculatorApplicable
});
const unit=(id,rarity,nameVi,nameEn,file,effects)=>({id,rarity,nameVi,nameEn,image:"assets/shikigami/"+rarity+"/"+file+".webp",effects});
export const selfMoveLibrary=[
  unit("ur-yoto-hime","UR","Yêu Đao Cơ UR","Yoto Hime","Yoto Hime",[
    effect("bounty","enemy_turn_end",30,"Mục tiêu mang ấn Treo Thưởng kết thúc lượt; giới hạn 1 lần trước lượt bản thân.",true)]),
  unit("ur-otengu","UR","Đại Thiên Cẩu UR","UR Ootengu","UR Otengu",[
    effect("skill2","own_turn",30,"Chủ động sử dụng kỹ năng 2.")]),
  unit("sp-onikiri","SP","Quỷ Thiết SP","Onikiri Reforged","Onikiri Reforged",[
    effect("enemy-end","enemy_turn_end",10,"Địch kết thúc lượt, trước lần đầu vào Tâm Kiếm.",true),
    effect("block","reaction",10,"Đỡ thành công đòn đánh thường."),
    effect("mind-sword","own_turn",40,"Chủ động vào Tâm Kiếm hoặc sử dụng kỹ năng 3 khi có Tâm Kiếm.")]),
  unit("sp-enenra","SP","Yên Yên La SP","Nostalgic Enenra","Nostalgic Enenra",[
    effect("smoke","reaction",15,"Tiêu hao trạng thái Sương Khói Vô Hình khi chống đỡ kỹ năng địch.")]),
  unit("sp-yamakaze","SP","Sơn Phong SP","Valiant Yamakaze","Valiant Yamakaze",[
    effect("start","battle_start",20,"Nhận 20 điểm hành động đầu trận."),
    effect("critical","reaction",10,"Đồng minh chịu sát thương bạo kích từ địch."),
    effect("escape","reaction",30,"Thoát khống chế, tự kéo 30% và bổ sung theo điểm hành động tiêu hao.",false,90)]),
  unit("sp-shishio","SP","Tiểu Lộc Nam SP","Greenwarden Shishio","Greenwarden Shishio",[
    effect("enemy-end","enemy_turn_end",10,"Địch không phải triệu hồi vật kết thúc lượt, khi địch không có Sâm Chi Linh.",true)]),
  unit("sp-arakawa","SP","Hoang Xuyên Chi Chủ SP","Waverider Lord Arakawa","Waverider Lord Arakawa",[
    effect("damage","reaction",50,"Đồng minh chịu một lần sát thương vượt 30% máu tối đa.")]),
  unit("sp-enma","SP","Diêm Ma SP","Yamalord Enma","Yamalord Enma",[
    effect("book","reaction",30,"Kích hoạt cơ chế Sổ Luân Hồi khi bản thân đang bị khống chế.")]),
  unit("ssr-tsukuyomi","SSR","Nguyệt Độc","Tsukuyomi","Tsukuyomi",[
    effect("enemy-end","enemy_turn_end",10,"Địch không phải triệu hồi vật kết thúc lượt, trước lần đầu triệu hồi Nguyệt Giả.",true)]),
  unit("ssr-senhime","SSR","Thiên Cơ","Senhime","Senhime",[
    effect("enemy-end","enemy_turn_end",10,"Địch không phải triệu hồi vật kết thúc lượt.",true)]),
  unit("ssr-arakawa","SSR","Hoang Xuyên Chi Chủ","Lord Arakawa","Lord Arakawa",[
    effect("pushed","reaction",30,"Có ấn Trục Lưu và bị đẩy thanh hành động, tối đa 2 lần trước lượt bản thân.")]),
  unit("ssr-yamakaze","SSR","Sơn Phong","Yamakaze","Yamakaze",[
    effect("beast","reaction",35,"Nhận Khốn Thú, có thể cộng thêm 25% khi đủ điều kiện.",false,60)]),
  unit("ssr-kagamine","SSR","Kagamine Rin & Len","Kagamine Rin & Len","Kagamine Rin_Len",[
    effect("shield","reaction",20,"Mỗi lần tiêu hao một tầng miễn nhiễm của khiên.")])
];
export const normalizeSelfSearch=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/gi,"d").toLowerCase().trim();
export function filterSelfLibrary({query="",rarity="all",trigger="all"}={}){
  const q=normalizeSelfSearch(query);
  return [...selfMoveLibrary].sort((a,b)=>rarities.indexOf(a.rarity)-rarities.indexOf(b.rarity)).flatMap(unit=>
    (rarity==="all"||unit.rarity===rarity) && normalizeSelfSearch(unit.nameVi+" "+unit.nameEn).includes(q)
      ? unit.effects.filter(effect=>trigger==="all"||effect.triggerType===trigger).map(effect=>({unit,effect,key:unit.id+":"+effect.id})) : []);
}
export const effectLabel=e=>e.minValue===e.maxValue?e.effectValue+"%":e.minValue+"–"+e.maxValue+"%";
