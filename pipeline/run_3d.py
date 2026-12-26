"""3D episodes: episodes3d/day-NNN/ holds script.py + shots.js + cues.py for the 3D engine (engine3d/).
run_day.py calls build() when that folder exists; if anything here fails it falls back to the old 2D video.

Voice: the same ElevenLabs voice, settings, clean-up and speed as the 2D videos, one call per line,
made from the Hindi-script lines in the episode's script.py. Test mode (no voice, no credits) times the
picture with an estimate and renders a small draft."""
import importlib.util, json, os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENGINE3D = ROOT / 'engine3d'
BUILD3D = ROOT / 'build3d'


def log(*a): print('[run_3d]', *a, flush=True)


def run(*cmd, cwd=BUILD3D):
    log('$', ' '.join(map(str, cmd)))
    r = subprocess.run([str(c) for c in cmd], cwd=cwd)
    if r.returncode: raise RuntimeError(f'3D step failed: {" ".join(map(str, cmd))}')


def folder(day): return ROOT / 'episodes3d' / f'day-{day:03d}'


def build(day, elevenlabs, duration, renders, test=False, speed=1.15):
    """Returns (video, thumbnail or None, sheet or None)."""
    if BUILD3D.exists(): shutil.rmtree(BUILD3D)
    shutil.copytree(ENGINE3D, BUILD3D)
    for f in folder(day).iterdir(): shutil.copy(f, BUILD3D / f.name)
    home = Path(os.environ.get('S3D_HOME', Path.home() / '.saurabh-3d'))
    (BUILD3D / 'node_modules').symlink_to(home / 'node_modules')
    spec = importlib.util.spec_from_file_location('script3d', BUILD3D / 'script.py'); sc = importlib.util.module_from_spec(spec); spec.loader.exec_module(sc)
    P = sys.executable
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
    workers = max(2, min(4, os.cpu_count() or 2))
    run(P, 'make.py', 'render', *(['--draft'] if test else []), '--workers', workers)
    run(P, 'make.py', 'cut', *(['--draft'] if test else []))
    run(P, 'make.py', 'sheet')
    T = json.load(open(BUILD3D / 'timeline.json'))
    vid = BUILD3D / 'video.mp4'; vd = duration(vid)
    if abs(vd - T['total']) > 1.0: raise RuntimeError(f'3D video is {vd:.1f}s but the timeline is {T["total"]:.1f}s')
    renders.mkdir(exist_ok=True)
    out = renders / f'day-{day:03d}.mp4'; shutil.copy(vid, out)
    sheet = renders / f'day-{day:03d}-sheet.jpg'; shutil.copy(BUILD3D / 'sheet.jpg', sheet)
    thumb = renders / f'day-{day:03d}-thumbnail.jpg'
    # cover = a frame from the first shot, after the opening move has settled
    t0 = min(1.2, T['shots'][0]['b'] - .1)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0:.2f}', '-i', str(out), '-frames:v', '1', '-q:v', '2', str(thumb)])
    log(f'3D video {out.name} {vd:.1f}s {out.stat().st_size / 1e6:.1f} MB')
    return out, (thumb if r.returncode == 0 and thumb.exists() else None), sheet
