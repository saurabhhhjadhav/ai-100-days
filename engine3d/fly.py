"""Fly-through cuts: the camera rushes into the end of one shot and lands in the next one, still moving.
Works on picture.mp4 after joining, so it fits every video. script.py: FLY=False switches it off, NOFLY=['shot'] keeps a plain cut INTO that shot."""
import json,subprocess,cv2,numpy as np
J=json.load(open('timeline.json'));SH=J['shots'];W,H=1080,1920;OUT,IN=5,6
if not J.get('fly',True): print('plain cuts');raise SystemExit(0)
cut=[int(round(s['a']*30)) for s in SH[1:]];act={}
for c,a,b in zip(cut,SH,SH[1:]):
    if b['f'] in J.get('nofly',[]) or a['b']-a['a']<.7 or b['b']-b['a']<.7: continue
    for k in range(OUT): act[c-OUT+k]=(1+.7*((k+1)/OUT)**2.6,.18*((k+1)/OUT)**1.6)     # zoom, blur
    for k in range(IN): u=1-(k+.5)/IN;act[c+k]=(1+.2*u**2.2,.13*u**1.5)
def warp(f,z,b):
    cx,cy=W/2,H*.42;n=9 if b>.05 else 5;acc=np.zeros((H,W,3),np.uint16)
    for i in range(n):
        s=z*(1+b*(i/(n-1)-.5));M=np.float32([[s,0,cx-s*cx],[0,s,cy-s*cy]]);acc+=cv2.warpAffine(f,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    return (acc//n).astype(np.uint8)
r=subprocess.Popen('ffmpeg -v error -i picture.mp4 -f rawvideo -pix_fmt rgb24 -',shell=True,stdout=subprocess.PIPE,bufsize=W*H*3)
w=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -c:v libx264 -preset veryfast -crf 13 -pix_fmt yuv420p fly.mp4',shell=True,stdin=subprocess.PIPE)
i=0
while True:
    d=r.stdout.read(W*H*3)
    if len(d)<W*H*3: break
    if i in act: d=warp(np.frombuffer(d,np.uint8).reshape(H,W,3),*act[i]).tobytes()
    w.stdin.write(d);i+=1
w.stdin.close();w.wait();import os;os.replace('fly.mp4','picture.mp4');print('fly-through cuts',len({c for c in cut if c in act}),'frames',i)
