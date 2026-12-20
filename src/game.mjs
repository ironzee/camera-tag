export const CARD = 'IRONZEE_CAMERA_TAG_STATION_01_V1';
const FRESH_MS = 325;
const CLEAR_MS = 650;

function validPolygon(p) {
  return Array.isArray(p) && p.length === 4 && p.every(n =>
    Number.isFinite(n.x) && Number.isFinite(n.y) && n.x >= -.08 && n.x <= 1.08 && n.y >= -.08 && n.y <= 1.08) &&
    Math.abs(p.reduce((a, {x,y}, i) => a + x * p[(i+1)%4].y - y * p[(i+1)%4].x, 0))/2 > .001;
}
export function inside(p, x, y) {
  if (!p || !Number.isFinite(x) || !Number.isFinite(y)) return false;
  let sign = 0;
  for (let i=0;i<p.length;i++) {
    const a=p[i], b=p[(i+1)%p.length], cross=(b.x-a.x)*(y-a.y)-(b.y-a.y)*(x-a.x);
    if (Math.abs(cross)<1e-8) continue;
    if (sign && Math.sign(cross)!==sign) return false;
    sign=Math.sign(cross);
  }
  return Boolean(sign);
}
export function containBox(width,height,videoWidth,videoHeight) {
  if (!(width>0&&height>0&&videoWidth>0&&videoHeight>0)) return null;
  const scale=Math.min(width/videoWidth,height/videoHeight), w=videoWidth*scale,h=videoHeight*scale;
  return {x:(width-w)/2,y:(height-h)/2,w,h};
}
export function createTagGame() {
  let target=null, scored=false, absentSince=null, score=0;
  return {
    observe(decoded, polygon, now) {
      if (decoded===CARD && validPolygon(polygon)) {
        if (absentSince!==null && now-absentSince>=CLEAR_MS) scored=false;
        target={polygon,at:now};absentSince=null;
      } else {
        target=null;absentSince??=now;
      }
    },
    current(now) {return target && now-target.at<=FRESH_MS && now>=target.at ? {polygon:target.polygon,scored} : null;},
    tap(x,y,now) {
      const visible=this.current(now);
      if (!visible || !inside(visible.polygon,x,y)) return 'miss';
      if (scored) return 'already';
      score++;scored=true;return 'point';
    },
    clearView() {target=null;absentSince=null;},
    reset() {score=0;target=null;scored=false;absentSince=null;},
    get score() {return score;}
  };
}
