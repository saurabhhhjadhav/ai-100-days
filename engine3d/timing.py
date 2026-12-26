"""Voice file -> times of every line, clause and caption, a tight voice track (voice.wav) and timeline.json.
Without a file it estimates the times, so the picture can be planned before any voice exists."""
import json,re,subprocess,sys,os,numpy as np
sys.path.insert(0,os.getcwd())
import script
from script import LINES,SHOTS
LINES=[tuple(l)+('',)*(4-len(l)) for l in LINES]  # id, spoken text, caption chunks, optional Roman text for Roman captions
GAPS=getattr(script,'GAPS',{})
SR=48000
W=lambda s:len(re.sub(r'[\s,।?!…]','',s))+.0
tidy=lambda t:(lambda q:q if q[-1] in '।?!…' else q+'।')(re.sub(r'\.(?=\s|$)','।',t.strip().replace('...','…')))
LINES=[(a,tidy(b),c,d) for a,b,c,d in LINES]
units=[]  # clauses
for i,(id,t,c,_) in enumerate(LINES):
    for p in re.findall(r'[^,।?!…]+[,।?!…]+',t): units.append((i,p.strip()))
def speech(x):
    n=int(SR*.01);e=np.sqrt(np.convolve(x**2,np.ones(n*3)/(n*3),'same')[::n]+1e-12);th=max(np.percentile(e,97)*.035,1e-4);on=e>th
    seg=[];s=None
    for k,v in enumerate(np.append(on,False)):
        if v and s is None:s=k
        if not v and s is not None:
            seg.append([s*.01,k*.01]);s=None
    out=[]
    for a in seg:
        if out and a[0]-out[-1][1]<.09: out[-1][1]=a[1]
        elif a[1]-a[0]>.04: out.append(a)
    return out
def align(x):
    seg=speech(x);T=sum(b-a for a,b in seg);w=np.array([W(u[1]) for u in units]);n=len(units);m=len(seg);rate=T/w.sum();INF=1e9
    c=np.full((n+1,m+1),INF);bk={};c[0,0]=0
    P=np.concatenate([[0],np.cumsum([b-a for a,b in seg])])
    # a clause covers 1..4 speech segments, or several clauses share one segment
    for i in range(n):
        for j in range(m+1):
            if c[i,j]>=INF: continue
            for k in range(1,6):
                if j+k<=m:
                    d=P[j+k]-P[j]; q=c[i,j]+(np.log(d/(w[i]*rate+.12)))**2*1.0
                    q+=sum(max(0,(seg[j+z+1][0]-seg[j+z][1])-.12)*2.5 for z in range(k-1))
                    if q<c[i+1,j+k]: c[i+1,j+k]=q;bk[i+1,j+k]=(i,j,1)
            for g in (2,3):
                if i+g<=n and j<m:
                    d=P[j+1]-P[j];q=c[i,j]+(np.log(d/(w[i:i+g].sum()*rate+.12)))**2+.25*(g-1)
                    if q<c[i+g,j+1]: c[i+g,j+1]=q;bk[i+g,j+1]=(i,j,g)
    i,j=n,m;res=[None]*n
    while i>0:
        a,b,g=bk[i,j]
        s,e=seg[b][0],seg[j-1][1]
        if g==1: res[a]=(s,e)
        else:
            t=s
            for z in range(a,a+g): d=(e-s)*w[z]/w[a:a+g].sum();res[z]=(t,t+d);t+=d
        i,j=a,b
    return res,seg
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def main(src=None):
    if src:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).copy();res,seg=align(x)
    else:
        x=None;res=[];t=.1;import itertools
        for i,u in units: d=W(u)*.083+.12;res.append((t,t+d));t+=d+(.32 if u[-1] in '।?!…' else .1)
    # place lines on the film clock
    L=[];clock=.05;pieces=[]
    for i,(id,t,c,_) in enumerate(LINES):
        us=[k for k,u in enumerate(units) if u[0]==i];a,b=res[us[0]][0],res[us[-1]][1]
        st=clock if i==0 else clock+.12
        pieces.append((a-.06,b+.16,st));off=st-(a-.06)
        cl=[dict(text=units[k][1],a=res[k][0]+off,b=res[k][1]+off) for k in us]
        L.append(dict(id=id,start=clock,a=a+off,b=b+off,clauses=cl))
        gap=GAPS.get(id,.75 if i==len(LINES)-1 else .3 if i==0 else .18)
        clock=b+off+gap
        L[-1]['end']=clock
    for l in L:
        l['len']=l['end']-l['start']
    tot=clock
    # word times inside each clause, then caption chunks
    caps=[]
    for l,(id,t,c,rom) in zip(L,LINES):
        ws=[]
        for q in l['clauses']:
            w=q['text'].split();z=np.array([W(v)+1.2 for v in w]);z=np.cumsum(np.concatenate([[0],z]))/z.sum()
            for k,v in enumerate(w): ws.append((q['a']+(q['b']-q['a'])*z[k],q['a']+(q['b']-q['a'])*z[k+1]))
        ps=[p.strip() for p in c.split('|')];ch=[]
        if sum(len(p.split()) for p in ps)==len(ws):      # captions are the spoken words
            k=0
            for p in ps: n=len(p.split());ch.append(dict(t=ws[k][0]-.04,e=ws[k+n-1][1],w=p,ws=[q[0]-.04 for q in ws[k:k+n]]));k+=n
        else:                                              # shorter / Roman captions: each chunk starts on its first word that is spoken
            nm=lambda w:re.sub(r'[^\w]+','',w.lower());src_=[nm(w) for w in (rom or t).split() if nm(w)];k=0;R=len(src_)
            for j,p in enumerate(ps):
                hit=next((z for w in p.split() for z in range(k,R) if nm(w) and src_[z].startswith(nm(w))),None)
                if hit is None: hit=max(k,round(j*R/len(ps)))
                q=ws[min(len(ws)-1,int(hit*len(ws)/R))];ch.append(dict(t=q[0]-.04,e=q[1],w=p));k=min(R-1,hit+1)
            for j in range(1,len(ch)): ch[j]['t']=max(ch[j]['t'],ch[j-1]['t']+.25)
            for q,z in zip(ch,ch[1:]+[dict(t=l['b']+.3)]): q['e']=min(z['t'],q['t']+2.2)      # stay until the next one
        for j,q in enumerate(ch):                          # captions that are not word for word: spread their words
            if 'ws' not in q: n=len(q['w'].split());z=(ch[j+1]['t'] if j+1<len(ch) else q['e'])-q['t'];q['ws']=[q['t']+min(.28,z/(n+.6))*i for i in range(n)]
        for a,b in zip(ch,ch[1:]): a['e']=b['t'] if b['t']-a['e']<.6 else a['e']+.25
        ch[-1]['e']=min(ch[-1]['e']+.3,l['end']);caps+=ch
    sh=[]
    for l in L:
        for k,(f,i0,c,o) in enumerate(SHOTS[l['id']]): sh.append(dict(f=f,i=i0,line=l['id'],a=l['start'] if k==0 else l['clauses'][c]['a']+o))
    for a,b in zip(sh,sh[1:]+[dict(a=tot)]): a['b']=b['a']
    json.dump(dict(shots=sh,total=tot,frames=int(round(tot*30)),lines=L,caps=caps,brand=script.BRAND,colors=getattr(script,'COLORS',{}),low=getattr(script,'LOW',[]),counters=getattr(script,'COUNTERS',[]),titles=getattr(script,'TITLES',[]),music=getattr(script,'MUSIC',{}),fly=getattr(script,'FLY',True),nofly=getattr(script,'NOFLY',[])),open('timeline.json','w'),ensure_ascii=False,indent=1,default=float)
    if x is not None:
        o=np.zeros(int(tot*SR)+SR,np.float32)
        for pc in pieces:
            a,b,s=pc
            i0=max(0,int(a*SR));p=x[i0:int(b*SR)].copy();f=int(.02*SR);p[:f]*=np.linspace(0,1,f);p[-f*3:]*=np.linspace(1,0,f*3);j=int((s+max(0,-a))*SR);o[j:j+len(p)]+=p
        import soundfile as sf;sf.write('voice.wav',o[:int(tot*SR)],SR,subtype='FLOAT')
    print('total %.2f'%tot,[(l['id'],round(float(l['len']),2)) for l in L])
main(*sys.argv[1:2])
