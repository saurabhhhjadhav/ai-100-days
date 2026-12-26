"""Explainer sound: short clean effects on the exact frame of each move + light original music. No water, wind or room noise."""
import json,numpy as np,soundfile as sf,subprocess,sys,os
from scipy.signal import butter,sosfilt,fftconvolve
sys.path.insert(0,os.getcwd())
from music import compose
SR=48000;J=json.load(open('timeline.json'));D=J['total'];N=int(D*SR);S={l['id']:l for l in J['lines']};Q={}
for q in J['shots']: Q.setdefault(q['f'],q)
SFX=os.path.join(os.environ.get('S3D_HOME',os.path.expanduser('~/.saurabh-3d')),'sfx/package/sounds/');fx=np.zeros((N+SR*5,2));cues=[]
def f(x,c,k='low',o=2): return sosfilt(butter(o,np.array(c)/(SR/2),k,output='sos'),x,axis=0)
def s(p,t,g=1.,pan=0,rate=1,lp=None,at='peak'):
    """play sample p so that its loudest moment lands on t"""
    x,sr=sf.read(SFX+p+'.flac',always_2d=True);x=np.repeat(x,2,1)[:,:2];n=int(len(x)*SR/sr/rate);k=np.linspace(0,len(x)-1,n);x=np.stack([np.interp(k,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    if lp:x=f(x,lp)
    w=int(.04*SR);e=np.sqrt(np.convolve((x**2).mean(1),np.ones(w)/w,'same'));x=x/(e.max()+1e-9)*.13*g;pk=int(e.argmax()) if at=='peak' else 0
    x=x*np.array([1-max(0,pan),1+min(0,pan)]);i=int(t*SR)-pk
    if i<0:x=x[-i:];i=0
    n=min(len(x),len(fx)-i);fx[i:i+n]+=x[:n];cues.append((round(t,2),p.split('/')[1]))
C=lambda l,k,e='a':S[l]['clauses'][k][e]
wh='whooshes/whoosh-';pop='pops/pop-';im='impacts/impact-'
def count(a,b,g=.42):                      # number runs up, then lands
    s('data/data-countup-'+('short' if b-a<.9 else 'medium'),a,g,at='start',rate=(.62 if b-a<.9 else 1.22)/max(.35,b-a));s('data/data-number-land',b,.75);s(im+'medium-soft',b,.55)
def title(l):                              # step title
    s(wh+'fast-soft',C(l,0),.5);s(pop+'medium-in',C(l,0)+.06,.6);s(im+'deep-soft',C(l,1)+.05,.8);s(pop+'large-in',C(l,1)+.05,.7)
me='mechanical/mechanical-';bb='booms-and-bass/boom-hit-';q=lambda n:Q[n]['a']
exec(open('cues.py').read())   # the effects of this video
fx=fx[:N];mu=compose(J)
# music dips a little under the bigger hits
en=np.sqrt(fftconvolve((fx**2).mean(1),np.ones(4800)/4800,'same').clip(0));mu*=(1-.35*np.clip(en/.09,0,1))[:,None]
if os.path.exists('voice.wav') and '--novoice' not in sys.argv:
    v,_=sf.read('voice.wav');v=v[:N];v=np.pad(v,(0,N-len(v)));v=f(v,75,'high');en=np.sqrt(fftconvolve(v**2,np.ones(2400)/2400,'same').clip(0));th=np.percentile(en,95);cg=np.minimum(1,(np.maximum(en,1e-6)/(th*.7))**-.35);v=v*np.where(en>th*.7,cg,1);v/=np.sqrt(np.mean(v[en>th*.25]**2));v*=.17
    a=fftconvolve((en>th*.12).astype(float),np.hanning(14400)/np.hanning(14400).sum(),'same').clip(0,1)
    mix=mu*(.54-.24*a)[:,None]+fx*(.95-.32*a)[:,None]+v[:,None];I=-14
else: mix=mu*.52+fx*.95;I=-18
fo=int(.35*SR);mix[-fo:]*=np.linspace(1,0,fo)[:,None]
sf.write('mix_raw.wav',mix,SR,subtype='FLOAT');m=subprocess.run('ffmpeg -hide_banner -i mix_raw.wav -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;L=float(m.split('I:')[-1].split('LUFS')[0])
subprocess.run(f'ffmpeg -v error -y -i mix_raw.wav -af "volume={I-L:.2f}dB,alimiter=limit=0.72:level=false:attack=3:release=80" -ar 48000 mix.wav',shell=True,check=True)
print('cues',len(cues),'raw LUFS',L,'->',I)
