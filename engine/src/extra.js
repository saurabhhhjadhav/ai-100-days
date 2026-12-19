// DEMO: extra scene styles inspired by the animation-skills plugin (stick-figure, breakdown, graph).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, line, circle, rr, ell } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/ai.js';

const pop = (lt, a, d = 0.25) => (a == null ? 1 : lt > a ? eob(seg(lt, a, a + d)) : 0);
const INK = '#16161A';

// ---------------- stick figure (big white head, thick ink limbs) ----------------
// joints relative to the hip (0,40) / shoulder (0,-58): arms [elbow, hand] for L and R, legs [footL, footR]
const POSES = {
  stand: { L: [[-42, -5], [-52, 45]], R: [[42, -5], [52, 45]], legs: [[-38, 155], [38, 155]] },
  point: { L: [[-42, -5], [-52, 45]], R: [[62, -70], [128, -105]], legs: [[-38, 155], [38, 155]] },
  wave: { L: [[-42, -5], [-52, 45]], R: [[55, -100], [82, -168]], legs: [[-38, 155], [38, 155]] },
  think: { L: [[-42, -5], [-52, 45]], R: [[50, -10], [22, -112]], legs: [[-38, 155], [38, 155]] },
  shock: { L: [[-62, -110], [-50, -178]], R: [[62, -110], [50, -178]], legs: [[-48, 155], [48, 155]] },
  cheer: { L: [[-62, -122], [-84, -186]], R: [[62, -122], [84, -186]], legs: [[-50, 150], [50, 150]] },
  shrug: { L: [[-62, -30], [-90, -60]], R: [[62, -30], [90, -60]], legs: [[-38, 155], [38, 155]] },
  explain: { L: [[-55, -20], [-100, -10]], R: [[55, -20], [100, -10]], legs: [[-38, 155], [38, 155]] },
  fan: { L: [[-42, -5], [-52, 45]], R: [[60, -60], [120, -110]], legs: [[-38, 155], [38, 155]] },
  hold: { L: [[-42, -5], [-52, 45]], R: [[60, -30], [112, -95]], legs: [[-38, 155], [38, 155]] },
  type: { L: [[-30, 0], [30, 12]], R: [[40, -5], [80, 12]], legs: [[-60, 150], [40, 150]] },
};
const mixPose = (a, b, k) => { const m = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  return { L: [m(a.L[0], b.L[0]), m(a.L[1], b.L[1])], R: [m(a.R[0], b.R[0]), m(a.R[1], b.R[1])], legs: [m(a.legs[0], b.legs[0]), m(a.legs[1], b.legs[1])] }; };

/** o: { pose, poseFrom, k (blend), t, lt, look, mouth, head:'human'|'chatbot', label, walk (0..1 leg swing), squash } */
export function stickman(x, y, s, o = {}) {
  const { pose = 'stand', poseFrom = null, k = 1, t = 0, lt = 0, look = 0, mouth = 'smile', head = 'human', label = '', walk = 0, squash = 0 } = o;
  const P = mixPose(POSES[poseFrom || pose] || POSES.stand, POSES[pose] || POSES.stand, poseFrom ? clamp(k) : 1);
  ctx.save(); ctx.translate(x, y);
  ell(0, 160 * s, 95 * s * (1 - squash * 0.3), 16 * s, 'rgba(0,0,0,0.13)');            // ground shadow
  ctx.scale(s * (1 + squash * 0.12), s * (1 - squash * 0.12));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const breathe = Math.sin(lt * 2.4) * 3, bob = walk ? Math.abs(Math.sin(lt * 12)) * -10 : breathe;
  const bs = Math.floor(t * 7.5); let bi = 0;
  const J = (q) => { bi++; return [q[0] + (rnd(bs * 131 + bi * 7) - 0.5) * 3.4, q[1] + (rnd(bs * 197 + bi * 13) - 0.5) * 3.4]; };
  const limb = (pts) => line(pts.map(J), INK, 15);
  const sw = walk ? Math.sin(lt * 12) * 38 : 0;
  limb([[0, 40], [P.legs[0][0] + sw, P.legs[0][1]]]); limb([[0, 40], [P.legs[1][0] - sw, P.legs[1][1]]]);
  limb([[0, -80 + bob], [0, 40]]);
  const sh = [0, -58 + bob], wv = pose === 'wave' ? Math.sin(lt * 10) * 18 : 0, fn = pose === 'fan' ? Math.sin(lt * 10) * 14 : 0;
  limb([sh, [P.L[0][0], P.L[0][1] + bob], [P.L[1][0], P.L[1][1] + bob]]);
  limb([sh, [P.R[0][0], P.R[0][1] + bob + fn * 0.5], [P.R[1][0] + wv, P.R[1][1] + bob + fn]]);
  const hand = [P.R[1][0] + wv, P.R[1][1] + bob + fn];
  const hy = -150 + bob;
  if (head === 'chatbot') {
    ctx.save(); ctx.translate(0, hy); ctx.rotate(Math.sin(lt * 2) * 0.05);
    ctx.beginPath(); ctx.roundRect(-95, -78, 190, 150, 44); ctx.moveTo(-40, 70); ctx.lineTo(-70, 112); ctx.lineTo(-2, 72);
    ctx.fillStyle = '#10A37F'; ctx.fill(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-70, -52, 140, 98, 30); ctx.fillStyle = '#0E3B30'; ctx.fill();
    const blinkC = (t % 3.3) < 0.1;
    if (blinkC) { line([[-38, -6], [-18, -6]], '#7CF5D2', 8); line([[18, -6], [38, -6]], '#7CF5D2', 8); }
    else { circle(-28 + look * 6, -6, 13, '#7CF5D2'); circle(28 + look * 6, -6, 13, '#7CF5D2'); }
    for (let i = 0; i < 3; i++) circle(-24 + i * 24, 28, 6 + 3 * Math.max(0, Math.sin(lt * 8 - i)), '#7CF5D2');
    ctx.restore();
    if (label) { ctx.save(); ctx.font = '900 40px Inter'; const w = ctx.measureText(label).width + 40; rr(-w / 2, hy - 150, w, 58, 29); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = '#7CF5D2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, hy - 120); ctx.restore(); }
  } else {
    ctx.save(); ctx.translate(0, hy); ctx.rotate(look * 0.06 + Math.sin(lt * 1.7) * 0.03);
    ctx.beginPath(); ctx.ellipse((rnd(bs * 17) - 0.5) * 2.5, (rnd(bs * 29) - 0.5) * 2.5, 72 + (rnd(bs * 41) - 0.5) * 2.2, 72 + (rnd(bs * 53) - 0.5) * 2.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke();
    const ex = look * 12, bl = (t % 3.3) < 0.1;
    if (bl) { line([[-30 + ex, -8], [-14 + ex, -8]], INK, 7); line([[14 + ex, -8], [30 + ex, -8]], INK, 7); }
    else if (pose === 'shock') { circle(-22 + ex, -10, 14, INK); circle(22 + ex, -10, 14, INK); circle(-18 + ex, -14, 4.5, '#fff'); circle(26 + ex, -14, 4.5, '#fff'); }
    else { circle(-22 + ex, -8, 9, INK); circle(22 + ex, -8, 9, INK); }
    if (pose === 'think' || pose === 'shrug') { line([[-34 + ex, -34], [-12 + ex, -30]], INK, 6); line([[12 + ex, -38], [34 + ex, -42]], INK, 6); }
    ctx.strokeStyle = INK; ctx.lineWidth = 7;
    if (pose === 'shock' || mouth === 'o') { ctx.beginPath(); ctx.ellipse(ex, 30, 13, 17, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); }
    else if (mouth === 'grin' || pose === 'cheer') { ctx.beginPath(); ctx.arc(ex, 18, 26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); }
    else if (mouth === 'flat') line([[ex - 18, 28], [ex + 18, 28]], INK, 7);
    else if (mouth === 'talk') { const o = Math.abs(Math.sin(lt * 13)); ctx.beginPath(); ctx.ellipse(ex, 26, 16, 4 + o * 12, 0, 0, Math.PI * 2); ctx.fillStyle = INK; ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(ex, 14, 22, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
    ctx.restore();
  }
  if (pose === 'think') { ctx.font = '900 70px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('?', 100, hy - 70 + Math.sin(lt * 3) * 6); }
  if (pose === 'fan') { ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(-0.5 + Math.sin(lt * 10) * 0.4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 70, -2.3, -0.8); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    for (let q = 0; q < 2; q++) { const dy = ((lt * 1.6 + q * 0.5) % 1) * 60; ctx.globalAlpha = 1 - dy / 60; ell(-62 + q * 124, hy - 20 + dy, 9, 14, '#6EC6F0'); ctx.globalAlpha = 1; } }
  if (pose === 'shock') { for (let q = 0; q < 3; q++) { const a = -2.3 + q * 0.8; line([[Math.cos(a) * 95, hy + Math.sin(a) * 95], [Math.cos(a) * 125, hy + Math.sin(a) * 125]], INK, 7); } }
  if (pose === 'type') { ctx.save(); ctx.translate(55, 10); rr(-20, -100, 170, 108, 12); ctx.fillStyle = '#2C3348'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
    rr(-6, -88, 142, 82, 8); ctx.fillStyle = '#9ED8F5'; ctx.fill(); for (let r = 0; r < 3; r++) { rr(6, -78 + r * 22, 40 + ((Math.floor(lt * 6) + r * 3) % 7) * 12, 10, 5); ctx.fillStyle = INK; ctx.fill(); }
    rr(-40, 6, 210, 18, 8); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  ctx.restore();
}

/** a pose timeline: [{pose, at(sec)}] → {pose, poseFrom, k} */
function poseAt(list, lt) {
  let cur = list[0], prev = null;
  for (let i = 1; i < list.length; i++) if (lt >= list[i].a) { prev = list[i - 1]; cur = list[i]; }
  return { pose: cur.pose, poseFrom: prev ? prev.pose : null, k: prev ? eo(clamp((lt - cur.a) / 0.28)) : 1 };
}

/** speech bubble that types its text */
function typeBubble(text, x, y, size, lt, a, tail = -1) {
  if (lt < a) return; const q = eob(clamp((lt - a) / 0.25)), n = Math.ceil(clamp((lt - a) / Math.max(0.4, text.length * 0.045)) * text.length);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.3, h = size * 2;
  x = Math.max(60 + w / 2, Math.min(1020 - w / 2, x));
  ctx.save(); ctx.translate(x, y); ctx.scale(q, q); ctx.font = `900 ${size}px Inter`;
  rr(-w / 2, -h / 2, w, h, h * 0.45); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tail * w * 0.18, h / 2 - 5); ctx.lineTo(tail * w * 0.34, h / 2 + size * 0.75); ctx.lineTo(tail * w * 0.02, h / 2 - 5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(tail > 0 ? 0 : -w * 0.2, h / 2 - 12, w * 0.2, 9);
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text.slice(0, n), 0, size * 0.05);
  ctx.restore();
}

/** cartoon GPU card, side view, getting hot (heat 0..1) */
export function gpuCard(x, y, s, lt, heat = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // heat glow + waves
  if (heat > 0) {
    ctx.globalAlpha = 0.25 * heat; ell(0, -20, 330, 190, '#FF5A3C'); ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const ph = (lt * 1.2 + i * 0.2) % 1; ctx.globalAlpha = heat * (1 - ph); ctx.strokeStyle = '#FF7A45'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); const bx = -200 + i * 100, by = -140 - ph * 160; ctx.moveTo(bx, by); ctx.bezierCurveTo(bx + 25, by - 25, bx - 25, by - 45, bx, by - 70); ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  rr(-300, -110, 600, 200, 26); ctx.fillStyle = '#2E3445'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  rr(-300, 90, 600, 26, 8); ctx.fillStyle = '#1F5C43'; ctx.fill(); ctx.stroke();                   // PCB edge
  for (let i = 0; i < 9; i++) { ctx.fillStyle = '#E6B84A'; ctx.fillRect(-150 + i * 30, 116, 18, 22); }  // gold pins
  rr(300, -100, 36, 210, 6); ctx.fillStyle = '#9AA3B5'; ctx.fill(); ctx.stroke();                  // bracket
  for (let f = 0; f < 2; f++) {                                                                     // fans
    const cx = -140 + f * 280, cy = -10, r = 82; circle(cx, cy, r + 8, INK); circle(cx, cy, r, '#141821');
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(lt * (8 + 20 * heat)); ctx.fillStyle = '#8A93A6';
    for (let k = 0; k < 7; k++) { ctx.rotate(Math.PI * 2 / 7); ctx.beginPath(); ctx.ellipse(0, -44, 16, 38, 0.4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore(); circle(cx, cy, 20, heat > 0.6 ? '#FF5A3C' : C.cyan);
  }
  ctx.font = '900 40px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GPU', 0, -78);
  ctx.restore();
}
/** cartoon bicycle; wob = wobble angle */
export function bicycle(x, y, s, lt, wob = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const wx of [-120, 120]) { circle(wx, 0, 78, INK); circle(wx, 0, 66, '#FFFFFF'); ctx.save(); ctx.translate(wx, 0); ctx.rotate(lt * 3);
    for (let k = 0; k < 6; k++) { ctx.rotate(Math.PI / 3); line([[0, 0], [0, 62]], '#9AA3B5', 4); } ctx.restore(); circle(wx, 0, 10, INK); }
  line([[-120, 0], [-30, -110], [80, -110], [120, 0]], '#E5534B', 14); line([[-30, -110], [0, 0], [80, -110]], '#E5534B', 14); line([[0, 0], [-120, 0]], '#E5534B', 14);
  line([[-30, -110], [-45, -150]], INK, 10); rr(-85, -162, 80, 22, 10); ctx.fillStyle = INK; ctx.fill();
  line([[80, -110], [95, -165], [130, -170]], INK, 10);
  ctx.restore();
}
/** envelope icon; tag e.g. SPAM / NORMAL */
export function envelope(x, y, s, tag, color, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-120, -80, 240, 160, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-120, -78); ctx.lineTo(0, 10); ctx.lineTo(120, -78); ctx.stroke();
  if (tag) { ctx.save(); ctx.rotate(-0.15); ctx.font = '900 46px Inter'; const w = ctx.measureText(tag).width + 30; rr(-w / 2, 20, w, 62, 10); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tag, 0, 53); ctx.restore(); }
  ctx.restore();
}

/** phone that scans a face and unlocks. scan 0..1, unlocked bool */
export function faceUnlockPhone(x, y, s, lt, scan, unlocked) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-160 + 10, -300 + 12, 320, 600, 44); ctx.fillStyle = INK; ctx.fill();
  rr(-160, -300, 320, 600, 44); ctx.fillStyle = '#2C3348'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  rr(-138, -270, 276, 540, 30); ctx.fillStyle = unlocked ? '#BDE7FF' : '#1B2233'; ctx.fill();
  // face on screen (camera view)
  ctx.save(); ctx.globalAlpha = unlocked ? 0.35 : 1; circle(0, -40, 78, '#FFFFFF'); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, -40, 78, 0, 7); ctx.stroke();
  circle(-26, -52, 8, INK); circle(26, -52, 8, INK); ctx.beginPath(); ctx.arc(0, -30, 26, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.restore();
  if (!unlocked) { // scan brackets + sweep line + dots
    ctx.strokeStyle = '#7CF5D2'; ctx.lineWidth = 7; const b = 110;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.beginPath(); ctx.moveTo(sx * b, -40 + sy * (b - 30)); ctx.lineTo(sx * b, -40 + sy * b); ctx.lineTo(sx * (b - 30), -40 + sy * b); ctx.stroke(); }
    const ly = -150 + ((lt * 1.6) % 1) * 220; ctx.globalAlpha = 0.8; line([[-100, ly], [100, ly]], '#7CF5D2', 4); ctx.globalAlpha = 1;
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; if (i / 14 < scan) circle(Math.cos(a) * 92, -40 + Math.sin(a) * 92, 5, '#7CF5D2'); }
  }
  // lock icon
  ctx.save(); ctx.translate(0, 170); const op = unlocked ? 1 : 0;
  rr(-34, -10, 68, 54, 10); ctx.fillStyle = unlocked ? '#10A37F' : '#FFFFFF'; ctx.fill();
  ctx.strokeStyle = unlocked ? '#10A37F' : '#FFFFFF'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(op * 26, -12 - op * 10, 22, Math.PI, 0); ctx.stroke(); ctx.restore();
  if (unlocked) { ctx.font = '900 40px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('UNLOCKED', 0, 245); }
  ctx.restore();
}

export function thermometer(x, y, s, v) {   // v 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-34, -260, 68, 290, 34); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
  circle(0, 50, 62, INK); circle(0, 50, 52, '#E8402F');
  const h = 230 * v; rr(-16, 20 - h, 32, h + 20, 16); ctx.fillStyle = v > 0.7 ? '#E8402F' : '#F5A623'; ctx.fill();
  ctx.font = '900 54px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(Math.round(35 + 55 * v) + '°C', 60, -180);
  ctx.restore();
}

let ROOMV = 0;
export function setRoom(v) { ROOMV = v; }
const WALLS = [['#FFE7A8', '#E8B86A'], ['#CFE9FF', '#9BB8D9'], ['#FFD9D2', '#E5A99A'], ['#D9F2D9', '#A7CFA0'], ['#EADCFF', '#C1ABE6']];
function cartoonWorld(lt, kind = 'room') {
  if (kind === 'outdoor') {
    fillAll('#7EC8F0');
    for (let i = 0; i < 4; i++) { const x = ((i * 320 + lt * 30) % 1500) - 200, y = 300 + (i % 2) * 90; ctx.lineWidth = 8; ctx.strokeStyle = INK;
      ctx.beginPath(); ctx.arc(x, y, 60, 0, 7); ctx.arc(x + 70, y - 15, 75, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.fillStyle = '#7CC36B'; ctx.fillRect(-300, 1150, W + 600, 900); line([[-300, 1150], [W + 300, 1150]], INK, 10);
    return;
  }
  const [wall, floor] = WALLS[ROOMV % WALLS.length];
  fillAll(wall);
  ctx.fillStyle = floor; ctx.fillRect(-300, 1150, W + 600, 900); line([[-300, 1150], [W + 300, 1150]], INK, 10);
  ctx.globalAlpha = 0.08; for (let x = -300; x < W + 300; x += 120) line([[x, 1150], [x - 200, 1920]], INK, 4); ctx.globalAlpha = 1;  // floor planks
  ctx.save(); for (let i = 0; i < 14; i++) { const x = (rnd(i) * W + lt * (8 + rnd(i + 3) * 14)) % W, y = 200 + rnd(i + 7) * 900 + Math.sin(lt * 0.8 + i) * 18; ctx.globalAlpha = 0.18; circle(x, y, 2 + rnd(i + 11) * 3, '#FFFFFF'); } ctx.restore();
  if (kind === 'wall') return;
  const deco = ROOMV % 3;
  if (deco === 0) { ctx.save(); ctx.globalAlpha = 0.10 + 0.03 * Math.sin(lt * 0.7); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(660, 560); ctx.lineTo(950, 560); ctx.lineTo(760, 1150); ctx.lineTo(340, 1150); ctx.closePath(); ctx.fill(); ctx.restore();
    rr(660, 250, 290, 310, 18); ctx.fillStyle = '#9ED8F5'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); line([[805, 250], [805, 560]], INK, 8); line([[660, 405], [950, 405]], INK, 8); }
  if (deco === 1) { line([[640, 470], [960, 470]], INK, 12); const cs = ['#E5534B', '#4FA3E8', '#F5C04A', '#5BBE7A', '#9B7BE0'];
    for (let i = 0; i < 6; i++) { rr(660 + i * 46, 470 - 90 - (i % 2) * 20, 36, 90 + (i % 2) * 20, 6); ctx.fillStyle = cs[i % 5]; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); } }
  if (deco === 2) { rr(690, 260, 240, 170, 12); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
    line([[715, 390], [770, 330], [820, 360], [900, 290]], '#E5534B', 8); }
  // plant
  ctx.lineWidth = 7; ctx.strokeStyle = INK;
  for (const [dx, r] of [[-30, -0.5], [0, 0], [30, 0.5]]) { ctx.save(); ctx.translate(990 + dx, 1030); ctx.rotate(r + Math.sin(lt * 1.5 + dx) * 0.04); ctx.beginPath(); ctx.ellipse(0, -55, 24, 58, 0, 0, 7); ctx.fillStyle = '#5BBE7A'; ctx.fill(); ctx.stroke(); ctx.restore(); }
  rr(945, 1030, 90, 120, 12); ctx.fillStyle = '#D9774B'; ctx.fill(); ctx.stroke();
}

// ---------------- isometric helpers ----------------
const COS = Math.cos(Math.PI / 6), SIN = Math.sin(Math.PI / 6);
function isoPt(cx, cy, s, x, y, z) { return [cx + (x - y) * COS * s, cy + (x + y) * SIN * s - z * s]; }
function poly(pts, fill, stroke = null, lw = 3) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
/** one slab W x D x Hh at height z; top = [fill], decorate(u,v space) */
function slab(cx, cy, s, Wd, D, Hh, z, top, side, side2, decorate) {
  const P = (x, y, zz) => isoPt(cx, cy, s, x - Wd / 2, y - D / 2, zz);
  poly([P(Wd, 0, z), P(Wd, D, z), P(Wd, D, z + Hh), P(Wd, 0, z + Hh)], side, 'rgba(255,255,255,0.08)', 2);
  poly([P(0, D, z), P(Wd, D, z), P(Wd, D, z + Hh), P(0, D, z + Hh)], side2, 'rgba(255,255,255,0.08)', 2);
  poly([P(0, 0, z + Hh), P(Wd, 0, z + Hh), P(Wd, D, z + Hh), P(0, D, z + Hh)], top, 'rgba(255,255,255,0.25)', 2);
  if (decorate) {
    const o = P(0, 0, z + Hh);
    ctx.save(); ctx.transform(COS * s, SIN * s, -COS * s, SIN * s, o[0], o[1]); decorate(Wd, D); ctx.restore();
  }
  return P(Wd, D / 2, z + Hh / 2);   // right-edge anchor for the leader line
}

const DECOR = {
  glass: (w, d) => { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.moveTo(w * 0.1, 0); ctx.lineTo(w * 0.35, 0); ctx.lineTo(0, d * 0.4); ctx.lineTo(0, d * 0.15); ctx.fill(); },
  chip: (w, d) => { ctx.fillStyle = '#2B2F3A'; ctx.fillRect(w * 0.3, d * 0.3, w * 0.4, d * 0.4); ctx.fillStyle = '#C9A24A'; for (let i = 0; i < 8; i++) { ctx.fillRect(w * 0.3 + i * w * 0.05, d * 0.26, w * 0.02, d * 0.04); ctx.fillRect(w * 0.3 + i * w * 0.05, d * 0.7, w * 0.02, d * 0.04); } ctx.fillStyle = '#4FD1E8'; ctx.font = `900 ${w * 0.08}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AI', w * 0.5, d * 0.5); },
  board: (w, d) => { ctx.strokeStyle = '#3FBF7F'; ctx.lineWidth = w * 0.008; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, d * (0.1 + i * 0.1)); ctx.lineTo(w * 0.3, d * (0.1 + i * 0.1)); ctx.lineTo(w * 0.4, d * (0.15 + i * 0.08)); ctx.lineTo(w, d * (0.15 + i * 0.08)); ctx.stroke(); } ctx.fillStyle = '#1C1F26'; ctx.fillRect(w * 0.55, d * 0.2, w * 0.3, d * 0.25); ctx.fillRect(w * 0.55, d * 0.55, w * 0.3, d * 0.25); },
  ram: (w, d) => { for (let i = 0; i < 6; i++) { ctx.fillStyle = '#1F6F4A'; ctx.fillRect(w * 0.08 + i * w * 0.15, d * 0.1, w * 0.08, d * 0.8); ctx.fillStyle = '#111'; for (let j = 0; j < 5; j++) ctx.fillRect(w * 0.09 + i * w * 0.15, d * (0.15 + j * 0.15), w * 0.06, d * 0.1); } },
  fans: (w, d) => { for (let i = 0; i < 3; i++) { const cx = w * (0.2 + i * 0.3), cy = d * 0.5, r = Math.min(w * 0.13, d * 0.4); ctx.fillStyle = '#0D0F14'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill(); ctx.strokeStyle = '#8A93A6'; ctx.lineWidth = r * 0.12; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); ctx.stroke(); } ctx.fillStyle = '#4FD1E8'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.25, 0, 7); ctx.fill(); } },
  drives: (w, d) => { for (let i = 0; i < 4; i++) { ctx.fillStyle = '#3A4256'; ctx.fillRect(w * 0.06 + i * w * 0.235, d * 0.12, w * 0.2, d * 0.76); ctx.fillStyle = '#4FD1E8'; ctx.fillRect(w * 0.1 + i * w * 0.235, d * 0.2, w * 0.04, d * 0.05); } },
  screen: (w, d) => { const g = ctx.createLinearGradient(0, 0, w, d); g.addColorStop(0, '#6F7BF7'); g.addColorStop(1, '#E57A8A'); ctx.fillStyle = g; ctx.fillRect(w * 0.04, d * 0.04, w * 0.92, d * 0.92); },
  battery: (w, d) => { ctx.fillStyle = '#2A2D35'; ctx.fillRect(w * 0.15, d * 0.15, w * 0.7, d * 0.7); ctx.fillStyle = '#F08A5D'; ctx.fillRect(w * 0.15, d * 0.45, w * 0.7, d * 0.08); },
  plain: null,
};
const PRESETS = {
  deepnet: { title: 'DEEP NETWORK / LAYERS', w: 280, d: 200, layers: [
    { name: 'Output', note: '"Ye tum ho!"', kind: 'screen', top: '#3A3F4D' },
    { name: 'Layer 4', note: 'poora chehra', kind: 'board', top: '#1F5C43' },
    { name: 'Layer 3', note: 'aankh, naak, hoth', kind: 'ram', top: '#1E3A2E' },
    { name: 'Layer 2', note: 'shapes', kind: 'board', top: '#1F5C43' },
    { name: 'Layer 1', note: 'edges / lines', kind: 'board', top: '#1F5C43' },
    { name: 'Input', note: 'photo ke pixels', kind: 'drives', top: '#2B2F3A' } ] },
  model: { title: 'AI MODEL / ANDAR SE', w: 280, d: 200, layers: [
    { name: 'Output', note: 'SPAM ya NORMAL', kind: 'screen', top: '#3A3F4D' },
    { name: 'Hidden layers', note: 'pattern dhoondhte', kind: 'board', top: '#1F5C43' },
    { name: 'Weights', note: 'yahi "settings" hain', kind: 'ram', top: '#1E3A2E' },
    { name: 'Hidden layers', note: 'aur gehra', kind: 'board', top: '#1F5C43' },
    { name: 'Input', note: 'email ke words', kind: 'drives', top: '#2B2F3A' } ] },
  gpu: { title: 'GPU / EXPLODED VIEW', w: 300, d: 130, layers: [
    { name: 'Cooler shroud', note: '3 fans · hawa bahar', kind: 'fans', top: '#3A3F4D' },
    { name: 'Heatsink', note: 'garmi kheenchta hai', kind: 'plain', top: '#9AA3B5' },
    { name: 'VRAM', note: '24 GB · model yahan', kind: 'ram', top: '#1E3A2E' },
    { name: 'GPU chip', note: 'hazaaron cores', kind: 'chip', top: '#2E7D5B' },
    { name: 'PCB board', note: 'sab ko jodta hai', kind: 'board', top: '#1F5C43' },
    { name: 'Backplate', note: 'metal · support', kind: 'plain', top: '#2B2F3A' } ] },
  server: { title: 'AI SERVER / EXPLODED VIEW', w: 300, d: 200, layers: [
    { name: 'Top cover', note: 'steel lid', kind: 'glass', top: '#5B6478' },
    { name: '8 × GPUs', note: 'yahin AI sochta hai', kind: 'fans', top: '#2D3446' },
    { name: 'CPU + RAM', note: 'traffic control', kind: 'ram', top: '#1F3A30' },
    { name: 'Motherboard', note: 'sab ko jodta hai', kind: 'board', top: '#1F5C43' },
    { name: 'SSD storage', note: 'data + weights', kind: 'drives', top: '#2B2F3A' },
    { name: 'Power supply', note: '6 kW · bijli', kind: 'battery', top: '#3A3F4D' } ] },
};
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r * f); g = Math.round(g * f); b = Math.round(b * f); return `rgb(${r},${g},${b})`; }

export const EXTRA = {
  /** stick figure scene. {bg, pose|poses:[{pose,at}], enter:'left'|'right'|'pop', bubble:{text,at}, sign:{text,at},
   *  stick2:{pose|poses, head, label, x, enter, bubble}, prop:'gpu_hot'} */
  stick(p, { at }) {
    const tl = (o) => (o.poses || [{ pose: o.pose || 'stand' }]).map((q, i) => ({ pose: q.pose, a: i === 0 ? 0 : at(q.at, 0.6 * i) }));
    const P1 = tl(p), P2 = p.stick2 ? tl(p.stick2) : null; const at2 = (w) => at(w, 0.5);
    const ba = p.bubble && at(p.bubble.at, 0.3), sa = p.sign && at(p.sign.at, 0.3), b2 = p.stick2?.bubble && at(p.stick2.bubble.at, 0.6);
    const cues = []; if (p.bubble) cues.push([ba, 'pop']); if (p.sign) cues.push([sa, 'boing', { gain: 0.4 }]); if (b2 != null) cues.push([b2, 'pop']);
    const enterX = (e, lt, x0) => (e === 'left' ? lerp(-260, x0, eo(clamp(lt / 0.55))) : e === 'right' ? lerp(1340, x0, eo(clamp(lt / 0.55))) : x0);
    const squashOf = (e, lt) => (e ? Math.max(0, Math.sin(clamp((lt - 0.5) / 0.3) * Math.PI)) * 0.8 : Math.max(0, Math.sin(clamp(lt / 0.3) * Math.PI)) * 0.6);
    return { cam: [540, 800], zoom: 0.07, note: 'stick figure', cues,
      draw(lt, d, t) {
        cartoonWorld(lt, p.bg);
        if (p.prop === 'cycle') { const fall = p.fallAt != null ? at2(p.fallAt) : null; const w = fall != null && lt > fall && lt < fall + 0.8 ? Math.sin((lt - fall) * 18) * 0.12 * (1 - (lt - fall) / 0.8) : 0; bicycle(p.cycleX || 700, 1075, 0.9, lt, w); }
        if (p.prop === 'emails') { const n = p.many ? 10 : 2; for (let k = 0; k < n; k++) { const q = pop(lt, (p.many ? 0.15 * k : 0.2 + 0.4 * k), 0.3); if (q <= 0) continue;
          const spam = k % 2 === 0, ex = p.many ? 170 + (k % 5) * 185 : 400 + k * 330, ey = p.many ? 360 + Math.floor(k / 5) * 230 : 520;
          envelope(ex, ey, (p.many ? 0.62 : 1.05) * q, spam ? 'SPAM' : 'NORMAL', spam ? '#E5534B' : '#3FAE6A', (k % 3 - 1) * 0.08); } }
        if (p.prop === 'faceunlock') { const ua = at2(p.unlockAt); faceUnlockPhone(760, 620, 0.95, lt, clamp(lt / Math.max(0.5, ua)), lt > ua); }
        if (p.prop === 'gpu_hot') { const hv = clamp(lt / 1.6); gpuCard(560, 640, 0.95, lt, hv); thermometer(800, 980, 0.8, hv); }
        const x1 = p.x || (p.stick2 ? 330 : 540), pa = poseAt(P1, lt);
        stickman(enterX(p.enter, lt, x1), p.y || 990, p.s || 1.2, { ...pa, t, lt, mouth: p.mouth, head: p.head, label: p.label, look: p.look ?? (p.stick2 ? 1 : 0),
          walk: p.enter && lt < 0.55 ? 1 : 0, squash: squashOf(p.enter, lt) });
        if (P2) { const x2 = p.stick2.x || 770, pb = poseAt(P2, lt);
          stickman(enterX(p.stick2.enter, lt, x2), 1000, 1.12, { ...pb, t: t + 1.3, lt, look: -1, mouth: p.stick2.mouth, head: p.stick2.head, label: p.stick2.label,
            walk: p.stick2.enter && lt < 0.55 ? 1 : 0, squash: squashOf(p.stick2.enter, lt) }); }
        if (p.bubble) typeBubble(p.bubble.text, p.bubble.x || 540, p.bubble.y || 420, p.bubble.size || 60, lt, ba, p.bubble.tail || -1);
        if (p.stick2?.bubble) typeBubble(p.stick2.bubble.text, 700, 600, 54, lt, b2, 1);
        if (p.sign) { const q = pop(lt, sa); if (q > 0) { ctx.save(); ctx.translate(540, 330); ctx.rotate(-0.04 + Math.sin(lt * 2) * 0.01); ctx.scale(q, q);
          ctx.font = '900 64px Inter'; const w = ctx.measureText(p.sign.text).width + 90; const fit = Math.min(1, 860 / w); ctx.scale(fit, fit);
          rr(-w / 2 + 10, -70, w, 160, 22); ctx.fillStyle = INK; ctx.fill(); rr(-w / 2, -80, w, 160, 22); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
          ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.sign.text, 0, 4); ctx.restore(); } }
      } };
  },

  /** stickman welcome card. {day} */
  welcome(p, { at }) {
    const a = Math.min(at('day', 0.2), 0.15);
    return { cam: [540, 760], zoom: 0.06, note: 'welcome', cues: [[a, 'pop'], [a + 0.4, 'sparkle', { dur: 0.6 }]],
      draw(lt, d, t) {
        cartoonWorld(lt, 'wall');
        const q = lt > a ? eob(seg(lt, a, a + 0.35)) : 0;
        if (q > 0) { ctx.save(); ctx.translate(540, 470); ctx.rotate(-0.05); ctx.scale(q, q);
          rr(-300 + 12, -170 + 14, 600, 340, 36); ctx.fillStyle = INK; ctx.fill(); rr(-300, -170, 600, 340, 36); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
          rr(-300, -170, 600, 90, [36, 36, 0, 0]); ctx.fillStyle = '#E5534B'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 150px Inter'; ctx.fillText(`DAY ${p.day}`, 0, 50);
          ctx.font = '900 40px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('100 DAYS AI CHALLENGE', 0, -124); ctx.restore(); }
        stickman(lerp(-200, 330, eo(clamp(lt / 0.5))), 1000, 1.0, { pose: 'wave', t, lt, mouth: 'grin', look: 1, walk: lt < 0.5 ? 1 : 0 });
        stickman(lerp(1300, 780, eo(clamp((lt - 0.15) / 0.5))), 1005, 0.95, { pose: 'cheer', t: t + 1, lt, head: 'chatbot', look: -1, walk: lt < 0.65 ? 1 : 0 });
      } };
  },

  /** stickman end card: calendar flips to next day + topic sign. {fromDay, to, pill, at} */
  endcard(p, { at }) {
    const a = at(p.at, 0.3);
    return { cam: [540, 760], zoom: 0.05, note: 'end card (stick)', cues: [[a, 'zip', { gain: 0.6 }], [a + 0.3, 'pop']],
      draw(lt, d, t) {
        cartoonWorld(lt, 'wall');
        const f = lt > a ? eio(seg(lt, a, a + 0.3)) : 0;
        ctx.save(); ctx.translate(540, 470); ctx.rotate(0.04); ctx.scale(1, Math.max(0.02, Math.abs(Math.cos(f * Math.PI))));
        rr(-250 + 12, -200 + 14, 500, 380, 36); ctx.fillStyle = INK; ctx.fill(); rr(-250, -200, 500, 380, 36); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
        rr(-250, -200, 500, 100, [36, 36, 0, 0]); ctx.fillStyle = '#E5534B'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 190px Inter'; ctx.fillText(String(f < 0.5 ? (p.fromDay ?? p.to - 1) : p.to), 0, 50);
        ctx.font = '900 46px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(f < 0.5 ? 'AAJ' : 'KAL', 0, -150); ctx.restore();
        if (p.pill) K.pill(p.pill, 540, 760, 54, INK, C.yellow, pop(lt, a + 0.5));
        stickman(260, 1010, 0.9, { pose: lt > a + 0.5 ? 'cheer' : 'point', t, lt, look: 1, mouth: 'grin' });
        stickman(830, 1015, 0.85, { pose: lt > a + 0.5 ? 'cheer' : 'wave', t: t + 1, lt, head: 'chatbot', look: -1 });
      } };
  },

  /** stickman follow ask: big button pressed + bell. {followAt, bellAt} */
  follow(p, { at }) {
    const fol = at(p.followAt, 0.3), noti = at(p.bellAt, fol + 0.8);
    return { cam: [540, 760], zoom: 0.05, note: 'follow (stick)', cues: [[fol, 'pop', { gain: 1.1 }], [noti, 'boing', { gain: 0.45 }]],
      draw(lt, d, t) {
        cartoonWorld(lt, 'wall');
        const press = lt > fol ? Math.sin(clamp((lt - fol) / 0.3) * Math.PI) : 0;
        A.followBtn(540, 380, 1, press, lt > fol + 0.2);
        const ring = lt > noti ? Math.sin((lt - noti) * 22) * 0.35 * Math.exp(-(lt - noti) * 1.6) : 0;
        A.bell(800, 720, 0.75 * pop(lt, noti - 0.05, 0.3), ring);
        stickman(330, 1000, 1.05, { pose: lt < fol + 0.3 ? 'point' : 'cheer', t, lt, look: 1, mouth: 'grin' });
      } };
  },

  /** thumbnail cover (stick style). {title, sub} */
  cover(p) {
    return { cam: [540, 760], zoom: 0, note: 'cover (stick)', cues: [],
      draw(lt, d, t) {
        cartoonWorld(0, 'wall');
        const words = String(p.title || '').toUpperCase().split(' '); const lines = []; let cur = '';
        words.forEach((w) => { if ((cur + ' ' + w).trim().length > 9 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }); if (cur) lines.push(cur);
        const size = lines.length > 2 ? 140 : 165;
        lines.forEach((ln, j) => bigText(ln, 540, 300 + j * size * 1.05, size, j === lines.length - 1 ? C.yellow : C.white, -0.03));
        if (p.sub) K.pill(p.sub, 540, 300 + lines.length * size * 1.05 + 10, 52, INK, '#FFFFFF', 1);
        stickman(330, 1180, 1.05, { pose: 'shock', t: 1, lt: 0, look: 1 });
        stickman(780, 1185, 1.0, { pose: 'wave', t: 1, lt: 0, head: 'chatbot', look: -1 });
      } };
  },

  /** exploded view. {preset: gpu|server, title, layers:[{name,note,kind,top}], at} */
  breakdown(p, { at }) {
    const pr = PRESETS[p.preset] || {}; const layers = p.layers || pr.layers || [];
    const a = at(p.at, 0.4), Wd = p.w || pr.w || 300, D = p.d || pr.d || 160, fa = p.focus ? at(p.focus.at, a + 1.6) : null, fi = p.focus ? p.focus.layer : -1;
    return { cam: [540, 860], zoom: 0.04, note: 'exploded view', cues: [[a, 'slide', { dur: 1.2 }], ...layers.map((_, i) => [a + 0.6 + i * 0.22, 'pop', { gain: 0.6 }])],
      draw(lt, d, t) {
        const g = ctx.createRadialGradient(540, 900, 50, 540, 900, 1200); g.addColorStop(0, '#22252E'); g.addColorStop(1, '#0B0C10'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.font = '600 34px "DejaVu Sans Mono", monospace'; ctx.fillStyle = '#9AA0AE'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText((p.title || pr.title || 'EXPLODED VIEW').toUpperCase(), 80, 230);
        const ex = eio(seg(lt, a, a + 1.4)), s = 1.12, cx = 330, base = 1110;
        const n = layers.length, anchors = [];
        for (let i = n - 1; i >= 0; i--) {   // bottom first
          const L = layers[i], k = n - 1 - i;
          const drop = clamp((lt - k * 0.07) / 0.35), z = k * 18 + ex * k * 105 + Math.sin(lt * 1.5 + i) * 3 * ex + (1 - eo(drop)) * 700;
          if (drop <= 0) { anchors[i] = isoPt(cx, base, s, Wd / 2, 0, 3000); continue; }
          const top = L.top || '#3A3F4D';
          const glow = i === fi && fa != null && lt > fa ? 0.5 + 0.5 * Math.sin((lt - fa) * 8) : 0;
          if (glow > 0) { ctx.save(); ctx.shadowColor = '#F08A5D'; ctx.shadowBlur = 40 * glow; }
          anchors[i] = slab(cx, base, s, Wd, D, 14, z, top, shade(top, 0.6), shade(top, 0.75), DECOR[L.kind]);
          if (glow > 0) ctx.restore();
        }
        // labels column
        layers.forEach((L, i) => {
          const q = clamp((lt - (a + 0.6 + i * 0.22)) / 0.35); if (q <= 0) return;
          const [axp, ayp] = anchors[i], ly = 400 + i * 128, lx = 640;
          ctx.globalAlpha = q;
          line([[axp + 6, ayp], [lerp(axp + 6, lx - 30, q), lerp(ayp, ly, q)]], 'rgba(255,255,255,0.55)', 2.5);
          circle(axp + 6, ayp, 7, '#F08A5D');
          ctx.textAlign = 'left'; ctx.font = '600 28px "DejaVu Sans Mono", monospace'; ctx.fillStyle = '#F08A5D'; ctx.fillText(String(i + 1).padStart(2, '0'), lx - 20, ly - 22);
          const hot = i === fi && fa != null && lt > fa;
          if (hot) { rr(lx - 40, ly - 62, 400, 112, 16); ctx.fillStyle = 'rgba(240,138,93,0.18)'; ctx.fill(); ctx.strokeStyle = '#F08A5D'; ctx.lineWidth = 3; ctx.stroke(); }
          ctx.font = '800 38px Inter'; ctx.fillStyle = hot ? '#F08A5D' : '#FFFFFF'; ctx.fillText(L.name, lx + 30, ly - 22);
          ctx.font = '500 28px Inter'; ctx.fillStyle = '#9AA0AE'; ctx.fillText(L.note || '', lx + 30, ly + 18);
          ctx.globalAlpha = 1;
        });
      } };
  },

  /** line graph + counting number. {label, to, unit, from, xlabels, at, dark, stick:{pose}} */
  graph(p, { at }) {
    const a = at(p.at, 0.2), dur = p.dur || 2.4;
    const fmt = (v) => { if (p.unit === 'B') return (v / 1e9).toFixed(v < 1e10 ? 1 : 0) + 'B'; if (p.unit === 'M') return (v / 1e6).toFixed(1) + 'M'; if (p.unit === '%') return Math.round(v) + '%'; if (p.unit === 'K') return Math.round(v / 1e3).toLocaleString('en-IN') + 'K'; return Math.round(v).toLocaleString('en-IN'); };
    const curve = (u) => (p.shape === 'linear' ? u : p.shape === 'drop' ? 1 - Math.pow(1 - u, 3.2) : Math.pow(u, 3.2));
    const P = p.points; const pv = (q) => { if (!P) return (p.start || 0) + (p.to - (p.start || 0)) * curve(q);
      for (let i = 0; i < P.length - 1; i++) if (q <= P[i + 1][0]) { const f = (q - P[i][0]) / (P[i + 1][0] - P[i][0]); const e = f * f * (3 - 2 * f); return lerp(P[i][1], P[i + 1][1], e); } return P[P.length - 1][1]; };
    const top = P ? Math.max(...P.map((q) => q[1])) : Math.max(p.start || 0, p.to), yv = (q) => pv(q) / top;
    return { cam: [540, 860], zoom: 0.03, note: 'graph', cues: [[a, 'slide', { dur }], [a + dur, 'pop']],
      draw(lt, d, t) {
        const dark = !!p.dark, bg = dark ? '#0B0C10' : '#FFFFFF', fg = dark ? '#FFFFFF' : '#111111', mute = dark ? '#5C6170' : '#B5B9C2';
        fillAll(bg);
        const u = eio(seg(lt, a, a + dur)), val = pv(u);
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.font = '600 40px Inter'; ctx.fillStyle = mute; ctx.fillText(p.label || '', 90, 330);
        ctx.font = '900 150px Inter'; ctx.fillStyle = fg; ctx.fillText(fmt(val), 82, 480);
        const gx = 100, gy = 560, gw = 880, gh = 470;
        for (let i = 0; i <= 3; i++) line([[gx, gy + gh * i / 3], [gx + gw, gy + gh * i / 3]], dark ? '#1E2129' : '#EEF0F3', 3);
        const xl = p.xlabels || []; ctx.font = '500 28px Inter'; ctx.fillStyle = mute; ctx.textAlign = 'center';
        xl.forEach((s, i) => ctx.fillText(s, gx + gw * i / Math.max(1, xl.length - 1), gy + gh + 50));
        const pts = []; const N = 80;
        for (let i = 0; i <= N * u; i++) { const q = i / N; pts.push([gx + gw * q, gy + gh - gh * 0.92 * yv(q)]); }
        if (pts.length > 1) {
          ctx.beginPath(); ctx.moveTo(pts[0][0], gy + gh); pts.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(pts[pts.length - 1][0], gy + gh); ctx.closePath();
          const ag = ctx.createLinearGradient(0, gy, 0, gy + gh); ag.addColorStop(0, dark ? 'rgba(255,255,255,0.18)' : 'rgba(79,163,232,0.25)'); ag.addColorStop(1, 'rgba(79,163,232,0)'); ctx.fillStyle = ag; ctx.fill();
        }
        (p.milestones || []).forEach((m) => { if (u < m.x) return; const q = m.x >= 0.999 ? 1 : clamp((u - m.x) * 8); const mx = gx + gw * m.x, my = gy + gh - gh * 0.92 * yv(m.x);
          ctx.globalAlpha = q; circle(mx, my, 14, '#4FA3E8'); ctx.font = '900 42px Inter'; ctx.fillStyle = fg; ctx.textAlign = 'center';
          ctx.fillText(m.label, clamp(mx, 160, 920), my - 60); ctx.font = '700 34px Inter'; ctx.fillStyle = '#4FA3E8'; ctx.fillText(m.sub || '', clamp(mx, 160, 920), my - 22); ctx.globalAlpha = 1; });
        if (pts.length > 1) { line(pts, fg, 7); const [tx, ty] = pts[pts.length - 1]; circle(tx, ty, 14, fg); circle(tx, ty, 6, bg); }
        if (p.stick) stickman(880, 1090, 0.55, { pose: u >= 1 ? (p.stick.end || 'shock') : (p.stick.pose || 'think'), t, lt, look: -1 });
      } };
  },
};
