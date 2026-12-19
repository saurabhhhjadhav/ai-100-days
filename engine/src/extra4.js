// Batch 2+ scenes: single neuron with real maths, two-column comparison, dataset table, photo gallery.
// Pure functions of time; every event lands on a spoken word via at().
import { ctx, W, H, clamp, lerp, seg, eo, eob, fillAll, line, circle, rr, ell } from './core/lib.js';
import * as K from './core/kit.js';
import { stickman } from './extra.js';

const INK = '#16161A', BLUE = '#2F7CF6', RED = '#E5534B', GREEN = '#10A37F', YEL = '#FFD43B';
const pop = (lt, a, d = 0.3) => (a == null ? 1 : lt > a ? eob(seg(lt, a, a + d)) : 0);
const A = (at, w, d) => (w == null ? null : at(w, d));
function paper(bg = '#FFFDF7', floor = '#EFE7D6') {
  fillAll(bg); ctx.fillStyle = floor; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
  ctx.globalAlpha = 0.06; for (let y = 300; y < 1160; y += 44) line([[0, y], [W, y]], '#4FA3E8', 2); ctx.globalAlpha = 1;
}
function txt(s, x, y, size, col = INK, weight = 800, align = 'center', font = 'Inter') {
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}
const MONO = '"DejaVu Sans Mono", monospace';
const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1)).replace('-', '−');
const sgn = (v) => (v >= 0 ? '+' : '−') + fmt(Math.abs(v));
function card(x, y, w, h, fill = '#FFFFFF', stroke = INK, lw = 6, r = 20) {
  rr(x + 6, y + 8, w, h, r); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fill();
  rr(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke();
}
function arrow(x1, y1, x2, y2, col, w) {
  line([[x1, y1], [x2, y2]], col, w); const a = Math.atan2(y2 - y1, x2 - x1), L = 16 + w;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45)); ctx.lineTo(x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45)); ctx.fill();
}

// simple animals for the dataset gallery
function dog(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const dark = col === '#2A2A2E';
  ell(-34, -6, 16, 34, dark ? '#000' : shade(col), -0.35); ell(34, -6, 16, 34, dark ? '#000' : shade(col), 0.35);
  circle(0, 4, 40, col); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 4, 40, 0, 7); ctx.stroke();
  ell(0, 22, 20, 14, dark ? '#55555C' : '#FFF4E0');
  circle(-14, -4, 5, dark ? '#FFFFFF' : INK); circle(14, -4, 5, dark ? '#FFFFFF' : INK); ell(0, 14, 7, 5, INK);
  ctx.restore();
}
function cat(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-36, -10); ctx.lineTo(-28, -52); ctx.lineTo(-6, -30); ctx.moveTo(36, -10); ctx.lineTo(28, -52); ctx.lineTo(6, -30); ctx.fill();
  circle(0, 4, 38, col); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 4, 38, 0, 7); ctx.stroke();
  circle(-13, 0, 5, INK); circle(13, 0, 5, INK); line([[-5, 14], [5, 14]], INK, 3); line([[-20, 14], [-46, 8]], INK, 2); line([[20, 14], [46, 8]], INK, 2);
  ctx.restore();
}
function shade(hex) { const n = parseInt(hex.slice(1), 16); const r = (n >> 16) * 0.75, g = ((n >> 8) & 255) * 0.75, b = (n & 255) * 0.75; return `rgb(${r | 0},${g | 0},${b | 0})`; }

export const EXTRA4 = {
  /** one neuron (perceptron) doing real maths.
   *  {title:{text,at}, inputs:[{label,x,w,at,wAt}], weightsAt, sum:{at}, bias:{value,at}, total:{at},
   *   act:{at}, out:{yes,no,at}, change:{i,w,at}, train:{at}} */
  neuron(p, { at }) {
    const ins = (p.inputs || []).map((q, i) => ({ ...q, a: A(at, q.at, 0.2 + i * 0.3), wa: A(at, q.wAt ?? p.weightsAt, null) }));
    const ti = p.title ? A(at, p.title.at, 0.2) : null, sa = p.sum ? A(at, p.sum.at, 0.5) : null, ba = p.bias ? A(at, p.bias.at, 0.5) : null;
    const tota = p.total ? A(at, p.total.at, 1) : null, aa = p.act ? A(at, p.act.at, 0.5) : null, oa = p.out ? A(at, p.out.at, 1) : null;
    const ca = p.change ? A(at, p.change.at, 0.5) : null, tra = p.train ? A(at, p.train.at, 0.3) : null;
    const cues = []; ins.forEach((q) => { cues.push([q.a, 'pop']); if (q.wa != null) cues.push([q.wa, 'pop']); });
    [sa, ba, aa].forEach((a) => a != null && cues.push([a, 'pop'])); if (oa != null) cues.push([oa, 'ui:success']); if (ca != null) cues.push([ca + 0.3, 'ui:error']);
    const NX = 620, NY = 680, NR = 105;
    return { cam: [540, 720], zoom: 0.03, note: 'single neuron maths', cues,
      draw(lt, d, t) {
        paper();
        const changed = ca != null && lt > ca;
        const wOf = (i) => { let w = ins[i].w; if (changed && p.change.i === i) w = p.change.w; if (tra != null && lt > tra) { const u = clamp((lt - tra) / 2.4); w = lerp(Math.round(Math.sin(lt * 9 + i * 2) * 8), w, eo(u)); } return w; };
        const bias = p.bias ? p.bias.value : 0;
        const n = ins.length, ys = ins.map((_, i) => NY + (i - (n - 1) / 2) * 205);
        // title pill
        if (ti != null) K.pill(p.title.text, 540, 330, 40, GREEN, '#FFFFFF', pop(lt, ti));
        // arrows + input cards
        ins.forEach((q, i) => { const s0 = pop(lt, q.a); if (s0 <= 0) return; const y = ys[i];
          const wOn = q.wa != null && lt > q.wa, w = wOf(i), col = wOn ? (w >= 0 ? BLUE : RED) : '#9AA0AE', lw = wOn ? 4 + Math.min(12, Math.abs(w) * 2) : 4;
          ctx.globalAlpha = clamp(s0); arrow(330, y, NX - NR - 8 + (NY - y) * 0.0, lerp(y, NY, 0.82), col, lw); ctx.globalAlpha = 1;
          ctx.save(); ctx.translate(205, y); ctx.scale(s0, s0); card(-150, -62, 300, 124);
          txt(q.label, -130, -18, 32, INK, 800, 'left'); txt('x = ' + fmt(q.x), -130, 28, 34, '#6B6255', 800, 'left', MONO); ctx.restore();
          if (wOn) { const k = pop(lt, q.wa), mx = lerp(330, NX - NR, 0.5), my = lerp(y, lerp(y, NY, 0.82), 0.5) - 34;
            const fl = changed && p.change.i === i && lt < ca + 0.6 ? 1 + 0.25 * Math.sin((lt - ca) * 20) : 1;
            ctx.save(); ctx.translate(mx, my); ctx.scale(k * fl, k * fl); rr(-62, -28, 124, 56, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
            txt('w ' + sgn(w), 0, 2, 30, INK, 900, 'center', MONO); ctx.restore(); } });
        // the neuron
        const glow = oa != null && lt > oa ? 0.5 + 0.5 * Math.sin(lt * 6) : 0;
        if (glow) { ctx.globalAlpha = 0.25 * glow; circle(NX, NY, NR + 34, YEL); ctx.globalAlpha = 1; }
        circle(NX, NY, NR, '#FFFFFF'); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(NX, NY, NR, 0, 7); ctx.stroke();
        txt('Σ', NX, NY - 10, 96, INK, 900);
        if (ba != null && lt > ba) { const k = pop(lt, ba); ctx.save(); ctx.translate(NX, NY + NR + 44); ctx.scale(k, k); K.pill('bias b = ' + sgn(bias), 0, 0, 28, '#8E44AD', '#FFFFFF', 1); ctx.restore(); }
        // activation inset
        if (aa != null && lt > aa) { const k = pop(lt, aa); ctx.save(); ctx.translate(NX, 395); ctx.scale(k, k); card(-170, -78, 340, 150, '#FFFFFF', INK, 5, 18);
          txt('activation', 0, -52, 24, '#8A8170', 700); line([[-140, 40], [0, 40]], '#C9C2B2', 3); line([[-140, 40], [140, 40]], '#C9C2B2', 2);
          line([[-140, 40], [0, 40], [0, -20], [140, -20]], GREEN, 6); txt('0', 0, 60, 20, '#8A8170', 700); txt('naa', -95, 22, 22, RED, 800); txt('haan', 95, -38, 22, GREEN, 800);
          const tot = ins.reduce((s, q, i) => s + q.x * wOf(i), 0) + bias, mx = clamp(tot / 4, -1, 1) * 130;
          circle(mx, tot > 0 ? -20 : 40, 11, YEL); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(mx, tot > 0 ? -20 : 40, 11, 0, 7); ctx.stroke(); ctx.restore(); }
        // calculation card
        if (sa != null && lt > sa) {
          const parts = ins.map((q, i) => `${fmt(q.x)}×(${sgn(wOf(i))})`).join(' + ');
          const withB = tota != null && lt > tota || (ba != null && tota == null && lt > ba);
          const tot = ins.reduce((s, q, i) => s + q.x * wOf(i), 0) + (withB ? bias : 0);
          const shown = parts + (withB ? ` ${sgn(bias)}` : '');
          const typed = p.sum.instant ? shown : shown.slice(0, Math.floor((lt - sa) * 45));
          ctx.font = `800 34px ${MONO}`; const tw = Math.max(ctx.measureText(shown).width, 300);
          const sc = Math.min(1, 900 / (tw + 60)); ctx.save(); ctx.translate(540, 1078); ctx.scale(sc, sc);
          rr(-(tw + 60) / 2, -80, tw + 60, 160, 22); ctx.fillStyle = INK; ctx.fill();
          txt(typed, -tw / 2, -32, 34, '#FFFFFF', 800, 'left', MONO);
          if (typed.length >= shown.length) { const k = p.sum.instant ? 1 : pop(lt, sa + shown.length / 45, 0.3); ctx.save(); ctx.translate(0, 34); ctx.scale(k, k);
            txt('= ' + sgn(tot), 0, 0, 56, tot > 0 ? '#7CE0B5' : '#FF8A80', 900, 'center', MONO); ctx.restore(); }
          ctx.restore(); }
        // output card
        if (oa != null && lt > oa) { const tot = ins.reduce((s, q, i) => s + q.x * wOf(i), 0) + bias, yes = tot > 0, k = pop(lt, changed ? Math.max(oa, ca + 0.3) : oa, 0.35);
          arrow(NX + NR + 6, NY, 800, NY, INK, 8);
          ctx.save(); ctx.translate(930, NY); ctx.scale(k, k); card(-125, -70, 250, 140, yes ? '#D9F5EA' : '#FDE2DF', yes ? GREEN : RED, 7);
          txt(yes ? 'HAAN (1)' : 'NAA (0)', 0, -26, 26, yes ? GREEN : RED, 900); txt(yes ? p.out.yes : p.out.no, 0, 22, 38, INK, 900); ctx.restore(); }
      } };
  },

  /** two-column comparison. {left:{title,color,at}, right:{title,color,at}, rows:[{label,l,r,lat,rat}]} */
  versus(p, { at }) {
    const L = p.left || {}, R = p.right || {}, la = A(at, L.at, 0.1), ra = A(at, R.at, 0.3);
    const rows = (p.rows || []).map((q, i) => ({ ...q, la: A(at, q.lat, 0.6 + i * 0.5), ra: A(at, q.rat ?? q.lat, 0.8 + i * 0.5) }));
    const cues = [[la, 'pop'], [ra, 'pop']]; rows.forEach((q) => { cues.push([q.la, 'pop']); if (q.ra !== q.la) cues.push([q.ra, 'pop']); });
    const big = !!p.big;
    return { cam: [540, 720], zoom: 0.03, note: 'comparison', cues,
      draw(lt, d, t) {
        paper('#F7F4EC');
        const cols = [[290, L, la, L.color || '#F5A623'], [790, R, ra, R.color || BLUE]];
        line([[540, 300], [540, 1120]], '#D8D0BE', 4);
        if (p.head) { const k = pop(lt, A(at, p.head.at, 0.1)); ctx.save(); ctx.translate(540, 1095); ctx.scale(k, k); K.pill(p.head.text, 0, 0, 40, INK, YEL, 1); ctx.restore(); }
        cols.forEach(([x, S, a, col]) => { const k = pop(lt, a); if (k <= 0) return; ctx.save(); ctx.translate(x, 370); ctx.scale(k, k);
          rr(-235, -66, 470, 132, 32); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); txt(S.title, 0, 3, S.title.length > 12 ? 42 : 56, '#FFFFFF', 900); ctx.restore();
          if (!rows.length && p.icons !== false) { const q = clamp((lt - a) / 0.5), left = x < 540;
            ctx.globalAlpha = q; stickman(x, 1000 - (1 - eo(q)) * 60, 1.15, { pose: left ? (S.pose || 'think') : (S.pose || 'explain'), t, lt, head: left ? (S.head || 'chatbot') : (S.head || 'chatbot'), label: S.label || (left ? 'SEEKH RAHA' : 'JAWAB DE RAHA') });
            ctx.globalAlpha = 1; if (S.sub) K.pill(S.sub, x, 520, 30, INK, '#FFFFFF', q); } });
        const rh = big ? 420 : Math.min(210, 680 / Math.max(1, rows.length));
        rows.forEach((q, i) => { const y = 500 + i * rh + rh / 2 - 10;
          if (q.label && lt > Math.min(q.la, q.ra)) txt(q.label.toUpperCase(), 540, y - rh / 2 + 22, 26, '#8A8170', 800);
          [[290, q.l, q.la, cols[0][3]], [790, q.r, q.ra, cols[1][3]]].forEach(([x, s, a, col]) => { const k = pop(lt, a); if (k <= 0 || !s) return;
            ctx.save(); ctx.translate(x, y + 16); ctx.scale(k, k); const h = big ? 340 : rh - 48; card(-225, -h / 2, 450, h, '#FFFFFF', col, 7, 24);
            let fs = big ? 120 : 56; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(s).width > 400 && fs > 22) { fs -= 2; ctx.font = `900 ${fs}px Inter`; }
            txt(s, 0, 2, fs, INK, 900); ctx.restore(); }); });
      } };
  },

  /** dataset as a table. {title:{text,at}, columns:[..], rows:[[..]...], rowsAt:[w..], labelCol, labelAt, bad:{row,at,fix}, count:{text,at}} */
  table(p, { at }) {
    const cols = p.columns || ['Data', 'Label'], rows = p.rows || [];
    const rat = rows.map((_, i) => (p.rowsAt && p.rowsAt[i] != null ? at(p.rowsAt[i], 0.3 + i * 0.25) : (p.instant ? 0 : 0.3 + i * 0.25)));
    const ti = p.title ? A(at, p.title.at, 0.2) : null, la = p.labelAt ? A(at, p.labelAt, 1) : null, bd = p.bad ? A(at, p.bad.at, 1.2) : null, ct = p.count ? A(at, p.count.at, 1.5) : null;
    const cues = rat.map((a) => [a, 'pop']); if (la != null) cues.push([la, 'ui:check']); if (bd != null) cues.push([bd, 'ui:error']); if (ct != null) cues.push([ct, 'ui:badge']);
    const lc = p.labelCol ?? cols.length - 1;
    return { cam: [540, 720], zoom: 0.03, note: 'dataset table', cues,
      draw(lt, d, t) {
        paper('#F3F6FB', '#DCE3EE');
        if (ti != null) K.pill(p.title.text, 540, 330, 40, INK, YEL, pop(lt, ti));
        const X0 = 70, X1 = 1010, widths = p.widths || cols.map((_, i) => (i === lc && cols.length > 1 ? 0.3 : (0.7 / Math.max(1, cols.length - 1)))), rh = Math.min(135, 600 / Math.max(1, rows.length));
        const xs = []; let acc = X0; widths.forEach((w) => { xs.push(acc); acc += w * (X1 - X0); }); xs.push(X1);
        const Y0 = 430;
        card(X0, Y0, X1 - X0, 84 + rows.length * rh, '#FFFFFF', INK, 6, 18);
        rr(X0, Y0, X1 - X0, 84, [18, 18, 0, 0]); ctx.fillStyle = INK; ctx.fill();
        cols.forEach((c, i) => { const hi = la != null && lt > la && i === lc; if (hi) { rr(xs[i], Y0, xs[i + 1] - xs[i], 84 + rows.length * rh, 0); ctx.globalAlpha = 0.18; ctx.fillStyle = YEL; ctx.fill(); ctx.globalAlpha = 1; }
          txt(c.toUpperCase(), xs[i] + 22, Y0 + 42, 34, hi ? YEL : '#FFFFFF', 900, 'left'); });
        if (la != null && lt > la) { const k = pop(lt, la); ctx.save(); ctx.translate((xs[lc] + xs[lc + 1]) / 2, Y0 - 40); ctx.scale(k, k); K.pill('LABEL', 0, 0, 30, '#F5A623', INK, 1); ctx.restore(); }
        rows.forEach((r, i) => { if (lt < rat[i]) return; const k = clamp((lt - rat[i]) / 0.3), y = Y0 + 84 + i * rh;
          if (i) line([[X0 + 10, y], [X1 - 10, y]], '#E3E7EF', 3);
          const isBad = bd != null && p.bad.row === i && lt > bd, fixed = isBad && p.bad.fixAt && lt > at(p.bad.fixAt, 99);
          ctx.globalAlpha = k;
          if (isBad && !fixed) { rr(X0 + 6, y + 4, X1 - X0 - 12, rh - 8, 10); ctx.fillStyle = '#FDE2DF'; ctx.fill(); }
          r.forEach((cell, j) => { let s = String(cell); if (isBad && fixed && j === lc && p.bad.fix) s = p.bad.fix;
            ctx.font = `700 ${Math.min(42, rh * 0.38)}px Inter`; let fs = Math.min(42, rh * 0.38); while (ctx.measureText(s).width > xs[j + 1] - xs[j] - 36 && fs > 16) { fs -= 1; ctx.font = `700 ${fs}px Inter`; }
            const isLab = j === lc && cols.length > 1; const col = isLab ? (/spam|galat|no|naa/i.test(s) ? RED : /normal|haan|yes|sahi/i.test(s) ? GREEN : INK) : INK;
            txt(s, xs[j] + 22 + (1 - k) * 30, y + rh / 2, fs, col, isLab ? 900 : 700, 'left'); });
          if (isBad && !fixed) { const q = clamp((lt - bd) / 0.3); line([[X0 + 20, y + rh / 2], [lerp(X0 + 20, X1 - 20, q), y + rh / 2]], RED, 6);
            K.pill(p.bad.tag || 'GALAT LABEL!', X1 - 150, y - 6, 24, RED, '#FFFFFF', pop(lt, bd)); }
          ctx.globalAlpha = 1; });
        if (ct != null) { const k = pop(lt, ct); if (k > 0) { ctx.save(); ctx.translate(540, 1100); ctx.scale(k, k); K.pill(p.count.text, 0, 0, 40, GREEN, '#FFFFFF', 1); ctx.restore(); } }
      } };
  },

  /** photo gallery dataset. {tiles:[{kind:'dog'|'cat', color, label}], showAt, labelsAt, count:{text,at},
   *   test:{kind,color,at,answer,ok,answerAt}, many:true} */
  gallery(p, { at }) {
    const tiles = p.tiles || [], sa = A(at, p.showAt, 0.2) ?? 0.2, la = A(at, p.labelsAt, null), ct = p.count ? A(at, p.count.at, 1) : null;
    const te = p.test ? A(at, p.test.at, 1) : null, ans = p.test ? A(at, p.test.answerAt ?? p.test.at, (te ?? 1) + 0.8) : null;
    const cues = [[sa, 'slide', { dur: 0.6 }]]; if (la != null) cues.push([la, 'pop']); if (te != null) cues.push([te, 'slide', { dur: 0.4 }]); if (ans != null) cues.push([ans, p.test.ok ? 'ui:success' : 'ui:error']);
    if (ct != null) cues.push([ct, 'sparkle', { dur: 0.8 }]);
    return { cam: [540, 720], zoom: 0.03, note: 'photo dataset', cues,
      draw(lt, d, t) {
        paper('#F7F4EC');
        const many = !!p.many, cols = many ? 6 : 4, cw = many ? 150 : 210, chh = many ? 150 : 200, gx = 540 - cols * cw / 2, gy = te != null ? 300 : 360;
        const N = many ? 30 : tiles.length;
        for (let i = 0; i < N; i++) { const q = tiles[i % tiles.length] || { kind: 'dog', color: '#E8B25C' }; const a = sa + i * (many ? 0.025 : 0.08); if (lt < a) continue;
          const k = eob(seg(lt, a, a + 0.3)), c = i % cols, r = Math.floor(i / cols), x = gx + c * cw + cw / 2, y = gy + r * chh + chh / 2;
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k); card(-cw / 2 + 10, -chh / 2 + 10, cw - 20, chh - 20, '#FFFFFF', INK, 5, 14);
          (q.kind === 'cat' ? cat : dog)(0, many ? -4 : -14, many ? 0.95 : 1.25, q.color);
          if (la != null && lt > la && q.label && !many) { const s = pop(lt, la + i * 0.05); ctx.save(); ctx.translate(0, chh / 2 - 34); ctx.scale(s, s); K.pill(q.label, 0, 0, 20, q.kind === 'cat' ? '#8E44AD' : '#F5A623', INK, 1); ctx.restore(); }
          ctx.restore(); }
        if (ct != null) { const k = pop(lt, ct); if (k > 0) { ctx.save(); ctx.translate(540, gy + Math.ceil(N / cols) * chh + 50); ctx.scale(k, k); K.pill(p.count.text, 0, 0, 40, GREEN, '#FFFFFF', 1); ctx.restore(); } }
        if (te != null && lt > te) { const k = eob(seg(lt, te, te + 0.4)), y = 940;
          ctx.save(); ctx.translate(300, y + (1 - k) * 200); card(-110, -110, 220, 220, '#FFFFFF', INK, 7, 18); (p.test.kind === 'cat' ? cat : dog)(0, 0, 1.6, p.test.color); K.pill('NAYI PHOTO', 0, -136, 24, INK, '#FFFFFF', 1); ctx.restore();
          arrow(440, y, 560, y, INK, 8);
          if (lt > ans) { const s = pop(lt, ans, 0.35), ok = !!p.test.ok; ctx.save(); ctx.translate(790, y); ctx.scale(s, s);
            card(-200, -80, 400, 160, ok ? '#D9F5EA' : '#FDE2DF', ok ? GREEN : RED, 7); txt('AI:', 0, -36, 28, '#6B6255', 800); txt(p.test.answer, 0, 18, p.test.answer.length > 12 ? 36 : 46, ok ? GREEN : RED, 900); ctx.restore(); } }
      } };
  },

  /** scatter plot. {mode:'labels'|'clusters', k, n, showAt, labelsAt, groupAt, line:{at, kind:'straight'|'wiggly'|'trend'},
   *  residuals:{at}, loss:{at,text}, point:{at, cls, answer}, test:{at}, axes:[x,y], legend:[a,b]} */
  scatter(p, { at }) {
    const n = p.n || 26, k = p.k || 2, sa = A(at, p.showAt, 0.2) ?? 0.2, la = A(at, p.labelsAt, null), ga = A(at, p.groupAt, null);
    const lna = p.line ? A(at, p.line.at, 1) : null, ra = p.residuals ? A(at, p.residuals.at, 1.5) : null, lsa = p.loss ? A(at, p.loss.at, 2) : null;
    const pa = p.point ? A(at, p.point.at, 1.5) : null, pans = p.point ? A(at, p.point.answerAt ?? p.point.at, (pa ?? 1.5) + 0.6) : null, ta = p.test ? A(at, p.test.at, 2) : null;
    const X0 = 140, X1 = 960, Y0 = 330, Y1 = 1060, COLS = ['#2F7CF6', '#E5534B', '#10A37F', '#F5A623'];
    const centers = p.mode === 'trend' ? [] : (p.centers || (k === 3 ? [[0.22, 0.62], [0.75, 0.8], [0.66, 0.2]] : [[0.28, 0.66], [0.72, 0.3], [0.7, 0.75], [0.3, 0.25]])).slice(0, k);
    const R = (i) => { const x = Math.sin(i * 91.7 + (p.seed || 1) * 7) * 43758.5; return x - Math.floor(x); };
    const pts = Array.from({ length: n }, (_, i) => {
      if (p.mode === 'trend') { const x = 0.08 + 0.84 * (i / (n - 1)) + (R(i) - 0.5) * 0.04; return { x, y: 0.2 + 0.6 * x + (R(i + 50) - 0.5) * 0.22, c: 0 }; }
      const c = i % k, a = R(i) * 6.283, r = 0.03 + 0.13 * Math.sqrt(R(i + 99)); return { x: centers[c][0] + Math.cos(a) * r, y: centers[c][1] + Math.sin(a) * r, c }; });
    const testPts = Array.from({ length: 8 }, (_, i) => p.mode === 'trend' ? (() => { const x = 0.1 + 0.8 * R(i + 300); return { x, y: 0.2 + 0.6 * x + (R(i + 400) - 0.5) * 0.22, c: 0 }; })() : (() => { const c = i % k, a = R(i + 200) * 6.283, r = 0.05 + 0.13 * R(i + 250); return { x: centers[c][0] + Math.cos(a) * r, y: centers[c][1] + Math.sin(a) * r, c }; })());
    const X = (u) => X0 + u * (X1 - X0), Y = (v) => Y1 - v * (Y1 - Y0);
    const cues = [[sa, 'ui:drop']]; if (la != null) cues.push([la, 'ui:select']); if (ga != null) cues.push([ga, 'ui:connect']); if (lna != null) cues.push([lna, 'ui:swipe']);
    if (ra != null) cues.push([ra, 'ui:progress-step']); if (lsa != null) cues.push([lsa, 'ui:badge']); if (pa != null) cues.push([pa, 'ui:drop']); if (pans != null) cues.push([pans, p.point.ok === false ? 'ui:error' : 'ui:success']);
    if (ta != null) cues.push([ta, 'ui:error']);
    // fitted curve
    const sorted = pts.slice().sort((a, b) => a.x - b.x);
    const curve = (u) => { const kind = p.line && p.line.kind;
      if (p.mode === 'trend') { if (kind === 'wiggly') { let best = sorted[0]; for (const q of sorted) if (Math.abs(q.x - u) < Math.abs(best.x - u)) best = q;
          const i = sorted.indexOf(best), a = sorted[Math.max(0, i - (best.x > u ? 1 : 0))], b = sorted[Math.min(sorted.length - 1, sorted.indexOf(a) + 1)]; const f = clamp((u - a.x) / ((b.x - a.x) || 1e-6)); return lerp(a.y, b.y, (1 - Math.cos(f * Math.PI)) / 2); }
        return 0.2 + 0.6 * u; }
      if (kind === 'wiggly') return 1 - u + 0.0; return 1 - u; };
    return { cam: [540, 720], zoom: 0.03, note: 'scatter plot', cues,
      draw(lt, d, t) {
        paper();
        line([[X0, Y0 - 20], [X0, Y1], [X1 + 20, Y1]], INK, 6);
        if (p.axes) { txt(p.axes[0], (X0 + X1) / 2, Y1 + 50, 30, '#6B6255', 800); ctx.save(); ctx.translate(X0 - 50, (Y0 + Y1) / 2); ctx.rotate(-Math.PI / 2); txt(p.axes[1], 0, 0, 30, '#6B6255', 800); ctx.restore(); }
        // decision / fit line
        if (lna != null && lt > lna) { const q = eo(clamp((lt - lna) / 0.8)); ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0 - 30, (X1 - X0) * q, Y1 - Y0 + 30); ctx.clip();
          ctx.strokeStyle = p.line.kind === 'wiggly' ? '#8E44AD' : INK; ctx.lineWidth = 8; ctx.setLineDash(p.mode === 'trend' ? [] : [24, 16]); ctx.beginPath();
          if (p.mode === 'trend') for (let u = 0; u <= 1.0001; u += 0.005) { const v = curve(u); u ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)); }
          else if (p.line.kind === 'wiggly') { for (let u = 0; u <= 1.0001; u += 0.004) { let v = 1.02 - u + 0.12 * Math.sin(u * 40) * Math.sin(u * 7); u ? ctx.lineTo(X(u), Y(v)) : ctx.moveTo(X(u), Y(v)); } }
          else { ctx.moveTo(X(0.05), Y(0.98)); ctx.lineTo(X(0.98), Y(0.05)); }
          ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
        // residuals
        if (ra != null && lt > ra) pts.forEach((q, i) => { const s0 = clamp((lt - ra - i * 0.03) / 0.25); if (s0 <= 0) return; const v = curve(q.x); line([[X(q.x), Y(q.y)], [X(q.x), lerp(Y(q.y), Y(v), s0)]], '#E5534B', 9); });
        // points
        pts.forEach((q, i) => { const a = sa + i * 0.03; if (lt < a) return; const s0 = eob(seg(lt, a, a + 0.25));
          let col = p.mode === 'trend' ? '#2F7CF6' : '#8A8F99', x = q.x, y = q.y;
          if (la != null && lt > la) col = COLS[q.c]; if (ga != null && lt > ga) col = COLS[q.c];
          if (ga != null && lt < ga) { x = lerp(q.x, 0.5 + (R(i + 7) - 0.5) * 0.9, 0); }
          circle(X(x), Y(y), 17 * s0, col); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(X(x), Y(y), 17 * s0, 0, 7); ctx.stroke();
          if (la != null && lt > la && p.legend && p.mode !== 'trend') { /* legend below */ } });
        // cluster rings
        if (ga != null && lt > ga) centers.forEach((c, i) => { const q = eob(seg(lt, ga + 0.2 + i * 0.15, ga + 0.55 + i * 0.15)); if (q <= 0) return; ctx.globalAlpha = 0.9; ctx.lineWidth = 6; ctx.strokeStyle = COLS[i]; ctx.setLineDash([14, 10]);
          ctx.beginPath(); ctx.arc(X(c[0]), Y(c[1]), 135 * q, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; if (p.groupNames) K.pill(p.groupNames[i], X(c[0]), Y(c[1]) - 160 * q, 30, COLS[i], '#FFFFFF', q); });
        if (la != null && lt > la && p.legend) p.legend.forEach((g, i) => K.pill(g, 330 + i * 420, 300, 28, COLS[i], '#FFFFFF', pop(lt, la + i * 0.1)));
        // test points (unseen data)
        if (ta != null && lt > ta) testPts.forEach((q, i) => { const s0 = eob(seg(lt, ta + i * 0.06, ta + i * 0.06 + 0.25)); if (s0 <= 0) return;
          ctx.save(); ctx.translate(X(q.x), Y(q.y)); ctx.rotate(0.785); rr(-15 * s0, -15 * s0, 30 * s0, 30 * s0, 4); ctx.fillStyle = '#F5A623'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); });
        if (ta != null && lt > ta && p.test.tag) K.pill(p.test.tag, 540, 1110, 32, '#F5A623', INK, pop(lt, ta + 0.4));
        // new point to classify
        if (pa != null && lt > pa) { const q = p.point, s0 = eob(seg(lt, pa, pa + 0.35)), cx = X(q.x ?? 0.62), cy = Y(q.y ?? 0.62);
          const col = pans != null && lt > pans ? COLS[q.cls ?? 0] : '#FFFFFF'; circle(cx, cy, 26 * s0, col); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, 26 * s0, 0, 7); ctx.stroke();
          txt('?', cx, cy + 2, 30 * s0, pans != null && lt > pans ? '#FFFFFF' : INK, 900);
          if (pans != null && lt > pans && q.answer) K.pill(q.answer, cx, cy - 64, 28, COLS[q.cls ?? 0], '#FFFFFF', pop(lt, pans)); }
        if (lsa != null && lt > lsa) { const kk = pop(lt, lsa); ctx.save(); ctx.translate(540, 1110); ctx.scale(kk, kk); K.pill(p.loss.text, 0, 0, 36, INK, YEL, 1); ctx.restore(); }
      } };
  },

  /** reward grid world. {path:[[c,r]...], rewards:[{c,r,v}], startAt, tries:[{at, path, fail}], score:true, rows, cols} */
  gridworld(p, { at }) {
    const cols = p.cols || 5, rows = p.rows || 5, cs = 150, gx = 540 - cols * cs / 2, gy = 290;
    const goal = p.goal || [cols - 1, 0], traps = p.traps || [[2, 1], [3, 3]], walls = p.walls || [[1, 2], [2, 2]];
    const tries = (p.tries || [{ at: p.startAt, path: p.path || [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [4, 1], [4, 0]] }]).map((q, i) => ({ ...q, a: A(at, q.at, 0.3 + i * 2) }));
    const cues = []; const SPD = p.speed || 5;
    tries.forEach((q) => { cues.push([q.a, 'ui:start']); const end = q.a + (q.path.length - 1) / SPD; cues.push([end, q.fail ? 'ui:error' : 'ui:reward']); });
    const C = (c, r) => [gx + c * cs + cs / 2, gy + r * cs + cs / 2];
    return { cam: [540, 720], zoom: 0.03, note: 'reinforcement grid', cues,
      draw(lt, d, t) {
        paper('#F3F6FB', '#DCE3EE');
        for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) { const [x, y] = C(c, r); rr(x - cs / 2 + 6, y - cs / 2 + 6, cs - 12, cs - 12, 18);
          const isW = walls.some(([a, b]) => a === c && b === r); ctx.fillStyle = isW ? '#3A3F4B' : '#FFFFFF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#C9D2E0'; ctx.stroke(); }
        const GV = p.goalValue || 10; const [gx2, gy2] = C(...goal); circle(gx2, gy2, 58, '#FFD43B'); txt('+' + GV, gx2, gy2 + 2, 36, INK, 900);
        traps.forEach(([c, r]) => { const [x, y] = C(c, r); circle(x, y, 50, '#E5534B'); txt('−10', x, y + 2, 34, '#FFFFFF', 900); });
        let score = p.scoreBase || 0, cur = tries[0];
        tries.forEach((q) => { if (lt > q.a) cur = q; });
        tries.forEach((q) => { if (lt < q.a || q === cur) return; score += q.fail ? -10 : GV; });
        // trail + agent
        { const u = Math.max(0, (lt - cur.a) * SPD), i = Math.min(Math.floor(u), cur.path.length - 1), f = i >= cur.path.length - 1 ? 0 : eo(u - i);
          ctx.globalAlpha = 0.35; for (let j = 1; j <= i; j++) line([C(...cur.path[j - 1]), C(...cur.path[j])], cur.fail ? '#E5534B' : '#10A37F', 14); ctx.globalAlpha = 1;
          const a0 = C(...cur.path[i]), a1 = C(...cur.path[Math.min(i + 1, cur.path.length - 1)]), x = lerp(a0[0], a1[0], f), y = lerp(a0[1], a1[1], f) - Math.abs(Math.sin(f * Math.PI)) * 20;
          rr(x - 40, y - 40, 80, 80, 20); ctx.fillStyle = '#10A37F'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke(); circle(x - 15, y - 6, 7, '#FFFFFF'); circle(x + 15, y - 6, 7, '#FFFFFF'); line([[x - 10, y + 16], [x + 10, y + 16]], '#FFFFFF', 5);
          const done = lt > cur.a && u >= cur.path.length - 1; if (done) { const v = cur.fail ? -10 : GV; score += v; K.pill((v > 0 ? '+' : '−') + Math.abs(v) + (cur.fail ? ' OUCH' : ' REWARD!'), x, y - 80, 30, cur.fail ? '#E5534B' : '#10A37F', '#FFFFFF', pop(lt, cur.a + (cur.path.length - 1) / SPD)); } }
        if (p.score === false) { rr(340, 1070, 400, 80, 40); ctx.fillStyle = INK; ctx.fill(); txt(`TRY ${(tries.indexOf(cur) + 1 + (p.tryBase || 0)).toLocaleString('en-IN')}`, 540, 1110, 34, '#FFFFFF', 900); }
        if (p.score !== false) { rr(270, 1110 - 40, 540, 80, 40); ctx.fillStyle = INK; ctx.fill(); txt(`TRY ${(tries.indexOf(cur) + 1 + (p.tryBase || 0)).toLocaleString('en-IN')}   ·   SCORE ${score > 0 ? '+' : ''}${score}`, 540, 1110, 34, '#FFFFFF', 900); }
      } };
  },

  /** gradient descent on a loss valley. {steps:[...x], startAt, lr:'big'|'small'|'good', labelAt, minAt} */
  valley(p, { at }) {
    const sa = A(at, p.startAt, 0.4) ?? 0.4, ma = A(at, p.minAt, null), la = A(at, p.labelAt, null), slopeA = A(at, p.slopeAt, null);
    const lr = p.lr || 'good', SP = p.speed || 0.55;
    const xs = p.steps || (lr === 'big' ? [-0.85, 0.8, -0.75, 0.72, -0.7, 0.68] : lr === 'small' ? [-0.85, -0.82, -0.79, -0.76, -0.73, -0.70, -0.67] : [-0.85, -0.5, -0.26, -0.12, -0.05, -0.01]);
    const f = (x) => 0.12 + 0.8 * x * x, X = (x) => 540 + x * 420, Y = (v) => 1060 - v * 760;
    const cues = xs.map((_, i) => [sa + i * SP, i ? 'ui:progress-step' : 'ui:start']); if (ma != null) cues.push([ma, 'ui:success']); if (slopeA != null) cues.push([slopeA, 'ui:select']);
    return { cam: [540, 720], zoom: 0.03, note: 'loss valley', cues,
      draw(lt, d, t) {
        paper();
        ctx.beginPath(); for (let x = -1.05; x <= 1.05; x += 0.01) { x > -1.05 ? ctx.lineTo(X(x), Y(f(x))) : ctx.moveTo(X(x), Y(f(x))); } ctx.lineTo(X(1.05), Y(0)); ctx.lineTo(X(-1.05), Y(0)); ctx.closePath();
        const g = ctx.createLinearGradient(0, Y(1), 0, Y(0)); g.addColorStop(0, '#FDE2DF'); g.addColorStop(1, '#D9F5EA'); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); for (let x = -1.05; x <= 1.05; x += 0.01) { x > -1.05 ? ctx.lineTo(X(x), Y(f(x))) : ctx.moveTo(X(x), Y(f(x))); } ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
        txt('LOSS (galti)', 150, 330, 28, '#6B6255', 800, 'left'); if (la == null || lt < la) txt('weight →', 540, 1110, 28, '#6B6255', 800);
        if (ma != null && lt > ma) { K.pill('MINIMUM · sabse kam galti', X(0), Y(f(0)) + 60, 28, '#10A37F', '#FFFFFF', pop(lt, ma)); }
        const u = Math.max(0, (lt - sa) / SP); const i = Math.min(Math.floor(u), xs.length - 1), fr = i >= xs.length - 1 ? 0 : eo(clamp((u - i) * 1.6));
        const x0 = xs[i], x1 = xs[Math.min(i + 1, xs.length - 1)], x = lerp(x0, x1, fr), hop = Math.sin(fr * Math.PI) * (lr === 'big' ? 160 : 40);
        for (let j = 0; j <= i; j++) { ctx.globalAlpha = 0.25; circle(X(xs[j]), Y(f(xs[j])) - 30, 14, '#F5A623'); ctx.globalAlpha = 1; }
        if (slopeA != null && lt > slopeA) { const s = 1.6 * x, a = Math.atan(-s * 760 / 420); ctx.save(); ctx.translate(X(x), Y(f(x))); ctx.rotate(a); line([[-150, 0], [150, 0]], '#2F7CF6', 6); ctx.restore(); K.pill('slope', X(x) + 120, Y(f(x)) - 90, 26, '#2F7CF6', '#FFFFFF', pop(lt, slopeA)); }
        if (p.dark) { const bx = X(x), by = Y(f(x)) - 30 - hop, g2 = ctx.createRadialGradient(bx, by, 90, bx, by, 520); g2.addColorStop(0, 'rgba(8,10,24,0)'); g2.addColorStop(1, 'rgba(8,10,24,0.88)'); ctx.fillStyle = g2; ctx.fillRect(-300, -300, W + 600, 1470);
          for (let k3 = 0; k3 < 30; k3++) { const sx = (k3 * 173) % 1080, sy = 230 + (k3 * 97) % 380; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(lt * 2 + k3); circle(sx, sy, 3, '#FFFFFF'); } ctx.globalAlpha = 1; }
        circle(X(x), Y(f(x)) - 30 - hop, 30, '#F5A623'); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(X(x), Y(f(x)) - 30 - hop, 30, 0, 7); ctx.stroke();
        if (la != null && lt > la) K.pill(p.label || (lr === 'big' ? 'BADE KADAM: kood raha hai!' : lr === 'small' ? 'CHHOTE KADAM: bahut slow' : 'SAHI KADAM'), 540, 1110, 34, lr === 'good' ? '#10A37F' : '#E5534B', '#FFFFFF', pop(lt, la));
        txt('step ' + (i + 1), 930, 330, 30, INK, 900, 'right');
      } };
  },

  /** input → MODEL box → output. {inputs:[{text,at}], box:{text,sub,at}, output:{text,at}} */
  pipe(p, { at }) {
    const ins = (p.inputs || []).map((q, i) => ({ ...q, a: A(at, q.at, 0.2 + i * 0.3) }));
    const ba = p.box ? A(at, p.box.at, 0.1) : 0.1, oa = p.output ? A(at, p.output.at, 1.5) : null;
    const cues = [[ba, 'ui:open']]; ins.forEach((q) => cues.push([q.a, 'ui:paste'])); if (oa != null) cues.push([oa - 0.5, 'ui:processing', { dur: 0.5 }], [oa, 'ui:complete']);
    return { cam: [540, 720], zoom: 0.03, note: 'model as a function', cues,
      draw(lt, d, t) {
        paper('#F3F6FB', '#DCE3EE');
        const n = Math.max(1, ins.length), BX = n > 1 ? 770 : 540, BY = n > 1 ? 600 : 690;
        const iy = (i) => (n > 1 ? 380 + i * 170 : 400), ix = n > 1 ? 250 : 540;
        ins.forEach((q, i) => { const k = pop(lt, q.a); if (k <= 0) return; const y = iy(i);
          ctx.save(); ctx.translate(ix, y); ctx.scale(k, k); const w = n > 1 ? 420 : 520; card(-w / 2, -60, w, 120, '#FFFFFF', BLUE, 7, 24);
          let fs = 46; ctx.font = `800 ${fs}px Inter`; while (ctx.measureText(q.text).width > w - 40 && fs > 24) { fs -= 2; ctx.font = `800 ${fs}px Inter`; } txt(q.text, 0, 2, fs, INK, 800); ctx.restore();
          const x1 = n > 1 ? ix + 215 : 540, y1 = n > 1 ? y : y + 64, x2 = n > 1 ? BX - 250 : 540, y2 = n > 1 ? lerp(y, BY, 0.6) : BY - 150;
          ctx.globalAlpha = clamp(k); arrow(x1, y1, x2, y2, BLUE, 6); ctx.globalAlpha = 1;
          const fl = ((lt - q.a) % 1) / 1; if (oa == null || lt < oa) circle(lerp(x1, x2, fl), lerp(y1, y2, fl), 11, BLUE); });
        const bk = pop(lt, ba, 0.35); if (bk > 0) { ctx.save(); ctx.translate(BX, BY); ctx.scale(bk, bk);
          const busy = oa != null && lt > oa - 0.6 && lt < oa ? 1 : 0, sh = busy ? Math.sin(lt * 60) * 5 : 0; ctx.translate(sh, 0);
          const bw = n > 1 ? 470 : 620, bh = 300;
          rr(-bw / 2 + 12, -bh / 2 + 14, bw, bh, 40); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill(); rr(-bw / 2, -bh / 2, bw, bh, 40); ctx.fillStyle = GREEN; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
          for (let g = 0; g < 2; g++) { ctx.save(); ctx.translate((g ? 1 : -1) * (bw / 2 - 80), -bh / 2 + 70); ctx.rotate(lt * (g ? -2 : 2)); for (let k2 = 0; k2 < 8; k2++) { ctx.rotate(Math.PI / 4); rr(-9, -50, 18, 22, 4); ctx.fillStyle = '#0B6E55'; ctx.fill(); } circle(0, 0, 36, '#0B6E55'); circle(0, 0, 13, GREEN); ctx.restore(); }
          const T = (p.box && p.box.text) || 'MODEL'; let fs = 84; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(T).width > bw - 60) { fs -= 4; ctx.font = `900 ${fs}px Inter`; }
          txt(T, 0, 20, fs, '#FFFFFF', 900); if (p.box && p.box.sub) txt(p.box.sub, 0, 100, 32, '#D9F5EA', 800); ctx.restore(); }
        if (oa != null && lt > oa) { const k = pop(lt, oa, 0.35), oy = n > 1 ? 1000 : 1035; arrow(BX, BY + 158, BX, oy - 72, INK, 9);
          ctx.save(); ctx.translate(BX, oy); ctx.scale(k, k); card(-230, -62, 460, 124, YEL, INK, 8, 28); txt(p.output.text, 0, 3, 60, INK, 900); ctx.restore(); }
      } };
  },

  /** a wall of knobs (parameters) that turn during training. {count:{text,at}, turnAt, settleAt} */
  knobs(p, { at }) {
    const ca = p.count ? A(at, p.count.at, 0.2) : null, ta = A(at, p.turnAt, null), sa2 = 0.1;
    const cues = [[sa2, 'ui:drop']]; if (ca != null) cues.push([ca, 'ui:badge']); if (ta != null) cues.push([ta, 'ui:processing', { dur: 1.6 }], [ta + 1.8, 'ui:complete']);
    const R = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
    return { cam: [540, 720], zoom: 0.03, note: 'parameters as knobs', cues,
      draw(lt, d, t) {
        paper('#F7F4EC');
        const cols = 6, rows = 6, cs = 128, gx = 540 - cols * cs / 2 + cs / 2, gy = 420;
        for (let i = 0; i < cols * rows; i++) { const c = i % cols, r = Math.floor(i / cols), x = gx + c * cs, y = gy + r * cs, a = sa2 + i * 0.012; if (lt < a) continue; const k = eob(seg(lt, a, a + 0.25));
          let ang = (R(i) - 0.5) * 4; if (ta != null && lt > ta) { const u = clamp((lt - ta) / 1.8); ang = lerp(ang + Math.sin(lt * 9 + i) * 1.2 * (1 - u), (R(i + 40) - 0.5) * 2.6, eo(u)); }
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(0, 4, 50, 'rgba(0,0,0,0.15)'); circle(0, 0, 50, '#FFFFFF'); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.stroke();
          for (let m = -3; m <= 3; m++) { const aa = -Math.PI / 2 + m * 0.4; line([[Math.cos(aa) * 40, Math.sin(aa) * 40], [Math.cos(aa) * 48, Math.sin(aa) * 48]], '#B8B0A0', 3); }
          ctx.rotate(ang * 0.6); line([[0, 0], [0, -36]], ang > 0 ? BLUE : RED, 8); circle(0, 0, 9, INK); ctx.restore(); }
        if (ca != null) { const k = pop(lt, ca); if (k > 0) { ctx.save(); ctx.translate(540, 300); ctx.scale(k, k); K.pill(p.count.text, 0, 0, 46, INK, YEL, 1); ctx.restore(); } }
        if (ta != null && lt > ta) K.pill(lt < ta + 1.8 ? 'TRAINING: knobs ghoom rahe hain…' : 'SET HO GAYE!', 540, 1110, 30, lt < ta + 1.8 ? '#F5A623' : GREEN, lt < ta + 1.8 ? INK : '#FFFFFF', 1);
      } };
  },
};
