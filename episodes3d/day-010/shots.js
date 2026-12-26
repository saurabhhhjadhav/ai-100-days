// Day 10, reinforcement learning: a Go board that plays itself, then a ball that learns a maze by score.
import {V,cl,ss,L,L3,eo,back,look as look0,hh,add3,studio,glow,add,rod,rbox,cyl,mat,M,rng,canvas,THREE} from './parts.js';
// wide view: every camera sits 1.35x further back from what it looks at
const ZOOM=1.35,look=(c,p,t,r)=>look0(c,p.map((v,i)=>t[i]+(v-t[i])*ZOOM),t,r);
import {chip,tile} from './tech.js';
import {shock,burst,shake,paper,STATE} from './fx.js';
export const DUR={goboard:3.1,stones:2.9,score100:2.7,hundred:2.6,welcome:4.0,selfplay:4.8,inaam:2.6,rl:2.9,nojawab:2.7,world:3.8,maze:2.8,pit:4.5,try2:3.1,try3:2.3,path:2.3,hazaar:1.9,treasure:3.7,arm:2.4,games:1.7,chat:3.0,rate:3.3,loop:5.6,loop2:2.9,next:4.3,follow:1.8};
const PI=Math.PI;
const pop=(q,k)=>{q.g.visible=k>.01;q.g.scale.setScalar(Math.max(.01,eo(cl(k))));};
function slam(q,hit,t,y=2.6,z=2.4){const k=t-hit,e=ss(0,1,cl(t/Math.max(hit,.01)))**2;q.g.position.set(0,L(13,y,e),z);q.g.rotation.set(L(-.9,-.28,e),L(.5,0,e),L(-.3,-.05,e));return k;}
// ---- Go board that plays against itself ----
const r9=rng(9),MOVES=[...Array(90)].map((_,i)=>[Math.floor(r9()*19),Math.floor(r9()*19),i%2]);
function goBoard(S){const g=new THREE.Group();S.scene.add(g);const P=paper((x,w,h)=>{x.fillStyle='#d8ab62';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.fillStyle=`rgba(120,70,20,${.04+.05*Math.sin(i)})`;x.fillRect(0,i*h/90,w,h/180);}x.strokeStyle='#3b2410';x.lineWidth=4;const m=w*.06,s=(w-2*m)/18;for(let i=0;i<19;i++){x.beginPath();x.moveTo(m+i*s,m);x.lineTo(m+i*s,h-m);x.stroke();x.beginPath();x.moveTo(m,m+i*s);x.lineTo(w-m,m+i*s);x.stroke();}x.fillStyle='#3b2410';for(const a of[3,9,15])for(const b of[3,9,15]){x.beginPath();x.arc(m+a*s,m+b*s,9,0,7);x.fill();}},8.4,8.4);g.add(P.g);
 const sp=(8.4*(1-.12))/18,pos=(a)=>-4.2+8.4*.06+a*sp;
 const bm=mat({color:0x15161a,roughness:.25,clearcoat:1}),wm=mat({color:0xf2f0ea,roughness:.3,clearcoat:1});const st=MOVES.map(([a,b,c])=>{const m=add(g,new THREE.SphereGeometry(.2,28,18),c?wm:bm,pos(a),pos(18-b),.12);m.scale.z=.45;m.visible=false;return m;});
 g.rotation.x=-.95;return{g,set(n){st.forEach((m,i)=>{const k=cl(n-i);m.visible=k>0;m.scale.set(k,k,.45*k);});}};}
// ---- maze: a ball (the agent), a pit, walls and a treasure ----
const WALLS=[[0,5.25,10.9,.3],[0,-5.25,10.9,.3],[5.25,0,.3,10.9],[-5.25,0,.3,10.9],[-3.85,2.2,2.8,.3],[2.2,0,.3,3],[1.3,-2,7.8,.3],[-2,3.7,.3,3],[3.8,2.5,2.8,.3]];
const ROUTES={pit:[[-4,-4],[-1.5,-4]],try2:[[-4,-4],[-4,1.6]],try3:[[-4,-4],[-4,0],[1.6,0]],win:[[-4,-4],[-4,0],[0,0],[0,4],[4,4]]};
function along(pts,k){const seg=[];let T=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);T+=d;}let d=cl(k)*T;for(let i=0;i<seg.length;i++){if(d<=seg[i]||i===seg.length-1){const u=cl(d/seg[i]);return[L(pts[i][0],pts[i+1][0],u),L(pts[i][1],pts[i+1][1],u)];}d-=seg[i];}}
function maze(S){const g=new THREE.Group();S.scene.add(g);add(g,rbox(11.2,.4,11.2,.15),mat({color:0x1a2a44,roughness:.35,clearcoat:.6}),0,-.2,0);const gm=new THREE.MeshBasicMaterial({color:0x5f86c0,transparent:true,opacity:.16,depthWrite:false});for(let i=-4;i<=4;i+=2){rod(g,V(i,.02,-5.1),V(i,.02,5.1),.02,gm).castShadow=false;rod(g,V(-5.1,.02,i),V(5.1,.02,i),.02,gm).castShadow=false;}
 const wm=mat({color:0x9fc3ff,transparent:true,opacity:.55,roughness:.05,clearcoat:1,metalness:.1});WALLS.forEach(([x,z,w,d])=>add(g,rbox(w,1.1,d,.1),wm,x,.55,z));
 add(g,cyl(.85,.12,48,.05),mat({color:0x050608,roughness:.9}),-1.5,.01,-4);add(g,new THREE.TorusGeometry(.9,.07,10,60),mat({color:STATE.bad,emissive:STATE.bad,emissiveIntensity:.6}),-1.5,.06,-4,PI/2);
 const tr=new THREE.Group();tr.position.set(4,0,4);g.add(tr);add(tr,rbox(1.3,.8,.95,.12),M.gold?M.gold():mat({color:0xd9a520,metalness:1,roughness:.3}),0,.4,0);add(tr,rbox(1.36,.3,1.0,.12),mat({color:0x8a5a2b,roughness:.45}),0,.95,0);
 const ball=add(g,new THREE.SphereGeometry(.5,48,32),mat({color:0x4aa3ff,roughness:.12,clearcoat:1,emissive:0x1d5fff,emissiveIntensity:.25}),-4,.5,-4);
 const trail=(pts,col)=>{const q=new THREE.Group();g.add(q);const m=mat({color:col,emissive:col,emissiveIntensity:.5,transparent:true,opacity:.75});for(let i=1;i<pts.length;i++)rod(q,V(pts[i-1][0],.08,pts[i-1][1]),V(pts[i][0],.08,pts[i][1]),.09,m).castShadow=false;return{q,m};};
 return{g,ball,tr,trail,put(p,y=.5){ball.position.set(p[0],y,p[1]);}};}
const camMaze=(S,t,D,z=36,x=0,ty=0,sk=[0,0,0])=>look(S.cam,add3(L3([x-1,z*.92,z*.62],[x+1,z*.85,z*.56],ss(0,D,t)),hh(t,.06),sk),[x,ty,0]);
function star(col){const s=new THREE.Shape();for(let i=0;i<10;i++){const a=PI/2+i*PI/5,r=i%2?.22:.5;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}return new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.14,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),mat({color:col,roughness:.3,clearcoat:1}));}
export default async function(id,at){let S;const D=DUR[id];
 // the Go board plays itself; nobody taught a single move
 if(id==='goboard'||id==='stones'){S=studio({r:10,key:3.2,c1:'#2d5a8c',gy:.4});const B=goBoard(S);const q=tile('ALPHAGO ZERO',{h:1.15,color:0x2f6fd6});q.g.position.set(0,6.4,.4);S.scene.add(q.g);const T0=id==='stones'?2.7:0;
  S.anim=t=>{const T=t+T0;B.set(T*16);pop(q,id==='goboard'?(t-.3)/.35:1);B.g.rotation.z=L(-.25,.2,ss(0,5.6,T));const z=id==='stones'?36:44;look(S.cam,add3(L3([0,z*.36,z+2],[0,z*.33,z],ss(0,D,t)),hh(t,.05)),[0,1.0,0]);};}
 // three days later: 100 - 0 against the old champion
 if(id==='score100'||id==='hundred'){S=studio({r:10,key:2.6,dome:.7,c1:'#3f74a8',c0:'#1a3352',c2:'#0a1424',gy:.4});const d3=tile('3 DIN',{h:1.3,color:0xffc21f,ink:'#1b2230'}),sc=tile('100 - 0',{h:2.3,color:0x2f9e63}),a=tile('ZERO',{h:1.0,color:0x2f6fd6}),b=tile('OLD CHAMPION',{h:1.0,color:0x55606e});S.scene.add(d3.g,sc.g,a.g,b.g);
  const hd=id==='score100'?at('l00',1,.15,.4):-9,hs=id==='hundred'?at('l00',1,.78,1.0):-9,rg=shock(S.scene,[0,2.6,2.4],{color:0x7dffb0,r:9,flat:false}),bu=burst(S.scene,[0,2.6,2.6],{color:0xc8ffd8,power:12,n:110});
  S.anim=t=>{pop(d3,(t-hd)/.35);d3.g.position.set(0,id==='hundred'?6.4:3.0,1);const k=id==='hundred'?slam(sc,hs,t,2.4):-1;sc.g.visible=id==='hundred';a.g.position.set(-2.6,-1.0,2);b.g.position.set(2.2,-1.0,2);pop(a,id==='hundred'?(t-hs-.15)/.3:0);pop(b,id==='hundred'?(t-hs-.3)/.3:0);rg.set(k);bu.set(k);
   look(S.cam,add3(L3([0,3.0,38],[0,2.6,35],ss(0,D,t)),hh(t,.05),shake(k,.25)),[0,1.8,0]);};}
 if(id==='welcome'){S=studio({r:10,key:2.4,dome:.7,c1:'#3f74a8',c0:'#1a3352',c2:'#0a1424',gy:.4});const c=chip('AI');c.g.scale.setScalar(.92);S.scene.add(c.g);const q=tile('DAY 10',{h:1.6,color:0xffc21f,ink:'#1b2230'});S.scene.add(q.g);
  S.anim=t=>{c.set(ss(.1,.9,t)*.9,.6+.3*Math.sin(t*7));const k=eo(cl((t-.35)/.5));q.g.position.set(0,L(.6,4.6,eo(cl((t-.35)/.6))),1.2);q.g.scale.setScalar(Math.max(.01,k));q.g.rotation.set(-.22,L(.6,0,eo(cl((t-.35)/.7))),0);c.g.rotation.y=.5+t*.2;look(S.cam,add3(L3([0,20,46],[0,17,42],ss(0,D,t)),hh(t,.06)),[0,1.2,0]);};}
 // millions of games against itself: the game counter runs
 if(id==='selfplay'){S=studio({r:10,key:3.2,c1:'#2d5a8c',gy:.4});const B=goBoard(S);B.g.scale.setScalar(.82);B.g.position.y=-1;const N=['10','1,000','1,00,000','10,00,000'].map(n=>{const q=tile(n+' GAMES',{h:1.1,color:0x7a4fd0});q.g.position.set(0,5.2,.6);S.scene.add(q.g);return q;});const h=at('l02',1,.1,1.0);
  S.anim=t=>{const k=t-h,ph=Math.floor(cl(k/2.2)*3.99);B.set(((t*30)%95));N.forEach((q,i)=>{q.g.visible=(k<0?i==0:i==ph);q.g.scale.setScalar(1+(k>0&&i==ph?Math.exp(-((k%(2.2/4)))*9)*.15:0));});B.g.rotation.z=Math.sin(t*1.3)*.08;look(S.cam,add3(L3([0,15,40],[0,14,37],ss(0,D,t)),hh(t,.05)),[0,.6,0]);};}
 // win = reward, lose = punishment: the chip lights green, then red
 if(id==='inaam'){S=studio({r:10,key:2.4,dome:.7,c1:'#2e5f94',c0:'#132a46',c2:'#081422',gy:.4});const c=chip('AI');c.g.scale.setScalar(.9);S.scene.add(c.g);c.lid.visible=false;const g1=tile('INAAM +1',{h:1.3,color:0x2f9e63}),g2=tile('SAZA -1',{h:1.3,color:0xd8322a});S.scene.add(g1.g,g2.g);
  const h1=at('l02',2,.5,.5),h2=at('l02',3,.45,1.5),r1=shock(S.scene,[0,.4,0],{color:STATE.good,r:10}),r2=shock(S.scene,[0,.4,0],{color:STATE.bad,r:10});
  S.anim=t=>{const k1=t-h1,k2=t-h2;g1.g.position.set(-3.0,L(9,4.4,eo(cl((k1+.3)/.3))),2);g1.g.visible=k1>-.3;g2.g.position.set(3.0,L(9,4.4,eo(cl((k2+.3)/.3))),2);g2.g.visible=k2>-.3;r1.set(k1);r2.set(k2);const lit=k2>0?1:k1>0?1:.3;c.set(0,lit);c.dm.emissive.set(k2>0?STATE.bad:k1>0?STATE.good:0x1d5fff);
   c.g.rotation.y=.78;look(S.cam,add3(L3([0,19,44],[0,17.5,41],ss(0,D,t)),hh(t,.05),shake(k2,.3)),[0,.4,0]);};}
 // its name: REINFORCEMENT LEARNING lands on the chip
 if(id==='rl'){S=studio({r:10,key:2.3,dome:.7,c1:'#2e5f94',c0:'#132a46',c2:'#081422',gy:.4});const c=chip('AI');c.g.scale.setScalar(.92);S.scene.add(c.g);c.lid.visible=false;const q=tile('REINFORCEMENT',{h:1.4,color:0xffc21f,ink:'#1b2230'});S.scene.add(q.g);
  const hit=at('l03',0,.5,1.0),rg=shock(S.scene,[0,1.7,0],{color:0xffd56a,r:11}),bu=burst(S.scene,[0,2.2,.6],{color:0xffe2a0,power:13,n:110});
  S.anim=t=>{const k=slam(q,hit,t);rg.set(k);bu.set(k);c.set(0,.4+(k>0?Math.exp(-k*2)*.8:0));c.g.position.y=k>0?-Math.exp(-k*8)*.5:0;c.g.rotation.y=.78;look(S.cam,add3(L3([0,19,44],[0,17.5,41],ss(0,D,t)),hh(t,.05),shake(k,.3)),[0,-.6,0]);};}
 // no examples, no answers: both tiles go grey and drop away
 if(id==='nojawab'){S=studio({r:10,key:3,c1:'#2d5a8c',gy:.4});const A=tile('EXAMPLES',{h:1.2,color:0x2f6fd6}),B=tile('JAWAB',{h:1.2,color:0x2f9e63});S.scene.add(A.g,B.g);const h1=at('l03',1,.4,.6),h2=at('l03',2,.4,1.5),gr=new THREE.Color(0x55606e);
  S.anim=t=>{[[A,h1,-2.6,1.6],[B,h2,2.6,-.6]].forEach(([q,h,x,y],i)=>{pop(q,(t-.1-i*.15)/.35);const k=cl((t-h)/.6);q.b.material.color.lerp(gr,k>0?.25:0);q.g.position.set(x,y-k*k*9,1);q.g.rotation.z=k*(i?-1:1)*.9;});look(S.cam,add3(L3([0,1.6,32],[0,1.2,29],ss(0,D,t)),hh(t,.05),shake(t-h1,.12)),[0,.4,0]);};}
 // just an agent, a world and a score
 if(id==='world'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.5});const Mz=maze(S);const lab=[['AGENT',0x2f6fd6,[-4,2.6,-4],at('l03',3,.2,.3)],['DUNIYA',0x7a4fd0,[0,3.2,2.2],at('l03',4,.2,1.4)],['SCORE: 0',0xffc21f,[4,3.2,4],at('l03',5,.2,2.3)]].map(([w,c,p,h])=>{const q=tile(w,{h:1.0,color:c,ink:c==0xffc21f?'#1b2230':'#fff'});q.g.position.set(...p);q.g.rotation.x=-.5;S.scene.add(q.g);return{q,h};});
  S.anim=t=>{Mz.put([-4,-4],.5+Math.abs(Math.sin(t*3))*.25);lab.forEach(({q,h})=>pop(q,(t-h)/.3));Mz.g.rotation.y=L(-.3,.1,ss(0,D,t));camMaze(S,t,D,52);};}
 // the maze, and the first try goes straight into the pit: -10
 if(id==='maze'||id==='pit'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.5});const Mz=maze(S);const m10=tile('-10',{h:1.4,color:0xd8322a});S.scene.add(m10.g);const go=id==='pit'?at('l04',1,.05,.2):99,fall=go+1.0,tr=Mz.trail(ROUTES.pit,STATE.bad);
  const rg=shock(S.scene,[-1.5,.2,-4],{color:0xff5a4a,r:3.5}),bu=burst(S.scene,[-1.5,.4,-4],{color:0xff8a70,power:6,n:60});
  S.anim=t=>{const k=cl((t-go)/1.0);if(t<fall)Mz.put(along(ROUTES.pit,eo(k)),.5+(t<go?Math.abs(Math.sin(t*3))*.2:0));else{const f=t-fall;Mz.put([-1.5,-4],.5-f*f*9);Mz.ball.scale.setScalar(Math.max(.01,1-f*1.2));}tr.q.visible=t>go;tr.q.scale.x=1;
   const kf=t-fall;rg.set(kf);bu.set(kf);pop(m10,kf/.3);m10.g.position.set(-1.5,3.2,-4);m10.g.rotation.x=-.5;Mz.g.rotation.y=id==='maze'?L(-.25,.05,ss(0,D,t)):.05;camMaze(S,t,D,id==='maze'?52:48,-1,0,shake(kf,.3));};}
 // second try goes further, third further still, and the good path starts to show
 if(id==='try2'||id==='try3'||id==='path'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.5});const Mz=maze(S);const R=id==='try2'?ROUTES.try2:ROUTES.try3,go=id==='path'?-9:(id==='try2'?at('l05',0,.05,.1):at('l05',1,.0,.1)),dur=id==='try2'?1.1:1.3;
  const old=[Mz.trail(ROUTES.pit,STATE.bad)];if(id!=='try2')old.push(Mz.trail(ROUTES.try2,STATE.bad));if(id==='path')old.push(Mz.trail(ROUTES.try3,STATE.bad));old.forEach(o=>{o.m.opacity=.35;});const cur=id==='path'?null:Mz.trail(R,STATE.work);
  const gp=id==='path'?Mz.trail(ROUTES.win.slice(0,4),STATE.good):null,hp=id==='path'?at('l05',3,.55,.5):99,bump=go+dur,rg=shock(S.scene,[0,.6,0],{color:STATE.work,r:2.5,flat:false});const tl=tile(id==='try2'?'TRY 2':id==='try3'?'TRY 3':'ACHHA RAASTA',{h:1.0,color:id==='path'?0x2f9e63:0x7a4fd0});S.scene.add(tl.g);tl.g.position.set(0,3.6,-5.6);tl.g.rotation.x=-.4;
  S.anim=t=>{if(cur){const k=cl((t-go)/dur);const p=along(R,eo(k));Mz.put(p);cur.q.visible=t>go;const kb=t-bump;rg.g.position.set(p[0],.6,p[1]);rg.set(kb);if(kb>0)Mz.ball.position.x+=Math.sin(kb*30)*.1*Math.exp(-kb*6);}else Mz.put([-4,-4]);pop(tl,(t-.05)/.3);
   if(gp){gp.q.visible=t>hp;gp.m.emissiveIntensity=.5+(t>hp?Math.exp(-(t-hp)*3)*1.5:0);}Mz.g.rotation.y=L(.05,-.12,ss(0,D,t));camMaze(S,t,D,id==='path'?52:49,-1.5,0,shake(t-bump,.12));};}
 // thousands of tries: ghost runs pile up fast
 if(id==='hazaar'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.5});const Mz=maze(S);const T=[ROUTES.pit,ROUTES.try2,ROUTES.try3,ROUTES.win].map((r,i)=>Mz.trail(r,i==3?STATE.good:STATE.bad));const q=tile('5,000 TRIES',{h:1.0,color:0x7a4fd0});S.scene.add(q.g);q.g.position.set(0,3.6,-5.6);q.g.rotation.x=-.4;
  const G=[...Array(6)].map((_,i)=>{const b=add(Mz.g,new THREE.SphereGeometry(.4,24,16),mat({color:0x9fc3ff,transparent:true,opacity:.45}),0,.5,0);return b;});
  S.anim=t=>{T.forEach((o,i)=>{o.q.visible=t>i*.25;o.m.opacity=i==3?.4+.4*cl((t-.9)/.4):.3;});G.forEach((b,i)=>{const R=[ROUTES.pit,ROUTES.try2,ROUTES.try3,ROUTES.win][i%4],p=along(R,((t*1.6+i*.37)%1));b.position.set(p[0],.5,p[1]);});Mz.put([-4,-4]);pop(q,t/.25);Mz.g.rotation.y=L(-.12,.12,ss(0,D,t));camMaze(S,t,D,52);};}
 // the ball goes straight to the treasure
 if(id==='treasure'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.5});const Mz=maze(S);const gp=Mz.trail(ROUTES.win,STATE.good),go=.15,arr=at('l06',1,.75,1.8),dur=Math.max(.8,arr-go);const q=tile('+100',{h:1.5,color:0x2f9e63});S.scene.add(q.g);
  const rg=shock(S.scene,[4,.6,4],{color:0xffd56a,r:5}),bu=burst(S.scene,[4,1.2,4],{color:0xffe08a,power:10,n:120});
  S.anim=t=>{const k=cl((t-go)/dur);Mz.put(along(ROUTES.win,ss(0,1,k)));gp.q.visible=true;gp.m.opacity=.3+.5*k;const ka=t-arr;rg.set(ka);bu.set(ka);Mz.tr.children[1].rotation.x=ka>0?-L(0,.9,eo(cl(ka/.4))):0;Mz.tr.children[1].position.z=ka>0?-.35*eo(cl(ka/.4)):0;pop(q,ka/.3);q.g.position.set(4,3.6,4);q.g.rotation.x=-.5;
   Mz.g.rotation.y=L(-.15,.1,ss(0,D,t));camMaze(S,t,D,50,.5,0,shake(ka,.15));};}
 // the same idea teaches robots to walk, wins games and makes ChatGPT better
 if(id==='arm'||id==='games'||id==='chat'||id==='rate'){S=studio({r:12,key:3.4,dome:.8,c1:'#33618f',gy:.42});const X=[-3.9,0,3.9],ped=X.map(x=>add(S.scene,cyl(1.9,.5,60,.1),mat({color:0x2a3446,roughness:.4,clearcoat:.5}),x,-3.2,0));
  // robot arm
  const arm=new THREE.Group();arm.position.set(X[0],-2.95,0);S.scene.add(arm);const mm=mat({color:0xd6dce4,metalness:.6,roughness:.3}),om=mat({color:0xff9a3c,roughness:.35,clearcoat:.6});add(arm,cyl(.9,.5,40,.08),om,0,.25,0);const s1=new THREE.Group();s1.position.y=.5;arm.add(s1);add(s1,rbox(.55,2.6,.55,.12),mm,0,1.3,0);add(s1,new THREE.SphereGeometry(.42,32,20),om,0,0,0);const s2=new THREE.Group();s2.position.y=2.6;s1.add(s2);add(s2,new THREE.SphereGeometry(.36,32,20),om,0,0,0);add(s2,rbox(.45,2.0,.45,.1),mm,0,1.0,0);const cube=add(S.scene,rbox(.7,.7,.7,.12),mat({color:0x4aa3ff,roughness:.2,clearcoat:1}),X[0]+1.6,-2.6,0);
  // mini go board
  const B=goBoard(S);B.g.scale.setScalar(.36);B.g.position.set(X[1],-1.6,0);
  // chat answer card with 5 stars
  const card=paper((x,w,h)=>{x.fillStyle='#f4f6fb';x.fillRect(0,0,w,h);x.fillStyle='#2f6fd6';x.font='54px M';x.fillText('CHATGPT',50,90);for(let i=0;i<4;i++){x.fillStyle='#b4c0d2';x.fillRect(50,150+i*70,w-140-(i%2)*120,22);}},3.0,2.5);card.g.position.set(X[2],-.9,0);S.scene.add(card.g);
  const ST=[...Array(5)].map((_,i)=>{const s=star(0x55606e);s.position.set(X[2]-1.2+i*.6,-2.6,.6);S.scene.add(s);return s;});
  const tl=[['ROBOTS',0x2f6fd6],['GAMES',0x7a4fd0],['CHATGPT',0x2f9e63]].map(([w,c],i)=>{const q=tile(w,{h:.85,color:c});q.g.position.set(X[i],3.2,0);S.scene.add(q.g);return q;});
  const show=[id==='arm'?at('l07',0,.3,.2):-9,id==='games'?at('l07',1,.1,.1):id==='arm'?99:-9,id==='chat'?at('l07',2,.3,.3):(id==='rate'?-9:99)],hr=id==='rate'?at('l07',3,.45,.8):99;
  S.anim=t=>{const vis=i=>t-show[i];[ [arm,cube,tl[0]], [B,tl[1]], [card,tl[2]] ];
   const a0=cl(vis(0)/.4);arm.scale.setScalar(Math.max(.01,eo(a0)));cube.visible=a0>0;s1.rotation.z=-.5+Math.sin(t*2.2)*.45;s2.rotation.z=-.9+Math.sin(t*2.2+1)*.5;pop(tl[0],vis(0)/.35);
   const a1=cl(vis(1)/.4);B.g.visible=a1>0;B.g.scale.setScalar(.36*Math.max(.01,eo(a1)));B.set(20+t*10);pop(tl[1],vis(1)/.35);
   const a2=cl(vis(2)/.4);card.g.visible=a2>0;card.g.scale.setScalar(Math.max(.01,eo(a2)));pop(tl[2],vis(2)/.35);ST.forEach((s,i)=>{const k=cl((t-hr-i*.12)/.25);s.visible=a2>0;s.material.color.set(k>0?0xffc21f:0x55606e);s.scale.setScalar(Math.max(.01,a2)*(1+(k>0&&k<1?.4*(1-k):0)));s.rotation.y=t*1.5+i;});
   ped.forEach((p,i)=>p.visible=true);const x=id==='rate'?X[2]*.7:id==='chat'?X[2]*.2:0,z=id==='rate'?30:44;look(S.cam,add3(L3([x,4,z+3],[x,3.4,z],ss(0,D,t)),hh(t,.06)),[x,-1,0]);};}
 // try, see the score, get better: a loop
 if(id==='loop'||id==='loop2'){S=studio({r:10,key:3.2,c1:'#2d5a8c',gy:.4});const R=4.2,ring=add(S.scene,new THREE.TorusGeometry(R,.09,12,140),mat({color:0x7fb4ff,emissive:0x2a6ad6,emissiveIntensity:.4,roughness:.3}),0,1.8,0);
  const W=[['TRY',0x2f6fd6],['SCORE',0xffc21f],['BEHTAR',0x2f9e63]].map(([w,c],i)=>{const a=PI/2-i*2*PI/3,q=tile(w,{h:1.1,color:c,ink:c==0xffc21f?'#1b2230':'#fff'});q.g.position.set(Math.cos(a)*R,1.8+Math.sin(a)*R,.4);S.scene.add(q.g);return{q,a};});
  const ball=add(S.scene,new THREE.SphereGeometry(.45,40,28),mat({color:0x4aa3ff,roughness:.12,clearcoat:1,emissive:0x1d5fff,emissiveIntensity:.3}),0,0,0);
  const H=id==='loop'?[at('l08',0,.85,1.2),at('l08',1,.4,2.6),99]:[-9,-9,at('l08',2,.4,.6)];
  S.anim=t=>{W.forEach(({q},i)=>{const k=t-H[i];pop(q,id==='loop'?(t-.1-i*.12)/.35:1);q.g.scale.multiplyScalar(1+(k>0?.35*Math.exp(-k*4):0));});const sp=id==='loop2'?1.6:.9,a=PI/2-t*sp;ball.position.set(Math.cos(a)*R,1.8+Math.sin(a)*R,.5);
   const z=id==='loop2'?42:48;look(S.cam,add3(L3([0,2.2,z+3],[0,2,z],ss(0,D,t)),hh(t,.05)),[0,1.8,0]);};}
 // tomorrow: what is a model? a file? a brain?
 if(id==='next'){S=studio({r:10,key:2.4,dome:.7,c1:'#3f74a8',c0:'#1a3352',c2:'#0a1424',gy:.4});const c=chip('AI');c.g.scale.setScalar(.85);S.scene.add(c.g);const q0=tile('MODEL?',{h:1.3,color:0x2f6fd6}),q1=tile('FILE?',{h:1.1,color:0x7a4fd0}),q2=tile('DIMAAG?',{h:1.1,color:0xd9822b});S.scene.add(q0.g,q1.g,q2.g);
  const h1=at('end',1,.1,1.6),h2=at('end',2,.1,2.6);
  S.anim=t=>{c.set(.9,.55+.35*Math.sin(t*6));c.g.rotation.y=.5+t*.2;q0.g.position.set(0,3.6,4.6);q1.g.position.set(-2.6,1.6,6.2);q2.g.position.set(2.6,1.6,6.2);pop(q0,(t-.15)/.35);pop(q1,(t-h1)/.3);pop(q2,(t-h2)/.3);look(S.cam,add3(L3([0,18,46],[0,16,42],ss(0,D,t)),hh(t,.06)),[0,1.6,0]);};}
 if(id==='follow'){S=studio({r:10,key:2.4,dome:.7,c1:'#2b4a6a',c0:'#14243a',gy:.62});const c=chip('AI');c.g.scale.setScalar(.8);c.g.position.y=-3;S.scene.add(c.g);S.anim=t=>{c.set(.85,.6+.3*Math.sin(t*7));c.g.rotation.y=.4+t*.3;look(S.cam,add3([0,16,44],hh(t,.06)),[0,-1.6,0]);};}
 S.dur=D;return S;}
