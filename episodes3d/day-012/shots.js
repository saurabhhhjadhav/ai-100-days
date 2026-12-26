// Day 12, parameters: a console of tiny knobs. Every knob is one number the model learned.
import {V,cl,ss,L,L3,eo,back,look,hh,add3,studio,glow,add,rod,rbox,cyl,mat,rng,THREE,chip,net,tile,shock,burst,shake,glassBox,STATE,PI,C,ST,pop,word,slam,camChip,cam,hero,welcomeShot,followShot,nextShot,packets} from './kit.js';
export const DUR={knobs:2.2,grid:3.2,knobnum:2.6,welcome:4.2,params:2.6,setting:3.2,training:2.1,wb:2.6,day5:2.7,w26:4.9,weight:4.2,bias:2.0,ginti:1.7,net45:3.8,count20:2.5,p25:1.8,scale:4.4,gpt2:2.5,gpt3:4.0,patterns:4.8,cost:5.0,sizeonly:3.1,chin:3.3,gopher:4.0,data:2.4,recap:5.2,recap2:4.2,next:4.3,follow:1.9};
// a console of knobs. set(t): each knob turns a little, like training nudging it
function consoleK(S,nx,ny,o={}){const g=new THREE.Group();S.scene.add(g);const sp=o.sp||1.5;add(g,rbox(nx*sp+.8,.4,ny*sp+.8,.15),mat({color:0x18243a,roughness:.4,clearcoat:.5}),0,-.2,0);const r=rng(o.seed||4);
 const cm=mat({color:0x2b3442,metalness:.6,roughness:.3}),km=[0x4aa3ff,0x9b7bff,0xffc13b].map(c=>mat({color:c,roughness:.25,clearcoat:1,emissive:c,emissiveIntensity:.25}));const K=[];
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const k=new THREE.Group();k.position.set((i-(nx-1)/2)*sp,0,(j-(ny-1)/2)*sp);g.add(k);add(k,cyl(.52,.2,32,.04),cm,0,.1,0);const cap=new THREE.Group();k.add(cap);add(cap,cyl(.4,.42,32,.08),km[(i+j)%3],0,.42,0);add(cap,rbox(.08,.06,.34,.02),mat({color:0xffffff}),0,.66,-.17);K.push({k,cap,a:r()*6,s:.6+r()});}
 return{g,K,set(t,amt=1){K.forEach(q=>q.cap.rotation.y=q.a+Math.sin(t*q.s+q.a)*1.2*amt);}};}
// bars of glowing cubes for sizes
function bar(S,x,h,col,o={}){const g=new THREE.Group();g.position.set(x,o.y??0,0);S.scene.add(g);const m=mat({color:col,roughness:.25,clearcoat:1,emissive:col,emissiveIntensity:.35});const n=Math.max(1,Math.round(h));const B=[...Array(n)].map((_,i)=>add(g,rbox(o.w||1.6,.9,o.w||1.6,.1),m,0,.45+i*.98,0));
 return{g,set(k){B.forEach((b,i)=>{const v=cl(k*n-i);b.visible=v>0;b.scale.setScalar(Math.max(.01,back(v)));});}};}
// a single neuron with labelled inputs (for weights and bias)
function neuron(S,ins){const g=new THREE.Group();S.scene.add(g);const n=add(g,new THREE.SphereGeometry(1.1,48,32),mat({color:0x9b7bff,roughness:.15,clearcoat:1,emissive:0x9b7bff,emissiveIntensity:.3}),2.2,1.4,0);
 const R=ins.map(([w,col,y,th],i)=>{const a=V(-4.6,y,0),b=V(1.3,1.4,0);const q=tile(w,{h:.85,color:col});q.g.position.set(-5.8,y,0);g.add(q.g);const m=mat({color:0x7fb4ff,emissive:0x2a6ad6,emissiveIntensity:.5});const r=rod(g,a,b,th,m,16);return{q,r,a,b,m};});return{g,n,R};}
export default async function(id,at){let S;const D=DUR[id];
 if(id==='welcome')return welcomeShot(12)(id);
 if(id==='follow')return followShot();
 if(id==='next')return nextShot(D,[['KITNA GALAT?',C.red,at('end',0,.6,1.2)],['LOSS',C.yellow,at('end',1,.1,2.6)],['FUNCTION',C.blue,at('end',1,.5,3.0)]]);
 // 175 billion tiny knobs, each one is just a number
 if(id==='knobs'||id==='grid'||id==='knobnum'){S=studio(ST.wide);const near=id==='knobnum';const K=consoleK(S,near?4:9,near?3:7,{sp:near?2:1.4});const sl=id==='knobs'?slam(S,'175 BILLION',C.yellow,at('l00',0,.6,.9),{y:4.4,ry:1.2,rr:9}):null;
  const vals=near?K.K.map((q,i)=>{const t=tile((((i*37)%41)/10-2).toFixed(1),{h:.6,color:C.dark});q.k.add(t.g);t.g.position.set(0,1.5,0);t.g.rotation.x=-.5;return t;}):[];const hn=near?at('l00',2,.5,.6):99;
  S.anim=t=>{K.set(t+5,1);let kk=-1;if(sl)kk=sl.set(t);vals.forEach((v,i)=>pop(v,(t-hn-i*.05)/.3));K.g.rotation.y=L(-.35,.2,ss(0,D,t));const z=near?34:id==='grid'?46:52;look(S.cam,add3(L3([0,z*.7,z],[0,z*.62,z*.95],ss(0,D,t)),hh(t,.06),shake(kk,.25)),[0,.6,0]);};}
 // these are called parameters: a setting set during training
 if(id==='params'){S=studio(ST.deep);const K=consoleK(S,6,4,{sp:1.5});const sl=slam(S,'PARAMETERS',C.yellow,at('l02',0,.45,.8),{y:3.6,ry:1.0,rr:9});S.anim=t=>{K.set(t,1);const k=sl.set(t);look(S.cam,add3(L3([0,26,36],[0,24,33],ss(0,D,t)),hh(t,.05),shake(k,.3)),[0,.4,0]);};}
 if(id==='setting'||id==='training'){S=studio(ST.calm);const g=new THREE.Group();S.scene.add(g);add(g,cyl(2.4,.7,64,.1),mat({color:0x2b3442,metalness:.6,roughness:.3}),0,0,0);const cap=new THREE.Group();g.add(cap);add(cap,cyl(1.8,1.3,64,.15),mat({color:0x4aa3ff,roughness:.2,clearcoat:1,emissive:0x2f6fd6,emissiveIntensity:.25}),0,1.0,0);add(cap,rbox(.25,.1,1.4,.03),mat({color:0xffffff}),0,1.7,-.8);
  for(let i=0;i<11;i++){const a=-PI*.75+i*PI*.15;add(g,rbox(.12,.05,.5,.02),mat({color:0x9fb6d8}),Math.sin(a)*2.9,.4,-Math.cos(a)*2.9,0,-a);}g.rotation.x=.9;g.position.y=1;
  const val=tile('0.00',{h:1.0,color:C.dark});S.scene.add(val.g);val.g.position.set(0,5,0);const tr=id==='training'?word(S,'TRAINING',C.green,[0,7.0,0],at('l02',2,.2,.3),{h:1}):null,se=word(S,'1 SETTING',C.blue,[0,7.0,0],id==='setting'?at('l02',1,.6,1.4):99,{h:1});let last='';
  S.anim=t=>{const T=id==='training'?t+3:t,a=id==='training'?L(-1.6,.6,ss(0,1.6,t))+Math.sin(t*9)*.04*(1-cl(t/1.6)):Math.sin(T*1.2)*1.3;cap.rotation.y=a;const v=(a*1.7).toFixed(2);if(v!==last){last=v;S.scene.remove(val.g);}
   se.set(t);if(tr)tr.set(t);look(S.cam,add3(L3([0,3,32],[0,2.6,29],ss(0,D,t)),hh(t,.05)),[0,2.0,0]);};
  // value tile text changes: rebuild a few fixed tiles instead of every frame
  const steps=[-2.72,-1.9,-.88,.12,1.02].map(v=>{const q=tile(v.toFixed(2),{h:1.0,color:C.dark});q.g.position.set(0,4.6,0);S.scene.add(q.g);return{q,v};});
  const anim0=S.anim;S.anim=t=>{anim0(t);const a=cap.rotation.y*1.7;let best=steps[0];steps.forEach(s=>{if(Math.abs(s.v-a)<Math.abs(best.v-a))best=s;});steps.forEach(s=>s.q.g.visible=s===best);};}
 // two kinds: weights and bias. Day 5: sun +2, exam -6
 if(id==='wb'){S=studio(ST.calm);const K1=consoleK(S,3,2,{sp:1.5,seed:2}),K2=consoleK(S,2,1,{sp:1.5,seed:5});K1.g.position.x=-3.4;K2.g.position.x=3.4;const w1=word(S,'WEIGHTS',C.blue,[-3.4,3.0,0],at('l03',0,.7,.8),{h:1}),w2=word(S,'BIAS',C.orange,[3.4,3.0,0],at('l03',0,.92,1.4),{h:1});
  S.anim=t=>{K1.set(t);K2.set(t+2);w1.set(t);w2.set(t);look(S.cam,add3(L3([0,22,36],[0,20,34],ss(0,D,t)),hh(t,.05)),[0,.2,0]);};}
 if(id==='day5'||id==='w26'){S=studio(ST.calm);const N=neuron(S,[['DHOOP',C.yellow,3.2,.12],['EXAM',C.red,-.4,.12]]);const d5=word(S,'DAY 5',C.blue,[0,6.4,0],id==='day5'?at('l03',1,.3,.5):-9,{h:1});
  const p2=word(S,'+2',C.green,[-1.6,3.2,.6],id==='w26'?at('l03',2,.6,.8):99,{h:.9}),m6=word(S,'-6',C.red,[-1.6,-.1,.6],id==='w26'?at('l03',3,.6,2.0):99,{h:.9}),wt=word(S,'WEIGHTS',C.blue,[-1.6,5.2,.6],id==='w26'?at('l03',4,.2,3.6):99,{h:.9});
  S.anim=t=>{d5.set(t);p2.set(t);m6.set(t);wt.set(t);N.R.forEach((r,i)=>{r.q.visible=true;r.m.emissiveIntensity=.5+.5*Math.sin(t*4-i);});N.n.material.emissiveIntensity=.3+.2*Math.sin(t*5);look(S.cam,add3(L3([-2.4,2.4,44],[-1.4,2.2,41],ss(0,D,t)),hh(t,.05)),[-1.8,.4,0]);};}
 // weight = how important an input is (thick pipe); bias = where it starts
 if(id==='weight'||id==='bias'){S=studio(ST.calm);const N=neuron(S,[['INPUT 1',C.blue,4.2,.32],['INPUT 2',C.purple,1.4,.06],['INPUT 3',C.orange,-1.4,.16]]);const zz=word(S,'ZAROORI',C.green,[-1.8,5.6,.6],id==='weight'?at('l04',0,.75,1.4):99,{h:.9});
  const col=new THREE.Group();col.position.set(2.2,-3.4,0);S.scene.add(col);add(col,rbox(1.4,.3,1.4,.08),mat({color:0x2b3442}),0,0,0);const bb=add(col,rbox(1.0,1,1.0,.1),mat({color:C.orange,roughness:.25,clearcoat:1,emissive:C.orange,emissiveIntensity:.3}),0,0,0);const bw=word(S,'BIAS',C.orange,[4.4,-1.6,.6],id==='bias'?at('l04',1,.3,.2):99,{h:.9});
  const P=packets(S,9,0xffd56a,.32);S.anim=t=>{zz.set(t);bw.set(t);N.R.forEach((r,i)=>{r.m.emissiveIntensity=.4+(i==0?.9:0)*(.5+.5*Math.sin(t*5));});const bh=id==='bias'?L(.2,2.4,eo(cl((t-.3)/.9))):.2;bb.scale.y=bh;bb.position.y=bh/2+.15;col.visible=id==='bias';
   P.set(t%1.6,[-4.4,4.2,0],[1.3,1.4,0],0,.8,.1,0);look(S.cam,add3(L3([-2.4,2.4,44],[-1.4,2.2,41],ss(0,D,t)),hh(t,.05)),[-1.8,.0,0]);};}
 // count them: 4 inputs, 5 neurons: 20 weights + 5 bias = 25
 if(id==='ginti'||id==='net45'||id==='count20'||id==='p25'){S=studio(ST.calm);const N=net([4,5],{dx:7,dy:1.7});N.g.position.y=1.2;S.scene.add(N.g);const lk=N.g.children.filter(o=>o.isMesh&&o.geometry.type!=='SphereGeometry');
  const gi=word(S,'GINTI KARO',C.blue,[0,7.4,.6],id==='ginti'?.15:99,{h:1}),w20=word(S,'20 WEIGHTS',C.blue,[-2.6,7.6,.6],id==='count20'?at('l05',2,.5,.6):99,{h:.9}),b5=word(S,'+ 5 BIAS',C.orange,[2.8,7.6,.6],id==='count20'?at('l05',2,.85,1.6):99,{h:.9});
  const p25=id==='p25'?slam(S,'25 PARAMETERS',C.yellow,at('l05',3,.3,.4),{y:7.4,ry:5,rr:8}):null;const hl=id==='net45'?at('l05',1,.3,.4):id==='ginti'?99:-9;
  S.anim=t=>{N.set(id==='ginti'?0:(t*.6)%1.2,id==='ginti'?.2:1);N.nodes.forEach((q,i)=>{const k=cl((t-hl-i*.1)/.25);q.n.scale.setScalar(1+(k>0&&k<1?.4*(1-k):0));});gi.set(t);w20.set(t);b5.set(t);let kk=-1;if(p25)kk=p25.set(t);
   look(S.cam,add3(L3([0,3.4,40],[0,3,37],ss(0,D,t)),hh(t,.05),shake(kk,.25)),[0,3.0,0]);};}
 // now do that over millions of neurons and hundreds of layers
 if(id==='scale'){S=studio(ST.wide);const NN=[0,1,2,3,4,5,6].map(i=>{const n=net([6,8,8,8,6],{dx:1.6,dy:.9,seed:i+2});n.g.position.set((i-3)*8.6,2,-i%2*3);S.scene.add(n.g);return n;});
  S.anim=t=>{NN.forEach((n,i)=>{n.set(((t*.8)+i*.2)%1.2,1);n.g.visible=t>i*.3-.2;});const z=L(22,70,eo(cl(t/(D-.4))));look(S.cam,add3([0,4,z],hh(t,.06)),[0,2,0]);};}
 // GPT-2: 1.5 billion. GPT-3: 175 billion.
 if(id==='gpt2'||id==='gpt3'){S=studio(ST.wide);const b2=bar(S,-3,1.5,C.blue,{w:1.8}),b3=bar(S,2.4,12,C.purple,{w:1.8});const t2=word(S,'GPT-2: 1.5B',C.blue,[-3,2.9,1.4],id==='gpt2'?at('l06',1,.4,.4):-9,{h:.85}),t3=word(S,'GPT-3: 175B',C.purple,[2.4,13.4,1.4],id==='gpt3'?at('l06',2,.6,1.8):99,{h:.95});
  S.anim=t=>{b2.set(id==='gpt2'?eo(cl((t-.2)/.5)):1);b3.set(id==='gpt3'?eo(cl((t-.15)/1.5)):0);t2.set(t);t3.set(t);const ty=id==='gpt3'?L(1.2,4.2,eo(cl(t/1.6))):-.8;look(S.cam,add3(L3([0,3.4,id==='gpt3'?48:40],[0,3,id==='gpt3'?45:37],ss(0,D,t)),hh(t,.05)),[0,ty,0]);};}
 // more parameters remember more patterns, but cost memory, GPUs and electricity
 if(id==='patterns'||id==='cost'){S=studio(ST.wide);const N=net([6,9,9,6],{dx:2.6,dy:1.1});N.g.position.y=6.8;S.scene.add(N.g);const pt=word(S,'ZYADA PATTERNS',C.green,[0,12.6,.6],id==='patterns'?at('l07',0,.55,1.6):-9,{h:.95});
  const W=[['MEMORY',C.blue,-3.6],['GPU',C.purple,0],['BIJLI',C.yellow,3.6]].map(([w,c,x],i)=>{const g=new THREE.Group();g.position.set(x,.4,0);S.scene.add(g);add(g,rbox(2.8,1.6,1.8,.2),mat({color:0x2b3442,metalness:.5,roughness:.35}),0,.8,0);const l=add(g,rbox(2.2,.25,.05,.05),mat({color:c,emissive:c,emissiveIntensity:1}),0,1.0,.92);return{g,l,w:word(S,w,c,[x,3.2,.6],id==='cost'?at('l07',1+i,.3,.4+i*1.3):99,{h:.85})};});
  S.anim=t=>{N.set((t*.7)%1.2,1);pt.set(t);W.forEach(({g,l,w},i)=>{g.visible=id==='cost';w.set(t);l.scale.x=.3+.7*Math.abs(Math.sin(t*6+i));});look(S.cam,add3(L3([0,4,50],[0,3.6,47],ss(0,D,t)),hh(t,.05)),[0,3.4,0]);};}
 // size isn't everything: Chinchilla 70B beat Gopher 280B because it read more data
 if(id==='sizeonly'||id==='chin'||id==='gopher'||id==='data'){S=studio(ST.wide);const bc=bar(S,-3,3,C.green,{w:1.8}),bg=bar(S,3,10,C.grey,{w:1.8});const so=word(S,'SIRF SIZE?',C.red,[0,8,.6],id==='sizeonly'?at('l08',0,.6,1.2):99,{h:1.0,wob:1});
  const tc=word(S,'CHINCHILLA 70B',C.green,[-3,4.2,1.4],id==='chin'?at('l08',1,.6,1.2):(id==='sizeonly'?99:-9),{h:.8}),tg=word(S,'GOPHER 280B',C.grey,[3,11.2,1.4],id==='gopher'?at('l08',2,.4,.6):(id==='data'?-9:99),{h:.8});
  const win=id==='gopher'?slam(S,'BEHTAR',C.yellow,at('l08',2,.85,2.4),{x:-3,y:6.6,ry:3,rr:5}):null;const P=packets(S,24,0x4aa3ff,.42),dd=word(S,'ZYADA DATA',C.blue,[-3,6.6,1.4],id==='data'?at('l08',3,.4,.5):99,{h:.85});
  S.anim=t=>{bc.set(id==='sizeonly'?0:1);bg.set(id==='sizeonly'||id==='chin'?0:1);so.set(t);tc.set(t);tg.set(t);let kk=-1;if(win)kk=win.set(t);dd.set(t);if(id==='data')P.set(t,[-9,8,0],[-3,3,0],.1,.7,.06,3);else P.B.forEach(b=>b.visible=false);
   if(id==='sizeonly'){bc.set(eo(cl((t-.2)/.4)));bg.set(eo(cl((t-.5)/.8)));}look(S.cam,add3(L3([0,3.4,46],[0,3,43],ss(0,D,t)),hh(t,.05),shake(kk,.2)),[0,2.4,0]);};}
 // remember: parameters are learned numbers: weights and bias; their count = model size
 if(id==='recap'||id==='recap2'){S=studio(ST.calm);const K=consoleK(S,6,4,{sp:1.5});const W=id==='recap'?[word(S,'SEEKHE HUE NUMBERS',C.yellow,[0,4.4,.6],at('l09',0,.6,1.6),{h:.95})]:[word(S,'WEIGHTS',C.blue,[-2.8,4.4,.6],-9,{h:.9}),word(S,'BIAS',C.orange,[2.8,4.4,.6],-9,{h:.9}),word(S,'KITNA BADA',C.purple,[0,6.0,.6],at('l09',2,.6,1.8),{h:.95})];
  const b=id==='recap'?word(S,'WEIGHTS + BIAS',C.blue,[0,6.0,.6],at('l09',1,.2,3.4),{h:.85}):null;S.anim=t=>{K.set(t);W.forEach(w=>w.set(t));if(b)b.set(t);K.g.rotation.y=L(-.3,.25,ss(0,D,t));look(S.cam,add3(L3([0,24,36],[0,22,34],ss(0,D,t)),hh(t,.05)),[0,1.6,0]);};}
 S.dur=D;return S;}
