// An exploded rack of modules. See README for the parts and their functions.
import {readFileSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const kit=join(process.env.ANATOMY_HOME||join(homedir(),'.codex/skills/anatomy'),'kit');
const K=await import(join(kit,'iso-kit.mjs')), A=await import(join(kit,'audit.mjs'));
const dir=fileURLToPath(new URL('.',import.meta.url));
const save=(name,data)=>writeFileSync(join(dir,name),data.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
save('iso.css',readFileSync(join(kit,'iso.css'),'utf8').split('.iso-plate{')[0]);

// All drawers share a camera and the same mounting surface at z = 0.
const tray={x:-105,y:-72,w:210,d:144,r:10};
const P=K.fitProjection(K.boxCorners(tray,-12,22),344,151,{pad:6,azimuth:52,elevation:16});
const top=(x,y,z,s)=>`<g transform="${K.topMatrix([x,y],z,P)}">${s}</g>`;
const face=(y,z,s)=>`<g transform="${K.sideMatrix([0,y],z,P,'left')}">${s}</g>`;
const rect=(x,y,w,h,c='led',r=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
for(const id of ['hardware','kernel','libraries','services','interface','apps']){
 const R=A.recorder(P);
 function box(label,x,y,w,d,z,h,r=2,tone='mid',inner=''){
  const plan={x,y,w,d,r},steps=r>=4?6:3;
  const name=R.nameFor(label);
  const shape=R.solid(A.slab(plan,z,h,{name,ground:label==='tray'},steps));
  const svg=K.solidSvg(K.slabOf(plan,z,h,P,steps,Math.min(h*.18,1,r*.45)),{tone,crease:'lo',inner});
  R.put({name,at:[x+w/2,y+d/2,z+h/2],svg,shapes:[shape]});
 }
 const corner=K.corners(tray,11);
 const trim=K.lineSvg(K.planOutline(K.insetPlan(tray,4),0,P),{tone:'mid'})+
  corner.map(([x,y])=>K.lineSvg(K.ring(x,y,2.6,0,P,16),{tone:'hi'})).join('')+
  K.dotsSvg(corner.map(([x,y])=>K.iso([x,y,0],P)),{tone:'hi',size:.85});
 const strip=face(72,0,rect(-92,4,122,3)+repeat(3,i=>rect(54+i*12,4,8,3)))+
  `<g transform="${K.sideMatrix([105,0],0,P,'right')}">${rect(-59,4,114,3)}</g>`;
 box('tray',-105,-72,210,144,-12,12,10,'hi',trim+strip);
 if(id==='hardware'){
  box('socket',-80,-47,86,88,0,5,4);
  for(let i=0;i<8;i++)box('cooling fin',-76+i*10,-43,7,80,5,13,1,'hi');
  for(let i=0;i<3;i++){
   const x=21+i*20;
   box('slot',x,-53,13,92,0,5);
   box('DIMM',x+4,-49,5,84,5,16,1,'hi');
  }
  for(let i=0;i<5;i++)box('port',-71+i*30,48,24,14,0,11,1,'hi',face(62,11,rect(-68+i*30,3,18,5,'well')+rect(-66+i*30,4,14,1.5)));
 }
 if(id==='kernel'){
  const tracks=repeat(11,i=>{
   const k=-40+i*8;
   return rect(k,-60,2,120,'trace')+rect(-89,k,178,2,'trace')+
    rect(-67,k,10,3)+rect(57,k,10,3)+rect(k,51,3,8)+rect(k,-59,3,8);
  });
  box('PCB',-91,-62,182,124,0,2,7,'mid',top(0,0,2,tracks));
  box('socket',-57,-51,114,102,2,6,4,'hi',face(51,8,repeat(14,i=>rect(-48+i*7,1,3,4))));
  box('processor',-48,-44,96,88,8,8,5,'hi',top(0,0,16,
   rect(-38,-34,76,68,'well',4)+rect(-32,-28,35,33)+rect(8,-28,24,33,'trace')+rect(-32,10,64,18,'trace')));
 }
 if(id==='libraries'){
  for(let i=0;i<3;i++){
   const x=-82+57*i;
   box('slot',x,-49,50,103,0,5);
   box('cartridge',x+2,-47,46,99,5,9,4,'hi',top(x,0,14,
    rect(7,-38,36,46,'well')+rect(11,-32,28,6)+rect(11,-19,17,3,'trace')+rect(11,-11,22,3,'trace')+
    repeat(6,j=>rect(9+j*5.7,25,3,21))));
   box('latch',x+10,11,30,8,14,3,1);
  }
 }
 if(id==='services'){
  for(const y of [-53,7]){
   box('bay',-83,y,166,47,0,14,4,'hi',face(y+47,14,rect(-76,3,95,8,'well')+
    repeat(14,i=>rect(-72+i*6,4,2.8,6,'trace'))+repeat(3,i=>rect(46+i*10,5,6,4)))+
    top(0,y,14,repeat(15,i=>rect(-57+i*8,9,4,28,'well'))));
   for(const x of [-80,66])box('fastener',x,y+6,14,32,14,3);
  }
 }
 if(id==='interface'){
  box('bezel',-86,-55,172,110,0,5,7,'hi');
  box('display',-81,-50,162,100,5,2,4,'hi',top(0,0,7,
   rect(-79,-48,158,96,'well',3)+rect(-71,-40,87,59,'trace',3)+rect(-71,-40,87,9)+
   rect(-17,-18,82,47,'screen',3)+rect(-17,-18,82,9)+rect(-9,-3,28,25,'trace')+
   repeat(3,i=>rect(26,i*8-1,29-i*5,3))+repeat(7,i=>rect(-46+i*14,34,9,9,'led',2))));
 }
 if(id==='apps'){
  const symbols=['M-11 0H11M0-11V11M0-13A13 13 0 1 0 0 13A13 13 0 1 0 0-13',
   'M-7-12L12 0L-7 12Z','M-11-1L-4 7L12-9','M-12-11H12V11H-12ZM-12-10L0 1L12-10',
   'M-11 8L-2-1L3 4L10-4M-12-12H12V12H-12Z','M-9-9L0 0L-9 9M4 9H12'];
  symbols.forEach((d,i)=>{
   const x=(i%3-1)*53,y=i<3?-25:25;
   box('keycap',x-23,y-21,46,42,0,11,7,'hi',top(x,y,11,`<path d="${d}" class="engraving"/>`));
  });
 }
 A.settle(R,P);A.auditOrExit(R,P);
 const items=R.items.sort((a,b)=>a.key-b.key).map(item=>item.svg);
 save(id+'.svg',`<svg class="iso-svg" viewBox="0 0 344 151" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${items.join('\n')}</svg>`);
}
