// Impact, props and storytelling helpers. All deterministic: set(k) with k = seconds since the event.
import {THREE,V,rng,mat,M,lathe,rbox,extr,add,cyl,inst,rod,canvas,cl,ss,L,eo,back,glow,glass,dotTex,sparks} from './parts.js';
const PI=Math.PI;
// shock ring that runs outwards when something lands. flat=true lies on the floor
export function shock(par,pos,o={}){const g=new THREE.Group();g.position.set(...pos);if(o.flat!==false)g.rotation.x=-PI/2;par.add(g);const m=[0,1].map(i=>{const q=add(g,new THREE.RingGeometry(.965-i*.01,1,120),glow(o.color||0xffc46b,i?1:2,.9));q.castShadow=q.receiveShadow=false;q.renderOrder=20;return q;});
 return{g,set(k){m.forEach((q,i)=>{const x=(k-i*.09)/(o.dur||.9);q.visible=x>0&&x<1;q.scale.setScalar((o.r||6)*(.12+.88*eo(x)));q.material.opacity=(1-x)*(i?.45:.95);});}};}
// sparks thrown out of a point, falling with gravity
export function burst(par,pos,o={}){const n=o.n||90,r=rng(o.seed||6),s=sparks(par,n,o.size||.3,o.color||0xffd08a),v=[...Array(n)].map(()=>{const a=r()*6.283,b=(r()*1.3-.25),q=(o.power||9)*(.35+r());return[Math.cos(a)*Math.cos(b)*q,Math.sin(b)*q+2,Math.sin(a)*Math.cos(b)*q,.5+r()*.9];});
 return{set(k){v.forEach((d,i)=>{const on=k>0&&k<d[3];const e=1-Math.exp(-3*Math.max(0,k));s.a[i*3]=pos[0]+d[0]*e*.45;s.a[i*3+1]=pos[1]+d[1]*e*.45-4.5*k*k*(on?1:0);s.a[i*3+2]=pos[2]+d[2]*e*.45;const b=on?1-k/d[3]:0;s.c[i*3]=s.c[i*3+1]=s.c[i*3+2]=b*1.4;});s.up();}};}
// camera shake after a hit: add3(cameraPosition, shake(t-hit,.25))
export const shake=(k,a=.2)=>k<0?[0,0,0]:[Math.sin(k*61)*a*Math.exp(-k*7),Math.cos(k*53)*a*Math.exp(-k*7),0];
// paper with a printed face (+z). draw(ctx,w,h) paints it; .tex can be swapped
export function paper(draw,w=4,h=5.6){const g=new THREE.Group(),tx=typeof draw==='function'?canvas(720,Math.round(720*h/w),draw):draw;add(g,rbox(w,.05,h,.06),mat({color:0xf4f1e8,roughness:.75}),0,0,-.05,PI/2);const m=new THREE.MeshStandardMaterial({map:tx,roughness:.8,envMapIntensity:.4});const p=add(g,new THREE.PlaneGeometry(w-.04,h-.04),m,0,0,.004);p.castShadow=false;return{g,m,tx};}
// exam answer sheet. mark: true = ticks, false = crosses, null = empty; stampText printed in colour
export const answer=(head,mark,st,col)=>(x,w,h)=>{x.fillStyle='#faf7ee';x.fillRect(0,0,w,h);x.fillStyle='#20304a';x.font='58px M';x.textAlign='center';x.fillText(head,w/2,96);x.fillStyle='#c9d3e2';x.fillRect(50,126,w-100,5);for(let i=0;i<9;i++){const y=196+i*84;x.fillStyle='#8c9ab0';x.font='34px M';x.textAlign='left';x.fillText(String(i+1)+'.',56,y+12);x.fillStyle='#b4c0d2';x.fillRect(110,y-6,300+((i*83)%170),13);if(mark!==null){x.strokeStyle=mark||i%3===1?'#1f9d55':'#e03a2f';x.lineWidth=11;x.lineCap='round';x.beginPath();if(mark||i%3===1){x.moveTo(w-120,y);x.lineTo(w-100,y+20);x.lineTo(w-62,y-26);}else{x.moveTo(w-116,y-22);x.lineTo(w-72,y+22);x.moveTo(w-72,y-22);x.lineTo(w-116,y+22);}x.stroke();}}
 if(st){x.save();x.translate(w*.5,h*.56);x.rotate(-.16);x.strokeStyle=x.fillStyle=col;x.lineWidth=16;x.beginPath();x.roundRect(-270,-150,540,300,40);x.fillStyle='rgba(250,247,238,.86)';x.fill();x.stroke();x.fillStyle=col;x.font='210px M';x.textAlign='center';x.textBaseline='middle';x.fillText(st,0,14);x.restore();}};
// wooden rubber stamp, working face towards -z
export function stamp(col=0x1f9d55){const g=new THREE.Group(),w=mat({color:0x9a5b2c,roughness:.42,clearcoat:.5},{col:'float a=fbm(p*vec3(3.,14.,3.));diffuseColor.rgb*=.75+.5*a;'});add(g,rbox(3.1,.75,1.8,.12),w,0,0,.35,PI/2);add(g,rbox(3.0,.3,1.7,.06),mat({color:col,roughness:.6}),0,0,.05,PI/2);add(g,lathe([[0,0],[.42,0],[.34,.8],[.3,1.5],[.62,2.1],[.66,2.6],[.4,3.05],[0,3.15]],80,.08),w,0,0,1.1,PI/2);return g;}
// see-through box that fills with things
export function glassBox(w,h,d,o={}){const g=new THREE.Group();const m=glass(o.color||0xbfe0ff,o.op||.13,.5);const b=add(g,rbox(w,h,d,.5),m,0,0,0);b.castShadow=false;b.renderOrder=12;add(g,rbox(w+.5,.4,d+.5,.18),M.anod(0x2b3442,.35),0,-.4,0);const e=glow(o.edge||0x7fc4ff,1.1);const r=w/2-.12,z=d/2-.12;for(const[a,c]of[[1,1],[1,-1],[-1,1],[-1,-1]])rod(g,V(a*r,.1,c*z),V(a*r,h-.1,c*z),.028,e).castShadow=false;return g;}
// colour that tells the state of the hero object: calm blue, working amber, good green, danger red, dead grey
export const STATE={calm:0x4aa3ff,work:0xffb03a,good:0x3ddc84,bad:0xff4a3d,dead:0x5d6672};
