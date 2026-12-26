// Progressive renderer on three.js: every frame = average of N passes with jittered sun, sky dome, area lights, lens and pixel.
import * as THREE from 'three';
import { toCreasedNormals, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
export { THREE, toCreasedNormals, mergeGeometries };
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const rng=(s=1)=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// image light is used for reflections; diffuse sky light comes from the shadowed dome samples instead
THREE.ShaderChunk.lights_fragment_maps=THREE.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= getIBLIrradiance\( geometryNormal \);/,'iblIrradiance += getIBLIrradiance( geometryNormal ) * 0.12;');
// ---- procedural surface materials (3D noise, unlimited resolution, no uv needed) ----
const N3=64;const nd=new Uint8Array(N3**3*4);{const r=rng(7);for(let i=0;i<nd.length;i++)nd[i]=r()*255;}
const ntex=new THREE.Data3DTexture(nd,N3,N3,N3);ntex.format=THREE.RGBAFormat;ntex.wrapS=ntex.wrapT=ntex.wrapR=THREE.RepeatWrapping;ntex.minFilter=ntex.magFilter=THREE.LinearFilter;ntex.needsUpdate=true;
export const uT={value:0};
const HEAD=`uniform float uT; uniform highp sampler3D uN; varying vec3 vP; varying vec3 vW;
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture(uN,(i+f+.5)/64.).r;}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s/.97;}
float fb3(vec3 p){return (ns(p)*.55+ns(p*2.1+9.)*.28+ns(p*4.3+3.)*.17);}
vec3 cP=vec3(1e9);float cV=0.;float cel(vec3 p){if(p==cP)return cV;cP=p;vec3 i=floor(p),f=fract(p);float d=9.,e=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 o=texelFetch(uN,ivec3(mod(i+g,64.)),0).rgb;vec3 r=g+o-f;float k=dot(r,r);if(k<d){e=d;d=k;}else if(k<e)e=k;}cV=sqrt(e)-sqrt(d);return cV;}
float hgt(vec3 p,vec3 w){ HGT }
vec3 bmp(vec3 sp,vec3 n,float h){vec3 a=dFdx(sp),b=dFdy(sp);vec3 r1=cross(b,n),r2=cross(n,a);float dt=dot(a,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(dt)*n-g);}
`;
export function mat(props={},{col='',hgt='',amp=1,skin=false}={}){
  const m=new THREE.MeshPhysicalMaterial({roughness:.5,...props});
  m.onBeforeCompile=s=>{s.uniforms.uN={value:ntex};s.uniforms.uT=uT;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;\n{vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;vP=q.xyz;\n#endif\nvW=(modelMatrix*q).xyz;}');
    let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+HEAD.replace('HGT',hgt?hgt:'return 0.;'));
    f=f.replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n{vec3 p=vP,w=vW;'+col+'}');
    if(hgt)f=f.replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\nnormal=bmp(-vViewPosition,normal,hgt(vP,vW)*float('+amp+'));');
    if(skin)f=f.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );','{float w0=dot(geometryNormal,directLight.direction);vec3 wr=vec3(.38,.13,.07);vec3 k=max((w0+wr)/(1.+wr),0.);reflectedLight.directDiffuse+=k*directLight.color*BRDF_Lambert(material.diffuseContribution);}'));
    s.fragmentShader=f;};
  m.customProgramCacheKey=()=>col+hgt+amp+skin;return m;}
export const M={
  alu:(c=0xb9bcc1,r=.3)=>mat({color:c,metalness:1,roughness:r},{col:'float a=fbm(p*vec3(3.,60.,3.));roughnessFactor*=.8+a*.5;diffuseColor.rgb*=.93+.12*a;',hgt:'return ns(p*vec3(40.,220.,40.))*.0006;'}),
  steel:(c=0xc9ccd0,r=.22)=>mat({color:c,metalness:1,roughness:r},{col:'float a=fbm(p*9.);roughnessFactor*=.7+a*.8;'}),
  black:(r=.42)=>mat({color:0x0c0d0f,metalness:.0,roughness:r,specularIntensity:.7},{col:'float a=fbm(p*12.);roughnessFactor*=.8+.5*a;',hgt:'return ns(p*160.)*.0009;'}),
  anod:(c=0x17191c,r=.38)=>mat({color:c,metalness:.75,roughness:r},{col:'float a=fbm(p*14.);roughnessFactor*=.8+.5*a;diffuseColor.rgb*=.85+.3*a;',hgt:'return ns(p*200.)*.0005;'}),
  rubber:()=>mat({color:0x101113,roughness:.72,specularIntensity:.5},{col:'float a=fbm(p*10.);diffuseColor.rgb*=.8+.5*a;roughnessFactor*=.85+.3*a;',hgt:'return ns(p*120.)*.0012;'}),
  leather:()=>mat({color:0x131315,roughness:.55,specularIntensity:.8},{col:'float c=cel(p*17.);diffuseColor.rgb*=.55+.8*smoothstep(0.,.35,c);roughnessFactor*=1.1-.3*c;',hgt:'return smoothstep(0.,.45,cel(p*17.))*.012+ns(p*150.)*.0006;'}),
  gold:()=>mat({color:0xe2a84a,metalness:1,roughness:.25}),brass:()=>mat({color:0xc08c3e,metalness:1,roughness:.3},{col:'roughnessFactor*=.7+.7*fbm(p*20.);'}),
};
// ---- geometry helpers ----
export const crease=(g,a=.6)=>toCreasedNormals(g,a);
export function lathe(pts,seg=160,bev=.012){ // [r,y] outline with automatic small chamfers
  const o=[];for(let i=0;i<pts.length;i++){const p=pts[i],a=pts[i-1],b=pts[i+1];if(!a||!b||p[2]===0){o.push(new THREE.Vector2(Math.max(p[0],0),p[1]));continue;}const t=(q)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.min(bev,L*.45)/L;return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];};const A=t(a),B=t(b),m=[(A[0]+B[0])/4+p[0]/2,(A[1]+B[1])/4+p[1]/2];o.push(...[A,m,B].map(q=>new THREE.Vector2(...q)));}
  return crease(new THREE.LatheGeometry(o,seg),.5);}
export const ringProfile=(ro,ri,h,y=0)=>[[ri,y],[ro,y],[ro,y+h],[ri,y+h],[ri,y]];
export function rbox(w,h,d,r=.03,seg=3){const s=new THREE.Shape(),a=w/2-r,b=d/2-r,R=r;s.moveTo(-a,-b-R);s.lineTo(a,-b-R);s.absarc(a,-b,R,-Math.PI/2,0);s.lineTo(a+R,b);s.absarc(a,b,R,0,Math.PI/2);s.lineTo(-a,b+R);s.absarc(-a,b,R,Math.PI/2,Math.PI);s.lineTo(-a-R,-b);s.absarc(-a,-b,R,Math.PI,1.5*Math.PI);const e=Math.min(r,h*.3);const g=new THREE.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelSize:0,bevelThickness:0,curveSegments:8});g.dispose();return extr(s,h,e);}
export function extr(shape,h,b=.02,cs=24){const g=new THREE.ExtrudeGeometry(shape,{depth:Math.max(h-2*b,.0001),bevelEnabled:b>0,bevelSize:b,bevelOffset:-b,bevelThickness:b,bevelSegments:4,curveSegments:cs});g.rotateX(-Math.PI/2);g.translate(0,b,0);return crease(g,.5);} // sits on y=0, shape y -> -z
export function add(par,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;par.add(o);return o;}
export const cyl=(r,h,seg=48,b=Math.min(r,h)*.12)=>lathe([[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],seg,b);
export function inst(par,geo,m,list){const o=new THREE.InstancedMesh(geo,m,list.length),q=new THREE.Object3D();list.forEach((l,i)=>{q.position.set(l[0],l[1],l[2]);q.rotation.set(l[3]||0,l[4]||0,l[5]||0);const s=l[6]??1;Array.isArray(s)?q.scale.set(...s):q.scale.setScalar(s);q.updateMatrix();o.setMatrixAt(i,q.matrix);});o.castShadow=o.receiveShadow=true;o.frustumCulled=false;par.add(o);return o;}
export function rod(par,a,b,r,m,seg=12){const d=b.clone().sub(a),o=add(par,new THREE.CylinderGeometry(r,r,d.length(),seg),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
export function canvas(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
// ---- renderer ----
export async function render(S,W,N){
  const H=Math.round(W*16/9),{scene,cam}=S;const gl=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});gl.setSize(W,H);document.body.append(gl.domElement);
  gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;gl.toneMapping=THREE.NoToneMapping;cam.aspect=W/H;cam.updateProjectionMatrix();
  const pm=new THREE.PMREMGenerator(gl);if(S.env){scene.environment=pm.fromScene(S.env,S.envBlur??.01,.01,500).texture;scene.environmentIntensity=S.envI??1;}
  const L=[];const mk=(n)=>{const l=new THREE.DirectionalLight(0xffffff,1);l.castShadow=true;const sz=S.shadow?.map||2048;l.shadow.mapSize.set(sz,sz);const c=l.shadow.camera,R=S.shadow?.r||5;c.left=c.bottom=-R;c.right=c.top=R;c.near=.1;c.far=R*8;l.shadow.bias=S.shadow?.bias??-.0006;l.shadow.normalBias=S.shadow?.nb??.02;l.shadow.radius=1;l.target.position.copy(S.shadow?.c||V());scene.add(l,l.target);L.push(l);return l;};
  const areas=(S.areas||[]).map(a=>({...a,l:mk()})),domes=S.dome?[mk(),mk()]:[];
  if(S.bounce)scene.add(new THREE.HemisphereLight(0x000000,S.bounce[0],S.bounce[1]));
  const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:0}),mkA=()=>new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});let A=mkA(),B=mkA();
  const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a,b;uniform float k;void main(){vec3 c=min(texture2D(b,u).rgb,vec3(12.));if(!(c.r>=0.))c=vec3(0.);gl_FragColor=vec4(mix(texture2D(a,u).rgb,c,k),1.);}',depthTest:false}));quad.frustumCulled=false;const qs=new THREE.Scene();qs.add(quad);const qc=new THREE.Camera();
  const p0=cam.position.clone(),fd=S.focus?p0.distanceTo(S.focus):10,q0=cam.quaternion.clone();const right=V(1,0,0).applyQuaternion(q0),up=V(0,1,0).applyQuaternion(q0),fw=V(0,0,-1).applyQuaternion(q0);
  const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};const R=S.shadow?.r||5,c0=S.shadow?.c||V();
  for(let i=0;i<N;i++){
    const h=k=>hal(i+1,k);
    areas.forEach((a,j)=>{const u=(hal(i+1,2)+j*.37)%1-.5,v=(hal(i+1,3)+j*.61)%1-.5;const p=a.pos.clone(),d=p.clone().sub(c0).normalize(),x=V(0,1,0).cross(d).normalize(),y=d.clone().cross(x);p.addScaledVector(x,u*a.w).addScaledVector(y,v*a.h);a.l.position.copy(p.sub(c0).normalize().multiplyScalar(R*3.5).add(c0));a.l.color.set(a.color);a.l.intensity=a.i;});
    domes.forEach((l,j)=>{const u=hal(i*2+1+j,2),v=hal(i*2+1+j,3),r=Math.sqrt(u),t=6.2832*v,y=Math.sqrt(1-u);l.position.copy(c0).addScaledVector(V(r*Math.cos(t),Math.max(y,.04),r*Math.sin(t)).normalize(),R*3.5);l.color.set(S.dome.h).lerp(new THREE.Color(S.dome.t),Math.pow(y,.6));l.intensity=S.dome.i*Math.PI/2/ (1);});
    if(S.lens){const r=Math.sqrt(hal(i+1,5))*S.lens,t=6.2832*hal(i+1,7);const o=right.clone().multiplyScalar(Math.cos(t)*r).addScaledVector(up,Math.sin(t)*r);cam.position.copy(p0).add(o);const s=cam.near/fd;const ph=Math.tan(cam.fov*Math.PI/360)*cam.near,pw=ph*cam.aspect;const jx=(h(2)-.5)*2*pw/W,jy=(h(3)-.5)*2*ph/H,ox=-Math.cos(t)*r*s+jx,oy=-Math.sin(t)*r*s+jy;cam.projectionMatrix.makePerspective(-pw+ox,pw+ox,ph+oy,-ph+oy,cam.near,cam.far,cam.coordinateSystem);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();}
    else cam.setViewOffset(W,H,h(2)-.5,h(3)-.5,W,H);
    cam.updateMatrixWorld();S.tick&&S.tick(gl,scene,cam);
    gl.setRenderTarget(rt);gl.render(scene,cam);
    const u=quad.material.uniforms;u.a.value=A.texture;u.b.value=rt.texture;u.k.value=1/(i+1);gl.setRenderTarget(B);gl.render(qs,qc);[A,B]=[B,A];
    if(i%4===3){gl.getContext().finish();await new Promise(r=>setTimeout(r,0));window.prog=i;}
  }
  cam.position.copy(p0);cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
  gl.setRenderTarget(null);const comp=new EffectComposer(gl,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType}));
  const fp=new ShaderPass({uniforms:{t:{value:null},a:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,u);}'},'t');fp.uniforms.a.value=A.texture;comp.addPass(fp);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W,H),S.bloom??.12,.6,S.bloomT??1.2));
  comp.addPass(new ShaderPass({uniforms:{tDiffuse:{value:null},e:{value:S.exposure??1},vg:{value:S.vig??.3},sat:{value:S.sat??1.05},con:{value:S.con??1.06}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float e,vg,sat,con;
   vec3 aces(vec3 v){mat3 m1=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),m2=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=m1*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(m2*v,0.,1.);}
   void main(){vec3 c=texture2D(tDiffuse,u).rgb*e;vec2 d=u-.5;d.x*=.7;c*=mix(1.,1.-vg,smoothstep(.25,.75,length(d)));c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=pow(c,vec3(1./2.2));c=clamp((c-.5)*con+.5,0.,1.);float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(c+g*.012,1.);}`}));
  comp.render();
  const pts={};for(const k in S.points||{}){const p=S.points[k].clone().project(cam);pts[k]=[(p.x+1)/2,(1-p.y)/2];}
  window.png=gl.domElement.toDataURL('image/png');return JSON.stringify(pts);
}
// ---- video mode: fixed set of shadowed lights (sun + sky dome), cached shadow maps, sub-frame samples for AA and motion blur ----
export async function video(S,W,sub=2){
  const H=Math.round(W*16/9),{scene,cam}=S;const gl=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});gl.setSize(W,H);document.body.append(gl.domElement);
  gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false;gl.toneMapping=THREE.NoToneMapping;cam.aspect=W/H;
  const pm=new THREE.PMREMGenerator(gl);if(S.env){scene.environment=pm.fromScene(S.env,S.envBlur??.01,.01,500).texture;scene.environmentIntensity=S.envI??1;}
  const R=S.shadow?.r||5,c0=S.shadow?.c||V();const mk=(dir,col,I,sz,rad)=>{const l=new THREE.DirectionalLight(col,I);l.castShadow=true;l.shadow.mapSize.set(sz,sz);const c=l.shadow.camera;c.left=c.bottom=-R;c.right=c.top=R;c.near=.1;c.far=R*8;l.shadow.bias=S.shadow?.bias??-.0006;l.shadow.normalBias=(S.shadow?.nb??.02)*(sz<2000?2.5:1);l.shadow.radius=rad;l.position.copy(c0).addScaledVector(dir.normalize(),R*3.5);l.target.position.copy(c0);scene.add(l,l.target);return l;};
  (S.areas||[]).forEach(a=>mk(a.pos.clone().sub(c0),a.color,a.i,S.vmap||4096,2.2));
  if(S.dome)[[0,1,0,.30],[.75,.62,.25,.2],[-.7,.6,.4,.2],[.1,.55,-.83,.15],[-.15,.5,.86,.15]].forEach(d=>{const col=new THREE.Color(S.dome.h).lerp(new THREE.Color(S.dome.t),Math.pow(d[1],.6));mk(V(d[0],d[1],d[2]),col,S.dome.i*Math.PI*d[3]*1.15,1024,3.5);});
  if(S.bounce)scene.add(new THREE.HemisphereLight(0x000000,S.bounce[0],S.bounce[1]));
  const rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4});const mkA=()=>new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType});let A=mkA(),B=mkA();
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:{a:{value:null},b:{value:null},k:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a,b;uniform float k;void main(){vec3 c=min(texture2D(b,u).rgb,vec3(12.));if(!(c.r>=0.))c=vec3(0.);gl_FragColor=vec4(mix(texture2D(a,u).rgb,c,k),1.);}',depthTest:false}));q.frustumCulled=false;const qs=new THREE.Scene();qs.add(q);const qc=new THREE.Camera();
  const comp=new EffectComposer(gl,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType}));const fp=new ShaderPass({uniforms:{t:{value:null},a:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a;void main(){gl_FragColor=texture2D(a,u);}'},'t');comp.addPass(fp);
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(W/2,H/2),S.bloom??.12,.6,S.bloomT??1.2));
  const gp=new ShaderPass({uniforms:{tDiffuse:{value:null},e:{value:1},vg:{value:S.vig??.3},sat:{value:S.sat??1.05},con:{value:S.con??1.06},sd:{value:0},fl:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float e,vg,sat,con,sd,fl;
   vec3 aces(vec3 v){mat3 m1=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),m2=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=m1*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.432951)+.238081);return clamp(m2*v,0.,1.);}
   void main(){vec3 c=texture2D(tDiffuse,u).rgb*e;vec2 d=u-.5;d.x*=.7;c*=mix(1.,1.-vg,smoothstep(.25,.75,length(d)));c=aces(c);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=pow(c,vec3(1./2.2));c=clamp((c-.5)*con+.5,0.,1.);float g=fract(sin(dot(gl_FragCoord.xy+sd,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor=vec4(mix(c+g*.014,vec3(1.),fl),1.);}`});comp.addPass(gp);
  let first=true;window.dur=S.dur;
  return async(t)=>{for(let i=0;i<sub;i++){S.anim&&S.anim(t+(i/sub)*.5/30);uT.value=t;cam.updateProjectionMatrix();cam.setViewOffset(W,H,(i+.5)/sub-.5,((i*.618+.3)%1)-.5,W,H);cam.updateMatrixWorld();if(i===0&&(first||S.dyn)){gl.shadowMap.needsUpdate=true;first=false;}S.tick&&S.tick(gl,scene,cam,t);gl.setRenderTarget(rt);gl.render(scene,cam);const u=q.material.uniforms;u.a.value=A.texture;u.b.value=rt.texture;u.k.value=1/(i+1);gl.setRenderTarget(B);gl.render(qs,qc);[A,B]=[B,A];}
   gl.setRenderTarget(null);fp.uniforms.a.value=A.texture;gp.uniforms.e.value=(S.exposure??1)*(S.vex??1);gp.uniforms.sd.value=(t*97)%50;gp.uniforms.fl.value=S.flash||0;comp.render();return gl.domElement.toDataURL('image/jpeg',.94).split(',')[1];};
}
