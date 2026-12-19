// Premium insert styles, rebuilt in 2D to sit inside the stickman series:
// board (whiteboard + real code), tree (Dan Koe line art), steps (minimalistic graphics),
// space (Kurzgesagt-style scale), route (map route). All are pure functions of time, events on spoken words.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, line, circle, rr, ell } from './core/lib.js';
import * as K from './core/kit.js';
import { stickman } from './extra.js';

const INK = '#16161A';
const pop = (lt, a, d = 0.25) => (a == null ? 1 : lt > a ? eob(seg(lt, a, a + d)) : 0);
const quietText = (txt, y, a, col = '#FFFFFF', size = 56) => { if (!txt || a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `400 ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 540, y); ctx.restore(); };

// ---------- seeded tree for the Dan Koe look ----------
function buildTree(depth, seed) {
  const segs = []; let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  (function grow(x, y, ang, len, d) {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    segs.push({ x, y, x2, y2, d });
    if (d >= depth) return;
    const spread = 0.32 + r() * 0.22;
    grow(x2, y2, ang - spread, len * (0.74 + r() * 0.06), d + 1);
    grow(x2, y2, ang + spread, len * (0.74 + r() * 0.06), d + 1);
  })(540, 1180, -Math.PI / 2, 210, 1);
  return segs;
}

export const EXTRA2 = {
  /** whiteboard with real code typed in marker. {code:[...lines], strikeLine, strikeAt, tag:{text,at,color}, typeAt, stick:{pose}} */
  board(p, { at }) {
    const ta = at(p.typeAt, 0.2), sa = p.strikeAt != null ? at(p.strikeAt) : null, ga = p.tag ? at(p.tag.at, 1.2) : null;
    const code = p.code || [];
    const cues = [[ta, 'slide', { dur: 0.8 }]]; if (sa != null) cues.push([sa, 'slam']); if (ga != null) cues.push([ga, 'pop']);
    return { cam: [540, 760], zoom: 0.05, note: 'whiteboard', cues,
      draw(lt, d, t) {
        fillAll('#EADFCB'); ctx.fillStyle = '#C9A57A'; ctx.fillRect(-300, 1150, W + 600, 900); line([[-300, 1150], [W + 300, 1150]], INK, 10);
        rr(70, 220, 940, 620, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#8A93A6'; ctx.stroke();
        rr(70, 220, 940, 620, 24); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
        rr(300, 840, 480, 20, 8); ctx.fillStyle = '#8A93A6'; ctx.fill();                                  // marker tray
        if (p.title) { ctx.font = '800 38px "DejaVu Sans Mono", monospace'; ctx.fillStyle = '#8A93A6'; ctx.textAlign = 'left'; ctx.fillText(p.title, 120, 290); }
        // typed code (characters appear over time)
        const total = code.join('\n').length, shown = p.instant ? total : Math.floor(clamp((lt - ta) / Math.max(0.8, total * 0.028)) * total);
        let left = shown;
        ctx.font = `700 ${p.size || 46}px "DejaVu Sans Mono", monospace`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        code.forEach((ln, i) => {
          const y = 390 + i * 76, part = ln.slice(0, Math.max(0, left)); left -= ln.length + 1;
          // simple syntax colours
          let x = 120; const toks = part.split(/(\s+|"[^"]*"?|:|\(|\))/).filter(Boolean);
          toks.forEach((tk) => { const kw = /^(if|else|return|in|def|for)$/.test(tk), str = tk.startsWith('"');
            ctx.fillStyle = kw ? '#C2410C' : str ? '#15803D' : INK; ctx.fillText(tk, x, y); x += ctx.measureText(tk).width; });
          if (sa != null && i === p.strikeLine && lt > sa) { const q = eo(clamp((lt - sa) / 0.25)); line([[110, y], [lerp(110, 130 + ctx.measureText(ln).width, q), y]], '#E5534B', 10); }
        });
        if (ga != null) { const q = pop(lt, ga); if (q > 0) { ctx.save(); ctx.translate(560, 770); ctx.rotate(-0.05); ctx.scale(q, q); ctx.font = '900 52px Inter';
          const w = ctx.measureText(p.tag.text).width + 50; rr(-w / 2, -45, w, 90, 16); ctx.fillStyle = p.tag.color || '#E5534B'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.fillText(p.tag.text, 0, 3); ctx.restore(); } }
        if (p.stick) stickman(p.stick.x || 200, 1010, 0.78, { pose: sa != null && lt > sa ? (p.stick.after || 'shock') : (p.stick.pose || 'point'), t, lt, look: 1 });
      } };
  },

  /** Dan Koe style: one dot grows into a hairline tree. {lines:[a,b], swapAt, depth, seed, labels:[4 words], light} */
  tree(p, { at }) {
    const depth = p.depth || 8, segs = buildTree(depth, p.seed || 5), grow = p.grow || 2.4, sw = p.lines && p.lines[1] ? at(p.swapAt, grow + 0.3) : null;
    const bg = p.light ? '#FFFFFF' : '#000000', fg = p.light ? '#000000' : '#FFFFFF';
    return { cam: [540, 900], zoom: 0.03, note: 'tree (line art)', cues: [[0.1, 'sparkle', { dur: grow }]],
      draw(lt, d, t) {
        fillAll(bg);
        const g = clamp(lt / grow) * depth;
        ctx.lineCap = 'round';
        segs.forEach((s) => { const q = clamp(g - (s.d - 1)); if (q <= 0) return;
          ctx.strokeStyle = fg; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1.4, 5 - s.d * 0.45);
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(lerp(s.x, s.x2, q), lerp(s.y, s.y2, q)); ctx.stroke(); ctx.globalAlpha = 1;
          if (s.d === depth && q >= 1) circle(s.x2, s.y2, 3.2, fg); });
        circle(540, 1180, 9, fg);
        if (g >= depth) { const pr = (lt - grow) % 1.6 / 1.6; ctx.globalAlpha = 1 - pr; ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(540, 1180, 20 + pr * 120, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; }
        // quiet labels on the first branches (what the "many" are)
        (p.labels || []).forEach((lb, i) => { const s = segs.filter((q) => q.d === 3)[i]; if (!s) return; const q = clamp(g - 3);
          ctx.globalAlpha = q; ctx.font = '400 34px Inter'; ctx.fillStyle = p.light ? '#555' : '#BFBFBF'; ctx.textAlign = s.x2 < 540 ? 'right' : 'left';
          ctx.fillText(lb, s.x2 + (s.x2 < 540 ? -16 : 16), s.y2); ctx.globalAlpha = 1; });
        const l1 = p.lines?.[0], l2 = p.lines?.[1];
        if (sw != null && lt > sw) { quietText(l1, 300, 1 - clamp((lt - sw) / 0.25), fg); quietText(l2, 300, clamp((lt - sw - 0.2) / 0.3), fg); }
        else quietText(l1, 300, clamp(lt / 0.4), fg);
      } };
  },

  /** minimalistic graphics: hairline steps, a white dot hops up. {lines:[a,b], steps, light} */
  steps(p, { at }) {
    const n = p.steps || 5, hop = p.hop || 0.5, sw = p.lines && p.lines[1] ? at(p.swapAt, n * hop + 0.4) : null;
    const bg = p.light ? '#FFFFFF' : '#000000', fg = p.light ? '#000000' : '#FFFFFF';
    return { cam: [540, 860], zoom: 0.03, note: 'steps (minimal)', cues: Array.from({ length: n }, (_, i) => [0.3 + i * hop, 'tock', { gain: 0.6 }]),
      draw(lt, d, t) {
        fillAll(bg);
        const bw = 760 / n, x0 = 160, yb = 1180;
        for (let i = 0; i < n; i++) { const h = 110 + i * 120, q = eo(clamp((lt - i * 0.08) / 0.4));
          ctx.strokeStyle = fg; ctx.lineWidth = 2.5; ctx.strokeRect(x0 + i * bw + 8, yb - h * q, bw - 16, h * q); }
        // the dot hops step to step
        const k = clamp((lt - 0.3) / hop, 0, n - 1 + 0.999), i = Math.floor(k), f = k - i;
        const px = (j) => x0 + j * bw + bw / 2, py = (j) => yb - (110 + j * 120) - 22;
        const j2 = Math.min(n - 1, i + (lt > 0.3 ? 1 : 0));
        const x = lt < 0.3 ? px(0) : lerp(px(i), px(j2), eio(clamp(f * 1.6))), y = lt < 0.3 ? py(0) : lerp(py(i), py(j2), eio(clamp(f * 1.6))) - Math.sin(clamp(f * 1.6) * Math.PI) * 70;
        circle(x, y, 18, fg);
        if (lt > 0.3 + n * hop) { const q = eo(clamp((lt - 0.3 - n * hop) / 0.6)); ctx.strokeStyle = fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 50, -Math.PI / 2, -Math.PI / 2 + q * Math.PI * 2); ctx.stroke(); }
        const l1 = p.lines?.[0], l2 = p.lines?.[1];
        if (sw != null && lt > sw) { quietText(l1, 300, 1 - clamp((lt - sw) / 0.25), fg); quietText(l2, 300, clamp((lt - sw - 0.2) / 0.3), fg); }
        else quietText(l1, 300, clamp(lt / 0.4), fg);
      } };
  },

  /** Kurzgesagt-style scale: planets sized by value. {bodies:[{label,value,color,at}], tag:{text,at}, title} */
  space(p, { at }) {
    const bodies = (p.bodies || []).map((b, i) => ({ ...b, a: i === 0 ? Math.min(at(b.at, 0.3), 0.3) : at(b.at, 0.3 + i * 0.6) }));
    const vmax = Math.max(...bodies.map((b) => b.value)), ta = p.tag ? at(p.tag.at, 2.4) : null;
    const cues = bodies.map((b) => [b.a, 'boing', { gain: 0.4 }]); if (ta != null) cues.push([ta, 'sparkle', { dur: 0.6 }]);
    return { cam: [540, 760], zoom: 0.05, note: 'space scale', cues,
      draw(lt, d, t) {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#140c3f'); g.addColorStop(1, '#0c0830'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.globalAlpha = 0.25; ell(540, 700, 520, 420, '#3B1F7A'); ctx.globalAlpha = 1;
        for (let i = 0; i < 90; i++) { const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); ctx.globalAlpha = tw * 0.8; circle(rnd(i) * W, rnd(i + 50) * 1250, 1 + rnd(i + 9) * 2.2, i % 4 ? '#FFFFFF' : '#B9A6FF'); }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { const x = rnd(i + 200) * W, y = rnd(i + 300) * 1100, s = 10 + 8 * Math.abs(Math.sin(t * 2 + i));
          ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); }
        if (p.title) { ctx.font = '600 44px Inter'; ctx.fillStyle = '#D9CCFF'; ctx.textAlign = 'center'; ctx.fillText(p.title, 540, 300); }
        const n = bodies.length;
        bodies.forEach((b, i) => {
          const q = lt > b.a ? eob(seg(lt, b.a, b.a + 0.45)) : 0; if (q <= 0) return;
          const r = 50 + 200 * Math.sqrt(b.value / vmax);
          const POS = n === 1 ? [[540, 700]] : n === 2 ? [[245, 960], [685, 640]] : [[230, 900], [520, 760], [800, 560]];
          const [px0, py0] = POS[Math.min(i, POS.length - 1)], cx = px0, cy = py0 - (1 - q) * 500;
          ctx.save(); ctx.globalAlpha = 0.35; const hg = ctx.createRadialGradient(cx, cy, r * 0.8, cx, cy, r * 1.5); hg.addColorStop(0, b.color || '#F2A65A'); hg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, r * 1.5, 0, 7); ctx.fill(); ctx.restore();
          circle(cx, cy, r, b.color || '#F2A65A');
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
          ctx.globalAlpha = 0.18; for (let k = 0; k < 4; k++) ell(cx - r * 0.3 + k * r * 0.25, cy - r * 0.5 + k * r * 0.3, r * 0.5, r * 0.08, '#000000', 0.1);
          ctx.globalAlpha = 0.42; ctx.beginPath(); ctx.arc(cx - r * 0.55, cy, r * 1.05, 0, 7); ctx.fillStyle = '#0c0830'; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
          ctx.font = '700 40px Inter'; const lw = ctx.measureText(b.label).width + 44; const ly = cy - r - 50;
          rr(cx - lw / 2, ly - 30, lw, 60, 30); ctx.fillStyle = b.tagColor || '#7C5CFF'; ctx.fill();
          ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.label, cx, ly + 1);
        });
        if (ta != null) { const q = pop(lt, ta); if (q > 0) { const s2 = q * (1 + 0.04 * Math.sin((lt - ta) * 8)); K.pill(p.tag.text, 540, 1120, 50, '#FF6B9A', '#FFFFFF', s2); } }
      } };
  },

  /** map route: a route draws itself through the city, pins on stops. {stops:[{label,at}], eta:{from,to,unit}, title} */
  route(p, { at }) {
    const stops = (p.stops || []).map((s, i) => ({ ...s, a: at(s.at, 0.2 + i * 0.9) }));
    const WP = [[200, 1150], [200, 860], [520, 860], [520, 560], [860, 560], [860, 300]];
    const segL = WP.slice(1).map((q, i) => Math.hypot(q[0] - WP[i][0], q[1] - WP[i][1])), Ltot = segL.reduce((a, b) => a + b, 0);
    const startA = stops[0]?.a ?? 0.2, endA = stops[stops.length - 1]?.a ?? 2.4;
    const along = (u) => { let d = u * Ltot; for (let i = 0; i < segL.length; i++) { if (d <= segL[i]) { const f = d / segL[i]; return [lerp(WP[i][0], WP[i + 1][0], f), lerp(WP[i][1], WP[i + 1][1], f), i]; } d -= segL[i]; } return [...WP[WP.length - 1], segL.length - 1]; };
    const stopU = stops.map((_, i) => (stops.length === 1 ? 1 : i / (stops.length - 1)));
    return { cam: [540, 760], zoom: 0.06, note: 'map route', cues: stops.map((s) => [s.a, 'pop']),
      draw(lt, d, t) {
        fillAll('#F2F3F5');
        // river + parks + blocks (top-down city)
        ctx.fillStyle = '#BFE0F5'; ctx.beginPath(); ctx.moveTo(-300, 980); ctx.bezierCurveTo(300, 900, 700, 1080, W + 300, 960); ctx.lineTo(W + 300, 1040); ctx.bezierCurveTo(700, 1160, 300, 980, -300, 1060); ctx.fill();
        for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 11; gy++) { const x = -40 + gx * 160, y = 120 + gy * 150; if (y > 930 && y < 1110) continue;
          const park = rnd(gx * 13 + gy) < 0.12; rr(x + 18, y + 18, 124, 114, 14); ctx.fillStyle = park ? '#CDEBC9' : '#FFFFFF'; ctx.fill();
          if (!park) { ctx.fillStyle = 'rgba(0,0,0,0.05)'; rr(x + 24, y + 26, 124, 114, 14); ctx.fill(); rr(x + 18, y + 18, 124, 114, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
          else { circle(x + 60, y + 70, 18, '#9CD49A'); circle(x + 95, y + 55, 14, '#9CD49A'); } }
        // route drawing
        const u = eio(clamp((lt - startA) / Math.max(0.5, endA - startA)));
        const pts = [WP[0]]; const [ex, ey, ei] = along(u); for (let i = 1; i <= ei; i++) pts.push(WP[i]); pts.push([ex, ey]);
        line(pts, 'rgba(47,124,246,0.25)', 34); line(pts, '#2F7CF6', 16);
        circle(ex, ey, 22, '#FFFFFF'); circle(ex, ey, 14, '#2F7CF6');
        // stops: pins + label cards
        stops.forEach((s, i) => { const [sx, sy] = along(stopU[i]); const q = pop(lt, s.a, 0.35); if (q <= 0) return;
          const last = i === stops.length - 1; const pc = last ? '#E5384B' : (s.color || '#2F7CF6');
          ctx.save(); ctx.translate(sx, sy - (1 - q) * 80); ctx.beginPath(); ctx.arc(0, -46, 30, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = pc; ctx.fill(); circle(0, -46, 11, '#FFFFFF'); ctx.restore();
          ctx.font = '800 36px Inter'; const w = ctx.measureText(s.label).width + 40; const lx = clamp(sx + (sx > 700 ? -w - 40 : 40), 30, W - w - 30);
          ctx.globalAlpha = clamp(q); rr(lx, sy - 96, w, 64, 18); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3; ctx.stroke();
          ctx.fillStyle = '#16161A'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s.label, lx + 20, sy - 63); ctx.globalAlpha = 1; });
        // ETA card
        if (p.eta) { const v = lerp(p.eta.from, p.eta.to, u); rr(60, 205, 380, 110, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 3; ctx.stroke();
          circle(115, 260, 28, '#2F7CF6'); ctx.font = '900 44px Inter'; ctx.fillStyle = '#16161A'; ctx.textAlign = 'left'; ctx.fillText(`${v.toFixed(p.eta.dp ?? 1)} ${p.eta.unit || 'sec'}`, 160, 247);
          ctx.font = '500 28px Inter'; ctx.fillStyle = '#7A7F8C'; ctx.fillText(p.eta.label || 'safar', 160, 289); }
      } };
  },
};

// ---------- on-topic visuals (email / training) ----------
const meter = (x, y, w, v, col) => { rr(x, y, w, 22, 11); ctx.fillStyle = '#E9E3D6'; ctx.fill(); if (v > 0) { rr(x, y, Math.max(22, w * v), 22, 11); ctx.fillStyle = col; ctx.fill(); } ctx.lineWidth = 4; ctx.strokeStyle = INK; rr(x, y, w, 22, 11); ctx.stroke(); };
export const EXTRA3 = {
  /** an email taken apart: each part with a spam-signal meter. {parts:[{name,value,score,at}], verdict:{text,at}} */
  emailx(p, { at }) {
    const parts = (p.parts || []).map((q, i) => ({ ...q, a: i === 0 ? Math.min(at(q.at, 0.5), 0.5) : at(q.at, 0.5 + i * 0.5) }));
    const va = p.verdict ? at(p.verdict.at, 3) : null;
    const cues = parts.map((q) => [q.a, 'pop']); if (va != null) cues.push([va, 'slam']);
    return { cam: [540, 740], zoom: 0.04, note: 'email anatomy', cues,
      draw(lt, d, t) {
        fillAll('#FFF4E0'); ctx.fillStyle = '#F2D9B0'; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
        ctx.font = '800 36px "DejaVu Sans Mono", monospace'; ctx.fillStyle = '#9A8F7A'; ctx.textAlign = 'left'; ctx.fillText('EMAIL / ANDAR SE', 80, 262);
        parts.forEach((q, i) => {
          const s = lt > q.a ? eob(seg(lt, q.a, q.a + 0.35)) : 0; if (s <= 0) return;
          const y = 295 + i * 185, x = lerp(-900, 70, eo(clamp((lt - q.a) / 0.35)));
          ctx.save(); ctx.translate(x, y);
          rr(8, 10, 940, 170, 22); ctx.fillStyle = INK; ctx.fill(); rr(0, 0, 940, 170, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
          ctx.font = '800 30px Inter'; ctx.fillStyle = '#8A8170'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(q.name.toUpperCase(), 30, 38);
          ctx.font = '700 40px "DejaVu Sans Mono", monospace'; ctx.fillStyle = INK; ctx.fillText(q.value, 30, 92);
          const v = clamp((lt - q.a - 0.3) / 0.6) * q.score; const col = q.score > 0.6 ? '#E5534B' : q.score > 0.3 ? '#F5A623' : '#3FAE6A';
          ctx.font = '800 26px Inter'; ctx.fillStyle = col; ctx.fillText(q.score > 0.6 ? 'SPAM SIGNAL' : q.score > 0.3 ? 'SUSPICIOUS' : 'SAFE', 30, 140);
          meter(300, 129, 600, v, col);
          ctx.restore();
        });
        if (va != null && lt > va) { const q = eob(seg(lt, va, va + 0.2)); ctx.save(); ctx.translate(540, 1105); ctx.rotate(-0.04); ctx.scale(lerp(2, 1, eo(clamp((lt - va) / 0.2))), lerp(2, 1, eo(clamp((lt - va) / 0.2))));
          ctx.globalAlpha = clamp(q); ctx.font = '900 70px Inter'; const w = ctx.measureText(p.verdict.text).width + 80; rr(-w / 2, -60, w, 120, 20); ctx.fillStyle = '#E5534B'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.verdict.text, 0, 4); ctx.restore(); }
      } };
  },

  /** training loop: Guess → Check → Adjust, round counter + shrinking error. {rounds, errFrom, errTo} */
  loop(p, { at }) {
    const N = p.rounds || 100000, e0 = p.errFrom ?? 60, e1 = p.errTo ?? 3, dur = p.dur || 3.2;
    return { cam: [540, 760], zoom: 0.04, note: 'training loop', cues: [[0.1, 'slide', { dur }], [dur, 'pop']],
      draw(lt, d, t) {
        const g = ctx.createRadialGradient(540, 760, 50, 540, 760, 1100); g.addColorStop(0, '#22252E'); g.addColorStop(1, '#0B0C10'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        const u = clamp(lt / dur), sp = Math.pow(u, 2.2), cx = 540, cy = 760, R = 270;
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 8; ctx.setLineDash([2, 22]); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        const LB = p.labels || ['GUESS', 'CHECK', 'ADJUST']; const nodes = [[LB[0], '#4FA3E8', -Math.PI / 2], [LB[1], '#F5A623', Math.PI / 6], [LB[2], '#10A37F', Math.PI * 5 / 6]];
        const ang = -Math.PI / 2 + (lt * (1.2 + sp * 18)) % (Math.PI * 2);
        const active = Math.floor((((ang + Math.PI / 2) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / (Math.PI * 2 / 3));
        nodes.forEach(([lb, col, a], i) => { const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R, on = i === active;
          circle(x, y, on ? 104 : 92, on ? col : '#2B2F3A'); ctx.lineWidth = 6; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, on ? 104 : 92, 0, 7); ctx.stroke();
          let fs0 = 36; ctx.font = `900 ${fs0}px Inter`; while (ctx.measureText(lb).width > 160 && fs0 > 20) { fs0 -= 2; ctx.font = `900 ${fs0}px Inter`; } ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lb, x, y); });
        circle(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R, 16, '#FFFFFF');
        const rounds = Math.max(1, Math.round(1 + (N - 1) * sp));
        ctx.font = '600 32px Inter'; ctx.fillStyle = '#9AA0AE'; ctx.fillText('ROUND', cx, cy - 40);
        ctx.font = '900 76px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(rounds.toLocaleString('en-IN'), cx, cy + 20);
        const err = lerp(e0, e1, 1 - Math.pow(1 - u, 2.5));
        ctx.font = '700 34px Inter'; ctx.fillStyle = '#9AA0AE'; ctx.fillText('galti', 220, 1150);
        rr(300, 1130, 560, 36, 18); ctx.fillStyle = '#2B2F3A'; ctx.fill(); rr(300, 1130, 560 * err / e0, 36, 18); ctx.fillStyle = err > 20 ? '#E5534B' : '#10A37F'; ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.fillText(Math.round(err) + '%', 880, 1150);
      } };
  },

  /** spam filter: emails slide into the model; spam drops to SPAM, normal goes to INBOX. {n} */
  filter(p, { at }) {
    const n = p.n || 7;
    return { cam: [540, 760], zoom: 0.04, note: 'spam filter', cues: Array.from({ length: n }, (_, i) => [0.3 + i * 0.45, 'pop', { gain: 0.5 }]),
      draw(lt, d, t) {
        fillAll('#EAF4FF'); ctx.fillStyle = '#CFE2F5'; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
        line([[-100, 520], [400, 520]], '#9AA3B5', 14);                                           // incoming belt
        // model box
        rr(390, 400, 300, 240, 30); ctx.fillStyle = '#10A37F'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
        rr(420, 430, 240, 120, 20); ctx.fillStyle = '#0E3B30'; ctx.fill(); circle(490, 490, 14, '#7CF5D2'); circle(590, 490, 14, '#7CF5D2');
        ctx.font = '900 40px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SPAM FILTER', 540, 600);
        // outputs
        const bin = (x, label, col) => { rr(x - 150, 880, 300, 230, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
          rr(x - 150, 880, 300, 70, [24, 24, 0, 0]); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); ctx.font = '900 40px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, x, 916); };
        bin(240, 'SPAM', '#E5534B'); bin(840, 'INBOX', '#3FAE6A');
        line([[480, 640], [300, 860]], '#9AA3B5', 10); line([[600, 640], [780, 860]], '#9AA3B5', 10);
        const counts = [0, 0];
        for (let i = 0; i < n; i++) {
          const s0 = 0.3 + i * 0.45, k = lt - s0, spam = [1, 0, 1, 1, 0, 1, 0][i % 7]; if (k < 0) continue;
          let x, y, sc = 0.55, show = true;
          if (k < 0.5) { x = lerp(-120, 420, k / 0.5); y = 470; }
          else if (k < 0.7) { x = 540; y = 520; sc = 0.4; show = false; }
          else if (k < 1.3) { const q = eio((k - 0.7) / 0.6); x = lerp(540, spam ? 240 : 840, q); y = lerp(660, 1000, q) - Math.sin(q * Math.PI) * 60; }
          else { counts[spam ? 0 : 1]++; continue; }
          if (show) { ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); rr(-120, -80, 240, 160, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-120, -78); ctx.lineTo(0, 10); ctx.lineTo(120, -78); ctx.stroke();
            if (k > 0.7) { ctx.font = '900 46px Inter'; rr(-90, 20, 180, 60, 10); ctx.fillStyle = spam ? '#E5534B' : '#3FAE6A'; ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.fillText(spam ? 'SPAM' : 'OK', 0, 52); }
            ctx.restore(); }
        }
        ctx.font = '900 64px Inter'; ctx.fillStyle = INK; ctx.fillText(String(counts[0]), 240, 1040); ctx.fillText(String(counts[1]), 840, 1040);
      } };
  },

  /** data stacks: drives stacked per item, height ∝ value. {items:[{label,value,at,color}], tag:{text,at}, unitPerDrive} */
  stack(p, { at }) {
    const items = (p.items || []).map((q, i) => ({ ...q, a: i === 0 ? Math.min(at(q.at, 0.3), 0.3) : at(q.at, 0.3 + i * 0.8) }));
    const per = p.unitPerDrive || 40, ta = p.tag ? at(p.tag.at, 2.5) : null;
    const cues = items.map((q) => [q.a, 'slide', { dur: 0.8 }]); if (ta != null) cues.push([ta, 'sparkle', { dur: 0.6 }]);
    return { cam: [540, 760], zoom: 0.04, note: 'data stacks', cues,
      draw(lt, d, t) {
        fillAll('#F1F3F8'); ctx.fillStyle = '#DCE1EA'; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
        if (p.title) { ctx.font = '900 54px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText(p.title, 540, 275); }
        items.forEach((q, i) => {
          const x = items.length === 1 ? 540 : 290 + i * 500, nd = Math.max(1, Math.round(q.value / per)), shown = Math.floor(clamp((lt - q.a) / Math.max(0.3, nd * 0.07)) * nd);
          for (let k = 0; k < shown; k++) { const y = 1150 - (k + 1) * 40; const drop = clamp((lt - q.a - k * 0.07) / 0.18), yy = y - (1 - eo(drop)) * 120;
            rr(x - 130, yy, 260, 34, 8); ctx.fillStyle = q.color || '#4FA3E8'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
            circle(x + 100, yy + 17, 6, '#7CF5D2'); line([[x - 105, yy + 17], [x + 40, yy + 17]], 'rgba(0,0,0,0.25)', 4); }
          if (lt > q.a + 0.2) { const top = 1150 - shown * 40 - 50; K.pill(q.label, x, top, 44, INK, '#FFFFFF', 1); }
        });
        if (ta != null) { const q = pop(lt, ta); if (q > 0) K.pill(p.tag.text, 540, 330, 60, '#E5534B', '#FFFFFF', q); }
      } };
  },

  /** how a deep network sees a face, layer by layer. {stages:[{at}] x5, show (how many visible at start)} */
  hierarchy(p, { at }) {
    const names = p.names || [['INPUT', 'pixels'], ['LAYER 1', 'edges'], ['LAYER 2', 'shapes'], ['LAYER 3', 'aankh · naak · hoth'], ['LAYER 4', 'poora chehra ✓']];
    const st = (p.stages || []).map((q, i) => (i < (p.show || 0) ? -1 : at(q.at, 0.3 + i * 0.6)));
    return { cam: [540, 720], zoom: 0.03, note: 'feature hierarchy', cues: st.filter((a) => a >= 0).map((a) => [a, 'pop']),
      draw(lt, d, t) {
        fillAll('#FFF8EC'); ctx.fillStyle = '#F1E3C8'; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
        names.forEach(([lbl, sub], i) => {
          const a = st[i]; if (a == null) return; const q = a < 0 ? 1 : lt > a ? eob(seg(lt, a, a + 0.35)) : 0; if (q <= 0) return;
          const y = 262 + i * 176, x = lerp(-1000, 60, eo(clamp(a < 0 ? 1 : (lt - a) / 0.35)));
          ctx.save(); ctx.translate(x, y);
          rr(8, 10, 960, 160, 22); ctx.fillStyle = INK; ctx.fill(); rr(0, 0, 960, 160, 22); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
          ctx.font = '900 34px Inter'; ctx.fillStyle = '#8A8170'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(lbl, 32, 56);
          ctx.font = '800 44px Inter'; ctx.fillStyle = INK; ctx.fillText(sub, 32, 108);
          // the drawing of what this layer "sees"
          const cx = 800, cy = 80, R = 62; ctx.lineCap = 'round';
          if (i === 0) { for (let gx = -4; gx < 4; gx++) for (let gy = -4; gy < 4; gy++) { const px = cx + gx * 16, py = cy + gy * 16, inside = Math.hypot(px + 8 - cx, py + 8 - cy) < R;
              const eye = (Math.abs(px + 8 - (cx - 22)) < 10 || Math.abs(px + 8 - (cx + 22)) < 10) && Math.abs(py + 8 - (cy - 14)) < 10, mouth = Math.abs(py + 8 - (cy + 26)) < 8 && Math.abs(px + 8 - cx) < 26;
              ctx.fillStyle = !inside ? '#E9E3D6' : eye || mouth ? '#3A3A3A' : '#CFCFCF'; ctx.fillRect(px, py, 15, 15); } }
          if (i === 1) { ctx.strokeStyle = INK; ctx.lineWidth = 5; for (let k = 0; k < 16; k++) { const a1 = k / 16 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); ctx.lineTo(cx + Math.cos(a1 + 0.25) * R, cy + Math.sin(a1 + 0.25) * R); ctx.stroke(); }
            line([[cx - 30, cy - 14], [cx - 14, cy - 14]], INK, 5); line([[cx + 14, cy - 14], [cx + 30, cy - 14]], INK, 5); line([[cx - 20, cy + 26], [cx + 20, cy + 26]], INK, 5); }
          if (i === 2) { ctx.strokeStyle = '#4FA3E8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx - 22, cy - 14, 11, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 22, cy - 14, 11, 0, 7); ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, cy + 12, 22, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
          if (i === 3) { circle(cx - 22, cy - 14, 13, '#F5A623'); circle(cx + 22, cy - 14, 13, '#F5A623'); ctx.fillStyle = '#E5534B'; ctx.beginPath(); ctx.moveTo(cx, cy - 4); ctx.lineTo(cx - 9, cy + 14); ctx.lineTo(cx + 9, cy + 14); ctx.fill();
            ctx.strokeStyle = '#10A37F'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy + 14, 22, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); ctx.globalAlpha = 0.25; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
          if (i === 4) { circle(cx, cy, R, '#FFFFFF'); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); circle(cx - 22, cy - 12, 8, INK); circle(cx + 22, cy - 12, 8, INK);
            ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy + 4, 24, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); circle(cx + 70, cy - 50, 24, '#10A37F'); line([[cx + 59, cy - 50], [cx + 67, cy - 42], [cx + 82, cy - 60]], '#FFFFFF', 6); }
          if (i < 4) line([[480, 160], [480, 176]], INK, 6);
          ctx.restore();
        });
      } };
  },

  /** three phone screens showing real uses. {apps:[{kind:'face'|'photos'|'voice', label, at}]} */
  phones(p, { at }) {
    const apps = (p.apps || []).map((q, i) => ({ ...q, a: i === 0 ? Math.min(at(q.at, 0.3), 0.3) : at(q.at, 0.3 + i * 0.7) }));
    return { cam: [540, 720], zoom: 0.03, note: 'real uses', cues: apps.map((q) => [q.a, 'pop']),
      draw(lt, d, t) {
        fillAll('#EEF2FB'); ctx.fillStyle = '#D9E0EE'; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
        apps.forEach((q, i) => {
          const s0 = lt > q.a ? eob(seg(lt, q.a, q.a + 0.35)) : 0; if (s0 <= 0) return;
          const x = 540 + (i - (apps.length - 1) / 2) * 340, y = 640 - (apps.length === 3 && i === 1 ? 40 : 0);
          ctx.save(); ctx.translate(x, y + (1 - s0) * 300); ctx.rotate((i - 1) * 0.05); ctx.globalAlpha = clamp(s0 * 1.5);
          rr(-140 + 8, -270 + 10, 280, 540, 36); ctx.fillStyle = INK; ctx.fill(); rr(-140, -270, 280, 540, 36); ctx.fillStyle = '#2C3348'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
          rr(-122, -248, 244, 496, 24); ctx.fillStyle = '#FFFFFF'; ctx.fill();
          const ll = lt - q.a;
          if (q.kind === 'face') { circle(0, -60, 62, '#FFFFFF'); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, -60, 62, 0, 7); ctx.stroke(); circle(-20, -70, 7, INK); circle(20, -70, 7, INK);
            ctx.beginPath(); ctx.arc(0, -52, 20, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); const un = ll > 0.8; rr(-28, 70, 56, 46, 8); ctx.fillStyle = un ? '#10A37F' : INK; ctx.fill();
            ctx.lineWidth = 9; ctx.strokeStyle = un ? '#10A37F' : INK; ctx.beginPath(); ctx.arc(un ? 20 : 0, un ? 58 : 68, 18, Math.PI, 0); ctx.stroke(); }
          if (q.kind === 'photos') { rr(-105, -225, 210, 50, 25); ctx.fillStyle = '#EEF2FB'; ctx.fill(); ctx.font = '800 30px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
            ctx.fillText(('dog').slice(0, Math.min(3, Math.floor(ll * 6))), -80, -199);
            for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const k = r * 3 + c, hit = [0, 4, 8, 10].includes(k), sx = -105 + c * 72, sy = -150 + r * 92;
              rr(sx, sy, 66, 84, 8); ctx.fillStyle = hit && ll > 0.7 ? '#FFE0A3' : '#DDE3EE'; ctx.fill();
              if (hit && ll > 0.7) { ell(sx + 33, sy + 50, 20, 14, '#B07A45'); circle(sx + 47, sy + 34, 11, '#B07A45'); ell(sx + 54, sy + 30, 5, 8, '#7A4E25'); ctx.lineWidth = 4; ctx.strokeStyle = '#10A37F'; rr(sx, sy, 66, 84, 8); ctx.stroke(); } } }
          if (q.kind === 'voice') { circle(0, -90, 60, '#4FA3E8'); rr(-18, -130, 36, 64, 18); ctx.fillStyle = '#FFFFFF'; ctx.fill(); line([[0, -60], [0, -45]], '#FFFFFF', 6);
            for (let k = 0; k < 9; k++) { const h = 20 + 60 * Math.abs(Math.sin(lt * 8 + k * 0.9)); rr(-96 + k * 22, 40 - h / 2, 14, h, 7); ctx.fillStyle = '#4FA3E8'; ctx.fill(); }
            ctx.font = '800 28px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.fillText('"Kal ka mausam?"', 0, 150); }
          if (q.kind === 'chat') { rr(-110, -232, 220, 44, 10); ctx.fillStyle = '#F0F2F6'; ctx.fill(); ctx.font = '800 22px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('ChatGPT', 0, -210);
            rr(-30, -160, 140, 62, 18); ctx.fillStyle = '#2F7CF6'; ctx.fill(); ctx.font = '700 20px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.fillText(q.ask || 'Capital of', -18, -140); ctx.fillText(q.ask2 || 'Japan?', -18, -116);
            if (ll > 0.5) { rr(-110, -70, 170, 62, 18); ctx.fillStyle = '#E9ECF2'; ctx.fill(); ctx.fillStyle = INK; const rep = q.reply || 'Tokyo.'; ctx.font = '700 22px Inter'; ctx.fillText(rep.slice(0, Math.floor((ll - 0.5) * 18)), -96, -39); }
            if (ll > 0.9) { ctx.font = '800 22px Inter'; ctx.fillStyle = '#10A37F'; ctx.textAlign = 'center'; ctx.fillText(q.ms || '⚡ 0.4 sec', 0, 60); } }
          ctx.restore();
          ctx.globalAlpha = clamp(s0); K.pill(q.label, x, 960, 34, INK, '#FFFFFF', 1); ctx.globalAlpha = 1;
        });
      } };
  },

  /** live neural network on paper. {layers, labels:[{text,at}x3], input:{kind:'cat',at}, pulse:[at...], weights:{at}, formula:{text,at},
   *  outputs:[{text,value,at}], train:{at}} */
  netdiagram(p, { at }) {
    const layers = p.layers || [4, 5, 5, 2];
    const A = (w, d) => (w == null ? null : at(w, d));
    const lab = (p.labels || []).map((q) => ({ ...q, a: A(q.at, 0.3) }));
    const ia = p.input ? A(p.input.at, 0.2) : null, wa = p.weights ? A(p.weights.at, 0.8) : null, fa = p.formula ? A(p.formula.at, 1) : null, ta = p.train ? A(p.train.at, 0.5) : null;
    const pulses = (p.pulse || []).map((w) => A(w, 0.5)); const fz = p.freeze ? A(p.freeze.at, 0.8) : null; const back = (p.backward || []).map((w) => A(w, 0.5)); const err = p.error ? A(p.error.at, 0.5) : null;
    const outs = (p.outputs || []).map((q) => ({ ...q, a: A(q.at, 1.5) }));
    const cues = []; lab.forEach((q) => cues.push([q.a, 'pop'])); pulses.forEach((a) => cues.push([a, 'slide', { dur: 1 }])); (p.backward || []).forEach((w) => cues.push([A(w, 0.5), 'ui:undo'])); outs.forEach((q) => cues.push([q.a, 'pop']));
    if (wa != null) cues.push([wa, 'sparkle', { dur: 0.6 }]);
    const X0 = p.input ? 350 : 160, X1 = 920, Y0 = 400, Y1 = 1080;
    const pts = layers.map((n, i) => Array.from({ length: n }, (_, j) => [X0 + (X1 - X0) * i / (layers.length - 1), Y0 + (Y1 - Y0) * (j + 0.5) / n]));
    const wv = (l, a, b, seed = 0.7) => { const v = Math.sin(l * 12.9 + a * 7.3 + b * 3.1 + seed); return Math.abs(v) < 0.15 ? (v < 0 ? -0.35 : 0.35) : v; };            // fixed "learned" weight
    return { cam: [540, 720], zoom: 0.03, note: 'neural net diagram', cues,
      draw(lt, d, t) {
        fillAll('#FFFDF7'); ctx.fillStyle = '#EFE7D6'; ctx.fillRect(-300, 1170, W + 600, 900); line([[-300, 1170], [W + 300, 1170]], INK, 10);
        ctx.globalAlpha = 0.06; for (let y = 300; y < 1160; y += 44) line([[0, y], [W, y]], '#4FA3E8', 2); ctx.globalAlpha = 1;
        // training: weights wander then settle
        const tr = ta != null && lt > ta ? clamp((lt - ta) / 2.2) : (ta != null ? 0 : 1);
        const wOf = (l, a, b) => ta == null ? wv(l, a, b) : lerp(Math.sin(l * 3.7 + a * 11 + b * 5 + Math.floor(lt * 8) * 1.3), wv(l, a, b), eo(tr));
        // edges
        for (let l = 0; l < layers.length - 1; l++) pts[l].forEach((pa, a) => pts[l + 1].forEach((pb, b) => {
          const w = wOf(l, a, b), show = wa != null && lt > wa;
          ctx.globalAlpha = show ? 0.25 + 0.6 * Math.abs(w) : 0.22; line([pa, pb], show ? (w > 0 ? '#2F7CF6' : '#E5534B') : '#8A8F99', show ? 2 + 6 * Math.abs(w) : 2.5);
        }));
        ctx.globalAlpha = 1;
        // weight numbers on a few edges
        if (wa != null && lt > wa) [[0, 0, 1], [0, 2, 3], [1, 1, 2], [2, 3, 0]].forEach(([l, a, b], k) => { if (l >= layers.length - 1 || a >= layers[l] || b >= layers[l + 1]) return;
          const q = clamp((lt - wa - k * 0.12) / 0.3); if (q <= 0) return; const [x1, y1] = pts[l][a], [x2, y2] = pts[l + 1][b], mx = lerp(x1, x2, 0.5), my = lerp(y1, y2, 0.5), w = wOf(l, a, b);
          ctx.globalAlpha = q; rr(mx - 46, my - 24, 92, 48, 14); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = w > 0 ? '#2F7CF6' : '#E5534B'; ctx.stroke();
          ctx.font = '800 30px "DejaVu Sans Mono", monospace'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((w > 0 ? '+' : '') + w.toFixed(1), mx, my + 1); ctx.globalAlpha = 1; });
        // pulses flowing forward
        pulses.forEach((pa) => { if (pa == null || lt < pa) return; const u = (lt - pa) / 1.4; if (u > 1) return; const fl = u * (layers.length - 1), l = Math.floor(fl), f = fl - l; if (l >= layers.length - 1) return;
          pts[l].forEach((p1, a) => pts[l + 1].forEach((p2, b) => { if ((a + b) % 2) return; circle(lerp(p1[0], p2[0], f), lerp(p1[1], p2[1], f), 8, '#F5A623'); })); });
        back.forEach((pa) => { if (pa == null || lt < pa) return; const u = (lt - pa) / 1.4; if (u > 1) return; const fl = (1 - u) * (layers.length - 1), l = Math.floor(fl), f = fl - l; if (l >= layers.length - 1 || l < 0) return;
          pts[l].forEach((p1, a) => pts[l + 1].forEach((p2, b) => { if ((a + b) % 2) return; circle(lerp(p1[0], p2[0], f), lerp(p1[1], p2[1], f), 9, '#E5534B'); })); });
        if (err != null && lt > err) { const [ox, oy] = pts[layers.length - 1][0]; K.pill(p.error.text || 'GALTI!', Math.min(ox, 900), oy - 80, 30, '#E5534B', '#FFFFFF', pop(lt, err)); }
        // nodes
        const lit = (l) => pulses.some((pa) => pa != null && lt > pa && (lt - pa) / 1.4 * (layers.length - 1) >= l && (lt - pa) / 1.4 * (layers.length - 1) < l + 0.8);
        pts.forEach((L, l) => L.forEach(([x, y]) => { circle(x, y, 36, lit(l) ? '#FFD43B' : '#FFFFFF'); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(x, y, 36, 0, 7); ctx.stroke(); }));
        // layer labels
        const lx = [pts[0][0][0], (pts[1][0][0] + pts[layers.length - 2][0][0]) / 2, pts[layers.length - 1][0][0]];
        lab.forEach((q, i) => { const s0 = pop(lt, q.a); if (s0 <= 0) return; K.pill(q.text, clamp(lx[i], 150, 930), 320, 34, i === 1 ? '#10A37F' : INK, '#FFFFFF', s0); });
        // input picture (a cat, drawn) → pixels
        if (ia != null && lt > ia) { const q = eob(seg(lt, ia, ia + 0.35)); ctx.save(); ctx.translate(170, 700); ctx.scale(q * 0.9, q * 0.9);
          rr(-95, -110, 190, 220, 16); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
          const pix = pulses.length && lt > (pulses[0] ?? 99) - 0.3;
          if (!pix) { ctx.fillStyle = '#F2A65A'; ctx.beginPath(); ctx.arc(0, 10, 55, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-50, -20); ctx.lineTo(-38, -80); ctx.lineTo(-10, -40); ctx.moveTo(50, -20); ctx.lineTo(38, -80); ctx.lineTo(10, -40); ctx.fill();
            circle(-20, 0, 7, INK); circle(20, 0, 7, INK); line([[-8, 22], [8, 22]], INK, 4); line([[-60, 20], [-90, 14]], INK, 3); line([[60, 20], [90, 14]], INK, 3); }
          else { for (let gx = 0; gx < 6; gx++) for (let gy = 0; gy < 7; gy++) { const v = Math.floor(rnd(gx * 7 + gy) * 255); ctx.fillStyle = `rgb(${242 - v / 6},${166 - v / 5},${90 - v / 6})`; ctx.fillRect(-84 + gx * 28, -98 + gy * 28, 26, 26); }
            ctx.font = '700 22px "DejaVu Sans Mono", monospace'; ctx.fillStyle = INK; ctx.textAlign = 'center'; ['142', '87', '230'].forEach((n, k) => ctx.fillText(n, -56 + k * 56, 140)); }
          ctx.restore(); }
        // formula card
        if (fa != null) { const q = pop(lt, fa); if (q > 0) { ctx.save(); ctx.translate(540, 1110); ctx.scale(q, q); ctx.font = '800 44px "DejaVu Sans Mono", monospace'; const w = ctx.measureText(p.formula.text).width + 60;
          rr(-w / 2, -42, w, 84, 18); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = '#FFD43B'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.formula.text, 0, 2); ctx.restore(); } }
        // outputs with bars
        outs.forEach((q, i) => { if (lt < q.a) return; const s0 = clamp((lt - q.a) / 0.6), bx = 90 + i * 470, by = 1110;
          rr(bx, by - 46, 430, 92, 20); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
          ctx.font = '900 36px Inter'; ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(q.text, bx + 22, by);
          rr(bx + 170, by - 12, 150, 24, 12); ctx.fillStyle = '#E9E3D6'; ctx.fill(); rr(bx + 170, by - 12, Math.max(8, 150 * q.value * s0), 24, 12); ctx.fillStyle = i === 0 ? '#10A37F' : '#E5534B'; ctx.fill();
          ctx.fillStyle = INK; ctx.fillText(Math.round(q.value * 100 * s0) + '%', bx + 335, by);
          const [nx, ny] = pts[layers.length - 1][i] || [0, 0]; if (i === 0) { ctx.globalAlpha = 0.35; circle(nx, ny, 50, '#10A37F'); ctx.globalAlpha = 1; } });
        if (fz != null && lt > fz) { const q = clamp((lt - fz) / 0.5); ctx.globalAlpha = 0.18 * q; ctx.fillStyle = '#7FD3FF'; ctx.fillRect(100, 300, 880, 840); ctx.globalAlpha = 1;
          for (let k = 0; k < 14; k++) { const x = 140 + ((k * 137) % 800), y = 340 + ((k * 211) % 760); ctx.globalAlpha = 0.5 * q; line([[x - 14, y], [x + 14, y]], '#FFFFFF', 4); line([[x, y - 14], [x, y + 14]], '#FFFFFF', 4); ctx.globalAlpha = 1; }
          K.pill(p.freeze.text || 'WEIGHTS FROZEN', 540, 1110, 40, '#1C7ED6', '#FFFFFF', pop(lt, fz)); }
        if (ta != null) { const acc = lerp(12, 92, eo(tr)); ctx.font = '800 34px Inter'; ctx.fillStyle = '#8A8170'; ctx.textAlign = 'left'; ctx.fillText('sahi jawab', 90, 1110);
          rr(300, 1094, 520, 32, 16); ctx.fillStyle = '#E9E3D6'; ctx.fill(); rr(300, 1094, 520 * acc / 100, 32, 16); ctx.fillStyle = acc > 70 ? '#10A37F' : '#F5A623'; ctx.fill();
          ctx.fillStyle = INK; ctx.fillText(Math.round(acc) + '%', 840, 1110); }
      } };
  },

  /** biological neurons firing + a big counter. {count, label, at} */
  neurons(p, { at }) {
    const a = at(p.at, 0.2), N = p.count || 86e9;
    const nodes = [[200, 520], [520, 420], [860, 560], [330, 860], [700, 830], [540, 1100], [900, 1050], [150, 1120]];
    const links = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [4, 2], [3, 5], [4, 6], [5, 6], [3, 7], [7, 5]];
    return { cam: [540, 760], zoom: 0.04, note: 'brain neurons', cues: [[a, 'sparkle', { dur: 1.5 }]],
      draw(lt, d, t) {
        const g = ctx.createRadialGradient(540, 760, 50, 540, 760, 1100); g.addColorStop(0, '#3B1D4A'); g.addColorStop(1, '#14081C'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.lineCap = 'round';
        links.forEach(([i, j], k) => { const [x1, y1] = nodes[i], [x2, y2] = nodes[j], mx = (x1 + x2) / 2 + Math.sin(k) * 60, my = (y1 + y2) / 2 + Math.cos(k) * 50;
          ctx.strokeStyle = 'rgba(242,154,167,0.45)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
          const u = ((lt * 0.9 + k * 0.37) % 1); const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, by = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
          ctx.globalAlpha = 0.35; circle(bx, by, 20, '#FFD43B'); ctx.globalAlpha = 1; circle(bx, by, 8, '#FFF2A8'); });
        nodes.forEach(([x, y], i) => { for (let k = 0; k < 6; k++) { const an = k / 6 * Math.PI * 2 + i, L = 60 + (k % 2) * 25; ctx.strokeStyle = '#F29AA7'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.cos(an + 0.3) * L * 0.6, y + Math.sin(an + 0.3) * L * 0.6, x + Math.cos(an) * L, y + Math.sin(an) * L); ctx.stroke(); }
          const fire = 0.5 + 0.5 * Math.sin(lt * 4 + i * 1.7); ctx.globalAlpha = 0.3 * fire; circle(x, y, 58, '#FFD43B'); ctx.globalAlpha = 1;
          circle(x, y, 36, '#F29AA7'); ctx.lineWidth = 6; ctx.strokeStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x, y, 36, 0, 7); ctx.stroke(); circle(x, y, 14, '#C9566E'); });
        const v = lt > a ? N * eo(clamp((lt - a) / 1.6)) : 0;
        rr(140, 210, 800, 150, 30); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill();
        ctx.font = '900 84px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(Math.round(v).toLocaleString('en-US'), 540, 268);
        ctx.font = '700 34px Inter'; ctx.fillStyle = '#F29AA7'; ctx.fillText(p.label || 'neurons (lagbhag)', 540, 330);
      } };
  },
};
