// Klubchef 3D – Szenen für Gelände, Leben und Spieltag (three.js, Modelle: Kenney, MIT)
import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {OrbitControls} from './OrbitControls.js';

const BASE=new URL('.',import.meta.url).href;
let renderer=null,S=null;const loader=new GLTFLoader();const cache={};
const load=p=>cache[p]||(cache[p]=new Promise(r=>{const t=setTimeout(()=>r(new THREE.Group()),10000);loader.load(BASE+'models/city/'+p+'.glb',g=>{clearTimeout(t);g.scene.traverse(o=>{o.userData.cached=true;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});r(g.scene);},undefined,()=>{clearTimeout(t);r(new THREE.Group());});}));
async function model(p,x,z,s=1,ry=0,y=0){const m=(await load(p)).clone(true);m.scale.setScalar(s);m.position.set(x,y,z);m.rotation.y=ry;return m;}
const matCache={};
const M=(c,o)=>{const k=c+JSON.stringify(o||{});if(!o||!o.noCache){if(matCache[k])return matCache[k];}const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0},o||{}));delete m.noCache;m.userData.cached=true;return matCache[k]=m;};
const shade=(c,l)=>'#'+new THREE.Color(c).offsetHSL(0,0,l).getHexString();
const box=(w,h,d,c,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='object'?c:M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m;};
const cyl=(rt,rb,h,c,x=0,y=0,z=0,seg=16)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),typeof c==='object'?c:M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m;};
const sph=(r,c,x=0,y=0,z=0,ws=20,hs=14)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs),typeof c==='object'?c:M(c));m.position.set(x,y,z);m.castShadow=true;return m;};
function rbox(w,h,d,r,c){const s=new THREE.Shape();const x=-w/2,y=-d/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+d-r);s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);s.lineTo(x+r,y+d);s.quadraticCurveTo(x,y+d,x,y+d-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:2});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,typeof c==='object'?c:M(c));m.castShadow=m.receiveShadow=true;return m;}
function island(w,d){const g=new THREE.Group();const top=rbox(w,.35,d,.9,'#6cc04a');top.position.y=-.44;g.add(top);const dirt=rbox(w-.2,1.2,d-.2,.85,'#9a6b3f');dirt.position.y=-1.6;g.add(dirt);const rock=rbox(w-.9,.8,d-.9,.7,'#7a5232');rock.position.y=-2.35;g.add(rock);return g;}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
function pitchTex(w,h,stripes=10,lines=true){return canvasTex(512,Math.round(512*h/w),(x,W,H)=>{for(let i=0;i<stripes;i++){x.fillStyle=i%2?'#3fae3c':'#4bbd45';x.fillRect(i*W/stripes,0,W/stripes+1,H);}
 if(!lines)return;x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=4;const m=14;x.strokeRect(m,m,W-2*m,H-2*m);x.beginPath();x.moveTo(W/2,m);x.lineTo(W/2,H-m);x.stroke();x.beginPath();x.arc(W/2,H/2,H*.15,0,7);x.stroke();const bw=W*.13,bh=H*.5;x.strokeRect(m,(H-bh)/2,bw,bh);x.strokeRect(W-m-bw,(H-bh)/2,bw,bh);const sw=W*.05,sh=H*.24;x.strokeRect(m,(H-sh)/2,sw,sh);x.strokeRect(W-m-sw,(H-sh)/2,sw,sh);});}
function goal(x,z,ry,s=1){const g=new THREE.Group();const W=M('#ffffff',{roughness:.3});g.add(cyl(.05*s,.05*s,.8*s,W,0,.4*s,-.9*s,8));g.add(cyl(.05*s,.05*s,.8*s,W,0,.4*s,.9*s,8));const b=cyl(.05*s,.05*s,1.85*s,W,0,.8*s,0,8);b.rotation.x=Math.PI/2;g.add(b);g.add(box(.5*s,.78*s,1.8*s,M('#ffffff',{transparent:true,opacity:.35}),-.25*s,.4*s,0));g.position.set(x,0,z);g.rotation.y=ry;return g;}
function stand(len,rows,col,roof){const g=new THREE.Group();for(let i=0;i<rows;i++)g.add(box(len,.32,.42,i%2?col:shade(col,.08),0,.16+i*.32,-i*.42));
 g.add(box(len,rows*.32,.2,'#d9dde2',0,rows*.16,-rows*.42));if(roof){g.add(box(len+.3,.12,rows*.42+.5,'#f2f4f6',0,rows*.32+1.0,-rows*.21+.1));for(const x of [-len/2+.2,len/2-.2,0])g.add(cyl(.06,.06,1.1,'#c7ccd2',x,rows*.32+.45,-rows*.42));}return g;}
function adTex(b){return canvasTex(256,48,(x,W,H)=>{x.fillStyle=b.c1||'#fff';x.fillRect(0,0,W,H);x.fillStyle=b.c2||'#111';x.font='bold 30px sans-serif';x.textBaseline='middle';x.textAlign='center';const t=(b.logo?b.logo+' ':'')+String(b.n||'').toUpperCase().slice(0,14);x.fillText(t,W/2,H/2+1,W-12);});}
function adBoards(list,LX,LZ,h){const g=new THREE.Group();if(!list||!list.length)return g;let i=0;const nx=Math.max(2,Math.round(LX/2.2)),nz=Math.max(1,Math.round(LZ/2.2));
 const seg=(x,z,len,ry)=>{const b=list[i++%list.length];const tx=adTex(b);const m=new THREE.MeshStandardMaterial({map:tx,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.35,roughness:.6});const bx=new THREE.Mesh(new THREE.BoxGeometry(len*.96,h,.07),[M('#222'),M('#222'),M('#222'),M('#222'),m,M('#222')]);bx.position.set(x,h/2+.06,z);bx.rotation.y=ry;g.add(bx);};
 for(let k=0;k<nx;k++){const L=LX/nx,x=-LX/2+L*(k+.5);seg(x,-LZ/2,L,0);seg(x,LZ/2,L,Math.PI);}
 for(let k=0;k<nz;k++){const L=LZ/nz,z=-LZ/2+L*(k+.5);seg(-LX/2,z,L,Math.PI/2);seg(LX/2,z,L,-Math.PI/2);}
 return g;}
function flood(x,z){const g=new THREE.Group();g.add(cyl(.07,.1,4.2,'#bfc5cc',0,2.1,0,8));g.add(box(.9,.5,.15,'#e6e9ec',0,4.3,0));const lm=M('#fffbe0',{emissive:'#fff6c0',emissiveIntensity:1.4});for(let i=0;i<3;i++)for(let j=0;j<2;j++)g.add(box(.22,.16,.05,lm,-.28+i*.28,4.2+j*.2,.09));g.position.set(x,0,z);g.lookAt(0,0,0);return g;}
function crane(){const g=new THREE.Group();const Y=M('#ffc21a');g.add(box(.25,4.5,.25,Y,0,2.25,0));const arm=box(3.2,.2,.2,Y,.9,4.5,0);g.add(arm);g.add(box(.6,.4,.4,'#555',-.5,4.3,0));g.add(cyl(.02,.02,1.4,'#333',2.2,3.8,0,4));g.add(box(.3,.3,.3,'#8a5a2b',2.2,3.0,0));return g;}
function tree(x,z,s=1){const g=new THREE.Group();g.add(cyl(.08*s,.11*s,.5*s,'#7a5232',0,.25*s,0,7));const L=M('#3e9b45');g.add(sph(.45*s,L,0,.8*s,0,8,6));g.add(sph(.32*s,M('#4fb355'),.12*s,1.12*s,.05*s,8,6));g.position.set(x,0,z);return g;}

// ---------- Auto ----------
const CARDIM=[null,{l:1.6,w:.8,h:.34,cab:.85,ch:.32},{l:1.9,w:.9,h:.38,cab:1.0,ch:.32},{l:2.0,w:1.0,h:.5,cab:1.3,ch:.42},{l:2.1,w:.95,h:.3,cab:.9,ch:.26}];
function car(lvl,T,clubCol){T=T||{};const g=new THREE.Group();if(!lvl){return bike(T.col||'#e5484d');}
 const D0=CARDIM[lvl]||CARDIM[2];const BR=T.brand||{};const D=Object.assign({},D0);if(BR.shape==='low'){D.h*=.85;D.ch*=.82;D.cab*=.9;}else if(BR.shape==='boxy'){D.h*=1.08;D.ch*=1.12;D.cab*=1.12;}else if(BR.shape==='long'){D.l*=1.08;D.cab*=1.05;}else if(BR.shape==='round'){D.cab*=.92;}if(BR.key==='vf'){D.l*=.9;D.ch*=1.15;}if(BR.key==='rv'){D.h*=.85;D.ch*=.75;D.cab*=.8;}if(BR.key==='bs'){D.cab*=.95;}const BPC={vf:'#2f80ed',vo:'#eef1f4',nw:'#5b6b7a',vk:'#2b2d31',bs:'#1b2a4a',rv:'#d62828'};const col=T.col||BPC[(T.brand||{}).key]||'#e5484d';const fin=T.fin||'gloss';const paint=M(col,{roughness:fin==='matt'?.85:fin==='met'?.18:.3,metalness:fin==='met'?.6:fin==='matt'?0:.25});const dark=M('#20242a');const low=T.low?-.06:0;
 const body=rbox(D.l,D.h,D.w,.25,paint);body.position.y=.2+low;g.add(body);
 const cab=rbox(D.cab,D.ch,D.w*.86,BR.key==='vf'||BR.key==='vo'?.3:BR.key==='nw'?.08:.22,paint);cab.position.set(BR.key==='bs'?-.28:BR.key==='rv'?-.32:lvl===4?-.15:-.1,.2+D.h+.08+low,0);g.add(cab);
 const glass=M('#7fc4ff',{roughness:.1,metalness:.3});g.add(box(D.cab*.6,D.ch*.62,D.w*.86+.2,glass,cab.position.x,cab.position.y+D.ch*.55,0));g.add(box(D.cab+.2,D.ch*.6,D.w*.6,glass,cab.position.x,cab.position.y+D.ch*.55,0));
 const rim=M(T.rims||'#d9dde2',{metalness:.8,roughness:.25});const wr=lvl===3?.26:.21;
 for(const [x,z] of [[-D.l*.32,D.w*.5],[D.l*.32,D.w*.5],[-D.l*.32,-D.w*.5],[D.l*.32,-D.w*.5]]){const w=cyl(wr,wr,.16,dark,x,wr,z,18);w.rotation.x=Math.PI/2;g.add(w);const h=cyl(wr*.58,wr*.58,.17,rim,x,wr,z,10);h.rotation.x=Math.PI/2;g.add(h);}
 const hl=M('#fff8d0',{emissive:'#fff2a0',emissiveIntensity:1}),tl=M('#ff3030',{emissive:'#ff2020',emissiveIntensity:.8});
 for(const z of [D.w*.3,-D.w*.3]){g.add(box(.05,.1,.2,hl,D.l/2+.06,.2+D.h*.7+low,z));g.add(box(.05,.1,.2,tl,-D.l/2-.06,.2+D.h*.7+low,z));}
 {const K=BR.key,fx=D.l/2+.06,my=.2+D.h*.45+low,chrome=M('#e8ebef',{metalness:.9,roughness:.15}),blk=M('#15171b',{roughness:.5});
  if(K==='vf'){for(const z of [D.w*.3,-D.w*.3]){const hl=cyl(.09,.09,.04,M('#fff8d0',{emissive:'#fff2a0',emissiveIntensity:1}),fx+.01,my+.05,z,16);hl.rotation.z=Math.PI/2;g.add(hl);}g.add(box(.03,.03,D.w*.5,chrome,fx+.02,my-.02,0));}
  else if(K==='vo'){g.add(box(.03,.12,D.w*.8,blk,fx,my,0));g.add(box(.035,.02,D.w*.9,M('#7fd8ff',{emissive:'#3db8ff',emissiveIntensity:1.5}),fx+.005,my+.08,0));g.add(box(D.cab*.95,.02,D.w*.8,M('#0d1a2a',{roughness:.05,metalness:.6}),cab.position.x,cab.position.y+D.ch+.08,0));}
  else if(K==='nw'){for(const z of [D.w*.33,-D.w*.33])g.add(box(D.cab*.9,.04,.04,blk,cab.position.x,cab.position.y+D.ch+.12,z));g.add(box(.08,.12,D.w+.04,blk,fx+.02,.24+low,0));g.add(box(.08,.12,D.w+.04,blk,-fx-.02,.24+low,0));}
  else if(K==='vk'){const gr=box(.03,.16,D.w*.45,blk,fx,my-.02,0);g.add(gr);for(const z of [D.w*.33,-D.w*.33])g.add(box(.035,.025,.2,M('#fff',{emissive:'#ffffff',emissiveIntensity:1.2}),fx+.005,my+.09,z));}
  else if(K==='bs'){g.add(box(.035,.17,D.w*.42,chrome,fx,my,0));for(let i=0;i<5;i++)g.add(box(.04,.15,.012,blk,fx+.005,my,-.12+i*.06));for(const s of [1,-1])g.add(box(D.l*.85,.02,.01,chrome,0,.2+D.h*.62+low,s*(D.w/2+.082)));}
  else if(K==='rv'){for(const s of [1,-1]){g.add(box(.3,.1,.02,blk,-.15,.2+D.h*.5+low,s*(D.w/2+.08)));}for(let i=0;i<3;i++)g.add(box(.18,.012,.04,blk,D.l*.25,.2+D.h+.085+low,-.1+i*.1));g.add(box(.05,.05,D.w*.9,blk,fx,.18+low,0));}}
 if(BR.logo){const lg=canvasTex(128,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.beginPath();x.arc(64,64,58,0,7);x.fillStyle=BR.col||'#c0c4c9';x.fill();x.lineWidth=8;x.strokeStyle='#e9ecef';x.stroke();x.font='70px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(BR.logo,64,70);});const pl=new THREE.Mesh(new THREE.CircleGeometry(.11,24),new THREE.MeshBasicMaterial({map:lg,transparent:true}));pl.position.set(D.l/2+.085,.2+D.h*.55+low,0);pl.rotation.y=Math.PI/2;g.add(pl);const pr=pl.clone();pr.position.x=-D.l/2-.085;pr.rotation.y=-Math.PI/2;g.add(pr);}
 const topY=.2+D.h+.081+low;
 if(T.wrap===1){g.add(box(D.l+.1,.012,.14,M('#ffffff'),0,topY,.08));g.add(box(D.l+.1,.012,.06,M('#ffffff'),0,topY,-.08));}
 if(T.wrap===2){const fl=canvasTex(256,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#ff7a1a';for(let i=0;i<7;i++){x.beginPath();x.moveTo(i*34,H);x.quadraticCurveTo(i*34+10,H*.2,i*34+30,H*.1);x.quadraticCurveTo(i*34+18,H*.6,i*34+40,H);x.fill();}x.fillStyle='#ffd36b';for(let i=0;i<7;i++){x.beginPath();x.moveTo(i*34+6,H);x.quadraticCurveTo(i*34+14,H*.5,i*34+26,H*.45);x.quadraticCurveTo(i*34+20,H*.8,i*34+32,H);x.fill();}});for(const s of [1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(D.l*.7,D.h*.8),new THREE.MeshStandardMaterial({map:fl,transparent:true}));p.position.set(.1,.2+D.h*.5+low,s*(D.w/2+.085));if(s<0)p.rotation.y=Math.PI;g.add(p);}}
 if(T.wrap===3){const cm=canvasTex(128,128,(x,W,H)=>{x.fillStyle=col;x.fillRect(0,0,W,H);const C=['#3d4a2c','#5c6b3a','#22301a'];for(let i=0;i<26;i++){x.fillStyle=C[i%3];x.beginPath();x.ellipse(Math.random()*W,Math.random()*H,10+Math.random()*12,6+Math.random()*8,Math.random()*3,0,7);x.fill();}});body.material=new THREE.MeshStandardMaterial({map:cm,roughness:.7});cab.material=body.material;}
 if(T.wrap===4){g.add(box(D.l+.1,.06,.3,M(clubCol||'#3fd0a0'),0,topY,0));g.add(box(D.l+.1,.065,.06,M('#ffffff'),0,topY,.18));}
 if(T.sticker){const st=canvasTex(128,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 40px sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle='#000';x.strokeText(T.sticker,W/2,46);x.fillStyle='#fff';x.fillText(T.sticker,W/2,46);});for(const s of [1,-1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(.55,.27),new THREE.MeshBasicMaterial({map:st,transparent:true}));p.position.set(-.05,.2+D.h*.55+low,s*(D.w/2+.09));if(s<0)p.rotation.y=Math.PI;g.add(p);}}
 if(T.spoiler){const sy=.2+D.h+low+(T.spoiler===3?.32:T.spoiler===2?.18:.06),sx=-D.l/2+.12;g.add(box(T.spoiler===1?.18:.28,.05,D.w*(T.spoiler===1?.7:.95),paint,sx,sy,0));if(T.spoiler>1)for(const z of [.25,-.25])g.add(box(.05,sy-.2-D.h-low+.05,.05,dark,sx+.04,(sy+.2+D.h+low)/2,z*D.w));}
 if(T.neon){const p=new THREE.Mesh(new THREE.PlaneGeometry(D.l+.4,D.w+.4),new THREE.MeshBasicMaterial({color:T.neon,transparent:true,opacity:.45}));p.rotation.x=-Math.PI/2;p.position.y=.015;g.add(p);const l=new THREE.PointLight(T.neon,2.5,2.4);l.position.y=.05;g.add(l);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
function bike(col){const g=new THREE.Group();const F=M(col,{roughness:.4,metalness:.3}),dark=M('#222');for(const x of [-.38,.38]){const w=new THREE.Mesh(new THREE.TorusGeometry(.26,.035,8,24),dark);w.position.set(x,.29,0);g.add(w);}
 const bar=(x1,y1,x2,y2)=>{const l=Math.hypot(x2-x1,y2-y1);const c=cyl(.025,.025,l,F,(x1+x2)/2,(y1+y2)/2,0,6);c.rotation.z=Math.atan2(x1-x2,y2-y1);g.add(c);};bar(-.38,.29,0,.29);bar(0,.29,.3,.62);bar(-.38,.29,-.1,.62);bar(-.1,.62,.3,.62);bar(.38,.29,.3,.62);bar(-.1,.62,-.12,.72);g.add(box(.2,.04,.08,dark,-.12,.74,0));bar(.3,.62,.32,.78);g.add(box(.04,.04,.36,dark,.32,.79,0));return g;}

// ---------- Spielerfigur ----------
const HSTY=['kurz','scheitel','buzz','locken','bun','iro','lang'];
function tatTex(skin,motif,dark){return canvasTex(128,128,(x,W,H)=>{x.fillStyle=skin;x.fillRect(0,0,W,H);if(!motif)return;const ink=dark||'#1d3b6b';x.strokeStyle=ink;x.fillStyle=ink;x.lineWidth=5;x.globalAlpha=.85;const cx=W*.5,cy=H*.5;
 if(motif===7){for(let i=0;i<14;i++){x.beginPath();x.arc((i*37)%W,(i*53)%H,10+i%3*6,0,5);x.stroke();}x.fillRect(0,0,W,6);return;}
 if(motif===1){for(let i=0;i<3;i++){x.beginPath();x.moveTo(cx-26,cy-14+i*14);x.quadraticCurveTo(cx,cy-30+i*14,cx+26,cy-14+i*14);x.stroke();}}
 else if(motif===2){x.fillStyle='#c0392b';x.beginPath();x.arc(cx,cy-6,13,0,7);x.fill();x.strokeStyle='#2e7d32';x.beginPath();x.moveTo(cx,cy+6);x.lineTo(cx,cy+28);x.stroke();}
 else if(motif===3){x.font='900 52px sans-serif';x.textAlign='center';x.fillText(String(motif.num||10),cx,cy+18);}
 else if(motif===4){x.beginPath();x.arc(cx,cy,24,0,7);x.stroke();x.beginPath();x.arc(cx,cy,12,0,7);x.fill();}
 else if(motif===5){x.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?11:26;x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}x.closePath();x.fill();}
 else if(motif===6){x.beginPath();x.moveTo(cx-20,cy-22);x.lineTo(cx+20,cy-22);x.lineTo(cx+20,cy+2);x.quadraticCurveTo(cx+20,cy+20,cx,cy+28);x.quadraticCurveTo(cx-20,cy+20,cx-20,cy+2);x.closePath();x.stroke();}});}
function figure(L){const g=new THREE.Group();const mus=L.mus||0;const tw=.40+mus*.075;const skinC=L.skin||'#e8b48c';const skin=M(skinC,{roughness:.6});const tats=L.tats||{};
 const topT=L.top?L.top.type:0,topC=L.top?L.top.col:'#e5484d',botT=L.bot?L.bot.type:0,botC=L.bot?L.bot.col:'#1d2a44';
 let TM=M(topC,{roughness:topT===8?.35:topT===7?.3:.8,metalness:topT===7?.5:0});if(L.top&&L.top.pat&&L.top.pat!=='uni'&&L.top.c2){const pt=L.top.pat,c2=L.top.c2;const tx=canvasTex(64,64,(x,W,H)=>{x.fillStyle=topC;x.fillRect(0,0,W,H);x.fillStyle=c2;if(pt==='streifen')for(let i=0;i<4;i++)x.fillRect(i*16+5,0,7,H);else if(pt==='ringel')for(let i=0;i<4;i++)x.fillRect(0,i*16+5,W,7);else if(pt==='schaerpe'){x.beginPath();x.moveTo(0,10);x.lineTo(10,0);x.lineTo(W,H-10);x.lineTo(W-10,H);x.closePath();x.fill();}else if(pt==='brust')x.fillRect(0,22,W,14);else if(pt==='halb')x.fillRect(W/2,0,W/2,H);});TM=new THREE.MeshStandardMaterial({map:tx,roughness:.8});}const BM=M(botC,{roughness:.8});
 const long=[1,2,4,5,7,8].includes(topT),tank=topT===6,shortPants=botT===0||botT===4;
 // Beine
 for(const s of [-1,1]){const lx=s*(.12+mus*.01);const lw=.105+mus*.012;
   const legSkin=tats.leg&&s<0?new THREE.MeshStandardMaterial({map:tatTex(skinC,tats.leg),roughness:.6}):skin;
   if(shortPants){g.add(cyl(lw+.02,lw+.015,.28,BM,lx,.66,0,12));g.add(cyl(lw,lw*.9,.4,legSkin,lx,.32,0,12));if(botT===4){g.add(cyl(lw+.012,lw*.95,.3,M(L.club||'#3fd0a0'),lx,.25,0,12));g.add(cyl(lw+.014,lw+.01,.05,M('#ffffff'),lx,.4,0,12));}}
   else{g.add(cyl(lw+.015,lw*.95,.68,BM,lx,.46,0,12));if(botT===2)g.add(cyl(lw*.97,lw*.97,.06,M(shade(botC,-.12)),lx,.14,0,12));if(botT===3||botT===5)g.add(cyl(.008,.008,.62,M(botT===5?'#d4af37':shade(botC,.25)),lx+s*lw*.98,.46,0,4));if(botT===2)g.add(cyl(.01,.01,.62,M('#ffffff'),lx+s*(lw+.01),.46,0,4));}
   const shC=L.shoe?L.shoe.col:'#ffffff';const stp=L.shoe?L.shoe.type:0;const SM=M(shC,{roughness:stp===2?.25:.45,metalness:stp===2?.6:0});
   if(stp===0){const sh=rbox(.17,.08,.31,.05,SM);sh.position.set(lx,.045,.05);g.add(sh);const toe=sph(.085,SM,lx,.07,.17,12,8);toe.scale.set(1,.55,1.1);g.add(toe);g.add(box(.18,.02,.32,M('#111'),lx,.035,.05));for(const [sx,sz] of [[-.05,-.07],[.05,-.07],[-.05,.06],[.05,.06],[-.05,.16],[.05,.16]])g.add(cyl(.016,.012,.04,M('#d9d9d9'),lx+sx,.012,.05+sz,6));g.add(box(.012,.07,.2,M('#ffffff'),lx+s*.087,.07,.06));}
   else{const hi=stp===3;const sh=rbox(.19,hi?.2:.11,.31,.06,SM);sh.position.set(lx,hi?.025:.025,.04);g.add(sh);const toe=sph(.093,SM,lx,.07,.16,12,8);toe.scale.set(1,.6,1.05);g.add(toe);g.add(box(.21,.045,.33,M('#f4f1ea'),lx,.022,.045));g.add(box(.21,.012,.33,M('#d8d2c4'),lx,.046,.045));for(let i=0;i<3;i++)g.add(box(.1,.012,.012,M('#ffffff'),lx,.12+i*.03+(hi?.04:0),.12-i*.035));if(hi)g.add(cyl(.105,.1,.08,SM,lx,.2,0,12));if(stp===2)g.add(box(.012,.05,.16,M('#fff6c0',{emissive:'#ffd84a',emissiveIntensity:.4}),lx+s*.098,.1,.05));}}
 // Hüfte + Rumpf
 {const hp=cyl(tw*.48,tw*.46,.14,BM,0,.8,0,18);hp.scale.set(1,1,.75);g.add(hp);}
 const torsoSkin=tats.chest?new THREE.MeshStandardMaterial({map:tatTex(skinC,tats.chest),roughness:.6}):skin;
 const tors=new THREE.Mesh(new THREE.CylinderGeometry(tw*.62,tw*.48,.62,20),tank?torsoSkin:TM);tors.position.y=1.12;tors.scale.z=.72;tors.castShadow=true;g.add(tors);
 const sh=sph(tw*.5,tank?skin:TM,0,1.4,0);sh.scale.set(1.28,.5,.86);g.add(sh);
 if(tank){const t2=new THREE.Mesh(new THREE.CylinderGeometry(tw*.58,tw*.49,.5,20,1,true),TM);t2.position.y=1.06;t2.scale.z=.75;g.add(t2);}
 if(topT===2||topT===7){const hood=new THREE.Mesh(new THREE.TorusGeometry(.17,.06,8,16),M(shade(topC,-.15)));hood.rotation.x=Math.PI/2.4;hood.position.set(0,1.47,-.08);g.add(hood);g.add(box(.26,.12,.04,M(shade(topC,-.15)),0,1.0,tw*.36));}
 if(topT===5||topT===8){g.add(box(.012,.6,.02,M(topT===8?'#999':'#ffffff'),0,1.12,tw*.37));}
 if(topT===8){g.add(box(.08,.22,.03,M('#333'),-.06,1.32,tw*.35).rotateZ(.3));g.add(box(.08,.22,.03,M('#333'),.06,1.32,tw*.35).rotateZ(-.3));}
 if(topT===3||topT===4){const nt=canvasTex(64,64,(x,W,H)=>{x.clearRect(0,0,W,H);x.font='900 40px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.fillText(String(L.num||10),W/2,46);});const p=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:nt,transparent:true}));p.position.set(.08,1.2,tw*.37);g.add(p);g.add(new THREE.Mesh(new THREE.TorusGeometry(.085,.018,6,16),M('#ffffff')).rotateX(Math.PI/2).translateZ(-1.44));}
 // Arme
 for(const s of [-1,1]){const a=new THREE.Group();const key=s<0?'la':'ra';const armSkin=tats[key]?new THREE.MeshStandardMaterial({map:tatTex(skinC,tats[key]),roughness:.6}):skin;
   const uw=.08+mus*.028;const up=cyl(uw,uw*.88,.36,tank?armSkin:TM,0,-.17,0,12);a.add(up);if(mus>=2&&!long)a.add(sph(uw*1.05,tank?armSkin:TM,s*.01,-.14,.03,10,8));
   const lo=cyl(.068+mus*.012,.062,.32,long?TM:armSkin,0,-.5,0,12);a.add(lo);
   const hand=sph(.075,s>0&&tats.hand?new THREE.MeshStandardMaterial({map:tatTex(skinC,tats.hand),roughness:.6}):skin,0,-.7,0,10,8);a.add(hand);
   a.position.set(s*(tw*.62+.07),1.36,0);a.rotation.z=s*.13;a.userData.arm=s;g.add(a);}
 // Kopf
 const neckSkin=tats.neck?new THREE.MeshStandardMaterial({map:tatTex(skinC,tats.neck),roughness:.6}):skin;g.add(cyl(.075+mus*.01,.085+mus*.012,.14,neckSkin,0,1.5,0,10));
 const hd=new THREE.Group();hd.position.y=1.82;g.add(hd);const head=sph(.33,skin,0,0,0,24,18);head.scale.set(1,1.02,.95);hd.add(head);
 const eyeW=M('#ffffff',{roughness:.2}),eyeB=M('#2b1a10',{roughness:.2});const HC=L.hair||'#3a2618';const H=M(HC,{roughness:.55});
 for(const s of [-1,1]){hd.add(sph(.065,eyeW,s*.12,.02,.28,12,10));hd.add(sph(.04,eyeB,s*.12,.02,.33,10,8));hd.add(sph(.012,M('#ffffff'),s*.11,.035,.365,6,4));hd.add(box(.12,.025,.03,H,s*.12,.12,.3));hd.add(sph(.06,M(shade(skinC,-.05)),s*.33,-.02,0,10,8));}
 const mouth=new THREE.Mesh(new THREE.TorusGeometry(.06,.014,6,12,Math.PI),M('#8a3a2a'));mouth.position.set(0,-.12,.31);mouth.rotation.z=Math.PI;hd.add(mouth);hd.add(sph(.035,M(shade(skinC,-.06)),0,-.04,.33,8,6));
 const st=HSTY[L.hairStyle]||L.hairStyle||'kurz';
 const HD=M(shade(HC,-.08),{roughness:.6});
 // Haarkappe: folgt der Kopfform, Stirn frei, Ohren frei
 const cap=(top,lo=.62,thick=1.04,col=H)=>{const c=new THREE.Mesh(new THREE.SphereGeometry(.33*thick,32,20,0,Math.PI*2,0,Math.PI*lo),col);c.position.set(0,.02,-.015);c.rotation.x=-(top||.32);c.scale.set(1,1.03,.98);c.castShadow=true;hd.add(c);return c;};
 const tuft=(x,y,z,r,sx=1,sy=1,sz=1,rx=0,rz=0,col=H)=>{const t=sph(r,col,x,y,z,12,9);t.scale.set(sx,sy,sz);t.rotation.set(rx,0,rz);hd.add(t);return t;};
 const back=(col=H)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.338,28,16,Math.PI*.9,Math.PI*1.2,Math.PI*.3,Math.PI*.36),col);b.position.set(0,.0,-.02);hd.add(b);};
 const sideburn=(col=H)=>{for(const s of [-1,1]){const sb=box(.04,.12,.07,col,s*.315,-.02,.06);sb.rotation.z=s*.08;hd.add(sb);}};
 if(st==='kurz'){cap(.38,.5);back();sideburn();for(let i=0;i<7;i++){const x=-.2+i*.067;tuft(x,.2+Math.sin(i*1.3)*.015,.22-Math.abs(x)*.25,.075,1,.7,1.05,-.5,(i-3)*.06);}tuft(0,.29,.05,.2,1.35,.45,1.25);}
 else if(st==='scheitel'){cap(.4,.5);back();sideburn();const lp=sph(.2,H,.07,.24,.1,16,12);lp.scale.set(1.45,.5,1.35);lp.rotation.z=-.22;hd.add(lp);for(let i=0;i<6;i++){const x=-.16+i*.075;tuft(x,.22+(x>0?.02:-.01),.2-Math.abs(x)*.2,.07,1.3,.6,1,-.35,-.6);}const part=box(.012,.01,.32,M(shade(HC,.25)),-.11,.305,-.02);part.rotation.z=.28;hd.add(part);}
 else if(st==='buzz'){const c=cap(.32,.52,1.012,M(shade(HC,.08),{roughness:.95,transparent:true,opacity:.92}));back(M(shade(HC,.08),{roughness:.95,transparent:true,opacity:.92}));const line=new THREE.Mesh(new THREE.TorusGeometry(.33,.006,4,40,Math.PI*.9),HD);line.rotation.set(Math.PI/2-.35,0,Math.PI*.55);line.position.set(0,.12,.02);hd.add(line);}
 else if(st==='locken'){for(let i=0;i<22;i++){const t=i/22*Math.PI*2;hd.add(sph(.11,H,Math.cos(t)*.29,.1+(i%3)*.1+Math.sin(i)*.03,Math.sin(t)*.24-.04,8,6));}hd.add(sph(.25,H,0,.22,-.04,12,10));}
 else if(st==='bun'){cap(.3,.55);back();sideburn();for(let i=0;i<8;i++){const a=-1.2+i*.34;tuft(Math.sin(a)*.27,.17+Math.cos(a)*.05,Math.cos(a)*.18,.06,1.4,.45,1.2,-.9,a*.6);}const bn=sph(.13,H,0,.3,-.2,16,12);bn.scale.set(1,.9,1);hd.add(bn);const tie=new THREE.Mesh(new THREE.TorusGeometry(.07,.018,6,16),M('#222'));tie.position.set(0,.24,-.15);tie.rotation.x=-.9;hd.add(tie);}
 else if(st==='iro'){const sides=M(shade(HC,.2),{roughness:.95,transparent:true,opacity:.75});cap(.3,.5,1.01,sides);for(let i=0;i<7;i++){const z=.24-i*.085;const y=.31-Math.abs(i-2.5)*.012-i*.012;const sp=new THREE.Mesh(new THREE.ConeGeometry(.055,.2-Math.abs(i-2)*.012,8),H);sp.position.set(0,y+.08,z);sp.rotation.x=-.35-i*.12;hd.add(sp);}}
 else if(st==='lang'){cap(.36,.56);back();const fl=new THREE.Mesh(new THREE.CylinderGeometry(.3,.36,.5,24,1,true,Math.PI*.3,Math.PI*1.4),H);fl.material.side=THREE.DoubleSide;fl.position.set(0,-.18,-.03);hd.add(fl);for(const s of [-1,1]){const strand=sph(.11,H,s*.29,-.12,.08,12,10);strand.scale.set(.6,2.2,.8);hd.add(strand);}for(let i=0;i<6;i++){const x=-.18+i*.072;tuft(x,.2,.22-Math.abs(x)*.25,.07,1.2,.65,1,-.5,(i-2.5)*.15);}}
 if(L.beard){const B=M(HC,{roughness:.9});if(L.beard===1){const b=new THREE.Mesh(new THREE.SphereGeometry(.335,20,12,Math.PI*.1,Math.PI*.8,Math.PI*.55,Math.PI*.4),M(HC,{transparent:true,opacity:.35}));hd.add(b);}else if(L.beard===2){const b=new THREE.Mesh(new THREE.SphereGeometry(.338,20,12,Math.PI*.08,Math.PI*.84,Math.PI*.62,Math.PI*.36),B);hd.add(b);hd.add(box(.16,.035,.04,B,0,-.075,.322));}else{hd.add(box(.18,.04,.04,B,0,-.07,.32));}}
 if(L.band){const b=new THREE.Mesh(new THREE.TorusGeometry(.335,.035,6,24),M('#e5484d'));b.rotation.x=Math.PI/2-.2;b.position.y=.14;hd.add(b);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.userData.head=hd;return g;}

// ---------- Basis ----------
function disposeScene(sc){if(!sc)return;sc.traverse(o=>{if(o.userData&&o.userData.cached)return;if(o.geometry)o.geometry.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms){if(m.userData&&m.userData.cached)continue;if(m.map)m.map.dispose();if(m.emissiveMap)m.emissiveMap.dispose();m.dispose();}});}
function ensureRenderer(){if(renderer)return renderer;renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();try{renderer.setAnimationLoop(null);}catch(x){}renderer=null;S=null;for(const k in matCache)delete matCache[k];setTimeout(()=>window.dispatchEvent(new Event('k3lost')),300);},false);renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:none;border-radius:inherit';
 let down=null;const cv=renderer.domElement;cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});cv.addEventListener('pointerup',e=>{if(!down||!S)return;const d=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(d>8)return;const r=cv.getBoundingClientRect();const p=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);const rc=new THREE.Raycaster();rc.setFromCamera(p,S.camera);const hit=rc.intersectObjects(S.scene.children,true).find(h=>{let o=h.object;while(o){if(o.userData.pick)return true;o=o.parent;}return false;});if(hit){let o=hit.object;while(o&&!o.userData.pick)o=o.parent;S.spec.onPick&&S.spec.onPick(o.userData.pick);}});
 renderer.setAnimationLoop(()=>{if(!S||!S.el||!S.clock||!S.camera||!S.el.isConnected)return;const t=S.clock.getElapsedTime();S.anim.forEach(f=>f(t));S.controls&&S.controls.update();const W=S.el.clientWidth,Hh=S.el.clientHeight;if(W&&Hh&&(W!==S._w||Hh!==S._h)){S._w=W;S._h=Hh;fit();}renderer.render(S.scene,S.camera);const v=new THREE.Vector3();for(const T of S.tags){v.copy(T.p).project(S.camera);T.d.style.left=((v.x+1)/2*W)+'px';T.d.style.top=((1-v.y)/2*Hh)+'px';T.d.style.display=v.z<1?'':'none';}});
 return renderer;}
function setup(dark,W,zoom){const scene=new THREE.Scene();const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);camera.position.set(20,18,20);camera.lookAt(0,0,0);camera.zoom=zoom||1;camera.userData.W=W;
 scene.add(new THREE.HemisphereLight(dark?'#b8ccff':'#e8f4ff',dark?'#2b3a2b':'#5a7a3a',dark?1.3:1.25));const sun=new THREE.DirectionalLight(dark?'#cfe0ff':'#fff2dc',dark?1.4:2.4);sun.position.set(12,20,6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const sc=sun.shadow.camera;sc.left=-14;sc.right=14;sc.top=14;sc.bottom=-14;sc.near=1;sc.far=60;sun.shadow.bias=-.0004;sun.shadow.radius=4;scene.add(sun);
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minPolarAngle=.55;controls.maxPolarAngle=1.15;controls.minZoom=(zoom||1)*.7;controls.maxZoom=(zoom||1)*2.4;controls.autoRotateSpeed=.35;
 return {scene,camera,controls,anim:[],tags:[],clock:new THREE.Clock()};}
function fit(){if(!S)return;const W=S.el.clientWidth||300,H=S.el.clientHeight||300;renderer.setSize(W,H,false);const a=W/H,ww=S.camera.userData.W;let v=a<1?ww/a*0.62:ww*0.62*Math.max(1,1.3/a);if(S.fitWH)v=Math.max(S.fitWH[0]/(2*a),S.fitWH[1]/2);S.camera.left=-v*a;S.camera.right=v*a;S.camera.top=v;S.camera.bottom=-v;S.camera.updateProjectionMatrix();}
function tag(html,pos,cls){const d=document.createElement('div');d.className='k3tag'+(cls?' '+cls:'');d.innerHTML=html;S.tagBox.appendChild(d);S.tags.push({d,p:new THREE.Vector3(...pos)});return d;}

// ---------- Szene: Vereinsgelände ----------
async function sceneClub(D){const st=Math.max(1,Math.min(5,D.up.stadium||1)),tr=D.up.training||1,yo=D.up.youth||1,an=D.up.analysis||1,sc=D.up.scouting||1;const col=D.color||'#1f7a4f';const B=D.builds||{};
 await Promise.all(['building-small-a','building-small-b','building-small-c','building-small-d','building-garage','pavement-fountain','grass-trees','grass-trees-tall','road-straight-lightposts'].map(load));
 Object.assign(S,setup(false,15,1.55));const g=new THREE.Group();S.scene.add(g);g.add(island(22,22));
 const sd=new THREE.Group();sd.position.set(1.2,0,-1);sd.userData.pick='stadium';g.add(sd);
 const pit=new THREE.Mesh(new THREE.PlaneGeometry(9,6),new THREE.MeshStandardMaterial({map:pitchTex(9,6),roughness:.9}));pit.rotation.x=-Math.PI/2;pit.position.y=.06;pit.receiveShadow=true;sd.add(pit);sd.add(box(10.6,.06,7.6,'#c46a3a',0,0,0));
 const rows=[0,2,3,3,5,6][st];const s1=stand(9,rows,col,st>=4);s1.position.set(0,0,-3.3);sd.add(s1);
 if(st>=2){const s2=stand(9,st>=5?5:3,col,st>=5);s2.position.set(0,0,3.3);s2.rotation.y=Math.PI;sd.add(s2);}else{sd.add(box(9,.3,.08,'#ffffff',0,.15,3.4));}
 if(st>=3){for(const [x,r] of [[-4.8,Math.PI/2],[4.8,-Math.PI/2]]){const s=stand(6,st>=5?4:3,shade(col,.06),false);s.position.set(x,0,0);s.rotation.y=r;sd.add(s);}for(const [x,z] of [[-5.6,-4],[5.6,-4],[-5.6,4],[5.6,4]])sd.add(flood(x,z));}
 else{for(const x of [-5,5])sd.add(box(.08,.3,6.8,'#ffffff',x,.15,0));}
 sd.add(goal(-4.3,0,0,.9));sd.add(goal(4.3,0,Math.PI,.9));if(D.ads&&D.ads.length)sd.add(adBoards(D.ads,9.3,6.1,.22));
 if(st>=4){const sb=new THREE.Group();sb.add(cyl(.06,.06,1.6,'#555',-.6,.8,0,6));sb.add(cyl(.06,.06,1.6,'#555',.6,.8,0,6));const tx=canvasTex(256,96,(x)=>{x.fillStyle='#111';x.fillRect(0,0,256,96);x.fillStyle='#ffd84a';x.font='bold 54px monospace';x.textAlign='center';x.fillText((D.short||'KC').slice(0,3),128,68);});sb.add(box(1.6,.65,.1,new THREE.MeshStandardMaterial({map:tx,emissive:'#ffffff',emissiveMap:tx,emissiveIntensity:.6}),0,1.8,0));sb.position.set(0,0,4.9+(st>=5?1.2:0));sb.rotation.y=Math.PI;sd.add(sb);}
 // Fans
 const nF=[0,50,110,190,260,340][st];const fanG=new THREE.SphereGeometry(.09,6,4);const fanM=[M('#ffffff'),M(col),M('#ffd84a'),M('#f2c9a5')];const FS=new THREE.Group();g.add(FS);
 for(let i=0;i<nF;i++){const side=st<2?0:st<3?i%2:i%4;const maxR=side===0?rows:side===1?(st>=5?5:3):(st>=5?4:3);const row=Math.floor(Math.random()*maxR),t=Math.random()-.5;let x,z,y=.42+row*.32;
   if(side===0){x=t*8.6;z=-3.3-row*.42;}else if(side===1){x=t*8.6;z=3.3+row*.42;}else if(side===2){x=-4.8-row*.42;z=t*5.6;}else{x=4.8+row*.42;z=t*5.6;}
   const f=new THREE.Mesh(fanG,fanM[i%4]);f.position.set(x+1.2,y,z-1);const ph=Math.random()*6;FS.add(f);S.anim.push(tt=>{f.position.y=y+Math.max(0,Math.sin(tt*4+ph))*.06;});}
 // Trainingsplätze
 const nT=Math.min(3,tr);const TG=new THREE.Group();TG.userData.pick='training';g.add(TG);
 for(let i=0;i<Math.max(1,nT);i++){const tp=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.8),new THREE.MeshStandardMaterial({map:pitchTex(4.4,2.8,6),roughness:.9,transparent:nT===0,opacity:nT===0?.5:1}));tp.rotation.x=-Math.PI/2;tp.position.set(-7.6,.03,7.6-i*3.3);tp.receiveShadow=true;TG.add(tp);TG.add(goal(-9.6,7.6-i*3.3,0,.5));TG.add(goal(-5.6,7.6-i*3.3,Math.PI,.5));}
 for(let i=0;i<5;i++)TG.add(cyl(.06,.12,.22,'#ff7a1a',-8.4+i*.4,.11,6.6,8));
 if(tr>=4){const h=await model('building-small-d',-7.8,-1.6,1.3,Math.PI/2);TG.add(h);}
 // NLZ, Analyse, Scouting, Fanshop
 const add=async(k,m,x,z,s,ry,lv)=>{const o=await model(m,x,z,s,ry);const grp=new THREE.Group();grp.add(o);grp.userData.pick=k;g.add(grp);if(B[k]){const c=crane();c.position.set(x+1.1,0,z-1.1);c.scale.setScalar(.6);g.add(c);}return grp;};
 await add('youth','building-small-a',2.6,8.2,1.0+yo*.14,-Math.PI/2);
 await add('analysis','building-small-c',6.8,7.4,.9+an*.16,-Math.PI/2);
 await add('scouting','building-garage',8.4,-6.8,1.1+sc*.14,Math.PI);
 const shop=new THREE.Group();shop.userData.pick='merch';shop.position.set(-2.2,0,8.4);g.add(shop);const nm=D.merch||0;
 shop.add(box(1.6+nm*.08,1.0,1.2,'#f2efe6',0,.5,0));shop.add(box(1.8+nm*.08,.12,1.5,col,0,1.06,.1));for(let i=0;i<5;i++)shop.add(box(.32,.04,.3,i%2?col:'#ffffff',-.65+i*.33,.96,.75).rotateX(.3));shop.add(box(.9,.5,.05,'#7fc4ff',0,.55,.61));
 g.add(await model('pavement-fountain',-.4,6.6,1.4));
 for(const [x,z,s] of [[-10,-9.2,1.6],[-9.6,-6.2,1.5],[-1,-9.6,1.5],[3.6,-9.6,1.6],[7,-9.6,1.4],[10,3,1.5],[10,6,1.6],[-10,10,1.4]])g.add(await model(Math.random()>.5?'grass-trees-tall':'grass-trees',x,z,s,Math.random()*6));
 if(B.stadium){const c=crane();c.position.set(6.6,0,-4.5);g.add(c);}
 const lv=(k,l,nm2,pos)=>tag(`<em>Lv ${l}</em>${nm2}${B[k]?' 🏗️':''}${D.can&&D.can[k]?' <i>⬆</i>':''}`.replace(/<\/em>[^<🏗]*/,'</em>'+({stadium:'🏟️',training:'🏋️',youth:'🎓',analysis:'📊',scouting:'🔭',merch:'🛍️'}[k]||'')),pos,D.can&&D.can[k]?'up':'').addEventListener('click',()=>S.spec.onPick&&S.spec.onPick(k));
 lv('stadium',st,'Stadion',[1.2,rows*.32+1.6,-4.6]);lv('training',tr,'Training',[-7.6,1.2,7.6]);lv('youth',yo,'NLZ',[2.6,2.6+yo*.25,8.2]);lv('analysis',an,'Analyse',[6.8,2.4+an*.3,7.4]);lv('scouting',sc,'Scouting',[8.4,1.8,-6.8]);lv('merch',nm,'Fanshop',[-2.2,1.6,8.4]);
 S.controls.autoRotate=true;}

// ---------- Szene: Zuhause ----------
async function sceneHome(D){await Promise.all(['building-small-a','building-small-b','building-small-c','building-garage','pavement-fountain','grass-trees','grass-trees-tall'].map(load));
 Object.assign(S,setup(false,8.5,1.0));const g=new THREE.Group();S.scene.add(g);g.add(island(13,13));const h=D.home||0;
 const B=[['building-small-c',2.0],['building-small-b',2.0],['building-small-a',2.2],['building-small-a',2.4],['building-small-b',2.8]][Math.min(4,h)];
 const house=await model(B[0],-2.6,-2.6,B[1],0);const hg=new THREE.Group();hg.add(house);hg.userData.pick='home';g.add(hg);
 if(h>=3){g.add(box(5.5,.04,3,'#5fb040',-1,.01,3.2));g.add(await model('pavement-fountain',-3.6,3.6,1.3));for(let i=0;i<6;i++)g.add(box(.08,.35,.08,'#f2efe6',-4.6+i*.9,.17,5.4));}
 if(h>=4){const pool=box(2.6,.1,1.6,'#4fc3f7',3.4,.02,3.6);pool.material=M('#4fc3f7',{roughness:.05,metalness:.1,transparent:true,opacity:.9});g.add(box(2.9,.08,1.9,'#e8e2d0',3.4,0,3.6));g.add(pool);}
 if(D.car>=1){const gar=await model('building-garage',3.2,-3.0,1.6,0);g.add(gar);}
 g.add(box(3.4,.03,2.2,'#d8c9a3',2.6,.0,0.4));
 for(const [x,z,s] of [[-5.4,4.8,1.5],[-5.5,1.4,1.3],[5.2,-5.2,1.5],[5.4,5.4,1.4]])g.add(await model(Math.random()>.5?'grass-trees-tall':'grass-trees',x,z,s,Math.random()*6));
 const cg=new THREE.Group();cg.add(car(D.car||0,D.tune,D.club));cg.position.set(2.8,0,.6);cg.rotation.y=-.5;cg.scale.setScalar(1.25);cg.userData.pick='car';g.add(cg);
 const fg=new THREE.Group();fg.add(figure(D.look||{}));fg.position.set(-.4,0,2.0);fg.scale.setScalar(1.45);fg.userData.pick='look';g.add(fg);
 S.anim.push(t=>{fg.rotation.y=Math.sin(t*.6)*.45+.25;const hd=fg.children[0].userData.head;if(hd)hd.rotation.y=Math.sin(t*1.3)*.15;});
 S.controls.target.set(0,.8,0);S.controls.autoRotate=false;
 tag('🏠',[-2.6,3.4,-2.6]).addEventListener('click',()=>S.spec.onPick&&S.spec.onPick('home'));tag('🚗',[2.8,1.6,.6]).addEventListener('click',()=>S.spec.onPick&&S.spec.onPick('car'));tag('👕',[-.4,3.4,2.0]).addEventListener('click',()=>S.spec.onPick&&S.spec.onPick('look'));}

// ---------- Szene: Figur allein (Aussehen) ----------
async function sceneLook(D){Object.assign(S,setup(false,2.2,1.0));const g=new THREE.Group();S.scene.add(g);const base=cyl(1.1,1.2,.25,'#5a3fd6',0,-.13,0,32);g.add(base);g.add(cyl(1.0,1.0,.02,'#8b6cff',0,.0,0,32));
 const fg=figure(D.look||{});g.add(fg);S.camera.position.set(0,6,20);S.camera.lookAt(0,1.1,0);S.controls.target.set(0,1.1,0);S.controls.minPolarAngle=1.2;S.controls.maxPolarAngle=1.5;S.controls.autoRotate=true;S.controls.autoRotateSpeed=1.2;}

// ---------- Szene: Spielszene ----------
async function sceneMatch(D){Object.assign(S,setup(true,9.5,1.3));const g=new THREE.Group();S.scene.add(g);
 const base=rbox(16,.4,11,.8,'#2a3a2a');base.position.y=-.45;g.add(base);const pit=new THREE.Mesh(new THREE.PlaneGeometry(14,9),new THREE.MeshStandardMaterial({map:pitchTex(14,9,14),roughness:.85}));pit.rotation.x=-Math.PI/2;pit.position.y=.06;pit.receiveShadow=true;g.add(pit);
 g.add(goal(-6.6,0,0,1.2));g.add(goal(6.6,0,Math.PI,1.2));if(D.ads&&D.ads.length)g.add(adBoards(D.ads,14.6,9.6,.32));for(const [x,z] of [[-8,-5.6],[8,-5.6],[-8,5.6],[8,5.6]])g.add(flood(x,z));
 const my=D.my||'#3fd0a0',op=D.op||'#e5484d';const att=D.k!=='def';const bx=att?2.2:-2.2;
 const mk=(col,x,z,me,face)=>{const L=Object.assign({},D.look||{},me?{}:{hairStyle:['kurz','buzz','locken','scheitel'][Math.floor(Math.random()*4)],hair:['#3a2618','#1a1a1a','#c99a5b','#6b3b1c'][Math.floor(Math.random()*4)],skin:['#f1c9a5','#e8b48c','#c68a5e','#8d5a3b'][Math.floor(Math.random()*4)],beard:0,band:0,tats:{}},{top:{type:3,col,pat:col===my?D.myPat:D.opPat,c2:col===my?D.my2:D.op2},bot:{type:4,col:col===my?(D.myBot||'#ffffff'):(D.opBot||'#1d2a44')},shoe:{type:0,col:'#111'},club:col,mus:me?(D.look||{}).mus||1:1});
   const p=new THREE.Group();const f=figure(L);f.scale.setScalar(D.fs||.55);p.add(f);if(me){const r=new THREE.Mesh(new THREE.RingGeometry(.4,.52,24),new THREE.MeshBasicMaterial({color:'#ffc93c'}));r.rotation.x=-Math.PI/2;r.position.y=.08;p.add(r);}p.position.set(x,.06,z);p.rotation.y=face;const ph=Math.random()*6;S.anim.push(t=>{f.position.y=Math.abs(Math.sin(t*3+ph))*.04;});return p;};
 const rnd=(a)=>a+(Math.random()-.5)*1.2;const myX=att?bx-.5:bx+.5;
 g.add(mk(my,myX,0,!D.noMe,att?Math.PI/2:-Math.PI/2));
 const mates=[[-6,0],[-4,-2.4],[-4,2.4],[-1.5,-1.6],[-1.5,1.8],[1,-2.8],[1,2.6]].map(([x,z])=>[x+(att?1.5:0),z]);mates.forEach(([x,z])=>g.add(mk(my,rnd(x),rnd(z),false,Math.PI/2)));
 const opp=[[6,0],[4,-1.8],[4,2],[2.4,-2.6],[2.6,1.2],[.6,1.8],[0,-1]].map(([x,z])=>[x-(att?0:1.5),z]);opp.forEach(([x,z])=>g.add(mk(op,rnd(x),rnd(z),false,-Math.PI/2)));
 const ball=sph(.15,M('#ffffff',{roughness:.3}),myX+(att?.45:-.45),.2,.1);g.add(ball);S.ball=ball;S.anim.push(t=>{if(!S.ballFly)ball.position.y=.2+Math.abs(Math.sin(t*3))*.3;});
 S.camera.position.set(0,16,15);S.camera.lookAt(0,0,0);S.controls.autoRotate=false;S.controls.minPolarAngle=.7;}

async function sceneCar(D){Object.assign(S,setup(false,3.0,1.0));const g=new THREE.Group();S.scene.add(g);g.add(cyl(2.1,2.2,.22,'#5a3fd6',0,-.12,0,40));g.add(cyl(1.95,1.95,.02,'#8b6cff',0,.0,0,40));
 const c=car(D.car||0,D.tune,D.club);c.scale.setScalar(D.car?1.4:1.8);g.add(c);S.camera.position.set(14,9,16);S.camera.lookAt(0,.4,0);S.controls.target.set(0,.4,0);S.controls.autoRotate=true;S.controls.autoRotateSpeed=1.0;}

// ---------- Szene: Vereinsbüro ----------
async function sceneOffice(D){Object.assign(S,setup(false,10.5,1.0));const g=new THREE.Group();S.scene.add(g);const col=D.color||'#1f7a4f';const K=D.kit||{c1:col,c2:'#fff',pat:'uni'};const L=D.L||{};
 const pk=(o,k)=>{o.userData.pick=k;return o;};const grp=(k,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);if(k)o.userData.pick=k;g.add(o);return o;};
 const tex=(w,h,f)=>canvasTex(w,h,f);const panel=(w,h,t,x,y,z,ry,emis)=>{const m=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:emis?'#ffffff':'#000000',emissiveMap:emis?t:null,emissiveIntensity:emis?.5:0});const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);p.position.set(x,y,z);p.rotation.y=ry||0;return p;};
 // Boden
 const floorT=tex(256,256,(x,W,H)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#a8743f':'#b9824a';x.fillRect(0,i*32,W,32);x.fillStyle='rgba(0,0,0,.15)';x.fillRect(0,i*32+31,W,1);x.fillRect(((i*97)%200)+20,i*32,2,32);}});
 const fl=new THREE.Mesh(new THREE.BoxGeometry(10,.3,10),new THREE.MeshStandardMaterial({map:floorT,roughness:.8}));fl.position.y=-.15;fl.receiveShadow=true;g.add(fl);
 const rug=box(4.6,.03,3.2,M(col,{roughness:.9}),.4,.02,1.0);rug.castShadow=false;g.add(rug);g.add(box(4.0,.035,2.6,M(shade(col,.12),{roughness:.9}),.4,.025,1.0));
 // Wände (Fenster-Loch links)
 const WM=M('#6f5fb0',{roughness:.9}),WT=M('#5a4b98',{roughness:.9}),SK=M('#e6dcc8');
 const wl=(w,h,d,x,y,z,c)=>{const b=box(w,h,d,c||WM,x,y,z);b.castShadow=false;g.add(b);return b;};
 // linke Wand in Teilen: Fenster z -1.6..1.6, y 1.5..4
 wl(.3,5,3.4,-5.15,2.5,-3.3);wl(.3,5,3.4,-5.15,2.5,3.3);wl(.3,1.5,3.2,-5.15,.75,0);wl(.3,1.0,3.2,-5.15,4.5,0);
 wl(10.3,5,.3,0,2.5,-5.15);wl(.32,.35,10,-4.99,.17,0,SK);wl(10,.35,.32,0,.17,-4.99,SK);
 // Fensterrahmen
 const wf=grp('gel',-5.0,0,0);const FR=M('#ffffff',{roughness:.5});wf.add(box(.2,.14,3.4,FR,0,1.45,0));wf.add(box(.2,.14,3.4,FR,0,4.05,0));wf.add(box(.2,2.7,.14,FR,0,2.75,-1.65));wf.add(box(.2,2.7,.14,FR,0,2.75,1.65));wf.add(box(.12,2.6,.08,FR,0,2.75,0));wf.add(box(.5,.08,3.5,FR,.2,1.42,0));
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.5),new THREE.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.18,roughness:.1}));gl.position.set(-.02,2.75,0);gl.rotation.y=Math.PI/2;wf.add(gl);
 // Aussicht: Himmel, Rasen, Stadion
 const out=grp('gel',0,0,0); const gr=box(3.9,.1,5,M('#6cc04a'),-7.2,-.05,-2.5);gr.castShadow=false;out.add(gr);
 const sd=new THREE.Group();sd.position.set(-7.2,0,-2.4);sd.rotation.y=Math.PI/2;out.add(sd);const pit=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2.2),new THREE.MeshStandardMaterial({map:pitchTex(9,6),roughness:.9}));pit.rotation.x=-Math.PI/2;pit.position.y=.06;sd.add(pit);
 const st1=stand(3.4,2,col,false);st1.scale.setScalar(.5);st1.position.set(0,0,-1.4);sd.add(st1);const st2=stand(3.4,2,col,false);st2.scale.setScalar(.5);st2.position.set(0,0,1.4);st2.rotation.y=Math.PI;sd.add(st2);
 for(const [x,z] of [[-5.8,-.5],[-5.8,-4.4]])out.add(tree(x,z,.7));
 // Schrank mit Pokalen (hinten links)
 const cab=grp('chron',-2.9,0,-4.55);const WD=M('#6b4628',{roughness:.7});cab.add(box(2.4,3.6,.1,WD,0,1.8,-.3));cab.add(box(.12,3.6,.7,WD,-1.14,1.8,0));cab.add(box(.12,3.6,.7,WD,1.14,1.8,0));cab.add(box(2.4,.14,.7,WD,0,3.53,0));cab.add(box(2.4,.3,.7,WD,0,.15,0));cab.add(box(2.2,3.3,.04,M('#4a3020'),0,1.85,-.24));for(const y of [1.0,1.95,2.9])cab.add(box(2.2,.07,.6,WD,0,y,.05));
 const n=Math.max(1,Math.min(9,D.troph||0));const GOLD=M('#ffc93c',{metalness:.6,roughness:.3});for(let i=0;i<9;i++){const sh=Math.floor(i/3),x=-.7+(i%3)*.7,y=1.04+sh*.95;if(i<n&&(D.troph||0)>0){const cup=new THREE.Group();cup.add(cyl(.12,.16,.08,GOLD,0,.04,0));cup.add(cyl(.04,.04,.18,GOLD,0,.17,0));cup.add(cyl(.2,.08,.28,GOLD,0,.4,0));cup.position.set(x,y,.1);cab.add(cup);}else if(i===n&&i<9){cab.add(box(.3,.4,.1,M(['#c0392b','#2e86de','#27ae60'][i%3]),x,y+.2,.05));}}
 const gls=new THREE.Mesh(new THREE.PlaneGeometry(2.3,3.4),new THREE.MeshStandardMaterial({color:'#dff2ff',transparent:true,opacity:.14,roughness:.05}));gls.position.set(0,1.85,.36);cab.add(gls);
 // Wappen + Trikot + TV an der Rückwand
 const crestT=tex(128,150,(x,W,H)=>{x.clearRect(0,0,W,H);x.beginPath();x.moveTo(6,6);x.lineTo(W-6,6);x.lineTo(W-6,80);x.quadraticCurveTo(W-6,130,W/2,H-6);x.quadraticCurveTo(6,130,6,80);x.closePath();x.fillStyle=col;x.fill();x.lineWidth=8;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='bold 40px sans-serif';x.textAlign='center';x.fillText(D.short||'KC',W/2,85);});
 const cr=grp('logo',.2,0,-4.98);const cm=new THREE.MeshStandardMaterial({map:crestT,transparent:true,roughness:.5});const cp=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.3),cm);cp.position.set(0,3.7,0);cr.add(cp);
 const kitT=tex(160,180,(x,W,H)=>{x.fillStyle='#f6f1e4';x.fillRect(0,0,W,H);x.strokeStyle='#5e3e24';x.lineWidth=14;x.strokeRect(0,0,W,H);x.beginPath();x.moveTo(40,40);x.lineTo(62,28);x.quadraticCurveTo(80,44,98,28);x.lineTo(120,40);x.lineTo(140,70);x.lineTo(120,80);x.lineTo(116,70);x.lineTo(116,155);x.lineTo(44,155);x.lineTo(44,70);x.lineTo(40,80);x.lineTo(20,70);x.closePath();x.fillStyle=K.c1;x.fill();x.save();x.clip();x.fillStyle=K.c2;if(K.pat==='streifen')for(let i=0;i<5;i++)x.fillRect(48+i*16,20,8,140);else if(K.pat==='ringel')for(let i=0;i<5;i++)x.fillRect(0,50+i*22,W,10);else if(K.pat==='halb')x.fillRect(80,0,80,H);else if(K.pat==='brust')x.fillRect(0,70,W,22);x.restore();x.lineWidth=4;x.strokeStyle='#120d24';x.stroke();x.fillStyle=K.c2===K.c1?'#fff':K.c2;x.font='bold 44px sans-serif';x.textAlign='center';x.fillText('10',80,126);});
 const kt=grp('kit',1.9,0,-4.98);kt.add(panel(1.2,1.35,kitT,0,3.5,0));
 const tvT=tex(256,150,(x,W,H)=>{const gd=x.createLinearGradient(0,0,0,H);gd.addColorStop(0,'#2346c8');gd.addColorStop(1,'#14256e');x.fillStyle=gd;x.fillRect(0,0,W,H);x.fillStyle='#e5484d';x.fillRect(0,H-36,W,36);x.fillStyle='#fff';x.font='bold 26px sans-serif';x.fillText('NEWS',12,H-10);x.font='bold 30px sans-serif';x.fillText('⚽ '+(D.short||'KC'),20,60);x.fillStyle='#ffd84a';x.fillRect(20,80,150,10);});
 const tv=grp('news',3.7,0,-4.95);tv.add(box(2.1,1.3,.12,M('#111'),0,2.85,0));tv.add(panel(1.95,1.15,tvT,0,2.85,.07,0,true));
 // Tresor unter TV
 const sf=grp('sal',3.7,0,-4.4);sf.add(box(1.2,1.3,.9,M('#7a8290',{metalness:.4,roughness:.4}),0,.65,0));sf.add(box(1.0,1.1,.04,M('#8f97a5',{metalness:.4,roughness:.4}),0,.65,.46));const dial=cyl(.2,.2,.08,M('#c7ccd4',{metalness:.6,roughness:.3}),0,.7,.5);dial.rotation.x=Math.PI/2;sf.add(dial);sf.add(box(.06,.3,.06,M('#333'),.32,.7,.5));
 // Kalender + Tür linke Wand
 const calT=tex(128,140,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.fillStyle='#e5484d';x.fillRect(0,0,W,36);x.fillStyle='#fff';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('SPIELTAG',W/2,26);x.fillStyle='#1b1430';x.font='bold 72px sans-serif';x.fillText(String(D.md||1),W/2,112);});
 const ca=grp('cal',-4.98,0,-3.2);ca.add(panel(.9,1.0,calT,0,3.2,0,Math.PI/2));
 const door=grp('staff',-4.95,0,3.4);door.add(box(.12,3.3,1.7,M('#8a5a2b',{roughness:.6}),0,1.65,0));door.add(box(.14,3.45,1.86,M('#ffffff'),-.03,1.72,0));door.children[1].position.x=-.05;door.add(sph(.08,M('#ffc93c',{metalness:.6}),.1,1.6,-.6));
 const signT=tex(128,48,(x,W,H)=>{x.fillStyle='#1b1430';x.fillRect(0,0,W,H);x.fillStyle='#fff';x.font='bold 26px sans-serif';x.textAlign='center';x.fillText('TEAM',W/2,33);});door.add(panel(.8,.3,signT,.08,2.7,0,Math.PI/2));
 // Schreibtisch
 const DK=M('#8a5a2b',{roughness:.6});const desk=grp(null,.4,0,.6);desk.add(box(4.2,.16,2.0,DK,0,1.25,0));for(const [x,z] of [[-1.9,-.8],[1.9,-.8],[-1.9,.8],[1.9,.8]])desk.add(box(.16,1.2,.16,M('#6b431f'),x,.6,z));desk.add(box(1.2,1.0,1.6,M('#7a4e24'),1.3,.6,0));
 // Stuhl hinter dem Tisch
 const ch=grp(null,.2,0,-1.0);ch.add(box(1,.15,1,M('#2b2d31'),0,.85,0));ch.add(box(1,1.2,.15,M('#2b2d31'),0,1.5,-.45));ch.add(cyl(.06,.06,.8,M('#555'),0,.45,0));ch.add(cyl(.45,.45,.06,M('#444'),0,.05,0));
 // Laptop (Finanzen)
 const lp=grp('fin',-.9,1.33,.5);lp.add(box(1.1,.06,.75,M('#c7ccd4',{metalness:.5,roughness:.3}),0,.03,0));const finT=tex(160,100,(x,W,H)=>{x.fillStyle='#163a2c';x.fillRect(0,0,W,H);x.strokeStyle='#3fe0a0';x.lineWidth=6;x.beginPath();x.moveTo(10,80);x.lineTo(50,60);x.lineTo(80,70);x.lineTo(120,30);x.lineTo(150,20);x.stroke();x.fillStyle='#fff';x.font='bold 18px sans-serif';x.fillText('€',12,24);});
 const scr=new THREE.Group();scr.position.set(0,.05,-.36);scr.rotation.x=-.25;scr.add(box(1.1,.75,.05,M('#c7ccd4',{metalness:.5,roughness:.3}),0,.38,0));scr.add(panel(1.0,.65,finT,0,.38,.03,0,true));lp.add(scr);
 // Sponsoren-Unterlagen + Telefon
 const sp=grp('spon',.6,1.33,.75);const pap=(c,dx,dz,r,h)=>{const b=box(.75,.03,1.0,M(c),dx,h,dz);b.rotation.y=r;sp.add(b);};pap('#ffffff',0,0,.1,.02);pap('#f6f1e4',.04,.02,-.08,.05);pap('#ffffff',-.03,0,.2,.08);const folder=box(.8,.05,1.05,M('#ffc93c'),0,.12,0);folder.rotation.y=-.05;sp.add(folder);
 const spT=tex(128,128,(x,W,H)=>{x.fillStyle='#ffc93c';x.fillRect(0,0,W,H);x.fillStyle='#1b1430';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('SPONSOR',W/2,50);x.font='44px sans-serif';x.fillText(D.spLogo||'🤝',W/2,104);});const fp=new THREE.Mesh(new THREE.PlaneGeometry(.78,1.0),new THREE.MeshStandardMaterial({map:spT,roughness:.7}));fp.rotation.x=-Math.PI/2;fp.rotation.z=.05;fp.position.y=.151;sp.add(fp);
 const ph=grp('spon',1.7,1.33,.2);ph.add(box(.5,.12,.4,M('#1b1430'),0,.06,0));const hs=box(.6,.1,.14,M('#1b1430'),0,.18,0);ph.add(hs);
 // Klemmbrett Vorstand
 const cl=grp('ziel',1.75,1.33,1.05);const clb=box(.6,.04,.8,M('#c9a24a'),0,.02,0);clb.rotation.y=-.3;cl.add(clb);const clp=box(.5,.02,.6,M('#ffffff'),0,.05,.03);clp.rotation.y=-.3;cl.add(clp);const clc=box(.24,.06,.1,M('#555'),0,.07,-.33);clc.rotation.y=-.3;cl.add(clc);
 // Stadionmodell auf Sockel (Stadion)
 const sm=grp('stad',-3.4,0,-1.6);sm.add(cyl(.55,.65,1.1,M('#f2efe6'),0,.55,0));const mb=new THREE.Group();mb.position.y=1.12;mb.add(cyl(.62,.62,.08,M(col),0,0,0));mb.add(cyl(.42,.42,.1,M('#3fae3c'),0,.03,0));for(let i=0;i<10;i++){const a=i/10*Math.PI*2;mb.add(box(.2,.18,.08,M(shade(col,.1)),Math.cos(a)*.55,.12,Math.sin(a)*.55).rotateY(-a+Math.PI/2));}sm.add(mb);S.anim.push(t=>{mb.rotation.y=t*.4;});
 // Koffer (Trainingslager)
 const kf=grp('camp',-3.8,0,1.6);kf.add(box(1.0,.75,.4,M('#ff7a1a'),0,.38,0));kf.add(box(1.02,.08,.42,M('#c95a10'),0,.4,0));kf.add(box(.4,.08,.08,M('#333'),0,.82,0));kf.add(box(.06,.12,.06,M('#333'),-.17,.77,0));kf.add(box(.06,.12,.06,M('#333'),.17,.77,0));kf.rotation.y=.4;
 // Roll-up (Banden)
 const ru=grp('band',4.1,0,.8);ru.add(box(1.3,.1,.3,M('#444'),0,.05,0));const ruT=tex(128,256,(x,W,H)=>{x.fillStyle='#f2efe6';x.fillRect(0,0,W,H);x.fillStyle=D.bc1||'#5a3fd6';x.fillRect(0,0,W,70);x.fillStyle='#fff';x.font='54px sans-serif';x.textAlign='center';x.fillText(D.bLogo||'📣',W/2,54);x.fillStyle='#1b1430';x.font='bold 22px sans-serif';const t=String(D.bName||'WERBUNG').toUpperCase().split(' ');t.slice(0,3).forEach((w,i)=>x.fillText(w.slice(0,9),W/2,120+i*34));});ru.add(panel(1.2,2.6,ruT,0,1.4,0,.5));ru.children[0].rotation.y=.5;
 // Pflanze
 const pl=grp(null,4.2,0,-2.6);pl.add(cyl(.32,.25,.6,M('#c95a10'),0,.3,0));for(let i=0;i<5;i++){pl.add(sph(.32,M('#3e9b45'),Math.cos(i*1.3)*.22,.9+(i%2)*.25,Math.sin(i*1.3)*.22));}
 // Beschriftungen
 const P={gel:[-5,1.1,0],chron:[-2.9,4.0,-4.5],logo:[.2,4.55,-4.9],kit:[1.9,2.65,-4.9],news:[3.7,3.75,-4.9],sal:[3.7,.2,-3.9],cal:[-4.9,4.05,-3.2],staff:[-4.9,3.75,3.4],fin:[-.9,2.35,.3],spon:[.75,1.55,.9],ziel:[1.9,1.45,1.7],stad:[-3.4,1.95,-1.6],camp:[-3.8,.95,1.9],band:[4.1,3.05,.8]};
 for(const k in P)if(L[k])tag(L[k],P[k],'k3ic').addEventListener('click',()=>S.spec.onPick&&S.spec.onPick(k));
 S.fitWH=[13.8,12.6];S.camera.position.set(17,20,17);S.camera.lookAt(0,1.4,0);S.controls.target.set(0,1.4,0);S.controls.enabled=false;S.controls.autoRotate=false;}
const SCENES={office:sceneOffice,club:sceneClub,home:sceneHome,look:sceneLook,match:sceneMatch,car:sceneCar};
export async function mount(el,spec){ensureRenderer();el.classList.add('k3on');
 if(S&&S.key===spec.key){S.el=el;S.spec=spec;el.innerHTML='';el.appendChild(renderer.domElement);el.appendChild(S.tagBox);fit();return;}
 const myToken=Symbol();mount.tok=myToken;
 const old=S;S={key:spec.key,el,spec,tagBox:document.createElement('div')};S.tagBox.className='k3tags';
 if(old&&old.controls)old.controls.dispose();if(old&&old.scene){disposeScene(old.scene);renderer.renderLists.dispose();}
 try{await SCENES[spec.scene](spec.data||{});}catch(e){console.error('3D',e);}
 if(mount.tok!==myToken)return;S.el=el;el.innerHTML='';el.appendChild(renderer.domElement);el.appendChild(S.tagBox);fit();}
export function shoot(goal){if(!S||!S.ball)return;S.ballFly=true;const b=S.ball;const sx=b.position.x,sz=b.position.z,t0=performance.now();const tx=goal?6.7:(Math.random()>.5?7.2:6.2),tz=goal?(Math.random()-.5)*1.2:2.2;const f=()=>{const k=Math.min(1,(performance.now()-t0)/700);b.position.x=sx+(tx-sx)*k;b.position.z=sz+(tz-sz)*k;b.position.y=.2+Math.sin(k*Math.PI)*1.2;if(k<1)requestAnimationFrame(f);};f();}
export function ok(){return !!renderer;}

export function interact(b){if(S&&S.controls){if(S._ar==null)S._ar=S.controls.autoRotate;S.controls.enabled=b;S.controls.autoRotate=b?S._ar:false;}}
