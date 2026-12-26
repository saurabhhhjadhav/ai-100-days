// Day 11, what is a model: a glass box that turns inputs into an output, and the numbers inside it.
import {V,cl,ss,L,L3,eo,back,look,hh,add3,studio,glow,add,rod,rbox,cyl,mat,rng,THREE,chip,net,tile,shock,burst,shake,paper,glassBox,STATE,PI,C,ST,pop,word,slam,camChip,cam,hero,welcomeShot,followShot,nextShot,packets} from './kit.js';
export const DUR={mapcity:3.3,kahan:4.2,welcome:4.2,modelbox:3.6,function:3.5,inputs:6.0,output23:2.1,inside:2.6,numbers:2.6,weights:1.7,file:3.3,arch:4.0,filled:3.0,onejob:2.7,spamtraffic:2.2,size:3.1,phone:3.0,gpt3:4.2,recap:4.9,recap2:2.6,next:2.7,ginti:3.3,follow:1.9};
// a small city on a plate, with a route from A to B
function city(S){const g=new THREE.Group();S.scene.add(g);add(g,rbox(12,.3,12,.12),mat({color:0x1a2a44,roughness:.4,clearcoat:.5}),0,-.15,0);const r=rng(5),bm=mat({color:0x8aa4c8,roughness:.35,clearcoat:.4});
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){if(r()<.15)continue;const h=.6+r()*2.6;add(g,rbox(1.5,h,1.5,.08),bm,i*2.3,h/2,j*2.3);}
 const road=mat({color:0x3b4a62,roughness:.6});for(let i=-2;i<2;i++){add(g,rbox(12,.04,.6,.02),road,0,.02,i*2.3+1.15);add(g,rbox(.6,.04,12,.02),road,i*2.3+1.15,.02,0);}
 const P=[[-5.2,-3.45],[-3.45,-3.45],[-3.45,1.15],[1.15,1.15],[1.15,3.45],[4.6,3.45]].map(([x,z])=>V(x,.25,z));const m=add(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,false,'catmullrom',0.02),300,.16,10),mat({color:0x4aa3ff,emissive:0x2f6fd6,emissiveIntensity:.8}));m.castShadow=false;
 const pin=new THREE.Group();pin.position.copy(P[P.length-1]);g.add(pin);add(pin,new THREE.SphereGeometry(.5,32,20),mat({color:C.red,roughness:.3,clearcoat:1}),0,1.4,0);add(pin,cyl(.12,1.0,16,.02),mat({color:C.red}),0,.5,0);
 return{g,pin,route(k){m.geometry.setDrawRange(0,Math.floor(cl(k)*300)*60);m.visible=k>.002;}};}
// the model: a glass box with a chip inside, in on the left, out on the right
function box(S,o={}){const g=new THREE.Group();S.scene.add(g);const b=glassBox(6,4.4,4.4,{edge:0x7fc4ff});g.add(b);b.position.y=-2.2;const c=chip('MODEL');c.g.scale.setScalar(.5);c.g.position.y=-1.6;c.g.rotation.x=.25;g.add(c.g);c.lid.visible=o.lid!==false;
 const nm=tile('MODEL',{h:.9,color:C.blue});nm.g.position.set(0,2.9,0);g.add(nm.g);return{g,c,nm};}
export default async function(id,at){let S;const D=DUR[id];
 if(id==='welcome')return welcomeShot(11)(id);
 if(id==='follow')return followShot();
 // Maps says 23 minutes
 if(id==='mapcity'||id==='kahan'){S=studio(ST.wide);const M=city(S);const q=word(S,'23 MIN',C.yellow,[2.2,9,8],id==='mapcity'?at('l00',0,.7,2.0):-9,{h:1.6});q.g.rotation.x=-.85;const qq=word(S,'?',C.grey,[5.4,9,8],id==='kahan'?at('l00',1,.6,2.6):99,{h:1.2,wob:1});
  S.anim=t=>{M.route(id==='mapcity'?eo(cl((t-.1)/1.8)):1);M.pin.position.y=.25+(id==='mapcity'?Math.max(0,4-t*6):0);q.set(t);qq.set(t);qq.g.rotation.x=-.85;M.g.rotation.y=L(id==='mapcity'?-.3:.05,id==='mapcity'?.05:.3,ss(0,D,t));look(S.cam,add3(L3([0,46,42],[0,42,38],ss(0,D,t)),hh(t,.06)),[0,1.0,0]);};}
 // a model, which is just a function: input in, output out
 if(id==='modelbox'||id==='function'||id==='inputs'||id==='output23'||id==='recap'||id==='recap2'){S=studio(ST.calm);const B=box(S);const f=id==='modelbox';
  const IN=[['RAASTA',C.purple],['TRAFFIC',C.orange],['TIME',C.blue]].map(([w,c],i)=>{const q=tile(w,{h:.8,color:c});S.scene.add(q.g);return q;});const OUT=tile('23 MIN',{h:1.1,color:C.yellow,ink:'#1b2230'});S.scene.add(OUT.g);
  const lab=[['INPUT',C.grey,[-5.4,2.4,0]],['OUTPUT',C.grey,[5.2,2.4,0]]].map(([w,c,p])=>word(S,w,c,p,id==='function'?at('l02',2,.5,.3):(f?99:-9),{h:.75}));const fn=word(S,'FUNCTION',C.green,[0,4.6,0],id==='function'?at('l02',2,.15,.1):(id==='recap2'||id==='recap')?at('l08',1,.5,1.5):99,{h:1.0});
  const ti=id==='inputs'?[at('l03',0,.7,.8),at('l03',1,.3,2.2),at('l03',2,.3,3.6)]:id==='function'?[at('l02',2,.6,.6),at('l02',2,.7,.8),at('l02',2,.8,1.0)]:id==='output23'||id==='recap'||id==='recap2'?[-9,-9,-9]:[99,99,99];
  const to=id==='output23'?at('l03',3,.5,.4):id==='function'?at('l02',3,.2,1.9):(id==='recap'?2.4:id==='recap2'?-9:99),gl=(id==='recap2')?at('l08',2,.4,.5):99;const rg=shock(S.scene,[5.6,-.6,.4],{color:0xffd56a,r:3,flat:false});
  S.anim=t=>{pop(B.nm,f?(t-.1)/.35:1);B.g.scale.setScalar(f?Math.max(.01,back(cl((t-.05)/.5))):1);
   IN.forEach((q,i)=>{const k=eo(cl((t-ti[i])/.9)),p=V(-6.6,-.4+(1-i)*1.3,1).lerp(V(-.6,-1.2,0),k);q.g.position.copy(p);q.g.visible=t>ti[i]-.3&&k<.97;q.g.scale.setScalar(Math.max(.01,L(1,.4,ss(.6,1,k))));if(t<ti[i])q.g.position.x=-6.6;});
   const ko=eo(cl((t-to)/.6));OUT.g.visible=t>to;OUT.g.position.copy(V(.6,-1.2,0).lerp(V(5.0,-.6,1),ko));OUT.g.scale.setScalar(Math.max(.01,L(.4,1,ko)));rg.set(t-to-.6);
   lab.forEach(w=>w.set(t));fn.set(t);const lit=t>gl?1:.35;B.c.set(t>gl?.8:0,lit+(t>ti[0]&&t<to+.6?.4:0));B.c.lid.visible=t<gl;
   const z=id==='inputs'?54:id==='recap2'?50:56;cam(S,t,D,z,.0,{y:2.6,x0:-.6,x1:.6});};}
 // inside are numbers learned in training: the weights
 if(id==='inside'||id==='numbers'||id==='weights'||id==='arch'||id==='filled'){S=studio(ST.calm);const b=glassBox(9,6.4,4,{edge:0x7fc4ff});b.position.y=-1.6;S.scene.add(b);const N=net([4,5,5,2],{dx:2.4,dy:1.3});N.g.position.y=1.6;S.scene.add(N.g);const r=rng(3);
  const nums=[...Array(12)].map((_,i)=>{const v=((r()*4-2)).toFixed(2),q=tile(v,{h:.55,color:r()<.5?C.blue:C.purple});S.scene.add(q.g);const l=N.P[1+(i%2)][i%5],m=N.P[2+(i%2)][(i*3)%(i%2?2:5)];q.g.position.copy(l.clone().lerp(m,.5)).add(V(0,1.6,.8));return q;});
  const showN=id==='inside'?at('l04',1,.2,1.0):id==='numbers'||id==='weights'?-9:id==='filled'?at('l05',2,.2,1.0):99,wk=id==='weights'?slam(S,'WEIGHTS',C.yellow,at('l04',3,.35,.3),{y:5.4,ry:1.6,rr:7}):null;
  const ar=id==='arch'?word(S,'ARCHITECTURE',C.blue,[0,6.6,.6],at('l05',0,.55,1.4),{h:.95}):null,pw=id==='arch'?word(S,'+ WEIGHTS',C.yellow,[0,5.3,.6],at('l05',0,.85,2.6),{h:.85}):null;const grey=id==='arch'||id==='filled';
  S.anim=t=>{N.set(grey&&t<showN?0:(t*.6)%1.2,grey&&t<showN?.15:1);nums.forEach((q,i)=>{pop(q,(t-showN-i*.06)/.3);q.g.rotation.y=Math.sin(t+i)*.1;});if(wk)wk.set(t);if(ar)ar.set(t);if(pw)pw.set(t);
   N.g.rotation.y=L(-.25,.2,ss(0,D,t));const z=id==='numbers'?34:42;look(S.cam,add3(L3([0,3.6,z+3],[0,3.2,z],ss(0,D,t)),hh(t,.06),shake(wk?t-at('l04',3,.35,.3):-1,.2)),[0,1.2,0]);};}
 // the model file: numbers fly into model.bin
 if(id==='file'){S=studio(ST.calm);const p=paper((x,w,h)=>{x.fillStyle='#eef2f8';x.fillRect(0,0,w,h);x.fillStyle='#2f6fd6';x.font='70px M';x.fillText('model.bin',50,110);x.fillStyle='#8c9ab0';x.font='44px ui-monospace,monospace';for(let i=0;i<12;i++)x.fillText(['0.42 -1.30 0.07 2.11','-0.83 0.56 1.92 -0.14','0.30 0.98 -2.05 0.61'][i%3],50,200+i*62);},4.6,6.2);p.g.position.set(2.6,1.4,0);p.g.rotation.y=-.25;S.scene.add(p.g);
  const P=packets(S,14,0x4aa3ff,.45);const sv=word(S,'SAVE',C.green,[2.6,5.6,.6],at('l04',4,.6,1.6),{h:.9});
  S.anim=t=>{P.set(t,[-5,1.4,0],[2.4,1.4,.2],.1,.7,.12,2.4);sv.set(t);p.g.position.z=Math.sin(t*2)*.1;look(S.cam,add3(L3([-.6,3,34],[.4,2.6,31],ss(0,D,t)),hh(t,.06)),[0,1.4,0]);};}
 // one model, one job: spam model can't tell traffic
 if(id==='onejob'||id==='spamtraffic'){S=studio(ST.wide);const X=[-4.0,0,4.0],W=[['SPAM',C.red],['TRAFFIC',C.orange],['PHOTO',C.purple]];const Bx=X.map((x,i)=>{const b=glassBox(3.2,3.0,3.0,{edge:0x7fc4ff});b.position.set(x,-3,0);S.scene.add(b);const c=chip('AI');c.g.scale.setScalar(.3);c.g.position.set(x,-2.3,0);c.g.rotation.x=.3;S.scene.add(c.g);return c;});
  const L0=W.map(([w,c],i)=>word(S,w,c,[X[i],1.2,0],id==='onejob'?.15+i*.2:-9,{h:.85}));const q=tile('TRAFFIC?',{h:.8,color:C.orange});S.scene.add(q.g);const hit=id==='spamtraffic'?at('l06',1,.55,1.1):99,x=word(S,'NAHI',C.red,[-4.0,3.0,1],hit+.05,{h:.9});
  S.anim=t=>{L0.forEach(w=>w.set(t));Bx.forEach((c,i)=>c.set(0,.6+.2*Math.sin(t*5+i)));const k=t-hit;q.g.visible=id==='spamtraffic';const e=eo(cl((t-.1)/(hit-.1)));q.g.position.set(L(0,-4.0,e),L(5.5,-.6,e)+(k>0?k*k*0+Math.sin(cl(k/.5)*PI)*2.2:0),k>0?L(0,2.5,cl(k/.5)):0);x.set(t);
   look(S.cam,add3(L3([0,3.6,58],[0,3.2,55],ss(0,D,t)),hh(t,.06),shake(k,.2)),[id==='spamtraffic'?-1.4:0,-.6,0]);};}
 // size: a phone model is a few MB; GPT-3 is about 350 GB
 if(id==='size'||id==='phone'||id==='gpt3'){S=studio(ST.wide);const ph=new THREE.Group();ph.position.set(-3.4,-2.6,0);S.scene.add(ph);add(ph,rbox(2.2,4.4,.3,.3),mat({color:0x1b1f26,metalness:.5,roughness:.3}),0,2.2,0);add(ph,rbox(1.9,3.9,.05,.2),mat({color:0x2a4f8a,emissive:0x1d3f7a,emissiveIntensity:.5}),0,2.2,.18);
  const small=add(S.scene,rbox(.7,.7,.7,.12),mat({color:0x4aa3ff,clearcoat:1,emissive:0x2f6fd6,emissiveIntensity:.4})-3.4,2.6,.6);const R=[0,1,2].map(i=>{const r=(()=>{const g=new THREE.Group();return g;})();return r;});
  const big=new THREE.Group();big.position.set(2.4,-3,0);S.scene.add(big);const bm=mat({color:0x3c5578,metalness:.5,roughness:.3,clearcoat:.4}),lm=mat({color:0x4ac3ff,emissive:0x4ac3ff,emissiveIntensity:1});const cubes=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++){const c=add(big,rbox(1.05,1.05,1.05,.1),k%2?bm:lm,(i-1.5)*1.15,j*1.15+.55,(k-1)*1.15);cubes.push([c,i,j,k]);}
  const mb=word(S,'KUCH MB',C.blue,[-3.4,4.4,.6],id==='phone'?at('l07',1,.6,1.2):id==='gpt3'?-9:99,{h:.85}),gb=id==='gpt3'?slam(S,'350 GB',C.red,at('l07',2,.85,2.6),{x:2.4,y:4.8,ry:2,rr:8}):null,b175=word(S,'175 BILLION',C.purple,[2.4,6.9,.6],id==='gpt3'?at('l07',2,.25,.6):99,{h:.85});
  const fa=word(S,'BADA FARAK',C.yellow,[0,6.6,.6],id==='size'?at('l07',0,.5,.9):99,{h:1.0});
  S.anim=t=>{const gk=id==='gpt3'?eo(cl((t-.1)/1.6)):id==='size'?.25:0;cubes.forEach(([c,i,j,k],n)=>{const v=cl(gk*60-n*1.1);c.visible=v>0;c.scale.setScalar(Math.max(.01,back(cl(v))));});small.rotation.set(t,t*.7,0);mb.set(t);b175.set(t);fa.set(t);let kk=-1;if(gb)kk=gb.set(t);
   const x=id==='phone'?-2.0:id==='gpt3'?.6:0,z=id==='phone'?32:42;look(S.cam,add3(L3([x,4,z+3],[x,3.4,z],ss(0,D,t)),hh(t,.06),shake(kk,.25)),[x,-.8,0]);};}
 // tomorrow: these numbers are parameters; their count says how big the model is
 if(id==='next')return nextShot(D,[['PARAMETERS',C.yellow,at('end',0,.6,1.2)]]);
 if(id==='ginti')return nextShot(D,[['PARAMETERS',C.yellow,-9],['GINTI',C.blue,at('end',1,.15,.3)],['KITNA BADA?',C.purple,at('end',1,.8,1.8)]]);
 S.dur=D;return S;}
