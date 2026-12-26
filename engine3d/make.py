#!/usr/bin/env python3
"""One command for every step. Run inside the project folder.

  python3 make.py plan                       times without any voice (estimate)
  python3 make.py voice                      free stand-in voice (Kokoro, no credits) + times
  python3 make.py voice --file viraj.mp3     use a recording you already have + times
  python3 make.py voice --eleven --approved  record with ElevenLabs (spends credits; only after the owner approves)
  python3 make.py still <shot> 0,1.5,3 [w]   pictures of one shot -> stills/
  python3 make.py render [shot ...] [--draft] [--workers 2]     3D shots -> seg/ (finished ones are skipped)
  python3 make.py cut [--draft]              sound + joining + captions -> video.mp4 (full quality) and review.mp4 (small)
  python3 make.py sheet [n]                  n frames of video.mp4 in one picture -> sheet.jpg
"""
import json,os,subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor
P=sys.executable;A=sys.argv[1:];flag=lambda f:f in A
def opt(f,d=None): return A[A.index(f)+1] if f in A else d
def run(*c):
    r=subprocess.run([str(x) for x in c])
    if r.returncode: sys.exit(f'stopped at: {c[1]}')
def out(*c): return subprocess.run([str(x) for x in c],check=True,capture_output=True,text=True).stdout.strip()
J=lambda:json.load(open('timeline.json'))
def need():                                   # shot -> seconds of film the timeline uses
    n={}
    for s in J()['shots']: n[s['f']]=max(n.get(s['f'],0),s['i']+s['b']-s['a']+.15)
    return n
def voice():
    if flag('--file'): src=opt('--file')
    elif flag('--eleven'): run(P,'eleven.py',*[a for a in A[1:] if a=='--approved']);src='voice_eleven.mp3'
    else: run(P,'free_voice.py');src='voice_free.wav'
    run(P,'timing.py',src)
def render():
    dr=flag('--draft');d='seg_draft' if dr else 'seg';os.makedirs(d,exist_ok=True);w=int(opt('--workers',2));names=[a for a in A[1:] if not a.startswith('--') and a!=opt('--workers')];N=need();jobs=[]
    for f,t in N.items():
        if names and f not in names: continue
        o=f'{d}/{f}.mp4'
        if os.path.exists(o) and not names:
            have=float(out('ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o))
            if have>=t/1.1: continue           # long enough (the joiner may slow a shot by up to 10%)
        jobs.append((f,round(t,2),o))
    print(len(jobs),'shots to render:',', '.join(f'{f} {t}s' for f,t,_ in jobs),flush=True)
    go=lambda j:run('node','render.mjs',j[0],540 if dr else 1080,1 if dr else 2,'video',0,j[1],j[2])
    with ThreadPoolExecutor(w) as ex: list(ex.map(go,jobs))
def cut():
    d='seg_draft' if flag('--draft') else 'seg'
    miss=[f for f in need() if not os.path.exists(f'{d}/{f}.mp4')]
    if miss: sys.exit('not rendered yet: '+', '.join(miss))
    run(P,'sound.py');run(P,'assemble.py',d);run(P,'fly.py');run('node','overlay.mjs','full','picture.mp4','mix.wav','video.mp4')
    run('ffmpeg','-v','error','-y','-i','video.mp4','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','5M','-bufsize','10M','-c:a','copy','-movflags','+faststart','review.mp4')
    n=int(out('ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0','video.mp4').strip(','));w=J()['frames'];print('frames',n,'of',w,'OK' if abs(n-w)<2 else 'MISMATCH')
def sheet():
    n=int(A[1]) if len(A)>1 else 24;T=J()['total'];os.makedirs('stills',exist_ok=True)
    for i in range(n): run('ffmpeg','-v','error','-y','-ss',f'{T*(i+.02)/n:.2f}','-i','video.mp4','-frames:v',1,'-vf','scale=225:-1',f'stills/s_{i:03d}.png')
    run('ffmpeg','-v','error','-y','-i','stills/s_%03d.png','-frames:v',1,'-vf',f'tile=8x{-(-n//8)}','sheet.jpg')
def still():
    os.makedirs('stills',exist_ok=True);run('node','render.mjs',A[1],A[3] if len(A)>3 else 432,1,'still',A[2],f'stills/{A[1]}')
C=dict(plan=lambda:run(P,'timing.py'),voice=voice,still=still,render=render,cut=cut,sheet=sheet)
if not A or A[0] not in C: sys.exit(__doc__)
t=time.time();C[A[0]]();print(A[0],'done in %.0f s'%(time.time()-t))
