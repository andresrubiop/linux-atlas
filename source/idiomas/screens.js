// Compare only attributed captures embedded in the document. Image keys survive reordering.
const screenPair=(()=>{
 const entries=EDITIONS.editions.filter(row=>row.image);
 const byImage=new Map(entries.map(row=>[row.image,row]));
 const systems=[...new Set(entries.map(row=>row.system))];
 const presets=['mint','ubuntu','debian','fedora','xubuntu'];
 const systemName=id=>releaseSystems[id].name;
 const label=()=>L('Comparar capturas','Compare screenshots','Comparer les captures','Compara captures','画像を比較','Shuyukunata chimpapurachiy');
 const intro=()=>L('Elige dos capturas de escritorio. Abre cada ficha para consultar su versión y sus requisitos.','Choose two desktop screenshots. Open each profile for its release and requirements.','Choisissez deux captures de bureau. Chaque fiche indique la version et les prérequis.','Tria dues captures de l’escriptori. Obre cada fitxa per veure la versió i els requisits.','デスクトップ画像を2枚選び、各詳細からバージョンと動作要件を確認できます。','Patakupa ishkay shuyuta akllay. Sapan willayta paskashpa rikchayta, mutsurishkakunatapash rikuy.');
 const side=()=>L('En paralelo','Side by side','Côte à côte','En paral·lel','並べる','Kuchulla');
 const overlay=()=>L('Deslizar','Slider','Curseur','Llisca','スライダー','Kuyuchiy');
 const swap=()=>L('Intercambiar','Swap','Inverser','Intercanvia','入れ替え','Kuskata tikrachiy');
 const choices=new Map();
 let pair=[],wipe=false,cut=50;
 function options(system){
  if(!choices.has(system)){
   const list=releaseAtlas.records(system).slice().reverse().flatMap(r=>
    r.editions.filter(e=>e.image).map(row=>({row,year:r.date?.slice(0,4)||row.year||r.year||r.imageDate?.slice(0,4)})));
   choices.set(system,list);
  }
  return choices.get(system);
 }
 function range(id){
  const rows=options(id);
  const last=rows.find(o=>o.row.release===rows.at(-1).row.release).row;
  return [rows[0].row, last===rows[0].row?rows.at(-1).row:last];
 }
 function button(row){
  if(!row?.image)return '';
  return `<button type="button" class="btn compare-shot" data-shot-open="${esc(row.image)}">${I('columns-2',15)}${label()}</button>`;
 }
 function start(row,id){
  if(!row?.image){
   pair=systems.includes(id)?range(id):range('mint');
   if(pair[0]===pair[1])pair[1]=range('ubuntu')[1];
  }else if(!pair.includes(row)){
   const [first,last]=range(row.system);
   pair=[row,row===last?first:last];
   if(pair[0]===pair[1])pair[1]=range('ubuntu')[1];
  }
  editionAtlas.showScreens(pair[0]);
  navigate('museum',true);
 }
 function route(){
  return '#screens/'+pair.map(r=>encodeURIComponent(r.image)).join('/')+(wipe?'/wipe':'');
 }
 function restore(parts){
  if(parts.length===0)pair=range('mint');
  else{
   if(parts.length<2||parts.length>3||parts.length===3&&parts[2]!=='wipe')return false;
   const rows=parts.slice(0,2).map(id=>byImage.get(id));
   if(!rows.every(Boolean))return false;
   pair=rows;
  }
  wipe=parts[2]==='wipe';cut=50;
  editionAtlas.showScreens(pair[0]);
  return true;
 }
 function step(i,dir){
  const row=pair[i],list=options(row.system);
  return list[list.findIndex(o=>o.row===row)+dir]?.row;
 }
 function control(key,value,name,icon,active=null,disabled=false){
  return `<button type="button" data-shot="${key}" data-value="${value}" ${active===null?'':`aria-pressed="${active}"`} ${disabled?'disabled':''} class="btn" title="${esc(name)}" aria-label="${esc(name)}">${icon?I(icon,16):''}${key==='step'?'':esc(name)}</button>`;
 }
 function picker(row,i){
  const letter='AB'[i],sys=row.system;
  const opt=(id,name,active)=>`<option value="${esc(id)}" ${id===active?'selected':''}>${esc(name)}</option>`;
  const prev=T('Anterior','Previous'),next=T('Siguiente','Next');
  const version=L('Versión y escritorio','Release and desktop','Version et bureau','Versió i escriptori','バージョンと環境','Rikchay, patakupash');
  const list=options(sys);
  const pos=list.findIndex(o=>o.row===row);
  return `<div class="shot-picker">
   <div class="shot-system"><b>${letter}</b>${logo(sys,22)}
    <select aria-label="${T('Sistema','System')} ${letter}" data-shot="system" data-value="${i}">${systems.slice().sort((a,b)=>systemName(a).localeCompare(systemName(b),lang)).map(id=>opt(id,systemName(id),sys)).join('')}</select>
    <small>${pos+1} / ${list.length}</small></div>
   <div class="shot-select">${control('step',i+':-1',prev+' '+letter,'chevron-left',null,!pos)}
    <select aria-label="${version} ${letter}" data-shot="image" data-value="${i}">${list.map(({row:r,year})=>opt(r.image,[year,r.release,editionAtlas.envName(r),!r.environment?.startsWith(r.edition)&&r.edition!==systemName(sys)&&r.edition!=='Desktop'&&r.edition!==r.release?r.edition:''].filter(Boolean).join(' · '),row.image)).join('')}</select>
    ${control('step',i+':1',next+' '+letter,'chevron-right',null,pos===list.length-1)}</div>
  </div>`;
 }
 function details(row,i){
  const photo=editionAtlas.photoFor(row);
  const item=options(row.system).find(o=>o.row===row);
  return `<div class="shot-meta"><div>
   <strong>${'AB'[i]} · ${esc(systemName(row.system))} ${esc(row.release)}</strong>
   <p>${esc(editionAtlas.envName(row))}${item.year?' · '+item.year:''}</p>
   ${link(photo.url,esc(photo.credit))}</div>
   ${action('releaseEdition:'+EDITIONS.editions.indexOf(row),T('Ver ficha','View profile')+I('arrow-up-right',15),'btn')}
  </div>`;
 }
 function slider(){
  const value=L('Posición del divisor','Divider position','Position de séparation','Posició del divisor','境界の位置','Rakina kuska');
  const images=pair.map(row=>editionAtlas.photoFor(row));
  return `<div class="shot-wipe" style="--cut:${cut}%">
   ${[1,0].map(i=>`<img src="${images[i].src}" alt="${'AB'[i]} · ${esc(images[i].caption)}">`).join('')}
   <span class="shot-handle" aria-hidden="true">${I('arrow-left-right',20)}</span>
   <input type="range" aria-label="${value}" min="0" max="100" value="${cut}">
  </div>`;
 }
 function render(){
  const count=L('capturas','screenshots','captures','captures','枚','shuyu');
  const equal=L('Elegiste la misma captura dos veces. Cambia una versión para ver las diferencias.','Both sides show the same image. Pick a different release to see the changes.','Les deux captures sont identiques. Choisissez une autre version.','Les dues captures són iguals. Tria una altra versió.','同じ画像です。比較するには別の版を選んでください。','Shuk shuyullata ishkay kuti akllarkanki. Shuk rikchayta akllay.');
  return `<section id="shots" aria-label="${label()}">
   <div class="shot-toolbar"><div class="shot-examples">
    <span>${I('images',16)} ${entries.length} ${count}</span>
    ${presets.map(id=>control('example',id,systemName(id),'',range(id).every((o,i)=>o===pair[i]))).join('')}
   </div><div class="shot-modes">
    ${control('swap','both',swap(),'arrow-left-right')}
    ${control('mode','pair',side(),'columns-2',!wipe)}
    ${control('mode','wipe',overlay(),'split-square-horizontal',wipe)}
   </div></div>
   ${pair[0]===pair[1]?`<p role="status">${equal}</p>`:''}
   <div class="shot-grid ${wipe?'wiping':''}">
   ${pair.map((row,i)=>`<article class="panel">${picker(row,i)}${wipe?'':`<div class="shot-stage">${editionAtlas.captureButton(editionAtlas.photoFor(row))}</div>${details(row,i)}`}</article>`).join('')}
   ${wipe?slider()+pair.map(details).join(''):''}
   </div></section>`;
 }
 function update(el){
  const {shot:key,value}=el.dataset;
  const [i,dir]=value.split(':').map(Number);
  if(key==='image')pair[i]=byImage.get(el.value);
  if(key==='system')pair[i]=range(el.value)[i];
  if(key==='step')pair[i]=step(i,dir);
  if(key==='example')pair=range(value);
  if(key==='swap')pair.reverse();
  if(key==='mode')wipe=value==='wipe';
  editionAtlas.showScreens(pair[0]);
  studio.updateLink();
  $('#shots').outerHTML=render();
  $('.intro [data-a^="releases:"]').dataset.a='releases:'+pair[0].system;
  $('.intro .hw-link').dataset.a='hardware:'+pair[0].system;
  const focus=$(`[data-shot="${key}"][data-value="${value}"]`);
  (focus?.disabled?$(`[data-shot=image][data-value="${i}"]`):focus)?.focus({preventScroll:true});
 }
 document.addEventListener('input',e=>{
  if(!e.target.closest('.shot-wipe'))return;
  cut=e.target.valueAsNumber;
  e.target.parentElement.style.setProperty('--cut',cut+'%');
 });
 document.addEventListener('change',e=>{if(e.target.matches('select[data-shot]'))update(e.target)});
 document.addEventListener('click',e=>{
  const open=e.target.closest('[data-shot-open]');
  if(open)start(byImage.get(open.dataset.shotOpen));
  const el=e.target.closest('button[data-shot]');
  if(el)update(el);
 });
 return {render,route,restore,start,button,label,intro};
})();
