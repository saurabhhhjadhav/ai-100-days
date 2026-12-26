// Day 9, unsupervised learning: one glass data board is the hero. Dots, groups, labels and the AI chip.
import {V,cl,ss,L,L3,eo,back,look,hh,add3,studio,label,glow,add,rbox,cyl,mat,rng,THREE} from './parts.js';
import {chip,net,tile,graph} from './tech.js';
import {shock,burst,shake,glassBox,STATE} from './fx.js';
export const DUR={dots:3.8,nolabel:2.6,welcome:4.2,teen:3.6,unsup:3.1,sup:3.0,jawab:3.4,nojawab:2.6,centers:4.3,group:2.8,clustering:1.9,shop:3.5,raat:3.5,buckets:3.2,koinahi:2.9,khud:3.9,bank:3.9,odd:3.0,shak:1.8,leftb:4.1,rightb:3.5,next:3.1,inaam:3.5,follow:1.8};
const PI=Math.PI,COLS=[0x4aa3ff,0xff9a3c,0x3ddc84],GREY=0x8a96a8,CEN=[[.26,.70],[.74,.64],[.47,.24]];
const r0=rng(7),P=[...Array(30)].map((_,k)=>{const c=CEN[k%3];return[cl(c[0]+(r0()-.5)*.24,.05,.95),cl(c[1]+(r0()-.5)*.22,.05,.95),k%3];});
const gc=new THREE.Color(GREY),tc=new THREE.Color();
const paint=(d,col,k)=>{tc.set(col);d.material.color.copy(gc).lerp(tc,cl(k));d.material.emissive.copy(d.material.color);};
function board(S,pts=P,o={}){const G=graph(pts.map(p=>[p[0],p[1],GREY]),{w:o.w||7.6,h:o.h||8});G.g.position.set(o.x||0,o.y??1.8,0);S.scene.add(G.g);return G;}
const W=(G,p,dy=0)=>V(G.g.position.x+G.X(p[0]),G.g.position.y+G.Y(p[1])+dy,.3);
function ring(G,c,col,R=1.35){const m=add(G.g,new THREE.TorusGeometry(R,.06,10,90),glow(col,1.3));m.position.set(G.X(c[0]),G.Y(c[1]),.2);m.castShadow=false;return{m,set(k){m.visible=k>.01;m.scale.setScalar(Math.max(.01,back(cl(k))));}};}
const pop=(q,k)=>{q.g.visible=k>.01;q.g.scale.setScalar(Math.max(.01,back(cl(k))));};
const cam=(S,t,D,z=46,ty=.2,x=0)=>look(S.cam,add3(L3([x,3.4,z+4],[x,2.6,z],ss(0,D,t)),hh(t,.06)),[x,ty,0]);
function hero(S,c,word,col,hit,t,o={}){const q=o.q||tile(word,{h:1.45,color:col});if(!o.q)S.scene.add(q.g);const k=t-hit,e=ss(0,1,cl(t/hit))**2;q.g.position.set(0,L(13,o.y||2.6,e)+(k>0?Math.exp(-k*7)*Math.sin(k*26)*.35:0),2.4);q.g.rotation.set(L(-.9,-.28,e),L(.5,0,e),L(-.3,-.05,e));return{q,k};}
export default async function(id,at){let S;const D=DUR[id];
 // a board of grey dots and a 3-2-1 countdown: count the groups
 if(id==='dots'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.4});const G=board(S);const T=['3','2','1'].map(n=>{const q=tile(n,{h:2.0,color:0xffc21f,ink:'#1b2230'});q.g.position.set(0,7.6,.6);S.scene.add(q.g);return q;});
  S.anim=t=>{G.dots(t,-.25,.025);T.forEach((q,i)=>{const a=.15+i*1.05;pop(q,t<a?0:t<a+1.05||i==2?(t-a)/.3:0);q.g.rotation.y=Math.sin(t*2+i)*.12;});G.g.rotation.y=L(-.3,.18,ss(0,D,t));cam(S,t,D,48,.8);};}
 // no labels, no names: blank grey tags over the dots
 if(id==='nolabel'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.4});const G=board(S);const h=at('l00',1,.15,.3),Q=CEN.map(c=>{const q=tile('?',{h:1.1,color:0x55606e});S.scene.add(q.g);q.g.position.copy(W(G,c,1.6));return q;});
  S.anim=t=>{G.dots(9);Q.forEach((q,i)=>{pop(q,(t-h-i*.12)/.3);q.g.rotation.z=Math.sin(t*5+i*2)*.09;});G.g.rotation.y=L(-.2,.06,ss(0,D,t));cam(S,t,D,42,.8);};}
 if(id==='welcome'){S=studio({r:10,key:2.4,dome:.7,c1:'#3f74a8',c0:'#1a3352',c2:'#0a1424',gy:.4});const c=chip('AI');c.g.scale.setScalar(.92);S.scene.add(c.g);const q=tile('DAY 9',{h:1.6,color:0xffc21f,ink:'#1b2230'});S.scene.add(q.g);
  S.anim=t=>{c.set(ss(.1,.9,t)*.9,.6+.3*Math.sin(t*7));const k=back(cl((t-.35)/.5));q.g.position.set(0,L(.6,4.6,eo(cl((t-.35)/.6))),1.2);q.g.scale.setScalar(Math.max(.01,k));q.g.rotation.set(-.22,L(.6,0,eo(cl((t-.35)/.7))),0);c.g.rotation.y=.5+t*.2;look(S.cam,add3(L3([0,20,46],[0,17,42],ss(0,D,t)),hh(t,.06)),[0,1.2,0]);};}
 // three groups: rings draw, dots take their colour
 if(id==='teen'||id==='clustering'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.4});const G=board(S),R=CEN.map((c,i)=>ring(G,c,COLS[i]));const h=id==='teen'?at('l02',0,.5,.6):-9;
  let q,rg;if(id==='clustering'){q=tile('CLUSTERING',{h:1.3,color:0x7a4fd0});S.scene.add(q.g);rg=shock(S.scene,[0,7.4,.6],{color:0xc7a6ff,r:5,flat:false});}const hc=id==='clustering'?at('l04',2,.35,.3):0;
  S.anim=t=>{G.dots(9);R.forEach((x,i)=>x.set((t-h-i*.22)/.35));G.ds.forEach((d,i)=>paint(d,COLS[P[i][2]],(t-h-P[i][2]*.22)/.3));if(q){pop(q,(t-hc)/.3);q.g.position.set(0,7.5,.6);rg.set(t-hc);}G.g.rotation.y=L(-.22,.16,ss(0,D,t));cam(S,t,D,46,.9);};}
 // UNSUPERVISED lands on the chip
 if(id==='unsup'){S=studio({r:10,key:2.3,dome:.7,c1:'#2e5f94',c0:'#132a46',c2:'#081422',gy:.4});const c=chip('AI');c.g.scale.setScalar(.92);S.scene.add(c.g);c.lid.visible=false;
  const hit=at('l02',2,.45,1.0),rg=shock(S.scene,[0,1.7,0],{color:0x7fc4ff,r:11}),bu=burst(S.scene,[0,2.2,.6],{color:0xa8d8ff,power:13,n:110});let H;
  S.anim=t=>{H=hero(S,c,'UNSUPERVISED',0x2f6fd6,hit,t,{q:H&&H.q});const k=H.k;rg.set(k);bu.set(k);c.set(0,.4+(k>0?Math.exp(-k*2)*.8:0));c.g.position.y=k>0?-Math.exp(-k*8)*.5:0;c.g.rotation.y=.78;look(S.cam,add3(L3([0,19,44],[0,17.5,41],ss(0,D,t)),hh(t,.05),shake(k,.3)),[0,-.6,0]);};}
 // supervised: every example already has its answer tag
 if(id==='sup'||id==='jawab'||id==='nojawab'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.4});const SUP=[0,1,2,3,4,5,9,10,11],G=board(S,SUP.map(i=>P[i]));const Tg=SUP.map((i,j)=>{const q=tile('ABC'[P[i][2]],{h:.8,color:COLS[P[i][2]]});S.scene.add(q.g);return{q,p:W(G,P[i],.95),j};});
  const s1=id==='sup'?at('l03',0,.45,1.0):-9,fl=id==='jawab'?at('l03',1,.55,1.4):-9,go=id==='nojawab'?at('l03',2,.1,.25):99;const sl=tile('SUPERVISED',{h:.95,color:0x2f9e63});sl.g.position.set(0,7.4,.6);S.scene.add(sl.g);
  S.anim=t=>{G.dots(9);G.ds.forEach((d,j)=>paint(d,COLS[P[SUP[j]][2]],t<go?1:1-(t-go)/.4));Tg.forEach(({q,p,j})=>{const k=cl((t-s1-j*.1)/.35),f=cl((t-go-j*.04)/.55);q.g.visible=k>0&&f<1;q.g.position.copy(p).add(V(L(0,(j%3-1)*2,f),L(3*(1-eo(k)),9,f*f),0));q.g.rotation.set(0,0,L(0,(j%2?1:-1)*1.2,f)+(t>fl&&t<fl+.6?Math.sin((t-fl)*30)*.15*(1-(t-fl)/.6):0));q.g.scale.setScalar(Math.max(.01,1-f*.6));});
   pop(sl,id==='nojawab'?1-(t-go)/.4:(t-.1)/.35);G.g.rotation.y=L(-.25,.15,ss(0,D,t));const z=id==='jawab'?38:46;look(S.cam,add3(L3([0,3.4,z+4],[0,2.6,z],ss(0,D,t)),hh(t,.06),shake(t-go,.2)),[0,.8,0]);};}
 // the model finds the groups by itself: three markers move to the middle of each group (k-means)
 if(id==='centers'||id==='group'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.4});const G=board(S);const st=[[.18,.2],[.5,.85],[.85,.4]],M=COLS.map(c=>{const g=new THREE.Group();add(g,cyl(.32,.9,40,.08),mat({color:c,roughness:.25,clearcoat:1,emissive:c,emissiveIntensity:.35}),0,.45,0);g.rotation.x=PI/2;G.g.add(g);return g;});
  const gp=id==='group'?at('l04',1,.3,.5):99;
  S.anim=t=>{G.dots(9);const k=id==='centers'?eo(cl((t-.5)/(D-.9))):1;M.forEach((m,i)=>{const a=st[i],b=CEN[i],p=[L(a[0],b[0],k)+Math.sin(k*PI*2+i)*.04*(1-k),L(a[1],b[1],k)];m.position.set(G.X(p[0]),G.Y(p[1]),.3);const d=id==='centers'?back(cl((t-.05-i*.12)/.35)):1;m.scale.setScalar(Math.max(.01,d));});
   G.ds.forEach((d,i)=>{const g=P[i][2],e=eo(cl((t-gp-i*.02)/.45));paint(d,COLS[g],e);d.position.x=G.X(L(P[i][0],CEN[g][0],e*.3));d.position.y=G.Y(L(P[i][1],CEN[g][1],e*.3));});G.g.rotation.y=L(-.24,.1,ss(0,D,t));cam(S,t,D,46,.8);};}
 // shopping app: customers stream into three groups
 if(id==='shop'||id==='raat'||id==='buckets'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.38});const app=tile('SHOPPING APP',{h:1.25,color:0x7a4fd0});app.g.position.set(0,6.6,0);S.scene.add(app.g);const r=rng(13);
  const B=[-4.6,0,4.6].map((x,i)=>{const b=glassBox(3.4,3.2,3.2,{edge:COLS[i]});b.position.set(x,-4.2,0);S.scene.add(b);return b;});const Lb=['RAAT KO','WEEKEND','DISCOUNT'].map((w,i)=>{const q=tile(w,{h:.85,color:COLS[i],ink:i==1?'#1b2230':'#fff'});q.g.position.set(B[i].position.x,-5.1,2.0);S.scene.add(q.g);return q;});
  const N=27,C=[...Array(N)].map((_,i)=>{const g=i%3,m=mat({color:GREY,roughness:.22,clearcoat:1,emissive:GREY,emissiveIntensity:.25});const b=add(S.scene,rbox(.62,.62,.62,.14),m,0,0,0);const k=Math.floor(i/3);return{b,m,g,t0:(i*.11)%3,end:V(B[g].position.x+((k%3)-1)*.8,-3.6+Math.floor(k/3)*.7,((k*5)%3-1)*.6),ph:r()*6};});
  const T0=id==='shop'?0:id==='raat'?3.2:6.4,h1=id==='raat'?at('l05',0,.75,1.2):id==='buckets'?-9:99,h2=id==='buckets'?at('l05',1,.25,.3):99,h3=id==='buckets'?at('l05',2,.5,1.6):99;
  S.anim=t=>{const T=t+T0;pop(app,(T-.05)/.35);C.forEach(c=>{const k=eo(cl((T-.3-c.t0)/.8));c.b.visible=T>.3+c.t0;const p=V(0,6.0,.4).lerp(c.end,k);p.y+=Math.sin(k*PI)*1.5;c.b.position.copy(p);c.b.rotation.set(c.ph+k*2,c.ph,0);paint(c.b,COLS[c.g],(k-.75)/.25);});
   [h1,h2,h3].forEach((h,i)=>{const k=cl((t-h)/.35);Lb[i].g.visible=k>0;Lb[i].g.scale.setScalar(Math.max(.01,back(k)));Lb[i].g.position.y=-5.1+L(3,0,eo(k));});
   const z=id==='raat'?50:60,x=id==='raat'?-2.2:0;look(S.cam,add3(L3([x,5,z+4],[x,4,z],ss(0,D,t)),hh(t,.06)),[x*.9,-3.2,0]);};}
 // nobody told it the groups: question tags over the coloured groups
 if(id==='koinahi'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.4});const G=board(S),R=CEN.map((c,i)=>ring(G,c,COLS[i]));const h=at('l06',0,.35,.6),Q=CEN.map(c=>{const q=tile('?',{h:1.1,color:0x55606e});S.scene.add(q.g);q.g.position.copy(W(G,c,1.7));return q;});
  S.anim=t=>{G.dots(9);G.ds.forEach((d,i)=>paint(d,COLS[P[i][2]],1));R.forEach(x=>x.set(1));Q.forEach((q,i)=>{pop(q,(t-h-i*.12)/.3);q.g.rotation.z=Math.sin(t*6+i*2)*.1;});G.g.rotation.y=L(-.18,.14,ss(0,D,t));cam(S,t,D,44,.9);};}
 // the network finds the pattern itself
 if(id==='khud'){S=studio({r:9,key:3.4,c1:'#2d5a8c',gy:.38});const n=net([5,6,6,3],{dx:2.6,dy:1.5,colors:[GREY,0x9b7bff,0x9b7bff,0x3ddc84]});n.g.position.y=1.8;S.scene.add(n.g);n.nodes.filter(q=>q.i===3).forEach(q=>{const c=COLS[q.k];q.m.color.set(c);q.m.emissive.set(c);});
  const h=at('l06',1,.5,1.6),q=tile('KHUD PATTERN',{h:1.1,color:0x2f9e63});q.g.position.set(0,8.0,.6);S.scene.add(q.g);const rg=shock(S.scene,[0,8,.6],{color:0x7dffb0,r:5,flat:false});
  S.anim=t=>{n.set((t*.75)%1.2,1);pop(q,(t-h)/.3);rg.set(t-h);n.g.rotation.y=L(-.28,.2,ss(0,D,t));look(S.cam,add3(L3([0,3.6,46],[0,3,42],ss(0,D,t)),hh(t,.07)),[0,1.6,0]);};}
 // bank: normal payments make groups, one odd payment fits none
 if(id==='bank'||id==='odd'||id==='shak'){const sh=id==='shak';S=studio(sh?{r:9,key:3.2,c1:'#6a3a3f',c0:'#30161f',c2:'#12070b',gy:.4}:{r:9,key:3.4,c1:'#2d5a8c',gy:.4});const ODD=[.88,.12],pts=[...P.filter(p=>p[2]!==1),[ODD[0],ODD[1],9]];const G=board(S,pts);
  const R=[0,2].map(i=>ring(G,CEN[i],STATE.good));const lb=tile('PAYMENTS',{h:.95,color:0x2f9e63});lb.g.position.set(0,7.4,.6);S.scene.add(lb.g);
  const hd=id==='odd'?at('l07',1,.25,.4):id==='shak'?-9:99,hs=sh?at('l07',2,.15,.25):99,rr=ring(G,ODD,STATE.bad,.75),sk=tile('SHAK!',{h:1.2,color:0xd8322a});S.scene.add(sk.g);const rg=shock(S.scene,[W(G,ODD).x,W(G,ODD).y,.5],{color:0xff6a5a,r:4,flat:false}),bu=burst(S.scene,[W(G,ODD).x,W(G,ODD).y,.6],{color:0xff8a70,power:8,n:70});
  S.anim=t=>{G.dots(id==='bank'?t:9,-.2,.03);const o=G.ds[G.ds.length-1],k=cl((t-hd)/.45);G.ds.forEach((d,i)=>paint(d,STATE.good,1));paint(o,STATE.bad,1);o.visible=k>0;o.position.y=G.Y(ODD[1])+(k<1?L(7,0,k*k):0);o.scale.setScalar(1+(k>=1?Math.exp(-(t-hd-.45)*7)*.5:0));
   R.forEach(x=>x.set(id==='bank'?(t-1.2)/.4:1));pop(lb,id==='bank'?(t-.2)/.35:1);rr.set((t-hs)/.3);pop(sk,(t-hs)/.3);sk.g.position.copy(W(G,ODD,2.0)).add(V(-1.2,0,.4));rg.set(t-hs);bu.set(t-hs);
   G.g.rotation.y=L(-.2,.12,ss(0,D,t));const z=sh?40:46;look(S.cam,add3(L3([sh?1.2:0,3.2,z+4],[sh?1.6:0,2.6,z],ss(0,D,t)),hh(t,.06),shake(t-hs,.35)),[sh?1.2:0,.4,0]);};}
 // remember: supervised gets the answers, unsupervised finds the groups
 if(id==='leftb'||id==='rightb'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.4});const o={w:5.4,h:5.8,y:.6},A=board(S,P,{...o,x:-3.4}),Bd=board(S,P,{...o,x:3.4});A.g.rotation.y=.12;Bd.g.rotation.y=-.12;
  const Tg=[0,1,2,3,4,5].map(i=>{const q=tile('ABC'[P[i][2]],{h:.6,color:COLS[P[i][2]]});S.scene.add(q.g);return{q,p:W(A,P[i],.75)};}),R=CEN.map((c,i)=>ring(Bd,c,COLS[i],1.0));
  const t1=tile('SUPERVISED',{h:.85,color:0x2f9e63}),t2=tile('UNSUPERVISED',{h:.85,color:0x2f6fd6});t1.g.position.set(-3.4,4.6,.6);t2.g.position.set(3.4,4.6,.6);S.scene.add(t1.g,t2.g);
  const h1=id==='leftb'?at('l08',0,.65,1.6):-9,h2=id==='rightb'?at('l08',1,.55,1.2):99;
  S.anim=t=>{A.dots(9);Bd.dots(9);A.ds.forEach((d,i)=>paint(d,COLS[P[i][2]],1));Tg.forEach(({q,p},j)=>{const k=cl((t-h1-j*.08)/.3);q.g.visible=k>0;q.g.position.copy(p).add(V(0,3*(1-eo(k)),0));});pop(t1,id==='leftb'?(t-.1)/.35:1);
   R.forEach((x,i)=>x.set((t-h2-i*.15)/.35));Bd.ds.forEach((d,i)=>paint(d,COLS[P[i][2]],(t-h2-P[i][2]*.15)/.3));pop(t2,id==='rightb'?(t-h2+.3)/.35:(t-.4)/.35);
   const x=id==='leftb'?-.5:.5;look(S.cam,add3(L3([x,3.2,64],[x,2.6,60],ss(0,D,t)),hh(t,.06)),[x*.6,.2,0]);};}
 // tomorrow: reward and punishment
 if(id==='next'||id==='inaam'){S=studio({r:10,key:2.4,dome:.7,c1:'#3f74a8',c0:'#1a3352',c2:'#0a1424',gy:.4});const c=chip('AI');c.g.scale.setScalar(.85);S.scene.add(c.g);
  const g1=tile('INAAM +1',{h:1.2,color:0x2f9e63}),g2=tile('SAZA -1',{h:1.2,color:0xd8322a}),g3=tile('REINFORCEMENT',{h:1.2,color:0xffc21f,ink:'#1b2230'});S.scene.add(g1.g,g2.g,g3.g);
  const a1=id==='inaam'?at('end',1,.05,.2):99,a2=id==='inaam'?at('end',1,.6,.9):99,a3=id==='inaam'?at('end',2,.1,1.8):99,kal=id==='next'?.2:99;const q0=tile('KAL',{h:1.3,color:0x2f6fd6});S.scene.add(q0.g);
  S.anim=t=>{c.set(.9,.55+.35*Math.sin(t*6));c.g.rotation.y=.5+t*.2;pop(q0,(t-kal)/.35);q0.g.position.set(0,5.2,1);g1.g.position.set(-2.7,4.4,4.2);g2.g.position.set(2.7,4.4,4.2);g3.g.visible=false;pop(g1,(t-a1)/.3);pop(g2,(t-a2)/.3);
   look(S.cam,add3(L3([0,18,46],[0,16,42],ss(0,D,t)),hh(t,.06)),[0,1.6,0]);};}
 if(id==='follow'){S=studio({r:10,key:2.4,dome:.7,c1:'#2b4a6a',c0:'#14243a',gy:.62});const c=chip('AI');c.g.scale.setScalar(.8);c.g.position.y=-3;S.scene.add(c.g);S.anim=t=>{c.set(.85,.6+.3*Math.sin(t*7));c.g.rotation.y=.4+t*.3;look(S.cam,add3([0,16,44],hh(t,.06)),[0,-1.6,0]);};}
 S.dur=D;return S;}
