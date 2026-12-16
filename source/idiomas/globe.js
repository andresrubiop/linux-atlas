// Preserve exploration across language and theme changes without storing location data.
let globeState;
function globeView(){
 const continents=[
  ['',L('Todo el mundo','Worldwide','Monde entier','Tot el món','世界','Tukuy pacha')],
  ['CA US CU',L('América del Norte','North America','Amérique du Nord','Amèrica del Nord','北アメリカ','Hawa Abya Yala')],
  ['AR BR VE',L('América del Sur','South America','Amérique du Sud','Amèrica del Sud','南アメリカ','Uray Abya Yala')],
  ['AT CH CZ DE ES FI FR GB HU IE IT LV NL NO PL RO RU SI',L('Europa','Europe','Europe','Europa','ヨーロッパ','Europa')],
  ['CN IN JP NP PH TR',L('Asia','Asia','Asie','Àsia','アジア','Asia')],
  ['AU NZ',L('Oceanía','Oceania','Océanie','Oceania','オセアニア','Oceanía')]
 ];
 const help=L('Arrastra o usa las flechas para girar. Pulsa un punto o usa Intro para elegir el más cercano al centro.',
  'Drag or use the arrow keys to rotate. Select a dot or press Enter for the one nearest the center.',
  'Faites glisser ou utilisez les flèches pour tourner. Sélectionnez un point ou appuyez sur Entrée pour choisir le plus proche du centre.',
  'Arrossega o usa les fletxes per girar. Tria un punt o prem Retorn per escollir el més proper al centre.',
  'ドラッグか方向キーで回転。点を選ぶか、Enter キーで中央に最も近い点を選びます。',
  'Muyuchinkapak aysay uta rikuchik ñitikunata ñitiy. Shuk puntuta akllay uta chawpiman ashtawan kuchullapi kakta akllankapak Enter nisqata ñitiy.');
 const paths=L('Linajes','Lineages','Lignées','Llinatges','系統','Aylluyurakuna');
 const control=(key,icon,title)=>`<button type="button" data-globe-do="${key}" title="${title}" aria-label="${title}">${I(icon,17)}</button>`;
 return `<div class="atlasGlobe">
 <section class="panel agMap">
  <div class="agSpace">
   <div class="agTop">
    <div class="agTotal">${I('earth',19)}<span></span></div>
    <button type="button" data-globe-do="lines" aria-pressed="true">${I('git-fork',16)}${paths}</button>
   </div>
   <div class="agScene">
    <canvas tabindex="0" role="group" aria-label="${T('Origen de los sistemas','Origin of systems')}" aria-describedby="agHelp"></canvas>
    <span class="agTag" hidden></span>
   </div>
   <div class="agBottom">
    <span class="agCoords" aria-hidden="true"></span>
    <div class="agZoom">
     ${control('out','minus',T('Alejar','Zoom out'))}<output>100%</output>${control('in','plus',T('Acercar','Zoom in'))}
     ${control('home','focus',T('Centrar y restablecer','Recenter and reset'))}
    </div>
   </div>
  </div>
  <div class="agKey">
   <span><i></i>${T('País','Country')}</span>
   <span><i></i>${L('Selección','Selection','Sélection','Selecció','選択','Akllashka')}</span>
   <span><i></i>${L('Antepasado y derivada','Ancestor and derivative','Ancêtre et dérivé','Avantpassat i derivada','祖先と派生版','Ñawpa sapiwan miraywan')}</span>
  </div>
  <p id="agHelp">${help} ${T('Usa la rueda para hacer zoom','Scroll to zoom')} (+ / −).</p>
 </section>
 <section class="panel agBrowser">
  <div class="agFilters">
   <label>${L('Continente','Continent','Continent','Continent','大陸','Hatun allpa')}
    <select class="picker" data-globe-filter="continent">${continents.map(([codes,label])=>`<option value="${codes}">${label}</option>`).join('')}</select>
   </label>
   <label>${T('Año de origen','Year of origin')}<select class="picker" data-globe-filter="year"></select></label>
   <label>${T('País','Country')}<select class="picker" data-globe-filter="country"></select></label>
  </div>
  <div class="agTabs">
   <button type="button" data-globe-do="projects" aria-pressed="true">${L('Proyectos','Projects','Projets','Projectes','プロジェクト','Llamkaykuna')} <b></b></button>
   <button type="button" data-globe-do="routes" aria-pressed="false">${paths} <b></b></button>
  </div>
  <div class="agRows"></div>
 </section>
 </div>`;
}

function mountGlobe(){
 const root=document.querySelector('.atlasGlobe');
 if(!root)return;
 root.disposeGlobe?.();
 const find=q=>root.querySelector(q),canvas=find('canvas'),ctx=canvas.getContext('2d');
 const continent=find('[data-globe-filter="continent"]'),when=find('[data-globe-filter="year"]'),place=find('[data-globe-filter="country"]');
 const rows=find('.agRows'),tag=find('.agTag'),output=find('output'),coords=find('.agCoords');
 const projects=find('[data-globe-do="projects"]'),routes=find('[data-globe-do="routes"]');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const css=getComputedStyle(root),color=k=>css.getPropertyValue('--ag-'+k).trim();
 const mint=color('mint'),sky=color('sky'),gold=color('gold'),sea=color('sea'),land=color('land'),coast=color('coast');
 const rad=Math.PI/180,tau=2*Math.PI,clamp=(a,b,n)=>Math.max(a,Math.min(b,n));
 const wrap=n=>n-360*Math.floor((n+180)/360);
 const codes=Object.keys(regions).sort((a,b)=>countryName(a).localeCompare(countryName(b),lang));
 const records=Object.fromEntries(codes.map(c=>[c,regions[c].split(' ').map(id=>S[id]).sort((a,b)=>a.year-b.year)]));
 const prior=globeState?.country===country?globeState:null;
 let chosen=country,activeData,connections,showLines=prior?.lines??true,showRoutes=prior?.routes??false;
 if(prior)continent.value=prior.continent;
 find('[data-globe-do="lines"]').setAttribute('aria-pressed',showLines);
 let width,height,cx,cy,radius,zoom=1,lon,lat,frame=0,flight,hover='',points=[];

 // WORLD is equirectangular at 3 units/degree, with the equator at y=255.
 function vector(lon,lat){
  const l=lon*rad,p=lat*rad;
  return [Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)];
 }
 const countries=Object.entries(WORLD).map(([code,[,,x,y,path]])=>{
  const lng=x/3-180,phi=85-y/3;
  const rings=path.split('M').slice(1).map(r=>r.slice(0,-1).split(' ').map(pair=>{
   const [u,v]=pair.split(',');
   return vector(u/3-180,85-v/3);
  })).filter(r=>r.length>2);
  return {code,lng,phi,point:vector(lng,phi),rings};
 });
 const geo=Object.fromEntries(countries.map(o=>[o.code,o]));
 const grid=[];
 for(let l=-180;l<180;l+=15)grid.push(Array.from({length:91},(_,i)=>vector(l,i*2-90)));
 for(let p=-75;p<=75;p+=15)grid.push(Array.from({length:181},(_,i)=>vector(i*2-180,p)));

 // Follow real branches, skipping only entries without a documented location.
 const links=[];
 for(const to of codes)for(const child of records[to]){
  let base=S[child.p];
  while(base&&!origins[base.id])base=S[base.p];
  const from=base&&origins[base.id];
  if(from&&from!==to)links.push({from,to,base,child});
 }
 function arc(from,to){
  const a=geo[from].point,b=geo[to].point;
  const angle=Math.acos(clamp(-1,1,a.reduce((s,n,i)=>s+n*b[i],0)));
  return Array.from({length:65},(_,i)=>{
   const t=i/64,h=(1+.16*Math.sin(angle/2)*Math.sin(t*Math.PI))/Math.sin(angle);
   return a.map((v,k)=>h*(v*Math.sin((1-t)*angle)+b[k]*Math.sin(t*angle)));
  });
 }
 function refresh(requestedYear=when.value){
  const scope=codes.filter(c=>!continent.value||continent.value.split(' ').includes(c));
  const years=[...new Set(scope.flatMap(c=>records[c].map(o=>o.year)))].sort();
  const y=years.includes(+requestedYear)?+requestedYear:0;
  when.innerHTML=`<option value="">${L('Todos','All','Tous','Tots','すべて','Tukuy')}</option>`+
    years.map(n=>`<option ${n===y?'selected':''}>${n}</option>`).join('');
  activeData=new Map();
  let total=0;
  for(const c of scope){
   const items=records[c].filter(o=>!y||o.year===y);
   if(items.length)activeData.set(c,items);
   total+=items.length;
  }
  if(!activeData.has(chosen))chosen=activeData.keys().next().value;
  place.innerHTML=Array.from(activeData,([c,items])=>`<option value="${c}" ${c===chosen?'selected':''}>${esc(countryName(c))} · ${items.length}</option>`).join('');
  find('.agTotal span').innerHTML=`<b>${activeData.size}</b> ${T('países','countries')} · <b>${total}</b> ${T('registros situados','mapped entries')}`;
  connections=new Map();
  for(const link of links){
   const {from,to,child}=link;
   if(!activeData.get(to)?.includes(child))continue;
   const key=from+to;
   if(!connections.has(key))connections.set(key,{from,to,path:arc(from,to),pairs:[]});
   connections.get(key).pairs.push(link);
  }
  panel();
 }
 function remember(){
  globeState={country:chosen,continent:continent.value,year:when.value,lines:showLines,routes:showRoutes,zoom};
 }
 function panel(){
  country=chosen;
  remember();
  const related=Array.from(connections.values()).filter(o=>o.from===chosen||o.to===chosen).flatMap(o=>o.pairs);
  const items=activeData.get(chosen);
  projects.lastElementChild.textContent=items.length;
  routes.lastElementChild.textContent=related.length;
  projects.setAttribute('aria-pressed',!showRoutes);
  routes.setAttribute('aria-pressed',showRoutes);
  rows.innerHTML=showRoutes?related.map(({from,to,base,child})=>{
   const other=from===chosen?to:from;
   return `<button type="button" data-globe-country="${other}"><b>${other}</b><span>${esc(countryName(other))}<small>${esc(base.name)} → ${esc(child.name)}</small></span>${I('arrow-right',16)}</button>`;
  }).join('')||`<p>${L('Sin linajes entre países para esta selección.','No cross-country lineages for this selection.','Aucune lignée entre pays pour cette sélection.','Cap llinatge entre països per a aquesta selecció.','この選択に国をまたぐ系統はありません。','Kay akllaypi llaktapura aylluyurakuna mana tiyanchu.')}</p>`:
   items.map(o=>action('profile:'+o.id,logo(o.id,29)+`<span>${esc(o.name)}<small>${esc(S[o.p].name)} → ${o.year}</small></span>${I('chevron-right',16)}`)).join('');
  rows.scrollTop=0;
 }

 function dotAt(x,y,r,fill,stroke,line=1){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke()}
 }
 // Intersect each crossing with the limb. Join hidden spans along the rim,
 // never with a chord through the visible hemisphere.
 function polygon(ring,project){
  const pts=ring.map(project),start=pts.findIndex(p=>p.z>=0);
  if(start<0)return;
  let a=pts[start],exit;
  ctx.moveTo(a.x,a.y);
  for(let i=1;i<=pts.length;i++){
   const b=pts[(start+i)%pts.length];
   if((a.z<0)!==(b.z<0)){
    const t=a.z/(a.z-b.z);
    const angle=Math.atan2(a.y-cy+t*(b.y-a.y),a.x-cx+t*(b.x-a.x));
    if(b.z<0){
     exit=angle;
     ctx.lineTo(cx+radius*Math.cos(angle),cy+radius*Math.sin(angle));
    }else ctx.arc(cx,cy,radius,exit,angle,Math.sin(angle-exit)<0);
   }
   if(b.z>=0)ctx.lineTo(b.x,b.y);
   a=b;
  }
  ctx.closePath();
 }
 function paint(){
  const sinL=Math.sin(lon*rad),cosL=Math.cos(lon*rad),sinP=Math.sin(lat*rad),cosP=Math.cos(lat*rad);
  function project([x,y,z]){
   const depth=sinL*x+cosL*z;
   return {x:cx+radius*(cosL*x-sinL*z),y:cy+radius*(sinP*depth-cosP*y),z:cosP*depth+sinP*y};
  }
  const r=radius=Math.min(width,height)*.445*zoom;
  ctx.clearRect(0,0,width,height);
  const glow=ctx.createRadialGradient(cx,cy,r*.96,cx,cy,r*1.22);
  glow.addColorStop(0,mint);glow.addColorStop(.28,'#29c8e03b');glow.addColorStop(1,'#1486af00');
  ctx.globalAlpha=.52;
  dotAt(cx,cy,r*1.22,glow);
  ctx.beginPath();
  for(let i=0;i<180;i++){
   const x=Math.cos(i*2*rad),y=Math.sin(i*2*rad),d=i%15?2:8;
   ctx.moveTo(cx+x*(r+11),cy+y*(r+11));ctx.lineTo(cx+x*(r+11+d),cy+y*(r+11+d));
  }
  ctx.lineWidth=1;ctx.strokeStyle=sky;ctx.stroke();
  ctx.globalAlpha=1;
  const ocean=ctx.createRadialGradient(cx-r*.35,cy-r*.47,0,cx,cy,r);
  ocean.addColorStop(0,sea);ocean.addColorStop(.8,'#082942');ocean.addColorStop(1,'#06506a');
  dotAt(cx,cy,r,ocean);
  ctx.lineWidth=.65;ctx.strokeStyle='#082e42';ctx.lineJoin='round';
  for(const {rings,code} of countries){
   ctx.beginPath();
   for(const ring of rings)polygon(ring,project);
   ctx.fillStyle=code===hover?mint:code===chosen?'#38c69e':activeData.has(code)?coast:land;
   ctx.fill('evenodd');ctx.stroke();
  }
  ctx.beginPath();
  for(const line of grid){
   let up=true;
   for(const v of line){
    const p=project(v);
    if(p.z<0){up=true;continue}
    if(up)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y);
    up=false;
   }
  }
  ctx.strokeStyle='#a1e9fb45';ctx.lineWidth=.7;ctx.stroke();
  const shade=ctx.createRadialGradient(cx-r*.38,cy-r*.42,0,cx,cy,r);
  shade.addColorStop(0,'#b0fff21c');shade.addColorStop(.55,'#041b3200');
  shade.addColorStop(.91,'#000d254d');shade.addColorStop(.985,'#209bb059');shade.addColorStop(1,'#8fffffcc');
  dotAt(cx,cy,r,shade,'#97fff5',1.1);
  if(showLines){
   const lit=new Path2D(),dim=new Path2D();
   for(const {from,to,path} of connections.values()){
    const line=[from,to].includes(hover||chosen)?lit:dim;
    let up=true;
    for(const v of path){
     const {x,y,z}=project(v);
     if(z<0&&(x-cx)**2+(y-cy)**2<r*r){up=true;continue}
     if(up)line.moveTo(x,y);else line.lineTo(x,y);
     up=false;
    }
   }
   for(const [path,stroke,opacity] of [[dim,sky,.55],[lit,mint,.95]]){
    ctx.strokeStyle=stroke;ctx.globalAlpha=opacity*.16;ctx.lineWidth=5;ctx.stroke(path);
    ctx.globalAlpha=opacity;ctx.lineWidth=1.25;ctx.stroke(path);
   }
   ctx.globalAlpha=1;
  }
  points=[];
  for(const c of activeData.keys()){
   const p=project(geo[c].point);
   if(p.z<0||p.x<0||p.y<0||p.x>width||p.y>height)continue;
   points.push({...p,c});
  }
  points.sort((a,b)=>a.z-b.z);
  for(const {x,y,c} of points){
   const size=clamp(3,5,r/62);
   dotAt(x,y,size+3,'#54ffce44');
   dotAt(x,y,size,'#cafff4','#044c56',1.3);
  }
  const focus=points.find(o=>o.c===(hover||chosen));
  tag.hidden=!focus;
  if(focus){
   const {x,y,c}=focus;
   dotAt(x,y,14,'#ffcf5333');dotAt(x,y,9,null,gold,1.4);dotAt(x,y,5,gold,'#342b1a',1.5);
   const title=countryName(c)+' · '+activeData.get(c).length;
   if(tag.textContent!==title)tag.textContent=title;
   tag.style.left=clamp(5,width-tag.offsetWidth-5,x-tag.offsetWidth/2)+'px';
   tag.style.top=(y<55?y+16:y-tag.offsetHeight-16)+'px';
  }
  output.textContent=Math.round(zoom*100)+'%';
  coords.textContent=Math.abs(lat).toFixed(1)+'°'+(lat<0?'S':'N')+'  '+Math.abs(lon).toFixed(1)+'°'+(lon<0?'W':'E');
 }
 function draw(){
  if(!frame)frame=requestAnimationFrame(t=>{
   frame=0;
   if(flight){
    const f=1-(1-clamp(0,1,(t-flight.start)/480))**3;
    lon=wrap(flight.x+flight.dx*f);lat=flight.y+flight.dy*f;
    if(f<1)draw();else flight=null;
   }
   paint();
  });
 }
 function center(initial=false){
  remember();
  const {lng,phi}=geo[chosen];
  const x=initial&&chosen==='US'?-48:lng,y=initial&&chosen==='US'?26:phi;
  hover='';
  if(initial||reduced.matches){flight=null;lon=x;lat=y}
  else flight={start:performance.now(),x:lon,y:lat,dx:wrap(x-lon),dy:y-lat};
  draw();
 }
 function choose(c){
  if(!c)return;
  chosen=c;
  if(!activeData.has(c)){
   if(!continent.value.split(' ').includes(c))continent.value='';
   when.value='';
   refresh();
  }else{place.value=c;panel()}
  center();
 }
 function scale(factor){
  zoom=clamp(.75,6,zoom*factor);remember();
  hover='';draw();
 }
 function nearest(x,y,limit){
  let result='';
  for(const p of points){
   const d=Math.hypot(p.x-x,p.y-y);
   if(d<limit){result=p.c;limit=d}
  }
  return result;
 }
 const ac=new AbortController();
 const listen=(el,event,handler)=>el.addEventListener(event,handler,{signal:ac.signal});
 listen(root,'change',e=>{
  if(e.target===place)choose(place.value);
  if(e.target===continent||e.target===when){refresh();center()}
 });
 listen(root,'click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.globeCountry)choose(b.dataset.globeCountry);
  switch(b.dataset.globeDo){
   case 'in':scale(1.25);break;
   case 'out':scale(.8);break;
   case 'home':zoom=1;center();break;
   case 'lines':showLines=!showLines;remember();b.setAttribute('aria-pressed',showLines);draw();break;
   case 'projects':case 'routes':showRoutes=b===routes;panel();break;
  }
 });
 listen(canvas,'keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const step=(e.shiftKey?25:10)/zoom;
  switch(e.key){
   case 'ArrowLeft':lon=wrap(lon-step);break;
   case 'ArrowRight':lon=wrap(lon+step);break;
   case 'ArrowUp':lat=Math.min(90,lat+step);break;
   case 'ArrowDown':lat=Math.max(-90,lat-step);break;
   case '+':case '=':scale(1.25);break;
   case '-':scale(.8);break;
   case 'Home':case '0':zoom=1;center();e.preventDefault();return;
   case 'Enter':case ' ':choose(nearest(cx,cy,Infinity));e.preventDefault();return;
   default:return;
  }
  e.preventDefault();flight=null;hover='';draw();
 });
 listen(canvas,'wheel',e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();scale(Math.exp(-clamp(-180,180,e.deltaY*(e.deltaMode?20:1))*.002));
 });
 const fingers=new Map();
 const gap=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 let moved=false;
 listen(canvas,'pointerdown',e=>{
  if(e.button||fingers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  moved=fingers.size>1;flight=null;hover='';canvas.style.cursor='grabbing';draw();
 });
 listen(canvas,'pointermove',e=>{
  const p=fingers.get(e.pointerId);
  if(!p){
   if(fingers.size||e.pointerType==='touch')return;
   const c=nearest(e.offsetX,e.offsetY,11);
   if(c!==hover){hover=c;canvas.style.cursor=c?'pointer':'';draw()}
   return;
  }
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(!moved&&Math.hypot(dx,dy)<4)return;
  moved=true;
  const before=fingers.size===2?gap():0;
  p.x=e.clientX;p.y=e.clientY;
  if(before)scale(gap()/before);
  else{
   lon=wrap(lon-dx/(radius*rad));lat=clamp(-90,90,lat+dy/(radius*rad));draw();
  }
 });
 function release(e){
  if(!fingers.delete(e.pointerId))return;
  if(!moved&&e.type==='pointerup')choose(nearest(e.offsetX,e.offsetY,e.pointerType==='touch'?18:11));
  if(!fingers.size)canvas.style.cursor='';
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,event,release);
 listen(canvas,'pointerleave',()=>{if(hover){hover='';canvas.style.cursor='';draw()}});
 function resize(){
  const dpr=Math.min(2,devicePixelRatio);
  width=canvas.clientWidth;height=canvas.clientHeight;
  cx=width/2;cy=height/2;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);paint();
 }
 const size=new ResizeObserver(resize);
 const changes=new MutationObserver(()=>{if(!root.isConnected)root.disposeGlobe()});
 root.disposeGlobe=()=>{
  changes.disconnect();size.disconnect();ac.abort();cancelAnimationFrame(frame);
  delete root.disposeGlobe;
 };
 changes.observe(root.parentNode,{childList:true});
 zoom=prior?.zoom??1;refresh(prior?.year);center(true);resize();size.observe(canvas);
}
