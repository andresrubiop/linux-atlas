// Isometric input bench. See README for the mechanical plan and the two mounts.
import {readFileSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const kit=join(process.env.ANATOMY_HOME||join(homedir(),'.codex/skills/anatomy'),'kit');
const K=await import(join(kit,'iso-kit.mjs')), A=await import(join(kit,'audit.mjs'));
const dir=fileURLToPath(new URL('.',import.meta.url));
const save=(name,data)=>writeFileSync(join(dir,name),data.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
save('iso.css',readFileSync(join(kit,'iso.css'),'utf8').split('.iso-plate{')[0]);
for(const mobile of [false,true]){
 const base={x:-150,y:-89,w:300,d:178,r:10};
 const panel=mobile?{x:-119,y:-41,w:110,d:9,r:4}:{x:-144,y:-74,w:205,d:13,r:5};
 const face=panel.y+panel.d, bottom=mobile?13:35, top=mobile?202:163;
 const P=K.fitProjection([...K.boxCorners(base,-16,0),...K.boxCorners(panel,bottom,top)],640,438,{pad:18,azimuth:57,elevation:29});
 const R=A.recorder(P), parts=[];
 const studs=(x,y,w,d,z)=>K.dotsSvg([[x,y],[x+w,y],[x,y+d],[x+w,y+d]].map(([u,v])=>K.iso([u,v,z],P)),{size:1.5,tone:'hi'});
 const front=(y,inner)=>`<g transform="${K.sideMatrix([0,y],0,P,'left')}">${inner}</g>`;
 function box(label,x,y,w,d,z,h,r=1,step=-1,tone='mid',details=''){
  const plan={x,y,w,d,r},steps=r>=3?8:3;
  const name=R.nameFor(label);
  const shape=R.solid(A.slab(plan,z,h,{name,ground:label==='foot'},steps));
  const svg=K.solidSvg(K.slabOf(plan,z,h,P,steps,Math.min(h*.22,1,r*.5)),{tone,crease:'lo',inner:details});
  const item=R.put({name,at:[x+w/2,y+d/2,z+h/2],svg,shapes:[shape]});
  parts.push({item,step});
 }
 for(const x of [-140,128])for(const y of [-79,67])box('foot',x,y,12,12,-16,5,4);
 box('frame',-150,-89,300,178,-11,8,10,-1,'mid',front(89,
  Array.from({length:30},(_,i)=>`<rect x="${-127+i*3}" y="4.5" width="1.3" height="5" rx=".6" class="cut"/>`).join('')+
  [51,70,89].map(x=>`<rect x="${x}" y="4.8" width="14" height="4.2" rx=".8" class="cut"/><rect x="${x+1}" y="6" width="11" height="1" class="contact"/>`).join('')+
  '<circle cx="123" cy="7" r="2.2" class="lamp"/>'));
 box('deck',-150,-89,300,178,-3,3,10,-1,'hi',K.lineSvg(K.planOutline(K.insetPlan(base,4),0,P),{tone:'mid'})+studs(-141,-80,282,160,0));
 if(mobile){
  box('dock',-131,-53,134,45,0,9,5);
  box('mount',-120,-46,112,19,9,4,2);
  box('lip',-109,-27,90,5,9,8,1.6);
  box('speaker',-124,4,122,62,0,4,8,-1,'mid',K.dotsSvg(K.dotGrid(-115,13,27,12,4,4,P),{size:.76,tone:'hi'}));
 }else{
  box('display base',-96,-81,110,59,0,4,5);
  box('lower collar',-65,-79,48,22,4,5,2);
  box('neck',-60,-75,38,15,9,22,2);
  box('upper collar',-65,-78,48,21,31,4,2);
 }
 const displayW=panel.w-12,displayH=top-bottom-13;
 const cx=panel.x+panel.w/2;
 const glass=`<g transform="translate(${cx} ${6-top})">
  <rect x="${-displayW/2}" width="${displayW}" height="${displayH}" rx="4" class="glass" data-part-step="2"/>
  <g data-part-step="2" class="os-bar"><rect x="${-displayW/2+2}" y="2" width="${displayW-4}" height="10" rx="2"/>
  <text x="0" y="9.5" font-size="6.5" class="os-brand">Linux</text>
  ${[0,1,2].map(i=>`<circle cx="${displayW/2-8-3*i}" cy="7" r="1"/>`).join('')}</g>
  <g transform="translate(0 ${mobile?40:17}) scale(${mobile?.83:1})">
   <g data-part-step="3"><rect x="-53" width="106" height="91" rx="4" class="window"/>
    <rect x="-48" y="5" width="96" height="23" rx="2" class="glass"/></g>
   <text x="0" y="22" class="answer" data-part-step="5">7 × 6</text>
   ${Array.from('789÷456×123−0.=+').map((v,i)=>`<g data-part-step="${v==='='?4:3}" class="calc-key" transform="translate(${i%4*24-36} ${37+Math.floor(i/4)*14})">
    <rect x="-11" y="-6" width="22" height="12" rx="2"/><text y="3">${v}</text></g>`).join('')}
  </g>
  ${mobile?'<circle class="contact-ring" data-part-step="0" cx="10" cy="105.6" r="11"/><rect data-part-step="0" class="touch" x="-14" y="164" width="28" height="2" rx="1"/>':''}
  </g>`;
 box('display',panel.x,panel.y,panel.w,panel.d,bottom,top-bottom,panel.r,-1,'hi',
  front(face,glass+`<circle cx="${cx}" cy="${3-top}" r="1.25" class="cut"/>`));
 if(!mobile){
  box('keyboard',-130,0,105,76,0,5,5,-1,'mid');
  for(let i=0;i<16;i++){
   const x=-125+i%4*24,y=5+Math.floor(i/4)*17;
   const key='789÷456×123−0.=+'[i];
   box('key',x,y,22,15,5,4,2,-1,'hi',`<text class="cap" transform="${K.topMatrix([x+11,y+10],9,P)}">${key}</text>`);
  }
  box('mouse',-12,14,34,56,0,9,10,0,'hi');
  box('palm',-12,39,34,31,9,5,9,0);
  for(const x of [-12,7])box('button',x,14,15,24,9,5,5,0,'hi');
  box('scroll wheel',4,21,2,10,9,6,.9,0,'hi');
 }
 const bx=mobile?21:36,by=mobile?-66:-36;
 for(const x of [bx+3,bx+89])for(const y of [by+3,by+91])box('standoff',x,y,6,6,0,6,2);
 box('board',bx,by,98,101,6,2,3,1,'hi',studs(bx+6,by+6,86,89,8)+
  K.dotsSvg(K.dotGrid(bx+14,by+92,24,2,3,8,P),{tone:'hi',size:.9})+
  K.dotsSvg(K.dotGrid(bx+14,by+7,24,2,3,8,P),{tone:'hi',size:.9}));
 box('processor socket',bx+9,by+19,47,47,8,4,2,1,'mid');
 box('processor',bx+13,by+23,39,39,12,3,1,1,'hi');
 for(let i=0;i<8;i++)box('fin',bx+14+i*4.8,by+24,2.7,37,15,10,.5,1,'hi');
 for(let i=0;i<2;i++){
  const x=bx+62+i*15;
  box('ram socket',x,by+16,12,66,8,3,1,1);
  box('ram',x+3,by+19,6,60,11,14,.8,1,'hi');
  for(let j=0;j<3;j++)box('chip',x+9,by+22+j*18,1.5,14,13,10,.25,1);
 }
 for(let i=0;i<4;i++)box('controller',bx+10+i*12,by+71,9,14,8,3,1,1,'hi');
 A.settle(R,P);A.auditOrExit(R,P);
 const items=parts.sort((a,b)=>a.item.key-b.item.key).map(({item,step})=>`<g${step>=0?' data-part-step="'+step+'"':''}>${item.svg}</g>`);
 save(mobile?'touch.svg':'desktop.svg',`<svg class="iso-svg" viewBox="0 0 640 438" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path class="iso-halo" d="${K.haloOf(base,-16,13,P)}"/>${items.join('\n')}</svg>`);
}
