// Generic shot builder: turns an episode's `lines[].scenes` into timed shots using the scene library.
// Each scene starts at its `from` word (default: line start). Events inside a scene use `at` words of the same line.
import { L, Wd, T } from './core/timing.js';
import { SCENES } from './scenes.js';

export function buildShots(script) {
  const S = [], CUES = [];
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  if (script.cover && typeof location !== 'undefined' && location.search.includes('cover=1')) {
    const c = SCENES.cover(script.cover, {}); c.id = 'cover'; c.at = 0;
    return { shots: [c], cues: [] };            // thumbnail mode: the cover is the whole film
  }
  script.lines.forEach((ln, i) => {
    const scenes = ln.scenes && ln.scenes.length ? ln.scenes : [{ type: 'robot', pose: 'talk' }];
    scenes.forEach((sc, k) => {
      const make = SCENES[sc.type];
      if (!make) throw new Error(`line ${i}: unknown scene type "${sc.type}"`);
      let st = sc.from ? Wd(sc.from, i) - 0.08 : (i === 0 && k === 0 ? 0 : L(i) - 0.08);
      if (S.length && st <= S[S.length - 1].at + 0.3) st = S[S.length - 1].at + 0.3;   // never stack cuts
      // word → seconds since scene start (null if not given)
      const at = (w, dflt = null) => (w == null ? dflt : Wd(String(w), i) - st);
      const shot = make(sc, { at, line: i, st });
      shot.id = `L${i}${String.fromCharCode(97 + k)}:${sc.type}`;
      shot.at = st;
      S.push(shot);
      if (!(i === 0 && k === 0)) cue(st, 'whoosh');
      (shot.cues || []).forEach(([dt, type, o]) => cue(st + dt, type, { ...(o || {}), scene: sc.type }));
    });
  });
  // Pace: any shot longer than MAX s gets jump cuts (same scene, new framing + punch-in) so the picture changes every ~2-3 s.
  const MAX = script.maxShot || 3.0, out = [];
  S.forEach((sh, j) => {
    const end = j < S.length - 1 ? S[j + 1].at : T.dur, len = end - sh.at;
    out.push(sh);
    const n = Math.floor(len / MAX);
    for (let k = 1; k <= n && len - k * (len / (n + 1)) > 0.9; k++) {
      const off = k * (len / (n + 1)), [cx, cy] = sh.cam || [540, 900];
      const cam = k % 2 ? [cx + (k % 4 === 1 ? 40 : -40), cy - 30] : [cx, cy + 30];
      out.push({ ...sh, id: sh.id + `+${k}`, at: sh.at + off, cam, zoom: (sh.zoom ?? 0.06) + 0.05, cues: [], note: (sh.note || '') + ' (jump cut)',
        draw: (lt, d, t) => sh.draw(lt + off, d + off, t) });
      cue(sh.at + off, 'whoosh', { gain: 0.5 });
    }
  });
  return { shots: out, cues: CUES };
}
