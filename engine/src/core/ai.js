// AI X-Ray kit: the robot host "Byte" + AI props, in the Inside Out look (flat fills, one darker shade, ink on graphics).
// Robot origin = chest centre. At s:1 he is ~1000 px tall (antenna tip ≈ -600, feet ≈ +470).
import { ctx, C, W, H, clamp, lerp, seg, eo, eob, rnd, TAU, rr, circle, ell, line, fillAll } from './lib.js';

export const R = { body: '#E8EBF0', shade: '#C9CFDA', joint: '#9AA4B5', screen: '#0E1A2B', gold: '#FFD43B', ink: '#1A1A1E' };

/** neural net: layers = node counts; lit 0..1 reveals links left→right; hot = indexes [layer,node] path drawn yellow */
export function net(cx, cy, w, h, layers, { lit = 1, col = C.cyan, r = 14, lw = 3, hot = null, hotP = 1, t = 0 } = {}) {
  const pts = layers.map((n, i) => Array.from({ length: n }, (_, j) => [cx - w / 2 + (w * i) / (layers.length - 1), cy - h / 2 + (h * (j + 0.5)) / n]));
  for (let i = 0; i < pts.length - 1; i++) {
    const p = clamp(lit * (pts.length - 1) - i); if (p <= 0) continue;
    pts[i].forEach((a, ai) => pts[i + 1].forEach((b, bi) => {
      ctx.globalAlpha = (0.25 + 0.45 * rnd(ai * 7 + bi * 3 + i * 11)) * p;
      line([a, [lerp(a[0], b[0], p), lerp(a[1], b[1], p)]], col, lw);
    }));
  }
  ctx.globalAlpha = 1;
  if (hot) {
    const P = hot.map(([l, n]) => pts[l][n]), segs = P.length - 1, upto = hotP * segs;
    const path = [P[0]];
    for (let k = 0; k < segs; k++) { const q = clamp(upto - k); if (q <= 0) break; path.push([lerp(P[k][0], P[k + 1][0], q), lerp(P[k][1], P[k + 1][1], q)]); }
    if (path.length > 1) line(path, C.yellow, lw * 3);
  }
  pts.forEach((L, i) => L.forEach(([x, y], j) => {
    const on = clamp(lit * (pts.length - 1) - i + 1);
    const pulse = 1 + 0.12 * Math.sin(t * 6 + i * 1.7 + j);
    circle(x, y, r * on * pulse, col);
    if (hot && hot.some(([l, n], k) => l === i && n === j && k <= hotP * (hot.length - 1) + 0.01)) circle(x, y, r * 1.35, C.yellow);
  }));
  return pts;
}

function eyesAt(x, y, s, eyes, look = 0) {
  const ex = 62 * s, ey = y, col = C.cyan;
  for (const k of [-1, 1]) {
    const cx = x + k * ex + look * 14 * s;
    if (eyes === 'happy') { ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 16 * s; ctx.beginPath(); ctx.arc(cx, ey + 12 * s, 26 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (eyes === 'closed' || (eyes === 'wink' && k === -1)) { rr(cx - 30 * s, ey - 6 * s, 60 * s, 12 * s, 6 * s); ctx.fillStyle = col; ctx.fill(); }
    else if (eyes === 'squint') { rr(cx - 32 * s, ey - 12 * s, 64 * s, 24 * s, 12 * s); ctx.fillStyle = col; ctx.fill(); }
    else { const big = eyes === 'wide' ? 1.3 : 1; rr(cx - 26 * s * big, ey - 36 * s * big, 52 * s * big, 72 * s * big, 26 * s * big); ctx.fillStyle = col; ctx.fill();
      circle(cx + 9 * s * big, ey - 16 * s * big, 9 * s * big, '#BFF3FB'); }
  }
}

/** Byte the robot. armL/armR: angle from straight down (rad, + = raised outward). eyes: n wide happy closed squint wink.
 *  mouth: smile flat o grin. xray: whole body becomes cyan outline + network head (netLit 0..1, gold = brain glows gold 0..1).
 *  holdR: (x,y) => draws a prop at the right hand. */
export function robot(o) {
  const { x = 540, y = 1000, s = 1, armL = 0.12, armR = 0.12, eyes = 'n', mouth = 'smile', look = 0, xray = false, netLit = 1, gold = 0,
    tilt = 0, antenna = 0, t = 0, holdR = null, thumb = false } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  const X = xray;
  const part = (fn, fill, shade) => { fn(); if (X) { ctx.fillStyle = C.xnavy; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke(); } else { ctx.fillStyle = fill; ctx.fill(); } };
  // legs
  for (const k of [-1, 1]) {
    part(() => rr(k * 72 - 38, 250, 76, 180, 30), R.shade);
    part(() => rr(k * 72 - 58, 405, 116, 56, 26), R.joint);
  }
  // arms (drawn behind torso)
  const hands = {};
  for (const [k, a] of [[-1, armL], [1, armR]]) {
    ctx.save(); ctx.translate(k * 168, -10); ctx.rotate(-k * a);
    part(() => rr(-32, 0, 64, 230, 32), R.shade);
    ctx.beginPath(); ctx.arc(0, 250, 44, 0, TAU);
    if (X) { ctx.fillStyle = C.xnavy; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke(); } else { ctx.fillStyle = C.cyan; ctx.fill(); }
    if (thumb && k === 1) { rr(-14, 196, 28, 56, 14); ctx.fillStyle = X ? C.cyan : C.cyan; ctx.fill(); }
    ctx.restore();
    const ang = -k * a; hands[k] = [k * 168 - Math.sin(ang) * 250, -10 + Math.cos(ang) * 250];
  }
  // torso
  part(() => rr(-175, -60, 350, 330, 64), R.body);
  if (!X) { rr(-175, 200, 350, 70, [0, 0, 64, 64]); ctx.fillStyle = R.shade; ctx.fill(); }
  // chest panel
  rr(-115, -10, 230, 170, 30); ctx.fillStyle = X ? C.xnavy : R.screen; ctx.fill();
  if (X) { ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.stroke();
    rr(-55, 30, 110, 90, 12); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke();
    for (let i = 0; i < 4; i++) for (const k of [-1, 1]) line([[k * 55, 45 + i * 20], [k * 85, 45 + i * 20]], C.cyan, 5);
    ctx.font = '900 34px Inter'; ctx.fillStyle = C.cyan; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('AI', 0, 77);
  } else ['#4FD1E8', '#FFD43B', '#E57A8A'].forEach((c, i) => circle(-58 + i * 58, 75 + Math.sin(t * 5 + i) * 0, 16, c));
  // neck
  part(() => rr(-42, -110, 84, 60, 14), R.joint);
  // head
  part(() => rr(-215, -470, 430, 370, 96), R.body);
  if (!X) { rr(-215, -170, 430, 70, [0, 0, 96, 96]); ctx.fillStyle = R.shade; ctx.fill(); }
  // ears
  for (const k of [-1, 1]) part(() => rr(k * 215 - (k > 0 ? 0 : 36), -330, 36, 100, 14), R.joint);
  // antenna
  line([[0, -470], [0, -545]], X ? C.cyan : R.joint, 14);
  circle(0, -565, 26 + antenna * 8, antenna > 0 ? C.yellow : C.red);
  // face screen
  rr(-170, -430, 340, 290, 70); ctx.fillStyle = X ? C.navy : R.screen; ctx.fill();
  if (X) {
    ctx.save(); rr(-170, -430, 340, 290, 70); ctx.clip();
    net(0, -285, 250, 220, [3, 5, 5, 3], { lit: netLit, col: gold > 0.5 ? C.yellow : C.cyan, r: 13, lw: 3, t });
    ctx.restore();
  } else {
    eyesAt(0, -310, 1, eyes, look);
    ctx.strokeStyle = C.cyan; ctx.fillStyle = C.cyan; ctx.lineCap = 'round'; ctx.lineWidth = 12;
    if (mouth === 'smile' || mouth === 'grin') { ctx.beginPath(); ctx.arc(look * 14, -235, mouth === 'grin' ? 40 : 30, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
    else if (mouth === 'o') { ell(look * 14, -210, 20, 24, C.cyan); }
    else { line([[look * 14 - 28, -215], [look * 14 + 28, -215]], C.cyan, 12); }
  }
  ctx.restore();
  if (holdR) { const [hx, hy] = hands[1]; const c = Math.cos(tilt), sn = Math.sin(tilt); holdR(x + (hx * c - hy * sn) * s, y + (hx * sn + hy * c) * s); }
}

/** DAY badge, top-left */
export function badge(text, x = 60, y = 96, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.font = '900 44px Inter'; ctx.letterSpacing = '1px';
  const w = ctx.measureText(text).width + 60;
  rr(x, y, w, 80, 40); ctx.fillStyle = C.ink; ctx.fill();
  ctx.fillStyle = C.yellow; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 30, y + 42);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** phone with a scrolling reel feed; scroll = continuous offset */
export function phone(x, y, s, scroll = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-190, -380, 380, 760, 60); ctx.fillStyle = C.ink; ctx.fill();
  rr(-168, -350, 336, 700, 40); ctx.fillStyle = '#22314A'; ctx.fill();
  ctx.save(); rr(-168, -350, 336, 700, 40); ctx.clip();
  const cols = [C.pink, C.cyan, C.yellow, '#9B8CF2', C.pink];
  for (let i = -1; i < 4; i++) {
    const yy = -350 + i * 700 - ((scroll * 700) % 700);
    const k = ((i + Math.floor(scroll)) % 5 + 5) % 5;
    ctx.fillStyle = cols[k]; ctx.fillRect(-168, yy, 336, 700);
    // play triangle + side icons
    ctx.fillStyle = C.white; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(-30, yy + 300); ctx.lineTo(45, yy + 350); ctx.lineTo(-30, yy + 400); ctx.closePath(); ctx.fill();
    for (let j = 0; j < 3; j++) circle(120, yy + 420 + j * 80, 24, C.white);
    rr(-140, yy + 600, 180, 22, 11); ctx.fill(); rr(-140, yy + 636, 120, 18, 9); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.restore();
  rr(-50, -340, 100, 22, 11); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** chat bubble with text. tail: -1 left, 1 right. sc pop scale */
export function bubble(text, x, y, size, bg, fg, tail = -1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.2, h = size * 1.9;
  ctx.fillStyle = bg; rr(-w / 2, -h / 2, w, h, h * 0.4); ctx.fill();
  ctx.beginPath(); ctx.moveTo(tail * w * 0.22, h / 2 - 4); ctx.lineTo(tail * w * 0.38, h / 2 + size * 0.7); ctx.lineTo(tail * w * 0.05, h / 2 - 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}

/** big question mark */
export function qmark(x, y, size, col = C.yellow, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.14; ctx.strokeStyle = C.ink; ctx.strokeText('?', 0, 0); ctx.fillStyle = col; ctx.fillText('?', 0, 0);
  ctx.restore();
}

/** rubber stamp text, slams in with sc */
export function stamp(text, x, y, size, col, rot, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '4px';
  const w = ctx.measureText(text).width + size * 0.9, h = size * 1.6;
  if (w > 960) { const f = 960 / w; ctx.scale(f, f); }
  rr(-w / 2 + 8, -h / 2 + 12, w, h, 26); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2, -h / 2, w, h, 26); ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 10; rr(-w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 16); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.06);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** 10x10 tile grid; n = how many are lit (float) */
export function tiles(cx, cy, size, n, t = 0) {
  const g = size / 10, pad = g * 0.14;
  for (let i = 0; i < 100; i++) {
    const r = Math.floor(i / 10), c = i % 10, x = cx - size / 2 + c * g + pad / 2, y = cy - size / 2 + r * g + pad / 2;
    const on = clamp(n - i);
    rr(x, y, g - pad, g - pad, 10); ctx.fillStyle = on > 0 ? (i === 99 ? C.yellow : C.cyan) : '#1C3350'; ctx.fill();
    if (on > 0 && on < 1) { ctx.globalAlpha = 1 - on; rr(x - 6, y - 6, g - pad + 12, g - pad + 12, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.globalAlpha = 1; }
  }
}

/** token chips row; words: [[text,color]], reveal 0..1 */
export function tokens(x, y, words, size, reveal = 1) {
  ctx.font = `900 ${size}px Inter`; let cx = x;
  const ws = words.map(([w]) => ctx.measureText(w).width + size * 0.8), total = ws.reduce((a, b) => a + b, 0) + 16 * (ws.length - 1);
  cx = x - total / 2;
  words.forEach(([w, col], i) => {
    const p = eob(clamp(reveal * words.length - i));
    if (p > 0) { ctx.save(); ctx.translate(cx + ws[i] / 2, y); ctx.scale(p, p);
      rr(-ws[i] / 2, -size * 0.85, ws[i], size * 1.7, 18); ctx.fillStyle = col; ctx.fill();
      ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(w, 0, size * 0.05); ctx.restore(); }
    cx += ws[i] + 16;
  });
}

/** prompt box with typing text (chars shown = typed) */
export function promptBox(x, y, w, text, typed, t = 0, size = 46) {
  rr(x - w / 2, y - 60, w, 120, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.font = `900 ${size}px Inter`; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const s = text.slice(0, Math.floor(typed)); ctx.fillText(s, x - w / 2 + 36, y + 2);
  if (Math.sin(t * 10) > 0) { const tw = ctx.measureText(s).width; ctx.fillRect(x - w / 2 + 42 + tw, y - 26, 8, 52); }
  circle(x + w / 2 - 62, y, 38, C.cyan); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(x + w / 2 - 78, y - 18); ctx.lineTo(x + w / 2 - 42, y); ctx.lineTo(x + w / 2 - 78, y + 18); ctx.closePath(); ctx.fill();
}

/** bell icon, ring = swing angle */
export function bell(x, y, s, ring = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ring); ctx.scale(s, s);
  circle(0, -150, 22, C.ink);
  ctx.beginPath(); ctx.moveTo(-110, 60); ctx.quadraticCurveTo(-100, -140, 0, -140); ctx.quadraticCurveTo(100, -140, 110, 60); ctx.lineTo(140, 95); ctx.lineTo(-140, 95); ctx.closePath();
  ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-92, 50); ctx.quadraticCurveTo(-84, -120, 0, -120); ctx.quadraticCurveTo(84, -120, 92, 50); ctx.lineTo(116, 78); ctx.lineTo(-116, 78); ctx.closePath();
  ctx.fillStyle = C.yellow; ctx.fill();
  circle(0, 120, 34, C.ink); circle(0, 120, 22, C.yellow);
  ctx.restore();
}

/** the follow button; press 0..1 (pressed in), done = turns to FOLLOWING */
export function followBtn(x, y, s, press = 0, done = false) {
  ctx.save(); ctx.translate(x, y + press * 14 * s); ctx.scale(s, s);
  rr(-300 + 6, -80 + 16 - press * 14, 600, 160, 80); ctx.fillStyle = C.ink; ctx.fill();
  rr(-300, -80, 600, 160, 80); ctx.fillStyle = done ? C.white : C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.font = '900 76px Inter'; ctx.fillStyle = done ? C.ink : C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(done ? '✓ FOLLOWING' : '+ FOLLOW', 0, 4);
  ctx.restore();
}

/** pointer hand (flat cyan robot hand with a finger) */
export function tapHand(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-16, -110, 32, 110, 16); ctx.fillStyle = C.cyan; ctx.fill();
  circle(0, 40, 70, C.cyan); rr(-40, 60, 80, 160, 30); ctx.fillStyle = R.shade; ctx.fill();
  ctx.restore();
}

/** a thick boring textbook */
export function book(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-200, -150, 400, 300, 18); ctx.fillStyle = '#7A8597'; ctx.fill();
  rr(-200, 110, 400, 60, [0, 0, 18, 18]); ctx.fillStyle = C.white; ctx.fill();
  for (let i = 0; i < 4; i++) line([[-180, 124 + i * 12], [180, 124 + i * 12]], C.gumEdge, 3);
  rr(-200, -150, 400, 270, 18); ctx.fillStyle = '#5B6678'; ctx.fill();
  ctx.font = '900 64px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THEORY', 0, -30);
  ctx.font = '900 30px Inter'; ctx.fillText('VOL. 1 of 47', 0, 40);
  ctx.restore();
}

/** small agent icon: robot head with a wrench */
export function agentIcon(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -80, 180, 150, 40); ctx.fillStyle = R.body; ctx.fill();
  rr(-66, -56, 132, 100, 26); ctx.fillStyle = R.screen; ctx.fill();
  circle(-28, -8, 14, C.cyan); circle(28, -8, 14, C.cyan);
  line([[0, -80], [0, -112]], R.joint, 10); circle(0, -120, 14, C.yellow);
  ctx.save(); ctx.translate(110, 40); ctx.rotate(-0.6 + Math.sin(t * 8) * 0.25);
  rr(-12, -10, 24, 100, 10); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -20, 34, 0, TAU); ctx.fill(); rr(-12, -62, 24, 40, 6); ctx.fillStyle = C.navy; ctx.fill();
  ctx.restore(); ctx.restore();
}

/** lightbulb, on 0..1 */
export function bulb(x, y, s, on = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (on > 0) for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; ctx.globalAlpha = on; line([[Math.cos(a) * 150, -40 + Math.sin(a) * 150], [Math.cos(a) * (150 + 50 * on), -40 + Math.sin(a) * (150 + 50 * on)]], C.yellow, 14); }
  ctx.globalAlpha = 1;
  circle(0, -40, 110, on > 0.5 ? C.yellow : '#E8E2CF');
  rr(-55, 50, 110, 70, 14); ctx.fillStyle = R.joint; ctx.fill();
  for (let i = 0; i < 3; i++) line([[-50, 66 + i * 20], [50, 66 + i * 20]], C.ink, 6);
  ctx.restore();
}

/** radio waves from a point, phase t */
export function waves(x, y, t, a = 1, col = C.yellow) {
  for (let i = 0; i < 3; i++) {
    const p = ((t * 1.4 + i / 3) % 1);
    ctx.globalAlpha = a * (1 - p); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(x, y, 40 + p * 160, k > 0 ? -0.6 : Math.PI - 0.6, k > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
}

/** room variant (set per episode from its day number) */
let VAR = 0;
export function setVariant(v) { VAR = Math.abs(Math.floor(v || 0)); }
const ROOMS = [
  { wall: '#F4F1EA', floor: '#E7E1D3' }, { wall: '#DFF3EA', floor: '#C9E6D8' }, { wall: '#ECE6F7', floor: '#D9D0EE' },
  { wall: '#FBE7DA', floor: '#F0D2BF' }, { wall: '#E3F1F8', floor: '#CBE3EF' }, { wall: '#FFF4CC', floor: '#F2E2A6' },
];
function windowProp(x, y) {
  rr(x, y, 330, 400, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(x + 22, y + 22, 286, 356, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(x + 100, y + 120, 64, 28, C.white); ell(x + 150, y + 106, 46, 32, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(x + 158, y + 22, 14, 356); ctx.fillRect(x + 22, y + 195, 286, 14);
}
function plant(x, y) {
  for (const [dx, dy, r] of [[20, -30, -0.5], [60, -60, 0], [100, -30, 0.5], [40, -90, -0.2], [85, -95, 0.25]]) ell(x + dx, y + dy, 26, 62, C.leaf, r);
  rr(x, y, 120, 130, 14); ctx.fillStyle = C.pot; ctx.fill();
}
function shelf(x, y) {
  rr(x, y, 300, 18, 6); ctx.fillStyle = '#B98A5E'; ctx.fill(); rr(x, y + 160, 300, 18, 6); ctx.fill();
  const cols = [C.red, C.cyan, C.yellow, C.pink, '#6DB36A', '#9B8CF2'];
  for (let i = 0; i < 7; i++) { rr(x + 14 + i * 38, y - 110 + (i % 3) * 12, 32, 110 - (i % 3) * 12, 6); ctx.fillStyle = cols[i % 6]; ctx.fill(); }
  for (let i = 0; i < 4; i++) { rr(x + 20 + i * 66, y + 60 + (i % 2) * 14, 54, 100 - (i % 2) * 14, 8); ctx.fillStyle = cols[(i + 3) % 6]; ctx.fill(); }
}
function poster(x, y) {
  rr(x, y, 280, 360, 18); ctx.fillStyle = C.navy; ctx.fill();
  net(x + 140, y + 160, 200, 200, [3, 4, 2], { r: 12, lw: 3 });
  rr(x + 40, y + 290, 200, 30, 15); ctx.fillStyle = C.yellow; ctx.fill();
}
function lamp(x, y) {
  line([[x, y], [x, y + 520]], C.ink, 12); rr(x - 70, y + 510, 140, 24, 12); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 90, y + 90); ctx.lineTo(x - 50, y - 10); ctx.lineTo(x + 50, y - 10); ctx.lineTo(x + 90, y + 90); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
}
/** the AI room: wall colour and decor change with the episode (setVariant) */
export function aiRoom() {
  const r = ROOMS[VAR % ROOMS.length], d = Math.floor(VAR / ROOMS.length) + VAR;
  fillAll(r.wall);
  ctx.fillStyle = r.floor; ctx.fillRect(-300, 1480, W + 600, 800);
  const right = d % 4;
  if (right === 0) windowProp(640, 230); else if (right === 1) poster(690, 250); else if (right === 2) shelf(680, 420); else windowProp(660, 250);
  const left = (d + 1) % 3;
  if (left === 0) plant(910, 1410 - 130); else if (left === 1) lamp(130, 760); else plant(60, 1280);
}
