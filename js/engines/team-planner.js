import { calculateThreshold, afterEffect, compareTime } from "./turn-threshold.js";
export function updateTeamPlanner({ team, enemySpeed, pullPercent, pushPercent }) {
  const validTeam = Array.isArray(team) && team.length === 5 &&
    team.every(member => Number.isFinite(member.speed) && member.speed > 0);
  if (!validTeam) return {valid:false,reason:"input"};
  if (team.slice(1).some(member=>member.speed>=team[0].speed)) return {valid:false,reason:"opener"};
  const r=calculateThreshold({allySpeed:team[0].speed,enemySpeed,pullPercent,pushPercent});
  if (!r.valid) return r;
  return {...r,team,enemySpeed,pullPercent,pushPercent,factor:(1-r.pull)/(1+r.effectivePush)};
}

// Thứ tự dự kiến trong lượt mở đầu: tính vị trí và thời gian còn lại sau hiệu ứng.
// Các đơn vị có cùng thời điểm được gắn chung hạng; không giả định thứ tự phân xử trong game.
export function buildTeamActionOrder(result) {
  if (!result.valid) return [];
  const opener = {...result.team[0], kind:"ally", before:1, after:1, time:0, opener:true, rank:1, tied:false};
  const following = [
    ...result.team.slice(1).map(member => ({
      ...member, kind:"ally", ...afterEffect(member.speed, opener.speed, result.pull)
    })),
    {name:"Địch tham chiếu", speed:result.enemySpeed, kind:"enemy",
      before:result.enemyBefore, after:result.enemyAfter, time:result.enemyTime}
  ].sort((a,b) => compareTime(a.time,b.time));
  for(let i=0;i<following.length;) {
    let end=i+1;
    while(end<following.length && compareTime(following[i].time,following[end].time)===0) end++;
    for(let j=i;j<end;j++) {
      following[j].rank=i+2;
      following[j].tied=end-i>1;
    }
    i=end;
  }
  return [opener,...following];
}
