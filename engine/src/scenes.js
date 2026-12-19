// AI X-Ray scene library. Every scene is a pure function of time, driven by JSON params from the episode.
// make(params, { at }) → { cam, zoom, note, draw(lt, d, t), cues: [[dt, type, opts]] }
// `at(word)` = seconds from scene start to that spoken word in the same line (null when not given).
// Layout rule: keep content between y 230 and 1250 (badge above, captions at y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, line, circle, rr } from './core/lib.js';
import * as K from './core/kit.js';
import * as A from './core/ai.js';
import { EXTRA } from './extra.js';
import { EXTRA2, EXTRA3 } from './extra2.js';
import { EXTRA4 } from './extra4.js';

const pop = (lt, a, d = 0.25) => (a == null ? 1 : lt > a ? eob(seg(lt, a, a + d)) : 0);
const on = (lt, a) => a == null || lt > a;
const blink = (t) => ((t % 3.1) < 0.12 ? 'closed' : 'n');
const COL = { cyan: C.cyan, yellow: C.yellow, pink: C.pink, red: C.red, white: C.white, orange: '#FF9F45', green: '#6DB36A', purple: '#9B8CF2' };
const col = (c, d = C.cyan) => COL[c] || c || d;

function sunburst(cx, cy, lt, base = C.yellow, ray = '#FFE27A') {
  fillAll(base);
  for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(i / 14 * Math.PI * 2 + lt * 0.15); ctx.fillStyle = ray; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1700); ctx.lineTo(90, -1700); ctx.closePath(); ctx.fill(); ctx.restore(); }
}
export function background(kind, t, lt) {
  if (kind === 'xray') return K.xray(t);
  if (kind === 'yellow') return sunburst(540, 700, lt);
  if (kind === 'pink') { fillAll(C.pink); for (let i = 0; i < 6; i++) circle(rnd(i) * W, rnd(i + 5) * 1300, 90 + rnd(i + 2) * 80, C.pinkLight); return; }
  if (kind === 'cyan') return sunburst(540, 700, lt, C.cyan, '#7FE0F0');
  if (kind === 'plain') return fillAll(C.bg);
  return A.aiRoom();
}

/** small icons used by panels / flow / compare */
export function icon(kind, x, y, s, t, lt = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  switch (kind) {
    case 'net': A.net(0, 0, 300, 220, [3, 4, 4, 2], { r: 14, t, lit: clamp(lt * 1.5) }); break;
    case 'tokens': A.tokens(0, 0, [['I', '#6DB36A'], ['love', C.yellow], ['AI', C.pink]], 46, clamp(lt * 2.5)); break;
    case 'prompt': A.promptBox(0, 0, 360, 'Ask AI', lt * 12, t, 40); break;
    case 'agent': A.agentIcon(0, 0, 1, t); break;
    case 'bulb': A.bulb(0, 20, 0.7, 1); break;
    case 'phone': A.phone(0, 0, 0.32, t * 0.6, t); break;
    case 'chat': A.bubble('Hi!', -40, -30, 60, C.white, C.ink, -1, 1); A.bubble('...', 60, 60, 60, C.cyan, C.ink, 1, 1); break;
    case 'book': A.book(0, 0, 0.6, 0); break;
    case 'robot': A.robot({ x: 0, y: 40, s: 0.3, eyes: 'happy', mouth: 'grin', t }); break;
    case 'brain': A.net(0, 0, 220, 200, [3, 5, 3], { r: 14, t, col: C.pink }); break;
    case 'data': for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { rr(-150 + c * 62, -110 + r * 58, 50, 46, 8); ctx.fillStyle = (r + c) % 3 ? C.cyan : C.yellow; ctx.fill(); } break;
    case 'image': rr(-140, -110, 280, 220, 20); ctx.fillStyle = C.sky; ctx.fill(); circle(70, -50, 30, C.yellow);
      ctx.beginPath(); ctx.moveTo(-140, 110); ctx.lineTo(-40, -10); ctx.lineTo(40, 70); ctx.lineTo(90, 20); ctx.lineTo(140, 110); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill(); break;
    case 'gear': ctx.fillStyle = C.yellow; for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i / 8 * Math.PI * 2 + t); ctx.fillRect(-22, -120, 44, 50); ctx.restore(); } circle(0, 0, 90, C.yellow); circle(0, 0, 36, C.navy); break;
    case 'lock': rr(-90, -10, 180, 140, 24); ctx.fillStyle = C.yellow; ctx.fill(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, -10, 62, Math.PI, 0); ctx.stroke(); circle(0, 50, 20, C.ink); break;
    case 'search': ctx.strokeStyle = C.cyan; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(-20, -20, 80, 0, Math.PI * 2); ctx.stroke(); line([[40, 40], [110, 110]], C.cyan, 30); break;
    default: { ctx.font = '900 120px Inter'; ctx.fillStyle = C.yellow; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(kind || '?').slice(0, 3).toUpperCase(), 0, 0); }
  }
  ctx.restore();
}

const POSE = {
  wave: (lt) => ({ armR: 2.5 + Math.sin(lt * 9) * 0.3, armL: 0.15, eyes: 'happy', mouth: 'smile' }),
  happy: () => ({ armR: 1.3, armL: 1.3, eyes: 'happy', mouth: 'grin' }),
  thumbs: () => ({ armR: 1.3, armL: 0.15, eyes: 'happy', mouth: 'grin', thumb: true }),
  think: (lt) => ({ armR: 2.2, armL: 0.15, eyes: 'squint', mouth: 'flat', look: Math.sin(lt * 1.5) * 0.6 }),
  point: () => ({ armR: 1.9, armL: 0.15, eyes: 'n', mouth: 'smile', look: 1 }),
  squint: (lt) => ({ eyes: 'squint', mouth: 'flat', look: Math.sin(lt * 4) }),
  shrug: () => ({ armR: 1.1, armL: 1.1, eyes: 'n', mouth: 'flat' }),
  wow: () => ({ armR: 2.6, armL: 2.6, eyes: 'wide', mouth: 'o' }),
  talk: (lt, t) => ({ armR: 0.5 + Math.sin(lt * 3) * 0.2, armL: 0.3, eyes: blink(t), mouth: Math.sin(lt * 14) > 0 ? 'o' : 'smile' }),
  wink: () => ({ armR: 2.6, armL: 0.15, eyes: 'wink', mouth: 'grin' }),
};

export const SCENES = {
  /** series welcome after the hook: DAY n + challenge pill + waving robot. {day} */
  welcome(p, { at }) {
    const a = at('day', 0.2);
    return { cam: [540, 700], zoom: 0.08, note: `welcome day ${p.day}`, cues: [[a, 'pop'], [a + 0.5, 'sparkle', { dur: 0.6 }]],
      draw(lt, d, t) {
        background('cyan', t, lt);
        const q = lt > a ? eob(seg(lt, a, a + 0.3)) : 0;
        if (q > 0) bigText(`DAY ${p.day}`, 540, 420, 220, C.white, -0.04, q);
        K.pill('100 DAYS AI CHALLENGE', 540, 640, 54, C.ink, C.yellow, pop(lt, a + 0.35));
        A.robot({ x: 540, y: 1060, s: 0.5, eyes: 'happy', mouth: 'grin', t, armR: 2.5 + Math.sin(lt * 9) * 0.3, armL: 0.15 });
      } };
  },

  /** thumbnail cover (first ~0.4 s): big title, day pill, robot. {title, sub, bg} */
  cover(p) {
    return { cam: [540, 760], zoom: 0, note: 'cover / thumbnail', cues: [],
      draw(lt, d, t) {
        background(p.bg || 'yellow', 0, 0);
        const words = String(p.title || '').toUpperCase().split(' ');
        const lines = []; let cur = '';
        words.forEach((w) => { if ((cur + ' ' + w).trim().length > 8 && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
        if (cur) lines.push(cur);
        const size = lines.length > 2 ? 140 : 170;
        lines.forEach((ln, j) => bigText(ln, 540, 330 + j * size * 1.05, size, j === lines.length - 1 ? (p.bg === 'yellow' || !p.bg ? C.cyan : C.yellow) : C.white, -0.03));
        if (p.sub) K.pill(p.sub, 540, 330 + lines.length * size * 1.05 + 20, 52, C.ink, C.white, 1);
        A.robot({ x: 540, y: 1260, s: 0.62, eyes: 'happy', mouth: 'grin', t: 0, armR: 2.5, armL: 0.15 });
      } };
  },

  /** Byte the robot. {bg, pose, size: full|close|small|left, pill:{text,at,color}, big:{text,at}, bubbles:[{text,at,color}], antenna} */
  robot(p, { at }) {
    const size = p.size || 'full';
    const pos = { full: [540, 880, 0.84], close: [540, 1250, 1.55], small: [540, 1020, 0.55], left: [330, 920, 0.7] }[size] || [540, 880, 0.84];
    const pillAt = p.pill && at(p.pill.at), bigAt = p.big && at(p.big.at);
    const bub = (p.bubbles || []).map((b) => ({ ...b, a: at(b.at) }));
    const cues = [];
    if (p.pill) cues.push([pillAt ?? 0.3, 'pop']);
    if (p.big) cues.push([bigAt ?? 0.3, 'boing', { gain: 0.5 }]);
    bub.forEach((b) => cues.push([b.a ?? 0.2, 'pop']));
    const bubPos = [[260, 380], [830, 320], [300, 600], [800, 560]];
    return { cam: [540, size === 'close' ? 600 : 720], zoom: size === 'close' ? 0.16 : 0.08, note: `robot ${p.pose || 'talk'} on ${p.bg || 'room'}`, cues,
      draw(lt, d, t) {
        background(p.bg, t, lt);
        const pose = (POSE[p.pose] || POSE.talk)(lt, t);
        A.robot({ x: pos[0], y: pos[1], s: pos[2], t, antenna: p.antenna ? 1 : 0, tilt: Math.sin(lt * 2) * 0.02, ...pose });
        if (p.antenna) A.waves(pos[0], pos[1] - 565 * pos[2], lt, 1);
        bub.forEach((b, j) => { const [x, y] = bubPos[j % 4]; A.bubble(b.text, x, y, b.size || 60, col(b.color, [C.white, C.cyan, C.yellow, C.pink][j % 4]), C.ink, x < 540 ? 1 : -1, pop(lt, b.a ?? 0.2)); });
        if (p.pill) K.pill(p.pill.text, 540, 300, 70, C.ink, col(p.pill.color, C.cyan), pop(lt, pillAt ?? 0.3));
        if (p.big && on(lt, bigAt ?? 0.3)) bigText(p.big.text, size === 'left' ? 780 : 820, 420, p.big.size || 100, col(p.big.color, C.yellow), -0.1, eob(seg(lt, bigAt ?? 0.3, (bigAt ?? 0.3) + 0.2)));
      } };
  },

  /** x-ray robot: the network inside lights up. {gold:{at}, qmarks:{at}, bulb:{at}, label} */
  xray(p, { at }) {
    const g = p.gold && at(p.gold.at, 0.3), q = p.qmarks && at(p.qmarks.at, 0.5), b = p.bulb && at(p.bulb.at, 0.3);
    const cues = [[0.1, 'sparkle', { dur: 0.8 }]];
    if (p.qmarks) cues.push([q, 'boing', { gain: 0.5 }]);
    if (p.bulb) cues.push([b, 'sparkle', { dur: 0.8 }]);
    return { cam: [540, 520], zoom: 0.2, note: 'x-ray robot network', cues,
      draw(lt, d, t) {
        K.xray(t);
        A.robot({ x: 540, y: 1180, s: 1.42, xray: true, netLit: eio(seg(lt, 0.05, 0.9)), gold: p.gold && lt > g ? 1 : 0, t });
        if (p.qmarks) { A.qmark(880, 340, 230, C.yellow, 0.15, pop(lt, q, 0.3)); A.qmark(200, 420, 150, C.yellow, -0.2, pop(lt, q + 0.12, 0.3)); }
        if (p.bulb) A.bulb(860, 330, 0.9 * pop(lt, b, 0.3), clamp((lt - b) * 4));
        if (p.label) K.pill(p.label, 540, 300, 56, C.cyan, C.ink, pop(lt, 0.4));
      } };
  },

  /** neural network diagram. {layers, labels:[...], path:{at}, outputs:[{text, at, hot}], input:{text}} */
  network(p, { at }) {
    const layers = p.layers || [4, 6, 6, 2];
    const pa = p.path && at(p.path.at, 0.6);
    const outs = (p.outputs || []).map((o) => ({ ...o, a: at(o.at) }));
    const cues = [[0.1, 'slide', { dur: 0.8 }]];
    if (p.path) cues.push([pa, 'sparkle', { dur: 0.7 }]);
    outs.forEach((o) => cues.push([o.a ?? 1, 'pop']));
    return { cam: [540, 760], zoom: 0.08, note: 'network diagram', cues,
      draw(lt, d, t) {
        K.xray(t);
        const labels = p.labels || ['INPUT', 'HIDDEN', 'OUTPUT'];
        labels.forEach((s, j) => { ctx.font = `900 ${s.length > 9 ? 36 : 44}px Inter`; ctx.fillStyle = C.cyan; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 160 + j * (760 / (labels.length - 1)), 330); });
        const hot = p.path ? layers.map((n, l) => [l, Math.min(n - 1, Math.floor(n / 2) - (l % 2))]) : null;
        A.net(540, 790, 760, 720, layers, { lit: eio(seg(lt, 0, 0.9)), r: 22, lw: 3, t, hot, hotP: p.path ? clamp((lt - pa) / 0.8) : 0 });
        if (p.input) K.pill(p.input.text, 200, 1200, 48, C.ink, C.white, pop(lt, 0.3));
        outs.forEach((o, j) => K.pill(o.text, 800, 560 + j * 440, 42, o.hot ? C.yellow : '#1E3352', o.hot ? C.ink : '#9FB3C8', pop(lt, o.a ?? 1)));
      } };
  },

  /** sentence → token chips → ids. {sentence, tokens:[...], ids:[...], idsAt} */
  tokens(p, { at }) {
    const ta = at(p.tokensAt, 0.4), ia = at(p.idsAt, ta + 1.0);
    const cols = [C.cyan, C.yellow, C.pink, '#6DB36A', '#FF9F45', '#9B8CF2'];
    return { cam: [540, 720], zoom: 0.08, note: 'tokens', cues: [[ta, 'pop'], [ia, 'sparkle', { dur: 0.6 }]],
      draw(lt, d, t) {
        A.aiRoom();
        rr(70, 300, 940, 860, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
        ctx.font = '900 66px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(`“${p.sentence}”`, 540, 420);
        const toks = (p.tokens || p.sentence.split(' ')).map((w, j) => [w, cols[j % cols.length]]);
        A.tokens(540, 600, toks, toks.length > 4 ? 46 : 58, lt > ta ? clamp((lt - ta) / 0.8) : 0);
        if (lt > ia && p.ids) {
          const n = p.ids.length, sp = 820 / n;
          p.ids.forEach((id, j) => { const x = 130 + sp * (j + 0.5), q = eob(seg(lt, ia + j * 0.12, ia + j * 0.12 + 0.3));
            if (q <= 0) return; ctx.save(); ctx.globalAlpha = clamp(q); K.arrow(x, 720, 70, Math.PI / 2, 1); ctx.restore();
            ctx.save(); ctx.translate(x, 900); ctx.scale(q, q); ctx.font = '900 56px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.fillText(String(id), 0, 0); ctx.restore(); });
        }
      } };
  },

  /** big stamp on a sunburst. {text, at, bg, color, robot:true} */
  stamp(p, { at }) {
    const a = at(p.at, 0.4);
    return { cam: [540, 700], zoom: 0.08, note: `stamp ${p.text}`, cues: [[a + 0.12, 'slam']],
      draw(lt, d, t) {
        background(p.bg || 'yellow', t, lt);
        if (p.robot !== false) A.robot({ x: 540, y: 980, s: 0.74, eyes: lt > a ? 'squint' : 'n', mouth: 'grin', t, armL: 0.6, armR: 0.6 });
        if (lt > a) A.stamp(p.text, 540, 380, p.size || 112, col(p.color, C.white), -0.08, lerp(2.2, 1, eo(seg(lt, a, a + 0.18))));
      } };
  },

  /** calendar drop. {big, small, bg} */
  calendar(p) {
    return { cam: [540, 760], zoom: 0.1, note: `calendar ${p.big} ${p.small}`, cues: [[0.35, 'thud']],
      draw(lt, d, t) { background(p.bg || 'room', t, lt); K.calendar(540, lerp(-500, 740, eob(seg(lt, 0, 0.4))), 1.2, String(p.big), p.small || '', Math.sin(lt * 3) * 0.04); } };
  },

  /** grid of tiles filling up. {n: total lit at end (default 100), highlight: index} */
  tiles(p) {
    return { cam: [540, 740], zoom: 0.1, note: 'tiles', cues: [[0.1, 'slide', { dur: 1.2 }]],
      draw(lt, d, t) { K.xray(t); A.tiles(540, 740, 860, eio(seg(lt, 0.1, Math.max(0.5, d - 0.1))) * ((p.n ?? 100) + 0.99), t); } };
  },

  /** stopwatch. {label, at} */
  stopwatch(p, { at }) {
    const a = at(p.at, 0.2);
    return { cam: [540, 720], zoom: 0.08, note: 'stopwatch', cues: [[a, 'tock'], [a + 0.5, 'tock'], [a + 1, 'tock']],
      draw(lt, d, t) {
        A.aiRoom(); const q = eob(clamp((lt - a) * 3));
        A.robot({ x: 300, y: 980, s: 0.55, eyes: 'happy', mouth: 'grin', t, armR: 2.0 });
        if (lt > a) { K.stopwatch(740, 690, 1.0 * q, (lt - a) * 2.4); if (p.label) K.pill(p.label, 740, 980, 60, C.red, C.white, q); }
      } };
  },

  /** red X over a thing. {object: book|text, text, at} */
  redx(p, { at }) {
    const a = at(p.at, 0.8);
    return { cam: [540, 720], zoom: 0.08, note: `red X on ${p.text || p.object}`, cues: [[0.3, 'thud'], [a + 0.08, 'slam']],
      draw(lt, d, t) {
        A.aiRoom(); const y = lerp(-300, 640, eob(seg(lt, 0, 0.35)));
        if (p.object === 'book') A.book(540, y, 1.5, 0.05);
        else { rr(140, y - 170, 800, 340, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.stroke();
          ctx.font = `900 ${p.size || 90}px Inter`; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.text || '', 540, y + 6); }
        A.robot({ x: 900, y: 1080, s: 0.4, eyes: lt > a ? 'happy' : 'n', mouth: lt > a ? 'grin' : 'flat', t });
        if (lt > a) K.redX(540, 640, lerp(1.6, 0.9, eo(seg(lt, a, a + 0.18))), 1);
      } };
  },

  /** up to 4 panels popping on their words. {items:[{icon, label, at}]} */
  panels(p, { at }) {
    const items = (p.items || []).slice(0, 4).map((it, j) => ({ ...it, a: j === 0 ? Math.min(at(it.at, 0.2), 0.25) : at(it.at, 0.2) }));
    const n = items.length, posN = n <= 2 ? [[540, 470], [540, 990]] : [[290, 470], [790, 470], [290, 990], [790, 990]];
    const sz = n <= 2 ? [760, 470] : [470, 470];
    return { cam: [540, 720], zoom: 0.06, note: 'panels', cues: items.map((it) => [it.a, 'pop']),
      draw(lt, d, t) {
        K.xray(t);
        items.forEach((it, j) => {
          const [cx, cy] = posN[j], q = pop(lt, it.a, 0.3); if (q <= 0) return;
          ctx.save(); ctx.translate(cx, cy); ctx.scale(q, q); ctx.translate(-cx, -cy);
          rr(cx - sz[0] / 2, cy - sz[1] / 2 + 5, sz[0], sz[1] - 10, 40); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke();
          icon(it.icon, cx, cy - 40, 1, t, lt - it.a);
          K.pill(it.label, cx, cy + 175, 40, C.cyan, C.ink, 1);
          ctx.restore();
        });
      } };
  },

  /** left vs right. {left:{label, icon, color}, right:{...}, winner:{side, at}} */
  compare(p, { at }) {
    const la = Math.min(at(p.left?.at, 0.1), 0.25), ra = at(p.right?.at, 0.5), wa = p.winner && at(p.winner.at, 1.2);
    const cues = [[la, 'pop'], [ra, 'pop']]; if (p.winner) cues.push([wa, 'sparkle', { dur: 0.6 }]);
    return { cam: [540, 720], zoom: 0.06, note: 'compare', cues,
      draw(lt, d, t) {
        A.aiRoom();
        [['left', 280, la], ['right', 800, ra]].forEach(([side, x, a]) => {
          const it = p[side] || {}; const q = pop(lt, a, 0.3); if (q <= 0) return;
          const win = p.winner && p.winner.side === side && lt > wa;
          ctx.save(); ctx.translate(x, 700); ctx.scale(q * (win ? 1 + 0.04 * Math.sin(lt * 8) : 1), q); ctx.translate(-x, -700);
          rr(x - 230, 380, 460, 640, 40); ctx.fillStyle = col(it.color, side === 'left' ? C.cyan : C.yellow); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = win ? 16 : 8; ctx.stroke();
          rr(x - 190, 420, 380, 380, 30); ctx.fillStyle = C.navy; ctx.fill();
          icon(it.icon, x, 610, 0.85, t, lt - a);
          ctx.font = '900 54px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(it.label || '', x, 890); if (it.sub) { ctx.font = '900 34px Inter'; ctx.fillText(it.sub, x, 960); }
          ctx.restore();
        });
        if (pop(lt, ra) > 0) bigText('VS', 540, 700, 90, C.white, 0, pop(lt, ra));
        if (p.winner && lt > wa) bigText('✓', p.winner.side === 'left' ? 280 : 800, 330, 120, C.yellow, 0, eob(seg(lt, wa, wa + 0.2)));
      } };
  },

  /** huge kinetic word. {text, sub, at, bg, color} */
  bigword(p, { at }) {
    const a = at(p.at, 0.02);
    return { cam: [540, 700], zoom: 0.1, note: `bigword ${p.text}`, cues: [[a, 'boing', { gain: 0.5 }]],
      draw(lt, d, t) {
        background(p.bg || 'yellow', t, lt);
        const len = p.text.length, size = Math.min(260, 1500 / Math.max(3, len));
        if (lt > a) bigText(p.text, 540, 640, size, col(p.color, C.white), -0.05, eob(seg(lt, a, a + 0.25)));
        if (p.sub) K.pill(p.sub, 540, 900, 56, C.ink, C.white, pop(lt, a + 0.35));
      } };
  },

  /** prompt box typing, then AI reply bubble. {text, reply, at} */
  prompt(p, { at }) {
    const a = at(p.at, 0.2), ra = at(p.replyAt, a + Math.min(1.6, (p.text || '').length / 14 + 0.3));
    return { cam: [540, 700], zoom: 0.06, note: 'prompt → reply', cues: [[a, 'slide', { dur: 0.8 }], [ra, 'pop']],
      draw(lt, d, t) {
        A.aiRoom();
        A.promptBox(540, 420, 900, p.text || '', lt > a ? (lt - a) * 16 : 0, t, 46);
        if (p.reply) A.bubble(p.reply, 560, 640, p.replySize || 54, C.cyan, C.ink, -1, pop(lt, ra));
        A.robot({ x: 540, y: 1090, s: 0.42, eyes: lt > ra ? 'happy' : 'n', mouth: 'grin', t });
      } };
  },

  /** boxes with arrows. {items:[{text, at}], bg} */
  flow(p, { at }) {
    const items = (p.items || []).slice(0, 4).map((it) => (typeof it === 'string' ? { text: it } : it)).map((it, j) => ({ ...it, a: j === 0 ? Math.min(at(it.at, 0.2), 0.25) : at(it.at, 0.2 + j * 0.5) }));
    const n = items.length, gap = 900 / n;
    return { cam: [540, 720], zoom: 0.06, note: 'flow', cues: items.map((it) => [it.a, 'pop']),
      draw(lt, d, t) {
        K.xray(t);
        items.forEach((it, j) => {
          const y = 330 + j * gap + gap / 2 - 60, q = pop(lt, it.a, 0.3); if (q <= 0) return;
          if (j > 0) { ctx.save(); ctx.globalAlpha = clamp(q); line([[540, y - gap + 100], [540, y - 50]], C.cyan, 10); ctx.restore(); }
          ctx.save(); ctx.translate(540, y); ctx.scale(q, q);
          rr(-330, -80, 660, 160, 40); ctx.fillStyle = j === n - 1 ? C.yellow : C.cyan; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
          ctx.font = '900 64px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.text, 0, 4);
          ctx.restore();
        });
      } };
  },

  /** gold numbered step cards. {items:[{text, at}]} */
  steps(p, { at }) {
    const items = (p.items || []).slice(0, 4).map((it) => (typeof it === 'string' ? { text: it } : it)).map((it, j) => ({ ...it, a: j === 0 ? Math.min(at(it.at, 0.2), 0.25) : at(it.at, 0.2 + j * 0.5) }));
    return { cam: [540, 700], zoom: 0.06, note: 'steps', cues: items.map((it) => [it.a, 'pop']),
      draw(lt, d, t) {
        background('plain', t, lt);
        items.forEach((it, j) => {
          const y = 380 + j * 210, q = pop(lt, it.a, 0.3); if (q <= 0) return;
          ctx.save(); ctx.translate(lerp(-400, 540, eo(clamp(q))), y);
          rr(-430, -75, 860, 150, 75); ctx.fillStyle = C.yellow; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
          circle(-355, 0, 55, C.ink); ctx.font = '900 64px Inter'; ctx.fillStyle = C.yellow; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(j + 1), -355, 4);
          ctx.fillStyle = C.ink; ctx.font = '900 54px Inter'; ctx.textAlign = 'left'; ctx.fillText(it.text, -270, 4);
          ctx.restore();
        });
      } };
  },

  /** phone scrolling. {} */
  phone(p, { at }) {
    const a = at(p.at, 0.6);
    return { cam: [540, 760], zoom: 0.12, note: 'phone', cues: [[a, 'zip', { gain: 0.6 }]],
      draw(lt, d, t) {
        background(p.bg || 'pink', t, lt);
        const sc = lt < a ? lt * 0.15 : a * 0.15 + eio(seg(lt, a, a + 0.45));
        A.phone(540, 760, 1.15, sc, t); A.tapHand(780, lerp(1100, 560, eio(seg(lt, a - 0.1, a + 0.45))), 0.9);
      } };
  },

  /** follow button + bell. {followAt, bellAt} */
  follow(p, { at }) {
    const fol = at(p.followAt, 0.3), noti = at(p.bellAt, fol + 1.0);
    return { cam: [540, 700], zoom: 0.06, note: 'follow + bell', cues: [[fol, 'pop', { gain: 1.1 }], [noti, 'boing', { gain: 0.45 }]],
      draw(lt, d, t) {
        fillAll(C.bg);
        const press = lt > fol ? Math.sin(clamp((lt - fol) / 0.3) * Math.PI) : 0;
        A.followBtn(540, 430, 1, press, lt > fol + 0.2);
        if (lt < noti) A.tapHand(560, lerp(900, 560, eio(seg(lt, fol - 0.35, fol))) + press * 20, 0.9);
        const ring = lt > noti ? Math.sin((lt - noti) * 22) * 0.35 * Math.exp(-(lt - noti) * 1.6) : 0;
        A.bell(540, 930, pop(lt, noti - 0.05, 0.3), ring);
      } };
  },

  /** end card: calendar flips to next day. {fromDay, to, label, at, pill} */
  endcard(p, { at }) {
    const a = at(p.at, 0.4), pa = at(p.pillAt, a + 0.6);
    return { cam: [540, 700], zoom: 0.05, note: 'end card', cues: [[a, 'zip', { gain: 0.6 }], [a + 0.3, 'pop'], [pa, 'pop']],
      draw(lt, d, t) {
        sunburst(540, 620, lt);
        const f = lt > a ? eio(seg(lt, a, a + 0.3)) : 0;
        ctx.save(); ctx.translate(540, 640); ctx.scale(1, Math.max(0.01, Math.abs(Math.cos(f * Math.PI))));
        K.calendar(0, 0, 0.95, String(f < 0.5 ? (p.fromDay ?? p.to - 1) : p.to), p.label || 'DAY', 0); ctx.restore();
        if (p.pill) K.pill(p.pill, 540, 1010, 56, C.ink, C.white, pop(lt, pa));
        A.robot({ x: 890, y: 1190, s: 0.26, eyes: 'happy', mouth: 'grin', t, armR: 1.3, thumb: true });
      } };
  },
};

Object.assign(SCENES, EXTRA, EXTRA2, EXTRA3, EXTRA4);   // stickman style overrides welcome/endcard/follow/cover
