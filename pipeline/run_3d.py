"""3D episodes: episodes3d/day-NNN/ holds script.py + shots.js + cues.py (+ kit.js) for the 3D engine (engine3d/).

The daily workflow splits a 3D day over several GitHub machines:
  prep    (run_day.py --stage prep)   voice + timing in build3d/, decides 3D or 2D
  render  (run_3d.py render K N)      machine K of N renders its share of the shots
  finish  (run_day.py --stage finish) joins sound + picture + captions, uploads, saves progress
If anything in 3D fails, finish makes the old 2D video so the day still posts.

Voice: the same ElevenLabs voice, settings, clean-up and speed as the 2D videos, one call per line,
made from the Hindi-script lines in the episode's script.py. Test mode (no voice, no credits) times the
picture with an estimate and renders a small draft."""
import importlib.util, json, os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE3D = ROOT / 'engine3d'
BUILD3D = ROOT / 'build3d'
P = sys.executable


def log(*a): print('[run_3d]', *a, flush=True)


def run(*cmd, cwd=BUILD3D):
    log('$', ' '.join(map(str, cmd)))
    r = subprocess.run([str(c) for c in cmd], cwd=cwd)
    if r.returncode: raise RuntimeError(f'3D step failed: {" ".join(map(str, cmd))}')


def folder(day): return ROOT / 'episodes3d' / f'day-{day:03d}'


def link_modules():
    home = Path(os.environ.get('S3D_HOME', Path.home() / '.saurabh-3d'))
    nm = BUILD3D / 'node_modules'
    if nm.is_symlink() or nm.exists(): nm.unlink()
    nm.symlink_to(home / 'node_modules')


def prep(day, elevenlabs, duration, test=False, speed=1.15):
    """Voice + timeline in build3d/. Writes build3d/job.json."""
    if BUILD3D.exists(): shutil.rmtree(BUILD3D)
    shutil.copytree(ENGINE3D, BUILD3D)
    for f in folder(day).iterdir(): shutil.copy(f, BUILD3D / f.name)
    link_modules()
    spec = importlib.util.spec_from_file_location('script3d', BUILD3D / 'script.py'); sc = importlib.util.module_from_spec(spec); spec.loader.exec_module(sc)
    if test:
        run(P, 'make.py', 'plan')
    else:
        ep = {'lines': [{'tts': l[1]} for l in sc.LINES]}
        mp3 = BUILD3D / 'voice_eleven.mp3'
        elevenlabs(ep, mp3)
        if abs(speed - 1) > 0.01:
            fast = BUILD3D / 'voice_fast.mp3'
            run('ffmpeg', '-v', 'error', '-y', '-i', mp3, '-filter:a', f'atempo={speed}', '-b:a', '192k', fast); fast.replace(mp3)
        chars = sum(len(l[1]) for l in sc.LINES); exp = chars / 14.0 / speed; d = duration(mp3)
        log(f'voice {d:.1f}s (expected ~{exp:.0f}s)')
        if not (0.45 * exp < d < 2.2 * exp): raise SystemExit('voice length looks wrong: refusing to publish')
        run(P, 'make.py', 'voice', '--file', mp3.name)
    (BUILD3D / 'job.json').write_text(json.dumps({'day': day, 'test': test}))


def shares(n):
    """Shots split into n groups of about the same length."""
    T = json.load(open(BUILD3D / 'timeline.json')); need = {}
    for s in T['shots']: need[s['f']] = max(need.get(s['f'], 0), s['i'] + s['b'] - s['a'] + .15)
    bins = [[0, []] for _ in range(n)]
    for f, t in sorted(need.items(), key=lambda x: -x[1]):
        b = min(bins, key=lambda x: x[0]); b[0] += t; b[1].append(f)
    return [b[1] for b in bins]


def render(k, n):
    link_modules()
    job = json.load(open(BUILD3D / 'job.json'))
    mine = shares(n)[k]
    log(f'machine {k + 1} of {n}: {", ".join(mine)}')
    if mine: run(P, 'make.py', 'render', *mine, *(['--draft'] if job['test'] else []), '--workers', max(2, min(4, os.cpu_count() or 2)))


def finish(day, duration, renders):
    """Cut the rendered shots into the final video. Returns (video, thumbnail or None, sheet)."""
    link_modules()
    job = json.load(open(BUILD3D / 'job.json')); test = job['test']
    run(P, 'make.py', 'cut', *(['--draft'] if test else []))
    run(P, 'make.py', 'sheet')
    T = json.load(open(BUILD3D / 'timeline.json'))
    vid = BUILD3D / 'video.mp4'; vd = duration(vid)
    if abs(vd - T['total']) > 1.0: raise RuntimeError(f'3D video is {vd:.1f}s but the timeline is {T["total"]:.1f}s')
    renders.mkdir(exist_ok=True)
    out = renders / f'day-{day:03d}.mp4'; shutil.copy(vid, out)
    sheet = renders / f'day-{day:03d}-sheet.jpg'; shutil.copy(BUILD3D / 'sheet.jpg', sheet)
    thumb = renders / f'day-{day:03d}-thumbnail.jpg'
    t0 = min(1.2, T['shots'][0]['b'] - .1)   # cover = first shot, after the opening move settles
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0:.2f}', '-i', str(out), '-frames:v', '1', '-q:v', '2', str(thumb)])
    log(f'3D video {out.name} {vd:.1f}s {out.stat().st_size / 1e6:.1f} MB')
    return out, (thumb if r.returncode == 0 and thumb.exists() else None), sheet


def build(day, elevenlabs, duration, renders, test=False, speed=1.15):
    """Everything on one machine (local use)."""
    prep(day, elevenlabs, duration, test, speed); render(0, 1); return finish(day, duration, renders)


if __name__ == '__main__':
    if sys.argv[1] == 'render': render(int(sys.argv[2]), int(sys.argv[3]))
