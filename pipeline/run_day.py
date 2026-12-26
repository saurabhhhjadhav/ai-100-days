"""Make (and optionally publish) one episode.

  python pipeline/run_day.py                    next day from state/progress.json, ElevenLabs voice, upload to Drive
  python pipeline/run_day.py --day 3            a specific day
  python pipeline/run_day.py --day 1 --audio my.mp3   use a recorded voice instead of ElevenLabs (word times estimated)
  python pipeline/run_day.py --day 1 --estimate       no voice at all (silent test render, word times estimated)
  python pipeline/run_day.py --no-upload        render only (renders/day-XXX.mp4)

Env (GitHub secrets): ELEVENLABS_API_KEY · ELEVENLABS_VOICE_ID · ELEVENLABS_MODEL (default eleven_multilingual_v2)
                      GOOGLE_CLIENT_ID · GOOGLE_CLIENT_SECRET · GOOGLE_REFRESH_TOKEN (Drive upload, see README)
"""
import argparse, base64, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE, BUILD, RENDERS, STATE = ROOT / 'engine', ROOT / 'build', ROOT / 'renders', ROOT / 'state' / 'progress.json'
OUTRO = 0.9
LEAD = 0.0      # seconds of silence before the voice
norm = lambda w: re.sub(r"[^a-z0-9']+", '', w.lower())


def log(*a): print('[run_day]', *a, flush=True)
def sh(*cmd, cwd=None):
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    out = (r.stdout or '') + (r.stderr or '')
    if r.returncode: raise SystemExit(f'FAILED: {" ".join(map(str, cmd))}\n{out[-3000:]}')
    return out
def duration(f): return float(sh('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)).strip())


WELCOMES = [   # rotated by day so it never sounds copy-pasted. Voice text (2nd item) is all Devanagari so the
               # Hindi voice never trips over English letters or digits; {w} = the day number said in English.
    ('Welcome to Day {n} of the 100 Days AI Challenge!', 'वेलकम टू डे {w}, ऑफ़ द हंड्रेड डेज़ एआई चैलेंज!', 'WELCOME TO *DAY {n} | 100 DAYS *AI CHALLENGE'),
    ('Swagat hai Day {n} mein, 100 Days AI Challenge ka!', 'स्वागत है डे {w} में, हंड्रेड डेज़ एआई चैलेंज का!', 'SWAGAT HAI *DAY {n} | 100 DAYS *AI CHALLENGE'),
    ('Yeh hai Day {n}, 100 Days AI Challenge ka!', 'ये है डे {w}, हंड्रेड डेज़ एआई चैलेंज का!', 'YEH HAI *DAY {n} | 100 DAYS *AI CHALLENGE'),
]
_ONES = ['', 'वन', 'टू', 'थ्री', 'फ़ोर', 'फ़ाइव', 'सिक्स', 'सेवन', 'एट', 'नाइन', 'टेन', 'इलेवन', 'ट्वेल्व', 'थर्टीन', 'फ़ोर्टीन', 'फ़िफ़्टीन',
         'सिक्सटीन', 'सेवनटीन', 'एटीन', 'नाइनटीन']
_TENS = ['', '', 'ट्वेंटी', 'थर्टी', 'फ़ोर्टी', 'फ़िफ़्टी', 'सिक्सटी', 'सेवेंटी', 'एटी', 'नाइंटी']
def day_word(n):
    """Day number as said in English, in Devanagari, as ONE token (hyphenated) so caption timing stays aligned."""
    if n == 100: return 'हंड्रेड'
    if n < 20: return _ONES[n]
    return _TENS[n // 10] + ('-' + _ONES[n % 10] if n % 10 else '')


def add_welcome(ep):
    """Insert the series welcome line right after the hook (episode can set "welcomeAfter": <line index> or "welcome": false)."""
    if ep.get('welcome') is False or not ep.get('day'): return ep
    n = ep['day']; text, tts, caps = WELCOMES[n % len(WELCOMES)]
    line = {'text': text.format(n=n), 'tts': tts.format(n=n, w=day_word(n)), 'caps': caps.format(n=n),
            'scenes': [{'type': 'welcome', 'day': n}], 'auto': 'welcome'}
    k = int(ep.get('welcomeAfter', 0)) + 1
    ep['lines'] = ep['lines'][:k] + [line] + ep['lines'][k:]
    return ep


def validate(ep):
    assert ep.get('lines'), 'episode has no lines'
    for i, ln in enumerate(ep['lines']):
        for k in ('text', 'tts', 'caps'):
            assert ln.get(k), f'line {i} missing "{k}"'
        for chunk in ln['caps'].split('|'):
            n = chunk.count('*'); assert n == 1, f'line {i} caption chunk "{chunk.strip()}" needs exactly one *yellow word (has {n})'


# ---------- voice ----------
SR_V = 44100

def _decode(mp3_bytes):
    import numpy as np
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-ac', '1', '-ar', str(SR_V), '-f', 'f32le', 'pipe:1'], input=mp3_bytes, capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def tts_text(t):
    """What ElevenLabs reads: ellipses become full stops (they cause hesitations), spaces tidied."""
    t = t.replace('…', '.').replace('...', '.')
    return re.sub(r'\s+', ' ', t).strip()


def _tts_line(text, prev, nxt, key, voice, model, vs):
    import requests
    body = {'text': text, 'model_id': model, 'voice_settings': vs}
    if prev: body['previous_text'] = prev
    if nxt: body['next_text'] = nxt
    for attempt in range(3):
        r = requests.post(f'https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128',
                          headers={'xi-api-key': key, 'Content-Type': 'application/json'}, json=body, timeout=120)
        if r.ok: break
        log(f'ElevenLabs error {r.status_code}: {r.text[:300]}')
        if r.status_code in (400, 401, 402, 403, 404, 422): raise SystemExit(f'ElevenLabs refused the request ({r.status_code}); fix the key, voice or plan, then re-run')
        time.sleep(5 * (attempt + 1))
    else: raise SystemExit('ElevenLabs failed 3 times')
    j = r.json(); audio = _decode(base64.b64decode(j['audio_base64']))
    al = j['alignment']; cs, ce, ch = al['character_start_times_seconds'], al['character_end_times_seconds'], al['characters']
    words, cur = [], None
    for i, c in enumerate(ch):
        if c.strip():
            if cur is None: cur = [cs[i], ce[i]]
            else: cur[1] = ce[i]
        elif cur is not None: words.append(tuple(cur)); cur = None
    if cur is not None: words.append(tuple(cur))
    return audio, words


def _clean_line(audio, words, text):
    """Gentle polish that keeps the delivery smooth: the speech itself is never cut. Only pauses that are
    too long are shortened, by removing audio from the MIDDLE of the pause (half of the allowed pause stays
    next to each word) and joining with a short crossfade. Returns new audio + remapped word times."""
    import numpy as np
    if not words: return audio, words
    toks = text.split(); n = len(audio)
    def max_pause(k):
        w = toks[k] if k < len(toks) else ''
        return 0.30 if re.search(r'[.?!।]$', w) else 0.18 if w.endswith((',', ':', ';')) else 0.10
    cuts = []                                     # (cut_start, cut_end) in source seconds
    for k in range(len(words) - 1):
        e, nxt = words[k][1], words[k + 1][0]
        keep = max_pause(k)
        if nxt - e > keep + 0.06:                 # only real hesitations / long breaths
            cuts.append((e + keep / 2, nxt - keep / 2))
    start = max(0.0, words[0][0] - 0.04); end = min(n / SR_V, words[-1][1] + 0.08)
    X = int(0.012 * SR_V)                         # 12 ms crossfade at every join
    out = np.zeros(0, np.float32); pos = start
    for cs, ce in cuts + [(end, end)]:
        seg = audio[int(pos * SR_V):int(cs * SR_V)].astype(np.float32)
        if len(out) >= X and len(seg) >= X:
            fade = np.linspace(0, 1, X, dtype=np.float32)
            out[-X:] = out[-X:] * (1 - fade) + seg[:X] * fade; seg = seg[X:]
        out = np.concatenate([out, seg]); pos = ce
    def remap(t):
        removed = start + sum(ce - cs for cs, ce in cuts if t >= ce)
        return max(0.0, t - removed)
    return out, [(remap(s0), remap(e0)) for s0, e0 in words]


def elevenlabs(ep, out_mp3):
    import numpy as np
    key, voice = os.environ['ELEVENLABS_API_KEY'], os.environ.get('ELEVENLABS_VOICE_ID')
    if not voice: raise SystemExit('ELEVENLABS_VOICE_ID is not set')
    model = os.environ.get('ELEVENLABS_MODEL', 'eleven_multilingual_v2')
    # steady, clean narrator: high stability, no style exaggeration (stops random breaths / wobbles)
    vs = ep.get('voice_settings', {'stability': 0.62, 'similarity_boost': 0.8, 'style': 0.1, 'use_speaker_boost': True})
    texts = [tts_text(ln['tts']) for ln in ep['lines']]
    audio_parts, lines, t = [], [], 0.0
    for i, tx in enumerate(texts):
        prev = ' '.join(texts[max(0, i - 2):i]); nxt = texts[i + 1] if i + 1 < len(texts) else ''
        a, w = _tts_line(tx, prev, nxt, key, voice, model, vs)
        a, w = _clean_line(a, w, tx)
        lines.append([(s + t, e + t) for s, e in w])
        gap = 0.26 if re.search(r'[.?!।]$', tx) else 0.10
        audio_parts += [a, np.zeros(int(gap * SR_V), np.float32)]; t += len(a) / SR_V + gap
        log(f'  line {i}: {len(a) / SR_V:.1f}s')
    full = np.concatenate(audio_parts)
    raw = out_mp3.with_suffix('.raw.f32'); raw.write_bytes(full.astype(np.float32).tobytes())
    # broadcast polish: rumble cut, gentle compression, loudness to -16 LUFS
    sh('ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR_V), '-ac', '1', '-i', str(raw),
       '-af', 'highpass=f=70,acompressor=threshold=-20dB:ratio=2.5:attack=5:release=90,loudnorm=I=-16:TP=-1.5:LRA=7',
       '-ar', str(SR_V), '-b:a', '192k', str(out_mp3))
    raw.unlink()
    return lines


def map_words(ep, tts_times):
    """Roman caption words get times from the tts words at the same relative position in the line."""
    words, out_lines = [], []
    for i, (ln, tw) in enumerate(zip(ep['lines'], tts_times)):
        rw = [w for w in ln['text'].split() if norm(w)]
        lens = [len(w) for w in rw]; tot = sum(lens); c = 0
        for w, L in zip(rw, lens):
            pos = (c + L * 0.15) / tot; c += L
            k = min(len(tw) - 1, int(pos * len(tw)))
            s, e = tw[k]
            words.append({'w': w, 'line': i, 's': round(s, 3), 'e': round(e, 3)})
        lw = [w for w in words if w['line'] == i]
        for a, b in zip(lw, lw[1:]):
            if b['s'] <= a['s']: b['s'] = round(a['s'] + 0.06, 3)   # keep starts increasing
        out_lines.append({'i': i, 'text': ln['text'], 'start': lw[0]['s'], 'end': max(tw[-1][1], lw[-1]['s'] + 0.1)})
    return words, out_lines


def estimate(ep, wps=2.6, gap=0.35, t0=0.3):
    t, res = t0, []
    for ln in ep['lines']:
        tw = []
        for w in ln['tts'].split():
            d = 0.12 + len(w) * 0.045; tw.append((t, t + d * 0.9)); t += d + (0.18 if w.endswith(',') else 0)
        res.append(tw); t += gap
    return res, t


def make_2d(ep, day, a):
    """The original 2D video (engine/). Returns (video, thumbnail or None)."""
    if BUILD.exists(): shutil.rmtree(BUILD)
    shutil.copytree(ENGINE, BUILD); (BUILD / 'data').mkdir(exist_ok=True)
    mp3 = BUILD / 'data' / 'voice.mp3'

    if a.estimate:
        tts_times, end = estimate(ep); audio_dur = end
    elif a.audio:
        shutil.copy(a.audio, mp3); audio_dur = duration(mp3)
        tts_times, end = estimate(ep); f = (audio_dur - 0.3) / end
        tts_times = [[(s * f, e * f) for s, e in tw] for tw in tts_times]
    else:
        tts_times = elevenlabs(ep, mp3); audio_dur = duration(mp3)
    speed = float(ep.get('speed', os.environ.get('VOICE_SPEED', '1.15')))
    if not a.estimate and abs(speed - 1) > 0.01:
        fast = BUILD / 'data' / 'voice_fast.mp3'
        sh('ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-filter:a', f'atempo={speed}', '-b:a', '160k', str(fast))
        fast.replace(mp3); audio_dur = duration(mp3)
        tts_times = [[(s0 / speed, e0 / speed) for s0, e0 in tw] for tw in tts_times]
        log(f'voice sped up x{speed}')
    if not a.estimate:
        chars = sum(len(l['tts']) for l in ep['lines']); exp = chars / 14.0 / speed
        log(f'voice {audio_dur:.1f}s (expected ~{exp:.0f}s)')
        if not (0.45 * exp < audio_dur < 2.2 * exp): raise SystemExit('voice length looks wrong: refusing to publish')
        sh('ffmpeg', '-v', 'error', '-y', '-i', str(mp3), '-af', f'adelay={int(LEAD * 1000)}:all=1', '-ar', '48000', '-ac', '2', str(BUILD / 'data' / 'narration.wav'))

    tts_times = [[(s0 + LEAD, e0 + LEAD) for s0, e0 in tw] for tw in tts_times]
    audio_dur += LEAD
    words, lines = map_words(ep, tts_times)
    dur = round(max(audio_dur, lines[-1]['end']) + OUTRO, 3)
    (BUILD / 'data' / 'words.json').write_text(json.dumps(words, indent=1))
    (BUILD / 'data' / 'lines.json').write_text(json.dumps({'duration': dur, 'lines': lines}, indent=1))
    script = {k: ep[k] for k in ('badge', 'music', 'day', 'speed', 'flash') if k in ep}; script['title'] = ep.get('topic', ''); script['lines'] = ep['lines']
    script['cover'] = ep.get('cover') or {'title': ep.get('topic', ''), 'sub': ep.get('badge', '')}
    (BUILD / 'script.json').write_text(json.dumps(script, ensure_ascii=False, indent=1))

    chk = sh('node', 'tools/capture.mjs', 'check', cwd=BUILD)
    if 'CHECK OK' not in chk: raise SystemExit('engine check failed:\n' + chk[-3000:])
    sh('node', 'tools/capture.mjs', 'cues', cwd=BUILD)
    sh(sys.executable, 'tools/mix.py', '.', cwd=BUILD)
    RENDERS.mkdir(exist_ok=True)
    out = RENDERS / f'day-{day:03d}.mp4'
    sh('node', 'tools/capture.mjs', 'video', str(out), *(['--draft'] if a.draft else []), cwd=BUILD)
    thumb_dir = BUILD / 'thumb'
    r = subprocess.run(['node', 'tools/capture.mjs', 'frames', str(thumb_dir), '1.0'], cwd=BUILD, capture_output=True, text=True, env={**os.environ, 'QS': '&cover=1'})
    thumb = RENDERS / f'day-{day:03d}-thumbnail.jpg'
    if r.returncode == 0 and list(thumb_dir.glob('*.jpg')): shutil.copy(sorted(thumb_dir.glob('*.jpg'))[0], thumb)
    else: log('thumbnail failed (video still fine):', (r.stderr or '')[-300:]); thumb = None
    sh('node', 'tools/capture.mjs', 'sheet', str(RENDERS / f'day-{day:03d}-sheet.jpg'), '1', '10', cwd=BUILD)
    vd = duration(out); log(f'rendered {out.name} ({vd:.1f}s, {out.stat().st_size / 1e6:.1f} MB)')
    if abs(vd - dur) > 1.0: raise SystemExit('rendered length does not match the timeline')
    return out, thumb


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--day', type=int); ap.add_argument('--audio'); ap.add_argument('--estimate', action='store_true')
    ap.add_argument('--no-upload', action='store_true'); ap.add_argument('--draft', action='store_true')
    ap.add_argument('--test', action='store_true', help='3D check: no voice, no credits, small draft, no upload')
    ap.add_argument('--no3d', action='store_true', help='make the old 2D video even if a 3D episode exists')
    ap.add_argument('--stage', choices=['all', 'prep', 'finish'], default='all', help='prep/finish = the split GitHub run (render machines in between)')
    a = ap.parse_args()
    state = json.loads(STATE.read_text()) if STATE.exists() else {'next_day': 1, 'log': []}
    day = a.day or state['next_day']
    if a.stage == 'finish':
        job = json.loads((ROOT / 'build3d' / 'job.json').read_text()); day = job['day']; a.test = a.test or job['test']
    epf = ROOT / 'episodes' / f'day-{day:03d}.json'
    if not epf.exists(): raise SystemExit(f'No episode file for day {day}: {epf.name}. Add it (or the series is finished).')
    ep = add_welcome(json.loads(epf.read_text())); validate(ep)
    sys.path.insert(0, str(Path(__file__).parent)); from hindi_tts import hindi_tts; ep = hindi_tts(ep)   # Hindi-script voice text
    # variety check: today's opening must not start like any of the previous 6 episodes
    first = lambda e: ' '.join(norm(w) for w in e['lines'][0]['text'].split()[:2])
    for back in range(1, 7):
        pf = ROOT / 'episodes' / f'day-{day - back:03d}.json'
        if pf.exists() and first(json.loads(pf.read_text())) == first(ep):
            raise SystemExit(f'opening of day {day} starts like day {day - back} ("{first(ep)}"): write a different hook')
    log(f'day {day}: {ep.get("topic")}')

    out = thumb = None
    import run_3d
    has3d = run_3d.folder(day).exists() and not a.no3d
    if a.test and not has3d: raise SystemExit(f'--test needs a 3D episode in episodes3d/day-{day:03d}')
    speed3d = float(ep.get('speed', os.environ.get('VOICE_SPEED', '1.15')))
    def gh_out(k, v):
        if os.environ.get('GITHUB_OUTPUT'):
            with open(os.environ['GITHUB_OUTPUT'], 'a') as f: f.write(f'{k}={v}\n')
    if a.stage == 'prep':
        mode = '2d'
        if has3d:
            log('3D episode found: episodes3d/' + run_3d.folder(day).name)
            try: run_3d.prep(day, elevenlabs, duration, test=a.test or a.estimate, speed=speed3d); mode = '3d'
            except Exception as ex:
                if a.test: raise
                log('3D prep failed, making the 2D video instead:', ex)
        gh_out('mode', mode)
        if mode == '3d': log('3D voice and timing ready; the render machines take over'); return
    elif a.stage == 'finish':
        try: out, thumb, _ = run_3d.finish(day, duration, RENDERS)
        except Exception as ex:
            if a.test: raise
            log('3D video failed, making the 2D video instead:', ex)
    elif has3d:
        log('3D episode found: episodes3d/' + run_3d.folder(day).name)
        try: out, thumb, _ = run_3d.build(day, elevenlabs, duration, RENDERS, test=a.test or a.estimate, speed=speed3d)
        except Exception as ex:
            if a.test: raise
            log('3D video failed, making the 2D video instead:', ex)
    if out is None:
        out, thumb = make_2d(ep, day, a)

    link = None
    if not a.no_upload and not a.estimate and not a.test:
        from upload_drive import upload
        post = ep.get('post', {})
        link = upload(out, f'Day {day:02d} - {ep.get("topic", "")}.mp4', post.get('title', ''), post.get('description', ''), post.get('tags', []))
        log('uploaded:', link)
        if thumb:
            from upload_drive import upload_thumbnail
            try: log('thumbnail:', upload_thumbnail(thumb, f'Day {day:02d} - {ep.get("topic", "")} - thumbnail.jpg'))
            except Exception as ex: log('thumbnail upload failed (video already posted):', ex)
        if not a.day or a.day == state['next_day']:
            state['next_day'] = day + 1
        state.setdefault('log', []).append({'day': day, 'topic': ep.get('topic'), 'at': time.strftime('%Y-%m-%d %H:%M UTC', time.gmtime()), 'drive': link})
        STATE.parent.mkdir(exist_ok=True); STATE.write_text(json.dumps(state, indent=1, ensure_ascii=False))
    print(json.dumps({'day': day, 'video': str(out), 'drive': link}))


if __name__ == '__main__':
    sys.path.insert(0, str(Path(__file__).parent))
    main()
