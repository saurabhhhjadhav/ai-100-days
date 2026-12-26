// Shared pieces for the 100 Days AI 3D episodes (copied into each episode folder).
import {V,cl,ss,L,L3,eo,back,look as look0,hh,add3,studio,glow,add,rod,rbox,cyl,mat,rng,canvas,label,THREE} from './parts.js';
// wide view: every camera sits 1.35x further back from what it looks at
const ZOOM=1.35,look=(c,p,t,r)=>look0(c,p.map((v,i)=>t[i]+(v-t[i])*ZOOM),t,r);
import {chip,net,tile,graph} from './tech.js';
import {shock,burst,shake,paper,glassBox,STATE} from './fx.js';
export const PI=Math.PI,C={blue:0x2f6fd6,purple:0x7a4fd0,green:0x2f9e63,red:0xd8322a,yellow:0xffc21f,orange:0xd9822b,grey:0x55606e,dark:0x1b2a44};
export const ST={calm:{r:9,key:3.4,c1:'#2d5a8c',gy:.4},wide:{r:12,key:3.4,dome:.8,c1:'#33618f',gy:.42},chip:{r:10,key:2.4,dome:.7,c1:'#3f74a8',c0:'#1a3352',c2:'#0a1424',gy:.4},
 deep:{r:10,key:2.3,dome:.7,c1:'#2e5f94',c0:'#132a46',c2:'#081422',gy:.4},red:{r:10,key:2.3,dome:.7,c1:'#6a3a3f',c0:'#30161f',c2:'#12070b',gy:.4},out:{r:10,key:2.4,dome:.7,c1:'#2b4a6a',c0:'#14243a',gy:.62}};
export const pop=(q,k)=>{q.g.visible=k>.01;q.g.scale.setScalar(Math.max(.01,eo(cl(k))));};
export const ink=c=>c===C.yellow?'#1b2230':'#fff';
// a word tile placed in the scene; set(t) pops it in at time h
export function word(S,text,color,pos,h,o={}){const q=tile(text,{h:o.h||1.0,color,ink:ink(color)});q.g.position.set(...pos);if(o.rx)q.g.rotation.x=o.rx;S.scene.add(q.g);return{q,g:q.g,set(t){pop(q,(t-h)/(o.d||.32));if(o.wob)q.g.rotation.z=Math.sin(t*5+pos[0])*.08;}};}
// a word that drops from the top and slams on the hit
export function slam(S,text,color,hit,o={}){const q=tile(text,{h:o.h||1.45,color,ink:ink(color)});S.scene.add(q.g);const rg=shock(S.scene,[0,o.ry??1.7,0],{color:o.ring||0xffd56a,r:o.rr||11}),bu=burst(S.scene,[0,(o.ry??1.7)+.5,.6],{color:o.spark||0xffe2a0,power:13,n:110});
 return{q,set(t){const k=t-hit,e=ss(0,1,cl(t/Math.max(hit,.05)))**2;q.g.position.set(o.x||0,L(13,o.y??2.6,e),o.z??2.4);q.g.rotation.set(L(-.9,-.28,e),L(.5,0,e),L(-.3,-.05,e));rg.set(k);bu.set(k);return k;}};}
export const camChip=(S,t,D,k=-1,o={})=>look(S.cam,add3(L3([o.x||0,19,44],[o.x||0,17.5,41],ss(0,D,t)),hh(t,.05),shake(k,o.sh??.3)),[o.x||0,o.ty??-.6,0]);
export const cam=(S,t,D,z,ty=0,o={})=>look(S.cam,add3(L3([o.x0??(o.x||0),(o.y||3)+.4,z+3],[o.x1??(o.x||0),o.y||3,z],ss(0,D,t)),hh(t,o.hh||.06),o.sk||[0,0,0]),[o.tx??(o.x||0),ty,0]);
export function hero(S,o={}){const c=chip(o.name||'AI');c.g.scale.setScalar(o.s||.92);S.scene.add(c.g);if(o.open!==false)c.lid.visible=false;return c;}
// the standard welcome and outro shots
export function welcomeShot(day){return id=>{const S=studio(ST.chip),D=4.2;const c=chip('AI');c.g.scale.setScalar(.92);S.scene.add(c.g);const q=tile('DAY '+day,{h:1.6,color:C.yellow,ink:'#1b2230'});S.scene.add(q.g);
 S.anim=t=>{c.set(ss(.1,.9,t)*.9,.6+.3*Math.sin(t*7));const k=eo(cl((t-.35)/.5));q.g.position.set(0,L(.6,4.6,eo(cl((t-.35)/.6))),1.2);q.g.scale.setScalar(Math.max(.01,k));q.g.rotation.set(-.22,L(.6,0,eo(cl((t-.35)/.7))),0);c.g.rotation.y=.5+t*.2;look(S.cam,add3(L3([0,20,46],[0,17,42],ss(0,D,t)),hh(t,.06)),[0,1.2,0]);};S.dur=D;return S;};}
export function followShot(){const S=studio(ST.out),D=1.9;const c=chip('AI');c.g.scale.setScalar(.8);c.g.position.y=-3;S.scene.add(c.g);S.anim=t=>{c.set(.85,.6+.3*Math.sin(t*7));c.g.rotation.y=.4+t*.3;look(S.cam,add3([0,16,44],hh(t,.06)),[0,-1.6,0]);};S.dur=D;return S;}
// "tomorrow" shot: chip working, question tiles pop on given times
export function nextShot(D,tiles){const S=studio(ST.chip);const c=chip('AI');c.g.scale.setScalar(.85);S.scene.add(c.g);const P=[[0,3.6,4.6],[-2.6,1.6,6.2],[2.6,1.6,6.2]];const W=tiles.map(([w,col,h,pos],i)=>word(S,w,col,pos||P[i],h,{h:i?1.1:1.3}));
 S.anim=t=>{c.set(.9,.55+.35*Math.sin(t*6));c.g.rotation.y=.5+t*.2;W.forEach(w=>w.set(t));look(S.cam,add3(L3([0,18,46],[0,16,42],ss(0,D,t)),hh(t,.06)),[0,1.6,0]);};S.dur=D;return S;}
// small glowing cubes that fly from a to b (data, numbers, inputs)
export function packets(S,n,col,size=.5){const m=mat({color:col,roughness:.2,clearcoat:1,emissive:col,emissiveIntensity:.35});const B=[...Array(n)].map(()=>add(S.scene,rbox(size,size,size,size*.22),m,0,0,0));
 return{B,set(t,a,b,t0,dur,gap=.08,arc=2){B.forEach((x,i)=>{const k=eo(cl((t-t0-i*gap)/dur));x.visible=k>0&&k<1;const p=V(...a).lerp(V(...b),k);p.y+=Math.sin(k*PI)*arc;x.position.copy(p);x.rotation.set(k*4+i,k*3,0);});}};}
export {V,cl,ss,L,L3,eo,back,look,hh,add3,studio,glow,add,rod,rbox,cyl,mat,rng,canvas,label,THREE,chip,net,tile,graph,shock,burst,shake,paper,glassBox,STATE};
