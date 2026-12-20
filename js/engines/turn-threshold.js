// Linear full-bar model: all start at 0; opener reaches 100% first.
// No interrupts, passives, extra turns or game-specific overflow rules.
export function calculateThreshold({ allySpeed, enemySpeed, pullPercent=0, pushPercent=0 }) {
  if (![allySpeed, enemySpeed, pullPercent, pushPercent].every(Number.isFinite) ||
      allySpeed <= 0 || enemySpeed <= 0 || pullPercent < 0 || pullPercent > 100 ||
      pushPercent < 0 || pushPercent > 100) return {valid:false, reason:"input"};
  if (allySpeed <= enemySpeed) return {valid:false, reason:"opener"};
  const enemyBefore = enemySpeed / allySpeed;
  const pull = pullPercent / 100;
  const effectivePush = Math.min(pushPercent / 100, enemyBefore);
  const enemyAfter = enemyBefore - effectivePush;
  const enemyTime = (1-enemyAfter)/enemySpeed;
  const minimum = enemySpeed * (1-pull) / (1+effectivePush);
  return {valid:true, minimum, enemyBefore, enemyAfter, enemyTime, pull, effectivePush};
}
export function afterEffect(speed, openerSpeed, pull) {
  if (!Number.isFinite(speed) || speed <= 0) return null;
  const before = speed / openerSpeed;
  const after = Math.min(1, before + pull);
  return {before, after, time:(1-after)/speed};
}
export function compareTime(a,b) {
  const diff = a-b;
  return Math.abs(diff) <= 1e-12 * Math.max(1,Math.abs(a),Math.abs(b)) ? 0 : Math.sign(diff);
}
