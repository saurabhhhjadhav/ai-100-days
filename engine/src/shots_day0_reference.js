// 100 DAYS, 100 AI CONCEPTS: DAY 0 intro. AI X-Ray look (Inside Out engine + src/core/ai.js robot kit).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, line, circle, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
import * as A from './core/ai.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - 0.08;
  const pop = (lt, a, d = 0.25) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blink = (t) => ((t % 3.1) < 0.12 ? 'closed' : 'n');

  // 1 · HOOK: Byte waves hello in his room ("Socho… agar AI ko samajhna utna hi easy ho")
  {
    const st = cut(0), agar = Wd('agar', 0) - st, easy = Wd('easy', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.08, note: 'room, robot waves, AI pill on "agar", thumbs on "easy"',
      draw(lt, d, t) {
        A.aiRoom();
        const wave = lt < easy ? 2.5 + Math.sin(lt * 9) * 0.3 : lerp(2.5, 1.2, eo(seg(lt, easy, easy + 0.3)));
        A.robot({ x: 520, y: 860, s: 0.86, armR: wave, armL: 0.15, eyes: lt > easy ? 'happy' : blink(t), mouth: lt > easy ? 'grin' : 'smile', t, thumb: lt > easy, tilt: Math.sin(lt * 2) * 0.03 });
        K.pill('AI', 860, 640, 80, C.ink, C.cyan, pop(lt, agar));
        if (lt > easy) bigText('EASY?', 820, 440, 96, C.yellow, -0.12, eob(seg(lt, easy, easy + 0.2)));
      } });
    cue(0.1, 'pop', { gain: 0.6 }); cue(st + agar, 'pop'); cue(st + easy, 'boing', { gain: 0.5 });
  }

  // 2 · "jitna ek reel dekhna?": a phone scrolls reels, a hand swipes
  {
    const st = cut(1), reel = Wd('reel', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.12, note: 'phone scrolling reels, swipe on "reel"',
      draw(lt, d, t) {
        fillAll(C.pink);
        for (let i = 0; i < 6; i++) circle(rnd(i) * W, rnd(i + 5) * 1300, 90 + rnd(i + 2) * 80, C.pinkLight);
        const sc = lt < reel ? lt * 0.15 : reel * 0.15 + eio(seg(lt, reel, reel + 0.45));
        A.phone(540, 760, 1.15, sc, t);
        const sw = seg(lt, reel - 0.1, reel + 0.45);
        A.tapHand(780, lerp(1100, 560, eio(sw)), 0.9);
      } });
    cue(st, 'whoosh'); cue(st + reel, 'zip', { gain: 0.6 });
  }

  // 3 · "Har din, hum log baat karte hain ChatGPT ki": chat bubbles pile up around Byte
  {
    const st = cut(2), din = Wd('din', 2) - st, hum = Wd('hum', 2) - st, gpt = Wd('chatgpt', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'bubbles: talk talk, CHATGPT? on "ChatGPT"',
      draw(lt, d, t) {
        A.aiRoom();
        A.robot({ x: 540, y: 900, s: 0.8, eyes: 'n', look: Math.sin(lt * 3) * 0.8, mouth: 'flat', t, armL: 0.2, armR: 0.2 });
        A.bubble('blah blah', 250, 360, 54, C.white, C.ink, 1, pop(lt, din));
        A.bubble('AI!!', 850, 300, 60, C.cyan, C.ink, -1, pop(lt, hum));
        A.bubble('ChatGPT?', 300, 560, 70, C.yellow, C.ink, 1, pop(lt, gpt));
      } });
    cue(st, 'whoosh'); cue(st + din, 'pop'); cue(st + hum, 'pop'); cue(st + gpt, 'pop', { gain: 1.1 });
  }

  // 4 · "AI ki, robots ki…": tiny robots pop in a crowd
  {
    const st = cut(3), rob = Wd('robots', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.1, note: 'AI bubble then 9 mini robots pop on "robots"',
      draw(lt, d, t) {
        A.aiRoom();
        A.bubble('AI ki…', 540, 400, 90, C.cyan, C.ink, -1, pop(lt, 0.05) * (lt > rob ? 1 - eo(seg(lt, rob, rob + 0.2)) : 1));
        for (let i = 0; i < 9; i++) {
          const r = Math.floor(i / 3), c = i % 3, p = pop(lt, rob + i * 0.05, 0.3);
          if (p > 0) A.robot({ x: 220 + c * 320, y: 470 + r * 330, s: 0.24 * p, eyes: (i + Math.floor(lt * 3)) % 4 ? 'n' : 'happy', t, armR: i % 2 ? 2.4 + Math.sin(lt * 9 + i) * 0.3 : 0.2 });
        }
      } });
    cue(st, 'whoosh'); cue(st + rob, 'sparkle', { dur: 0.7 });
  }

  // 5a · "but sach bolo,": close-up, Byte leans in and squints
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 600], zoom: 0.18, note: 'close-up squint "sach bolo"',
      draw(lt, d, t) {
        A.aiRoom();
        A.robot({ x: 540, y: 1250, s: 1.55, eyes: 'squint', mouth: 'flat', look: Math.sin(lt * 4), t, tilt: -0.06 });
      } });
    cue(st, 'whoosh');
  }
  // 5b · "andar kya hota hai, kisi ko pata hai?": x-ray, the network inside lights up, big ?
  {
    const st = at('andar', 4), kisi = Wd('kisi', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 520], zoom: 0.22, note: 'x-ray robot, network lights up, ? on "kisi"',
      draw(lt, d, t) {
        K.xray(t);
        A.robot({ x: 540, y: 1180, s: 1.45, xray: true, netLit: eio(seg(lt, 0.05, 0.9)), t });
        A.qmark(880, 340, 230, C.yellow, 0.15, pop(lt, kisi, 0.3));
        A.qmark(200, 420, 150, C.yellow, -0.2, pop(lt, kisi + 0.12, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.9 }); cue(st + kisi, 'boing', { gain: 0.5 });
  }

  // 6 · "Toh maine decide kiya hai, ek challenge lene ka.": CHALLENGE stamp slams
  {
    const st = cut(5), dec = Wd('decide', 5) - st, ch = Wd('challenge', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.08, note: 'robot nods on "decide", CHALLENGE stamp on "challenge"',
      draw(lt, d, t) {
        fillAll(C.yellow);
        for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(540, 700); ctx.rotate(i / 14 * Math.PI * 2 + lt * 0.15); ctx.fillStyle = '#FFE27A'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1600); ctx.lineTo(90, -1600); ctx.closePath(); ctx.fill(); ctx.restore(); }
        const nod = lt > dec && lt < dec + 0.5 ? Math.sin(seg(lt, dec, dec + 0.5) * Math.PI) * 0.08 : 0;
        A.robot({ x: 540, y: 960, s: 0.78, eyes: lt > dec ? 'squint' : 'n', mouth: 'grin', t, tilt: nod, armL: lt > dec ? 0.6 : 0.15, armR: lt > dec ? 0.6 : 0.15 });
        const p = lt > ch ? seg(lt, ch, ch + 0.18) : 0;
        if (p > 0) A.stamp('CHALLENGE', 540, 360, 118, C.white, -0.08, lerp(2.2, 1, eo(p)));
      } });
    cue(st, 'whoosh'); cue(st + ch + 0.12, 'slam');
  }

  // 7 · "100 din.": the calendar drops
  {
    const st = cut(6);
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.12, note: 'calendar 100 DIN drops',
      draw(lt, d, t) {
        A.aiRoom();
        K.calendar(540, lerp(-500, 760, eob(seg(lt, 0, 0.4))), 1.3, '100', 'DIN', Math.sin(lt * 3) * 0.04);
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'thud');
  }

  // 8 · "100 AI concepts.": 100 tiles light up
  {
    const st = cut(7);
    add({ id: 'S09', at: st, cam: [540, 740], zoom: 0.1, note: '10x10 tiles fill, last one yellow',
      draw(lt, d, t) {
        K.xray(t);
        A.tiles(540, 740, 860, eio(seg(lt, 0.1, d - 0.1)) * 100.99, t);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.5 }); cue(st + 1.7, 'pop');
  }

  // 9 · "Har din ek naya concept, sirf 60 seconds mein,": stopwatch 60 s
  {
    const st = cut(8), naya = Wd('naya', 8) - st, sixty = Wd('60', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.1, note: 'NEW card on "naya", stopwatch on "60"',
      draw(lt, d, t) {
        A.aiRoom();
        const out = lt > sixty - 0.1 ? eio(seg(lt, sixty - 0.1, sixty + 0.25)) : 0;
        A.robot({ x: lerp(540, 300, out), y: 900, s: lerp(0.78, 0.6, out), eyes: 'happy', mouth: 'grin', t, armR: 2.0, armL: 0.2,
          holdR: (x, y) => { if (lt > naya && out < 1) K.pill('NEW!', x + 40, y - 70, 60, C.ink, C.yellow, pop(lt, naya) * (1 - out)); } });
        if (out > 0) K.stopwatch(760, 700, 1.05 * eob(clamp(out * 1.3)), (lt - sixty) * 2.4);
        if (out > 0) K.pill('60 SEC', 760, 1000, 64, C.red, C.white, eob(clamp(out * 1.3)));
      } });
    cue(st, 'whoosh'); cue(st + naya, 'pop'); cue(st + sixty, 'tock'); cue(st + sixty + 0.5, 'tock'); cue(st + sixty + 1.0, 'tock');
  }

  // 10a · "simple Hindi aur English mein,": two bubbles join
  {
    const st = cut(9), hindi = Wd('hindi', 9) - st, eng = Wd('english', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 640], note: 'HINDI and ENGLISH bubbles join with a +',
      draw(lt, d, t) {
        A.aiRoom();
        A.robot({ x: 540, y: 980, s: 0.68, eyes: 'happy', mouth: 'grin', t, armL: 1.4, armR: 1.4 });
        const j = eio(seg(lt, eng + 0.2, eng + 0.6));
        A.bubble('HINDI', lerp(250, 330, j), 380, 72, '#FF9F45', C.ink, 1, pop(lt, hindi));
        A.bubble('ENGLISH', lerp(820, 740, j), 380, 72, C.cyan, C.ink, -1, pop(lt, eng));
        if (j > 0) bigText('+', 540, 370, 120, C.yellow, 0, eob(j));
      } });
    cue(st, 'whoosh'); cue(st + hindi, 'pop'); cue(st + eng, 'pop');
  }
  // 10b · "koi boring theory nahi.": textbook gets the red X
  {
    const st = at('koi', 9), nahi = Wd('nahi', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 720], zoom: 0.1, note: 'THEORY book, red X on "nahi", robot yawns',
      draw(lt, d, t) {
        A.aiRoom();
        A.book(540, lerp(-300, 640, eob(seg(lt, 0, 0.35))), 1.5, 0.05);
        A.robot({ x: 900, y: 1080, s: 0.4, eyes: lt > nahi ? 'happy' : 'closed', mouth: lt > nahi ? 'grin' : 'o', t });
        if (lt > nahi) K.redX(540, 640, lerp(1.6, 0.9, eo(seg(lt, nahi, nahi + 0.18))), 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + nahi + 0.08, 'slam');
  }

  // 11 · "Neural networks se lekar tokens, prompts, aur agents tak,": 4 panels pop on their word
  {
    const st = cut(10), w1 = Wd('neural', 10) - st, w2 = Wd('tokens', 10) - st, w3 = Wd('prompts', 10) - st, w4 = Wd('agents', 10) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.06, note: '2x2 panels: network, tokens, prompt, agent, each on its word',
      draw(lt, d, t) {
        K.xray(t);
        const cell = (cx, cy, a, fn, label) => {
          const p = pop(lt, a, 0.3); if (p <= 0) return;
          ctx.save(); ctx.translate(cx, cy); ctx.scale(p, p); ctx.translate(-cx, -cy);
          rr(cx - 235, cy - 235, 470, 470, 40); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke();
          fn(); K.pill(label, cx, cy + 180, 40, C.cyan, C.ink, 1);
          ctx.restore();
        };
        cell(290, 470, w1, () => A.net(290, 430, 330, 250, [3, 4, 4, 2], { r: 15, t, lit: clamp((lt - w1) * 1.5) }), 'NEURAL NET');
        cell(790, 470, w2, () => { A.tokens(790, 380, [['I', '#6DB36A'], ['love', C.yellow], ['AI', C.pink]], 50, clamp((lt - w2) * 2.5));
          ctx.font = '900 44px Inter'; ctx.fillStyle = C.cyan; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('40 · 3021 · 7854', 790, 500); }, 'TOKENS');
        cell(290, 980, w3, () => A.promptBox(290, 930, 400, 'Explain AI', (lt - w3) * 14, t, 42), 'PROMPTS');
        cell(790, 980, w4, () => A.agentIcon(790, 950, 1.1, t), 'AGENTS');
      } });
    cue(st, 'whoosh'); [w1, w2, w3, w4].forEach((w) => cue(st + w, 'pop'));
  }

  // 12a · "end tak tum AI ko sirf use nahi karoge…": Byte taps a phone
  {
    const st = cut(11), use = Wd('use', 11) - st;
    add({ id: 'S14', at: st, cam: [540, 760], zoom: 0.08, note: 'robot uses a phone, USE pill',
      draw(lt, d, t) {
        A.aiRoom();
        A.robot({ x: 380, y: 900, s: 0.72, eyes: 'n', look: 1, mouth: 'flat', t, armR: 1.5,
          holdR: (x, y) => A.phone(x + 70, y - 40, 0.42, lt * 0.8, t) });
        K.pill('USE ✓', 820, 420, 70, C.ink, C.white, pop(lt, use));
      } });
    cue(st, 'whoosh'); cue(st + use, 'pop');
  }
  // 12b · "samjhoge bhi.": x-ray brain turns gold + lightbulb
  {
    const st = at('samjhoge', 11);
    add({ id: 'S15', at: st, cam: [540, 520], zoom: 0.2, note: 'x-ray head network turns gold, bulb lights',
      draw(lt, d, t) {
        K.xray(t);
        A.robot({ x: 540, y: 1180, s: 1.4, xray: true, netLit: 1, gold: lt > 0.15 ? 1 : 0, t });
        A.bulb(860, 330, 0.9 * pop(lt, 0.15, 0.3), clamp((lt - 0.15) * 4));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'sparkle', { dur: 0.9 });
  }

  // 13 · "Toh follow karo, notification on karo,": follow button pressed, bell rings
  {
    const st = cut(12), fol = Wd('follow', 12) - st, noti = Wd('notification', 12) - st;
    add({ id: 'S16', at: st, cam: [540, 700], zoom: 0.06, note: 'FOLLOW pressed on "follow", bell rings on "notification"',
      draw(lt, d, t) {
        fillAll(C.bg);
        const press = lt > fol ? Math.sin(clamp((lt - fol) / 0.3) * Math.PI) : 0;
        A.followBtn(540, 430, 1, press, lt > fol + 0.2);
        if (lt < noti) A.tapHand(560, lerp(900, 560, eio(seg(lt, fol - 0.35, fol))) + press * 20, 0.9);
        const ring = lt > noti ? Math.sin((lt - noti) * 22) * 0.35 * Math.exp(-(lt - noti) * 1.6) : 0;
        A.bell(540, 930, pop(lt, noti - 0.05, 0.3), ring);
        if (lt > noti) { circle(660, 790, 46 * pop(lt, noti + 0.1), C.red); if (lt > noti + 0.2) { ctx.font = '900 54px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1', 660, 793); } }
      } });
    cue(st, 'whoosh'); cue(st + fol, 'pop', { gain: 1.1 }); cue(st + noti, 'boing', { gain: 0.45 });
  }

  // 14 · "aur stay tuned…": Byte waves, antenna sends signal waves
  {
    const st = cut(13);
    add({ id: 'S17', at: st, cam: [540, 500], zoom: 0.14, note: 'antenna glows and sends waves, wink',
      draw(lt, d, t) {
        A.aiRoom();
        A.robot({ x: 540, y: 1000, s: 0.9, eyes: lt > 0.4 ? 'wink' : 'n', mouth: 'grin', t, antenna: 1, armR: 2.6, armL: 0.15 });
        A.waves(540, 1000 - 565 * 0.9, lt, 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.8 });
  }

  // 15 · "kyunki Day 1 kal aa raha hai!": DAY card flips 0 → 1, robot thumbs up, hold
  {
    const st = cut(14), day = Wd('day', 14) - st, kal = Wd('kal', 14) - st;
    add({ id: 'S18', at: st, cam: [540, 700], zoom: 0.05, note: 'calendar flips 0 to 1 on "Day", TOMORROW pill on "kal", end hold',
      draw(lt, d, t) {
        fillAll(C.yellow);
        for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(540, 620); ctx.rotate(i / 14 * Math.PI * 2 + lt * 0.2); ctx.fillStyle = '#FFE27A'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-90, -1600); ctx.lineTo(90, -1600); ctx.closePath(); ctx.fill(); ctx.restore(); }
        const f = lt > day ? eio(seg(lt, day, day + 0.3)) : 0;
        ctx.save(); ctx.translate(540, 640); ctx.scale(1, Math.max(0.01, Math.abs(Math.cos(f * Math.PI))));
        K.calendar(0, 0, 0.95, f < 0.5 ? '0' : '1', 'DAY', 0); ctx.restore();
        K.pill('KAL • TOMORROW', 540, 1010, 58, C.ink, C.white, pop(lt, kal));
        A.robot({ x: 890, y: 1190, s: 0.26, eyes: 'happy', mouth: 'grin', t, armR: 1.3, thumb: true });
      } });
    cue(st, 'whoosh'); cue(st + day, 'zip', { gain: 0.6 }); cue(st + day + 0.3, 'pop'); cue(st + kal, 'pop');
  }

  return { shots: S, cues: CUES };
}
