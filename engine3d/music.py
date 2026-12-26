"""Original light explainer track, composed in code and fitted to timeline.json. No samples, no hiss."""
import json,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
SR=48000
def f(x,c,k='low',o=2): return sosfilt(butter(o,np.array(c)/(SR/2),k,output='sos'),x,axis=0)
hz=lambda m:440*2**((m-69)/12)
def compose(J):
    D=J['total'];N=int((D+3)*SR);S={l['id']:l for l in J['lines']};Q={q['f']:q for q in J['shots']};dry=np.zeros((N,2));wet=np.zeros((N,2));low=np.zeros(N)
    M=J.get('music') or {};ids=[l['id'] for l in J['lines']];nL=len(ids)
    st=lambda k,d:S[M.get(k,ids[min(nL-1,max(0,int(d*nL)))])]['start']
    h=M.get('hit');hit=Q[h[0]]['a']+h[1] if h else S[ids[max(1,int(nL*.75))]]['start']+.1   # the big reveal
    build,step2,tens,fin=st('build',.18),st('step2',.42),st('tension',.62),J['lines'][-1]['clauses'][-1]['a'];R=np.random.default_rng(3)
    def put(buf,x,t,g,pan=0):
        i=int(t*SR)
        if i<0 or i>=N:return
        n=min(len(x),N-i);buf[i:i+n]+=x[:n,None]*g*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.41
    def pluck(m,d=1.6,br=1):   # soft marimba
        t=np.arange(int(d*SR))/SR;h=hz(m);return (np.sin(2*np.pi*h*t)*np.exp(-t*3.6)+.32*br*np.sin(2*np.pi*h*3.93*t)*np.exp(-t*22)+.14*br*np.sin(2*np.pi*h*9.2*t)*np.exp(-t*60)+.25*np.sin(4*np.pi*h*t)*np.exp(-t*9))*np.minimum(1,t*700)
    def bell(m,d=2.4):
        t=np.arange(int(d*SR))/SR;h=hz(m);return (np.sin(2*np.pi*h*t+.9*np.exp(-t*4)*np.sin(2*np.pi*h*2*t))*np.exp(-t*2.4))*np.minimum(1,t*500)
    def pad(ms,d,cut):
        n=int((d+.9)*SR);t=np.arange(n)/SR;L=np.zeros((n,2))
        for m in ms:
            for c,s in((0,-1),(1,1)):
                for dt in(-.055,.05):
                    h=hz(m+dt*s);p=R.random()*6
                    for k in range(1,7): L[:,c]+=np.sin(2*np.pi*h*k*t+p*k)/k**1.7*np.exp(-((h*k)/cut)**2)
        e=np.minimum(1,t/.7)*np.minimum(1,(t[-1]-t)/.9);return L*e[:,None]/len(ms)
    def bass(m,d):
        t=np.arange(int(d*SR))/SR;h=hz(m);return np.tanh(1.5*(np.sin(2*np.pi*h*t)+.35*np.sin(4*np.pi*h*t)+.12*np.sin(6*np.pi*h*t)))*np.minimum(1,t*90)*np.exp(-t*1.5)*np.minimum(1,(d-t)/.05)
    def kick():
        t=np.arange(int(.32*SR))/SR;return np.sin(2*np.pi*(48*t+5.2*(1-np.exp(-t*30))))*np.exp(-t*13)*np.minimum(1,t*900)
    def rim():
        t=np.arange(int(.07*SR))/SR;return (np.sin(2*np.pi*820*t)+.6*np.sin(2*np.pi*1370*t))*np.exp(-t*75)*np.minimum(1,t*2500)
    PR=dict(a=[[45,57,60,64,71],[41,57,60,64,67],[48,55,60,64,67],[43,55,59,62,69]],   # Am9 Fmaj7 C G : curious
            t=[[50,57,62,65,69],[45,57,60,64,69],[41,57,60,65,69],[40,56,59,64,68]],     # Dm Am F E : tension
            b=[[41,57,60,64,69],[43,55,59,62,71],[48,55,60,64,67],[45,57,60,64,72]])     # F G C Am : lift
    def bar(t0,B,ch,sec,i):
        be=B/4;r,*c=ch
        p=pad(c,B,{'intro':700,'a':950,'a2':1200,'t':650,'b':1500}[sec]);k=int(t0*SR);n=min(len(p),N-k);dry[k:k+n]+=p[:n]*.055;wet[k:k+n]+=p[:n]*.03
        pat={'intro':[0,3,6],'a':[0,2,3,5,6],'a2':[0,1,3,4,6,7],'t':[0,2,4,6],'b':[0,1,3,4,6,7]}[sec]
        up=[c[0]+12,c[2]+12,c[1]+12,c[3]+12,c[2]+12,c[1]+24 if sec=='b' else c[1]+12,c[3]+12,c[2]+12]
        for e in pat:
            v=(.105 if e in(0,4) else .075)*(1.15 if sec=='b' else .8 if sec in('intro','t') else 1)*(.92+.16*R.random());x=pluck(up[e],br=.6 if sec=='t' else 1);pn=.45*(-1)**e;put(dry,x,t0+e*be/2,v,pn);put(wet,x,t0+e*be/2,v*.5,-pn)
        if sec!='intro':
            for e,l in ([(0,1.8),(2.5,1.2)] if sec!='t' else [(0,.8),(1,.8),(2,.8),(3,.8)]): put(dry,bass(r-(12 if r>47 else 0),be*l),t0+e*be,.105 if sec!='t' else .085)
            for e in ((0,2.5) if sec=='a' else (0,2) if sec!='t' else (0,)): put(dry,kick(),t0+e*be,.12 if sec!="t" else .09)
            if sec in('a2','b'):
                for e in(1,3): put(dry,rim(),t0+e*be,.022,.2);put(wet,rim(),t0+e*be,.02)
        if sec=='b' and i%2==0: x=bell(c[3]+12);put(dry,x,t0,.035,.3);put(wet,x,t0,.05)
    stop=hit-1.35                         # breath before the deck lands
    nb=max(1,round(stop/3.15));B=stop/nb
    for i in range(nb):
        t0=i*B;sec='intro' if t0<build-B/2 else 'a' if t0<step2-B/2 else 'a2' if t0<tens-B/2 else 't';bar(t0,B,PR['t' if sec=='t' else 'a'][i%4],sec,i)
    k=int(stop*SR);fo=int(.5*SR);W=np.ones(N);W[k:k+fo]=np.linspace(1,0,fo);W[k+fo:int((hit-.01)*SR)]=0;dry*=W[:,None];wet*=W[:,None]
    nb2=max(1,round((fin-hit)/3.15));nb2+=(-nb2)%4 if nb2>3 and abs((fin-hit)/(nb2+(-nb2)%4)-3.15)<.45 else 0;B2=(fin-hit)/nb2
    for i in range(nb2): bar(hit+i*B2,B2,PR['b'][(i+4-nb2%4)%4],'b',i)
    # last chord on "follow"
    p=pad([55,60,64,67,72],D-fin+.4,1500);k=int(fin*SR);n=min(len(p),N-k);dry[k:k+n]+=p[:n]*.075;put(dry,bass(36,2.6),fin,.12);put(dry,kick(),fin,.17)
    for j,m in enumerate((72,76,79,84,88)): x=bell(m);put(dry,x,fin+j*.11,.05,(j-2)*.25);put(wet,x,fin+j*.11,.06)
    ir=np.stack([np.random.default_rng(s).standard_normal(int(1.7*SR))*np.exp(-np.arange(int(1.7*SR))/SR*3.6) for s in(1,2)],1);ir=f(f(ir,3800),250,'high');ir/=np.sqrt((ir**2).sum(0))
    w=np.stack([fftconvolve(wet[:,c],ir[:,c])[:N] for c in(0,1)],1);o=f(dry+w*.9,35,'high');return o[:int(D*SR)]
