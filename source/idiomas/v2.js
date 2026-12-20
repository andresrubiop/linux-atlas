
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const timelineURL='github.com/FabioLolix/LinuxTimeline/blob/d6c319ac9602fc0bbe8396ba97fdcce4403c8f0e/ldt.csv';
const proofLinks={api:'github.com/devnyxie/distro-api',cmp:'en.wikipedia.org/wiki/Comparison_of_Linux_distributions',list:'en.wikipedia.org/wiki/List_of_Linux_distributions'};
Object.entries(ARCHIVE).forEach(([id,[name,p,year,end,row,ref,aka]])=>{
 const o={id,name,p,year,end,archived:true,ref:proofLinks[ref]||ref,aka:aka.join(' · '),author:'—',pkg:'—',url:timelineURL+'#L'+row};
 all.push(o);S[id]=o;
});
const mainDates={redhat:2003,sls:1994,steam1:2020,centos:2024,mandrake:2015,coreos:2020,funtoo:2024,suse:2005};
Object.entries(mainDates).forEach(([id,end])=>S[id].end=end);
const lineage=id=>{let a=[];while(S[id]){a.unshift(id);id=S[id].p}return a};
const rels=[
 ['a238','ubuntu',2017,'merge'],['a626','a625',2018,'merge'],['a370','mandrake',2005,'merge'],
 ['steam1','steam',2022,'move'],['a518','a569',2019,'move'],['a513','a339',2013,'move'],['a183','a360',2015,'move'],
 ['mint','lmde',2010,'link'],['sles','leap',2015,'link'],['stream','rhel',2019,'link'],['debian','slax',2017,'link'],
 [IDS['MEPIS'],'mx',2014,'link'],[IDS['antiX'],'mx',2014,'link'],[IDS['Jurix'],'suse',1996,'link']
].filter(r=>S[r[0]]&&S[r[1]]);
const merged=id=>rels.find(r=>r[0]===id&&r[3]==='merge');
const relLabel=t=>({merge:many('Fusion','Fusió','合併','Tantachiy')||T('Integración','Merger'),move:T('Cambio de base','Base change'),link:T('Vínculo adicional','Additional link')})[t];
for(const o of all.filter(o=>o.archived)){
 o.f=lineage(o.id).map(i=>S[i].f).filter(f=>f&&f!=='-').pop()||'other';
 const par=S[o.p].name;
 o.es=o.p==='linux'?`El registro de ${o.name} comienza en ${o.year}. La cronología lo sitúa en una rama propia del ecosistema Linux.`:`La cronología sitúa el inicio de esta rama en ${o.year} y registra a ${par} como base de origen.`;
 o.en=o.p==='linux'?`The record for ${o.name} begins in ${o.year}. The timeline places it on a separate branch of the Linux ecosystem.`:`The timeline dates this branch to ${o.year} and lists ${par} as its original base.`;
 const closes=o.end?[`La etapa documentada termina en ${o.end}.`,`The recorded period ends in ${o.end}.`]:['La fuente no registra un cierre. El estado actual queda sin confirmar.','The source lists no end date. Current activity is unconfirmed.'];
 o.es2=closes[0]+(o.aka?' Otros nombres asociados en el archivo incluyen '+o.aka+'.':'');
 o.en2=closes[1]+(o.aka?' Other names associated with this entry include '+o.aka+'.':'');
 const text=o.name.replace(/[^A-Za-z0-9]/g,'').slice(0,2).toUpperCase();
 LOGOS[o.id]='data:image/svg+xml;base64,'+btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="24" fill="${families[o.f][1]}"/><circle cx="25" cy="25" r="24" fill="black" opacity=".16"/><text x="25" y="32" font-family="sans-serif" font-size="20" font-weight="700" fill="white" text-anchor="middle">${text}</text></svg>`);
}
const qubes=S[IDS['Qubes OS']];
qubes.es='Qubes OS usa el hipervisor Xen. La rama de Fedora representa el sistema del dominio de administración. Las máquinas virtuales pueden utilizar otras distribuciones.';
qubes.en='Qubes OS runs on the Xen hypervisor. The Fedora branch represents its administration domain. Its virtual machines can run other distributions.';
qubes.ref='www.qubes-os.org/doc/glossary/';
const scoped=f=>all.filter(o=>o.id!=='linux'&&(!f||o.f===f));
const archiveStatus=o=>`<span class="status old">${merged(o.id)?T('Integrada','Merged'):o.end?T('Histórica','Historical'):T('Archivo','Archive')}</span>`;
const archiveFacts=o=>`<dl>${[[T('Registro','Record'),o.year+(o.end?' – '+o.end:'')],[T('Familia','Family'),action('family:'+o.f,dot(o.f)+famName(o.f))],[T('Origen','Origin'),action('profile:'+o.p,name(o.p))],[coreTitle(),o===qubes?'Xen · Linux':'Linux']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
function expandedFacts(o){
 const other=rels.filter(a=>a.slice(0,2).includes(o.id));
 return (o.ref?link(esc(o.ref),T('Consultar índice complementario','Open supplementary index')):'')+other.map(([a,b,y,type])=>`<div class="cross"><span>${relLabel(type)} · ${y}</span>${chip(a)} → ${chip(b)}</div>`).join('')+techCard(o)+
 (GALLERY[o.id]||[]).map(([url,caption,credit,img])=>`<figure><img width="100%" src="${img}" alt="${caption}"><figcaption>${link(url,caption)} · ${credit}</figcaption></figure>`).join('')+
 `<div class="chips">${action('focus:'+o.id,I('route',16)+T('Aislar linaje','Trace lineage'),'btn')}${PHASE>=4?releaseAtlas.launchLink(o.id)+editionAtlas.panelLink(o.id):''}${action('save:'+o.id,I('download',16)+T('Exportar','Export'),'btn')}${PHASE>=3&&compareChoices().includes(o.id)?action('addCompare:'+o.id,I('columns-3',16)+T('Comparar','Compare'),'btn'):''}</div>`;
}
function sourceNotes(){
 return `<h3>${T('Cobertura del archivo','Archive coverage')}</h3><p>${T('Se conservan las 54 fichas originales y la del núcleo. Los otros registros son fichas de archivo. Sus años y vínculos se extrajeron de Linux Distributions Timeline. Se cotejaron nombres y alias con Distro API y las tablas de Wikipedia. Las coincidencias de nombre no validan cada fecha. El gráfico general resume una selección. En Ramas puedes recorrer el índice completo.','The 54 original profiles and the kernel profile are retained. Other records are archive cards. Dates and links were drawn from Linux Distributions Timeline. Names and aliases were cross-checked against Distro API and Wikipedia tables. Name matches do not verify every date. The overview is a selection. Browse the full index in Branches.')}</p>
 <p>${T('Los años representan etapas de proyectos y pueden incluir reediciones. Los años de cierre son inclusivos. Los registros sin fecha final se conservan en el recuento temporal. Las conexiones adicionales se detallan en las fichas.','Years refer to project periods and can include new editions. End years are inclusive. Entries with no recorded end remain in the time counts. Additional relationships are described in profiles.')}</p>
 <div class="refs">${link(timelineURL,'Linux Distributions Timeline · d6c319a')}${link(proofLinks.api,'Distro API · DistroWatch')}${link(proofLinks.list,'Wikipedia · Linux distributions')}${link(proofLinks.cmp,'Wikipedia · Comparison')}${PHASE>=4?link('www.naturalearthdata.com/','Natural Earth · 1:110m'):''}</div>
 <details><summary>GNU Free Documentation License 1.3</summary><p>Linux distribution timeline data sheet © 2010–2012 Donjan Rodic, Andreas Lundqvist, Mohammed A. Mustafa · 2016 Muhammad Herdiansyah · 2016 onwards Fabio Loli. Linux Atlas · 2026. Selected, normalized and annotated chronology data. GNU FDL 1.3 or later, no invariant sections, no front or back cover texts.</p><pre>${esc(FDL)}</pre></details>`;
}
let mode='overview',year=2026,hideEnded=false,isolated=false,timer=0,locate=false;
let expanded=new Set(['linux','debian','ubuntu']),orbitPage=0;
const ended=o=>o.end&&o.end<year;
const alive=o=>o.year<=year&&!ended(o);
const kin=id=>lineage(id).includes(selected)||lineage(selected).includes(id);
const visible=o=>o.year<=year&&(!hideEnded||!ended(o))&&(!isolated||kin(o.id));
const nodeStyle=id=>(S[id].year===year?'newborn ':'')+(ended(S[id])?(hideEnded?'past ghost ':'past '):'' )+(isolated&&kin(id)?'kin':'');
const available=f=>scoped(f).filter(o=>visible(o));
function pause(){clearInterval(timer);timer=0}
function treeControls(){
 const modes=[['overview',I('git-fork',15)+T('Resumen','Overview')],['branches',I('list-tree',16)+T('Ramas','Branches')],['radial',I('network',16)+T('Radial','Radial')]];
 if(PHASE>=3)modes.push(['universal',I('globe',15)+T('Universal','Universal')]);
 return `<div class="tabline">${picks(modes,'mode',mode)}<div class="chips">
 ${mode==='branches'?action('fold',I('list-filter',16)+T('Plegar','Fold'),'tool'):''}
 ${action('isolate',I('route',16)+`<span>${T('Linaje','Lineage')}</span>`,'tool'+active(isolated),T('Resaltar antepasados y descendientes','Highlight ancestors and descendants'))}
 ${action('save',I('download',17),'tool',T('Exportar árbol','Export tree'))}
 ${mode==='branches'?action('expand',I(full?'minimize':'maximize',17),'tool',T('Ampliar','Expand')):''}</div></div>`;
}
function tree(){
 if(PHASE>=4&&studio.special())return studio.intro()+studio.renderScene();
 return (PHASE>=4?studio.intro():'')+linuxTree();
}
function linuxTree(){
 if(mode==='universal')return (PHASE>=4?studio.bar():'')+universe();
 if(mode==='overview'&&!fam&&matchMedia('(max-width:680px)').matches&&!'linux debian ubuntu mint redhat fedora stream rhel rocky slack suse opensuse arch manjaro gentoo chromium chrome'.split(' ').includes(selected)){mode='branches';setFocus(selected)}
 const total=available(fam).length;
 return heading(fam?famName(fam):T('Genealogía de Linux','Linux genealogy'),
 isolated?T('Linaje de','Lineage of')+' '+S[selected].name:mode==='overview'?T('Elige una familia o abre «Ramas» para recorrer el catálogo completo.','Explore the main lines or open Branches to browse the full catalog.'):(many(`${total} entrées dans la sélection.`,`${total} registres en aquesta selecció.`,`選択範囲には${total}件あります。`,`Akllashkapi ${total} willay tiyan.`)||T(`${total} registros en esta selección.`,`${total} records in this selection.`)),
 familyMenu()+action('catalog',I('layout-grid',17)+T('Catálogo','Catalog')+`<small>${all.length-1}</small>`,'btn'))+(PHASE>=4?studio.bar():'')+oldTree()+(PHASE>=4&&!full?shortcuts():'');
}
function launchHistory(){
 const counts = Array(36).fill(0);
 for (const record of scoped(fam)) {
  if (record.year < 1991 || record.year > 2026 || (isolated && !kin(record.id))) continue;
  counts[record.year - 1991]++;
 }
 const peak = Math.max(1, ...counts);
 return counts.map((count, index) => {
  const date = 1991 + index;
  const label = `${date} · ${T('Inicios','Starts')}: ${count}`;
  const height = count ? Math.max(6, 100 * count / peak) : 0;
  // The adjacent range input provides keyboard control over the same years.
  return `<button type="button" class="launch${active(date === year)}" data-a="year:${date}" tabindex="-1" aria-label="${label}"><span style="height:${height}%"></span></button>`;
 }).join('');
}

function timeBar(){
 const seen=scoped(fam).filter(o=>o.year<=year&&(!isolated||kin(o.id)));
 const born=seen.filter(o=>o.year===year),gone=seen.filter(o=>ended(o));
 return `<div class="timeMachine"><div class="machineRow">${action('play',I(timer?'pause':'play',18),'playtime',timer?T('Pausa','Pause'):T('Reproducir historia','Play history'))}${action('step:-1',I('chevron-left',17),'tool',T('Anterior','Previous'))}<output>${year}</output>${action('step:1',I('chevron-right',17),'tool',T('Siguiente','Next'))}<div class="track"><section class="launches" aria-label="${T('Inicios','Starts')}">${launchHistory()}</section><input id="range" aria-label="${T('Año','Year')}" type="range" min="1991" max="2026" value="${year}" style="--pct:${(year-1991)/35*100}%"><div>${[1991,2000,2010,2020,2026].map(y=>action('year:'+y,String(y))).join('')}</div></div></div>
 <div class="machineInfo"><button data-a="yearbook">${seen.length-(hideEnded?gone.length:0)} ${T('registros','records')} · <strong>+${born.length} ${T('en','in')} ${year}</strong> ${I('chevron-right',14)}</button>${action('ended',`<span class="toggle${active(!hideEnded)}"></span>${T('Incluir históricas','Include past projects')}`,'')} </div></div>`;
}
function changeYear(value){
 year=Math.min(2026,Math.max(1991,+value));
 if(year===2026)pause();
 if(!visible(S[selected])){
   selected=lineage(selected).reverse().find(id=>visible(S[id]))||'linux';isolated=false;
 }
 if(PHASE>=4&&studio.isTree()){studio.liveYear();return}
 if(mode==='radial')orbitPage=0;
 const before=$('.forest')?.scrollTop;
 const slider=$('#range');
 if(slider&&document.activeElement===slider){
  const holder=document.createElement('div');holder.innerHTML=oldTree();
  const panel=holder.querySelector('.board');
  const current=$('.board');
  if(mode==='branches')$('.forest').replaceWith($('.forest',panel));
  else{
   const old=$('#plane'),style=old.style.cssText;
   $('#viewport').innerHTML=$('#viewport',panel).innerHTML;
   $('#plane').style.cssText=style;position();
  }
  $('aside').innerHTML=$('aside',holder).innerHTML;
  $('.launches').replaceWith($('.launches',holder));
  $('.machineInfo').innerHTML=$('.machineInfo',holder).innerHTML;
  $('output').textContent=year;slider.value=year;slider.style.setProperty('--pct',(year-1991)/35*100+'%');
  $('.playtime').innerHTML=I(timer?'pause':'play',18);
 }else render();
 if(before&&$('.forest'))$('.forest').scrollTop=before;
}
function yearBook(){
 const a=scoped(fam).filter(o=>o.year===year&&(!isolated||kin(o.id))),z=scoped(fam).filter(o=>o.end===year&&(!isolated||kin(o.id)));
 return `<div class="padded"><h2>${year} · ${fam?famName(fam):'Linux'}</h2>${[[T('Nuevas ramas','New branches'),a],[T('Último año registrado','Final year recorded'),z]].map(([title,l])=>`<h3>${title} (${l.length})</h3><div class="chips">${l.map(o=>chip(o.id)).join('')}</div>`).join('')}<h3>${T('Hitos','Milestones')}</h3>${EVENTS.filter(e=>+e[0]===year).map(e=>`<p>${val(e,4)}</p>`).join('')}${KERNELS.filter(e=>+e[0]===year).map(e=>action('version:'+e[1],'Linux '+e[1]+' · '+val(e,2),'chip')).join('')}</div>`;
}
function hierarchy(){
 let ids=new Set(['linux']);for(const o of available(fam))lineage(o.id).forEach(id=>ids.add(id));
 return ids;
}
function branchTree(){
 const set=hierarchy();
 function row(o){
  const children=kids(o.id).filter(k=>set.has(k.id)).sort((a,b)=>a.year-b.year||a.name.localeCompare(b.name)),has=children.length>0,isOpen=expanded.has(o.id);
  const ghost=hideEnded&&ended(o);
  return `<li style="--branch:${families[o.f]?.[1]||'#5276c7'}"><div class="brow ${o.year===year?'newborn':''} ${o.id===selected?'picked':''} ${ghost?'ghost':''}" data-key="${o.id}">
   ${has?action('toggle:'+o.id,I(isOpen?'chevron-down':'chevron-right',16),'fold',T('Alternar rama de','Toggle branch of')+' '+o.name):'<span class="tip"></span>'}
   ${action(ghost?'profile:'+o.id:'node:'+o.id,logo(o.id,25)+`<strong>${o.name}</strong><small>${o.year}${o.end&&year>=o.end?' – '+o.end:''}</small>`, 'rowPick')}
   ${has?action('toggle:'+o.id,String(children.length),'cnt',T('Ramas directas','Direct branches')):''}
   ${ended(o)?`<small>${merged(o.id)?T('Integrada','Merged'):ghost?T('Antecesora','Ancestor'):T('Histórica','Historical')}</small>`:''}
   ${action('profile:'+o.id,I('arrow-up-right',16),'tool',T('Ficha','Profile'))}</div>${isOpen&&has?`<ul>${children.map(row).join('')}</ul>`:''}</li>`;
 }
 return `<div class="forest"><div class="forestHeader">${action('allopen',I('chevrons-right',15)+T('Desplegar todo','Expand all'))}<small>${T('Cifras junto al nombre = ramas directas','Numbers beside names = direct branches')}</small></div><ul>${row(S.linux)}</ul></div>`
}
function radialGraph(){
 const root=S[selected],rels=kids(root.id).filter(o=>visible(o)&&(!fam||o.f===fam)),n=matchMedia('(max-width:680px)').matches?6:10;
 const count=Math.max(1,Math.ceil(rels.length/n));orbitPage=Math.min(orbitPage,count-1);
 const group=rels.slice(orbitPage*n,(orbitPage+1)*n);
 let points=[[root,500,339]],edges='';
 group.forEach((o,i)=>{
  const a=Math.PI*2*i/group.length-Math.PI/2,x=500+353*Math.cos(a),y=339+228*Math.sin(a);
  edges+=`<path d="M500 339 L${x} ${y}" stroke="${families[o.f][1]}" vector-effect="non-scaling-stroke" />`;
  points.push([o,x,y])
 });
 return `<div id="plane" class="orbital"><svg class="lines" viewBox="0 0 1000 700" preserveAspectRatio="none" fill="none" stroke-width="2"><ellipse cx="500" cy="339" rx="353" ry="228" stroke="var(--line)" stroke-dasharray="5 6"/>${edges}</svg>
 ${points.map(([o,x,y],i)=>`<button class="node ${i?nodeStyle(o.id):'root chosen'}" data-a="node:${o.id}" style="left:${x/10}%;top:${y/7}%;--tint:${families[o.f]?.[1]||'var(--blue)'}"><span class="orb">${logo(o.id)}</span><span class="label">${name(o.id)}<small>${o.year}</small></span></button>`).join('')}</div>
 ${root.p!=='-'?action('parent:'+root.p,I('arrow-left',15)+name(root.p),'btn parentBtn'):''}
 ${count>1?`<div class="pager">${action('orbit:-1',I('chevron-left',16),'tool',T('Anterior','Previous'))}${orbitPage+1} / ${count}${action('orbit:1',I('chevron-right',16),'tool',T('Siguiente','Next'))}</div>`:''}
 ${!rels.length?`<small class="noKids">${T('Sin derivadas registradas para este año','No derivatives recorded for this year')}</small>`:''}`;
}


function setFocus(id,context=false){
 selected=id;orbitPage=0;
 if(context){fam='';isolated=false;year=2026;hideEnded=false;mode='overview'}
 if(mode==='overview'&&(!(layouts[fam]||overview)[id]||(!fam&&matchMedia('(max-width:680px)').matches&&!('linux debian ubuntu mint redhat fedora stream rhel rocky slack suse opensuse arch manjaro gentoo chromium chrome'.split(' ').includes(id))))){
   mode='branches';fam=id==='linux'?'':S[id].f;
 }
 if(mode==='branches'||isolated){lineage(id).forEach(k=>expanded.add(k));locate=true}
 if(mode!=='overview')reset();
}
function afterPaint(){
 if(mode==='branches'&&locate&&$('.forest')){
  const box=$('.forest'),target=$('.brow.picked',box);
  if(target)box.scrollTop+=target.getBoundingClientRect().top-box.getBoundingClientRect().top-100;
  locate=false;
 }
}
function extendedActions(a,id,b){
 if(a!=='play'&&timer){pause();if($('.playtime')){$('.playtime').innerHTML=I('play',18);$('.playtime').title=T('Reproducir historia','Play history')}}
 if(PHASE>=4){
  if(studio.change(a,id))return true;
  if(a==='home')studio.home();
  if(['show','goto','focus','family'].includes(a)){
   studio.linux();studio.reset();studio.updateLink();
  }
 }
 if(PHASE>=4&&exploreAction(a,id))return true;
 if(PHASE>=3&&phaseThree(a,id,b))return true;
 if(PHASE>=4&&phaseFour(a,id,b))return true;
 switch(a){
 case 'home':expanded=new Set(['linux','debian','ubuntu']);setFocus('ubuntu',true);reset();navigate('tree');break;
 case 'family':
   fam=id;isolated=false;mode=fam?'branches':'overview';reset();orbitPage=0;
   selected=fam?families[fam][2]:'linux';if(!visible(S[selected]))selected='linux';
   expanded=new Set(['linux',...(fam?lineage(families[fam][2]):[])]);
   if(fam==='other')expanded.add('android');
   if(modal.open||page!=='tree')navigate('tree');else render();break;
 case 'mode':
   mode=id;isolated=false;reset();orbitPage=0;
   if(mode==='overview'&&(!(layouts[fam]||overview)[selected]||matchMedia('(max-width:680px)').matches)){fam='';selected='linux'}
   if(mode==='branches')setFocus(selected);
   if(mode==='universal')full=false;
   render();break;
 case 'toggle':{const y=$('.forest').scrollTop;expanded.has(id)?expanded.delete(id):expanded.add(id);render();$('.forest').scrollTop=y;break}
 case 'fold':expanded=new Set(['linux']);render();break;
 case 'allopen':expanded=hierarchy();render();break;
 case 'orbit':orbitPage=Math.max(0,orbitPage+Number(id));render();break;
 case 'parent':if(S[id].f!==fam)fam='';isolated=false;setFocus(id);render();break;
 case 'focus':closeLayer();isolated=true;mode='branches';fam='';year=Math.max(year,S[id].year);hideEnded=false;setFocus(id);expanded=hierarchy();navigate('tree');break;
 case 'isolate':isolated=!isolated;if(isolated){if(mode==='radial')mode='branches';expanded=hierarchy();locate=true}render();break;
 case 'play':
   if(timer){pause();render();break}
   isolated=false;hideEnded=true;
   if(year>=2026)year=1991;selected='linux';if(mode==='radial')mode='overview';
   timer=setInterval(()=>{if(page!=='tree'||modal.open)return pause();changeYear(year+1)},920);
   changeYear(year);break;
 case 'year':changeYear(id);break;
 case 'step':changeYear(year+Number(id));break;
 case 'ended':hideEnded=!hideEnded;changeYear(year);break;
 case 'yearbook':openLayer('yearbook');break;
 case 'node':case 'goto':{
   if(a==='node'&&id===selected){openLayer('profile',id);break}
   if(!visible(S[id])){isolated=false;hideEnded=false}
   const sc=$('.forest')?.scrollTop;
   setFocus(id);locate=false;render();
   revealAtlas($('.node.chosen .orb'),true);
   revealAtlas($('.treegrid > aside'));
   traceLineage();
   if(sc&&$('.forest'))$('.forest').scrollTop=sc;
   if((!full&&matchMedia('(max-width:900px)').matches)||(mode==='branches'&&full))openLayer('profile',id);
   break}
 case 'show':{const from=layer;setFocus(id,true);reset();navigate('tree');if(from==='search'&&matchMedia('(max-width:900px)').matches)openLayer('profile',id);break}
 case 'save':openLayer('save',id);break;
 case 'format':exportFile(id);break;
 default:return false;
 }
 return true;
}
function timeline(){
 const periods=`<div class="epoch">${[1969,1977,1983,1991,1993,2001,2004,2008,2011,2016,2020,2026].map(y=>{
 const k=KERNELS.find(k=>+k[0]===y),ev=EVENTS.find(e=>+e[0]===y),o=all.find(d=>d.year===y);
 const a=({1969:'Unix',1977:'BSD',1983:'GNU',1991:'Linux',1993:'Debian',2001:'Mac OS X',2004:'Ubuntu',2008:'Android',2011:'Linux 3.0',2016:'WSL',2020:'WSL 2',2026:'Linux 7.x'})[y];
 return action('milestone:'+y,`<strong>${y}</strong><i></i><small>${a}</small>`)
 }).join('')}</div>`;
 return oldTimeline().replace('<div class="historywrap">',(PHASE>=4?experienceLink('releases')+experienceLink('museum'):'')+periods+'<div class="historywrap">');
}
function comparison(){return PHASE>=3?comparePage():classicCompare()}
function kernels(){return oldKernels()+(PHASE>=3?kernelLab():'')}
document.addEventListener('input',e=>{
 if(e.target.id==='range'){pause();changeYear(e.target.value)}
});
document.addEventListener('click',e=>{
 const hit=e.target.closest('[data-a^="milestone:"]');
 if(hit){timelineType=era='all';render();$$('.year h2').find(h=>h.textContent===hit.dataset.a.split(':')[1])?.scrollIntoView({block:'center'})}
});
function exportsPanel(id){
 return `<div class="padded"><h2>${id?S[id].name:T('Exportar árbol','Export tree')}</h2><p>${id?T('Resumen con historia, origen y referencia.','Summary with history, origin and reference.'):T('Se guardará el diagrama del año elegido. Las ramas plegadas se omiten.','Saves the diagram for the selected year. Folded branches are omitted.')}</p><div class="chips">${['SVG','PNG','PDF'].map(f=>action('format:'+f,I(f==='PDF'?'printer':'download',15)+f,'btn')).join('')}</div><p><small>${T('Para PDF elige Guardar como PDF en el cuadro de impresión.','For PDF choose Save as PDF in the print dialog.')}</small></p><p id="feedback"></p></div>`;
}
function makeSVG(id){
 const ink='#14213b',muted='#51617b';
 let w=1260,h=900,body='';
 const japanese = lang === 'ja';
 const font = getComputedStyle(document.documentElement).getPropertyValue('--atlas-font').trim();
 const txt=(x,y,s,n=18,c=ink,center=false,bold=false)=>`<text x="${x}" y="${y}" font-family="${font}" font-size="${n}" font-weight="${bold?700:400}" fill="${c}" text-anchor="${center?'middle':'start'}">${esc(s)}</text>`;
 const icon=(id,x,y,n)=>`<image x="${x}" y="${y}" width="${n}" height="${n}" href="${LOGOS[id]}"/>`;
 if(id){
  const o=S[id];w=850;let y=154;
  body+=icon(id,44,43,72)+txt(137,82,o.name,29,ink,false,true)+txt(137,113,o.year+'   ·   '+famName(o.f)+'   ·   '+o.pkg,18,muted);
  for(const block of [profileText(o),profileText(o,true),lineage(id).map(name).join(' → '),...rels.filter(r=>r.slice(0,2).includes(id)).map(([a,b,y,t])=>y+' · '+relLabel(t)+' · '+name(a)+' → '+name(b)),...techLines(o), 'https://'+o.url]){
   y+=12;
   for(const line of block.match(japanese?/.{1,40}/gu:/.{1,64}(?:\s|$)|.{1,64}/g)||[]){body+=txt(44,y,line.trim(),17,muted);y+=26}
  }
  h=y+88;body+=txt(44,h-34,'Linux Atlas · '+o.name,16,ink,false,true);
 }else{
 body+=txt(34,48,'Linux Atlas   /   '+(fam?famName(fam):T('Genealogía','Genealogy'))+'   /   '+year,25,ink,false,true);
 if(mode==='branches'){
  let rows=$$('.brow');h=100+rows.length*46;w=1040;
  rows.forEach((el,i)=>{const o=S[el.dataset.key],x=32*lineage(o.id).length,y=95+i*46;body+=txt(x,y,'└',21,families[o.f]?.[1])+icon(o.id,x+25,y-22,27)+txt(x+62,y,o.name,18,ink,false,true)+txt(748,y,famName(o.f),15)+txt(890,y,o.year+(ended(o)?' – '+o.end:''),16,muted)});
 }else{
 body+=`<g transform="translate(25 69) scale(1.21 1.14)">${$('.lines').innerHTML.replaceAll('var(--line)','#eee')}</g>`;
 for(const el of $$('.node')){
  const o=S[el.dataset.a.slice(5)],x=25+parseFloat(el.style.left)*12.1,y=69+parseFloat(el.style.top)*7.98;
  body+=`<circle cx="${x}" cy="${y}" r="26" fill="white" stroke="${families[o.f]?.[1]||muted}" stroke-width="2"/>`+icon(o.id,x-19,y-19,38)+txt(x,y+45,name(o.id),15,ink,true,true)+txt(x,y+62,o.year,14,muted,true);
 }
 }
 }
 const embeddedFont = `<style>${$('#mono-font').textContent}${japanese ? $('#japanese-font').textContent : ''}</style>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">${embeddedFont}<rect width="100%" height="100%" fill="#ffffff"/>${body}</svg>`;
}
async function exportFile(fmt){
 const svg=makeSVG(profile),file='Linux-Atlas-'+(profile||year),source=new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(source);
 try{
  if(fmt==='PDF'){
    const el=document.createElement('section');el.className='printSheet';
    if(mode==='branches'&&!profile)el.innerHTML='<h2>Linux Atlas · '+year+'</h2>'+$$('.brow').map(n=>{const o=S[n.dataset.key];return `<p style="margin-left:${lineage(o.id).length*18}px">└ ${o.name} · ${o.year}</p>`}).join('');
    else el.innerHTML=svg;
    const back=profile;closeLayer();document.body.append(el);
    try{window.print()}finally{el.remove();openLayer('save',back)}
    return;
  }
  let blob=source;
  if(fmt==='PNG'){
    const im=new Image();im.src=url;await im.decode();const canvas=document.createElement('canvas'),sc=Math.min(2,27000/im.height);
    canvas.width=im.width*sc;canvas.height=im.height*sc;canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height);
    blob=await new Promise(ok=>canvas.toBlob(ok));if(!blob)throw Error();
  }
  const a=document.createElement('a');a.download=file+'.'+fmt.toLowerCase();a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }catch{if($('#feedback'))$('#feedback').textContent=T('No se pudo guardar. Prueba SVG.','Could not save. Try SVG.')}
 finally{URL.revokeObjectURL(url)}
}


const tech={
 ubuntu:['GNOME','x86-64 · ARM64','fixed','6 GB · 25 GB','ubuntu.com/download/desktop','4.10 → 26.04 LTS','Escritorio y servidor con soporte prolongado. El escritorio principal requiere más memoria que las variantes ligeras.','Desktop and server with extended support. The main desktop needs more memory than lightweight flavors.'],
 debian:['GNOME · KDE · Xfce','x86-64 · ARM64 · RISC-V','fixed','1 GB · 10 GB','www.debian.org/releases/stable/amd64/ch03s04.en.html','0.01 → 13','La rama estable cambia poco entre versiones. Puede ofrecer aplicaciones menos recientes.','The stable branch changes little between releases. Applications may be older.'],
 mint:['Cinnamon · Xfce · MATE','x86-64','fixed','2 GB · 20 GB','linuxmint.com/faq.php','1.0 → 22','Facilita la transición desde Windows. Su base LTS puede tardar en incorporar hardware reciente.','Eases a move from Windows. Its LTS base can take time to support new hardware.'],
 elementary:['Pantheon','x86-64 · ARM64','fixed','4 GB · 32 GB SSD','elementary.io/docs/installation','Jupiter → 8.1','Aplicaciones con diseño uniforme y menos opciones de personalización inicial.','Consistent app design with fewer customization options out of the box.'],
 arch:['A elección / User choice','x86-64','rolling','','wiki.archlinux.org/title/Arch_Linux','0.1 → rolling','Permite elegir cada componente y exige atención al mantenimiento.','Gives control over every component and needs hands-on maintenance.'],
 fedora:['GNOME · KDE','x86-64 · ARM64','fixed','','fedoraproject.org','Core 1 → 43','Adopta pronto nuevas tecnologías. Sus versiones requieren actualizaciones frecuentes.','Adopts new technology early. Its releases need frequent upgrades.'],
 manjaro:['Xfce · KDE · GNOME','x86-64','rolling','','manjaro.org','','Instalador gráfico y acceso al ecosistema Arch. Los repositorios siguen un ritmo propio.','Graphical installation and access to the Arch ecosystem. Its repositories follow a separate schedule.'],
 gentoo:['KDE · GNOME · Xfce','x86-64 · ARM64','rolling','','www.gentoo.org','','Control de las opciones de compilación a cambio de más tiempo de configuración.','Control over build options at the cost of more setup time.'],
 chrome:['ChromeOS','x86-64 · ARM','auto','','www.google.com/chromebook/chrome-os/','','Actualizaciones automáticas en dispositivos compatibles. Depende del modelo y de su ciclo de soporte.','Automatic updates on supported devices. Availability depends on hardware and support lifetime.'],
 tumble:['KDE · GNOME · Xfce','x86-64 · ARM64','rolling','','en.opensuse.org/Portal:Tumbleweed','','Paquetes recientes con pruebas automatizadas. Las actualizaciones pueden ser grandes.','Recent packages with automated testing. Updates can be large.'],
 zorin:['GNOME','x86-64','fixed','','zorin.com/os/','','Escritorio familiar para nuevos usuarios. Algunos diseños requieren la edición Pro.','A familiar desktop for new users. Some layouts require the Pro edition.'],
 steam:['Steam · KDE Plasma','x86-64','auto','','store.steampowered.com/steamos/','','Pensado para jugar con mando. La compatibilidad varía según el equipo y el título.','Designed for controller gaming. Support varies by device and title.'],
 alpine:['—','x86-64 · ARM64','fixed','','alpinelinux.org','','Imágenes pequeñas para servidores y contenedores. Algunos binarios requieren glibc en vez de musl.','Small server and container images. Some binaries need glibc instead of musl.'],
 nix:['GNOME · KDE','x86-64 · ARM64','fixed','','nixos.org','','Facilita repetir configuraciones y volver a versiones previas. Requiere aprender el lenguaje Nix.','Reproduces configurations and rolls back cleanly. Requires learning the Nix language.'],
 android:['Android UI','ARM64 · x86-64','auto','','source.android.com','','Ecosistema móvil amplio. Las actualizaciones dependen del fabricante y el modelo.','Broad mobile ecosystem. Updates depend on vendor and model.']
};
const releaseLabel=k=>({rolling:T('Continua','Rolling'),fixed:T('Por versiones','Versioned'),auto:T('Automática','Automatic')})[k];
function techLines(o){
 const d=tech[o.id];if(!d)return [];
 return [d[0].includes(' / ')?many('Au choix','A triar','自由選択','Akllay')||T('A elección','User choice'):d[0],d[1],releaseLabel(d[2]),d[3]?T('RAM y disco de referencia','Reference RAM and disk')+' · '+d[3]:'',d[5]?T('Ediciones de referencia','Selected releases')+' · '+d[5]:'',val(d,6)].filter(x=>x);
}
function techCard(o){
 const d=tech[o.id], geo=PHASE>=4&&origins[o.id];
 return (geo?`<p>${T('Origen documentado','Documented origin')} · ${action('country:'+geo,countryName(geo))}</p>`:'')+(d?`<h3>${T('Perfil técnico','Technical profile')}</h3><div class="chips">${techLines(o).slice(0,-1).map(x=>`<span class="chip">${x}</span>`).join('')}</div><p>${val(d,6)}</p>${link(d[4],T('Ediciones y requisitos','Releases and requirements'))}`:'');
}
