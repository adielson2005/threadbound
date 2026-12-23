// Hoje só o esqueleto e as animações destes arquivos são usados: a malha vem de bonecos.py, e as
// texturas e malhas antigas foram tiradas dos .glb.
const { chromium } = require('playwright'); const fs=require('fs'), path=require('path');
(async()=>{
 const REPO=path.join(__dirname,'../..'), S=process.argv[2]; // S: pasta com f/node_modules/three
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message)); p.on('console',m=>m.type()==='error'&&console.log('C',m.text()));
 const mime={'.js':'text/javascript','.json':'application/json','.html':'text/html'};
 await p.route('http://x/**',r=>{ const u=decodeURIComponent(new URL(r.request().url()).pathname);
  if(u==='/e.html') return r.fulfill({contentType:'text/html',body:`<script type="importmap">{"imports":{"three":"/vendor/three/build/three.module.js","three/addons/":"/vendor/three/examples/jsm/","three-mesh-bvh":"/vendor/three-mesh-bvh/build/index.module.js","meshoptimizer/simplifier":"/vendor/meshoptimizer/meshopt_simplifier.module.js","meshopt_simplifier":"/vendor/meshoptimizer/meshopt_simplifier.module.js"}}</script>`});
  const f=u.startsWith('/npm/')?path.join(S,'f/node_modules',u.slice(5)):path.join(REPO,u);
  if(!fs.existsSync(f)) return r.fulfill({status:404,body:''});
  r.fulfill({contentType:mime[path.extname(f)]||'application/octet-stream',body:fs.readFileSync(f)}); });
 await p.goto('http://x/e.html');
 for(const q of ['brisa','ravi']){
  const out=await p.evaluate(async q=>{
   const THREE=await import('three'); const {criarBoneca}=await import('/src/boneca.js'); const {MODELO_VILAO}=await import('/src/vilao.js');
   const {GLTFExporter}=await import('/npm/three/examples/jsm/exporters/GLTFExporter.js');
   const R=new THREE.WebGLRenderer(); const nivel={materialSimples:true,nome:'Low',texturaBoneca:{cor:'boneca_nova_cor_1024.jpg'}};
   const B=await criarBoneca(R,nivel,undefined,q==='ravi'?MODELO_VILAO:undefined);
   const clips=Object.entries(B.acoes).map(([n,a])=>{const c=a.getClip().clone(); c.name=n; return c;});
   const info=clips.map(c=>[c.name,+c.duration.toFixed(2),c.tracks.length,c.tracks[0].times.length]);
   const g=B.malha.geometry; const attrs=Object.keys(g.attributes);
   if(q==='brisa'){ const {simplificarIndices}=await import('/src/simplificar.js'); const ix=await simplificarIndices(g,0.46,0.01); const map=new Map(),novo=[]; for(const i of ix){ if(!map.has(i)) map.set(i,map.size); novo.push(map.get(i)); } for(const n of Object.keys(g.attributes)){ const a=g.attributes[n],S=a.itemSize,d=new a.array.constructor(map.size*S); for(const [v,k] of map) for(let s=0;s<S;s++) d[k*S+s]=a.array[v*S+s]; g.setAttribute(n,new THREE.BufferAttribute(d,S,a.normalized)); } g.setIndex(novo); g.boundingSphere=null; }
   // reamostra: 24 quadros/s, sem trilhas de dedos nem de escala
   for(const c of clips){ c.tracks=c.tracks.filter(t=>!/\.scale$/.test(t.name)&&!/(Index|Middle|Ring|Pinky|Thumb)[234]/.test(t.name)&&(!/\.position$/.test(t.name)||/Hips/.test(t.name)));
     const n=Math.max(2,Math.ceil(c.duration*24)+1), T=new Float32Array(n).map((_,i)=>i/(n-1)*c.duration);
     c.tracks=c.tracks.map(t=>{const it=t.createInterpolant(); const v=new Float32Array(n*t.getValueSize()); for(let i=0;i<n;i++) v.set(it.evaluate(T[i]),i*t.getValueSize()); return new t.constructor(t.name,T,v);}); }
   B.malha.material=new THREE.MeshStandardMaterial({color:0xffffff}); 
   B.raiz.name=q; const glb=await new Promise((ok,no)=>new GLTFExporter().parse(B.raiz,ok,no,{binary:true,animations:clips,onlyVisible:false}));
   let s='';const u=new Uint8Array(glb);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));
   return {b64:btoa(s),info,attrs,tris:(g.index?g.index.count:g.attributes.position.count)/3,verts:g.attributes.position.count,vel:B.velocidades,ossos:B.rig.lista.map(o=>o.name),mundoY:new THREE.Box3().setFromObject(B.malha).min.y};
  },q);
  fs.writeFileSync(`${S}/${q==='brisa'?'nara':q}.glb`,Buffer.from(out.b64,'base64')); delete out.b64; console.log(q,fs.statSync(`${S}/${q}.glb`).size,JSON.stringify(out));
 }
 await b.close();
})();
