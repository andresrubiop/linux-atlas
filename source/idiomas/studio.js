// A platform is a viewer context, independent of a Linux family or distribution.
const studio=(()=>{
 const systems=['linux','windows','mac','android','ios'];
 const title=id=>id==='linux'?'Linux':releaseSystems[id].name;
 const historyKeys={};
 let os='linux', space=false, welcome=getPref('welcome','1')==='1';
 let scene=null, graph=null;
 const anatomyLabel=()=>L('Anatomía','Anatomy','Anatomie','Anatomia','しくみ','Rakikuna');
 const introLabel=()=>L('Introducción','Introduction','Introduction','Introducció','はじめに','Kallariy');
 const selectedName=()=>title(os);
 const treeLabel=()=>T('Genealogía','Genealogy');
 const back=()=>action('treeBack',I('arrow-left',15)+treeLabel(),'btn');
 function intro(){
  if(!welcome||full)return '';
  const first=L('¿Qué tienen en común un servidor, un portátil con Ubuntu y un teléfono Android? Los tres pueden usar Linux. Desde 1991, comunidades y empresas han adaptado su núcleo abierto a equipos y necesidades muy distintas.',
   'What do a server, an Ubuntu laptop and an Android phone have in common? All three can run Linux. Since 1991, communities and companies have adapted its open kernel to very different devices and needs.',
   'Quel est le point commun entre un serveur, un portable sous Ubuntu et un téléphone Android ? Tous trois peuvent utiliser Linux. Depuis 1991, des communautés et des entreprises adaptent son noyau ouvert à des appareils et des besoins très différents.',
   'Què tenen en comú un servidor, un portàtil amb Ubuntu i un telèfon Android? Tots tres poden fer servir Linux. Des del 1991, comunitats i empreses han adaptat el seu nucli obert a equips i necessitats molt diferents.',
   'サーバー、Ubuntu のノートパソコン、Android スマートフォンの共通点は何でしょう。どれも Linux で動きます。1991 年以来、世界中の開発者や企業が公開されたカーネルをさまざまな機器や用途に合わせてきました。',
   '¿Imatatak shuk karak, Ubuntuwan llamkak apana antanikichik, Android karuyaripash paktalla charinkuna? Kimsantinmi Linuxwan llamkayta ushankuna. 1991 watamantami ayllukuna, llamkana wasikunapash Linuxpa paskashka shunkuta imaymana hillaykunapi llamkachun allichishkakuna.');
  const second=L('Windows popularizó el PC y macOS llevó Unix al escritorio del Mac. Android acercó Linux a los móviles de muchos fabricantes. Con iOS, la App Store cambió cómo descubrimos e instalamos aplicaciones en el teléfono.',
   'Windows helped popularize the PC and macOS brought Unix to the Mac desktop. Android brought Linux to phones from many manufacturers. On iOS, the App Store changed how people discover and install mobile apps.',
   'Windows a popularisé le PC et macOS a apporté Unix au Mac. Android a étendu Linux aux téléphones de nombreux fabricants. Sur iOS, l’App Store a changé notre façon de découvrir et d’installer des applications mobiles.',
   'Windows va popularitzar el PC i macOS va dur Unix a l’escriptori del Mac. Android va acostar Linux als mòbils de molts fabricants. Amb iOS, l’App Store va canviar com descobrim i instal·lem aplicacions al telèfon.',
   'Windows は PC の普及を支え、macOS は Mac に Unix の基盤をもたらしました。Android は多くのメーカーの携帯電話に Linux を広め、iOS の App Store はアプリの探し方や入手方法を変えました。',
   'Windowswanmi achka runakuna kikin antanikichikta llamkachiyta kallarirkakuna. macOSka Unixpa sapita Macpa patakuman apamurka. Androidka tawka rurakkunapa karuyarikunaman Linuxta chayachirka. iOSpi App Storeka programakunata maskana, churana ñanta tikrachirka.');
  return `<section class="panel welcome">
   <div><h2>Linux <b>Atlas</b></h2><p>${first}</p><p>${second}</p>
   <div class="welcome-actions">${action('dimension:3d',I('boxes',18)+L('Explorar en 3D','Explore in 3D','Explorer en 3D','Explora en 3D','3D で探索','3Dpi rikuy'),'btn primary')}
    ${action('welcome',I('git-fork',17)+treeLabel(),'btn')}</div></div>
   ${holograms.markup('linux')}${action('welcome',I('x',16),'close',introLabel())}
  </section>`;
 }
 function rail(dest){
  return `<div class="platform-rail" role="group" aria-label="${T('Sistema','System')}">${systems.map(id=>`<button type="button" data-a="${dest}:${id}" aria-pressed="${os===id}">${logo(id,22)}${title(id)}</button>`).join('')}</div>`;
 }
 function bar(){
  return `<section class="tree-switch">${rail('treeOS')}
    <div class="dimension" role="group" aria-label="${treeLabel()}">
    ${['2d','3d'].map((id,i)=>`<button type="button" data-a="dimension:${id}" aria-pressed="${space===!!i}">${I(i?'boxes':'git-fork',17)}${id.toUpperCase()}</button>`).join('')}</div>
    ${action('anatomyOS:'+os,I('cpu',17)+'<span>'+anatomyLabel()+'</span>','btn to-lab',anatomyLabel())}
    ${action('welcome',I('info',17),'btn info-intro',introLabel())}
   </section>`;
 }
 function setOS(id){if(systems.includes(id))os=id}
 function applyLink(){
  const [view,...raw]=location.hash.slice(1).split('/');
  if(view==='requirements'){
   try{if(!hardwareAtlas.restore(raw.map(decodeURIComponent)))return false}catch{return false}
   page='requirements';
   return true;
  }
  if(view==='screens'||view==='release'){
   let parts;
   try{parts=raw.map(decodeURIComponent)}catch{return false}
   const screens=view==='screens';
   if(!(screens?screenPair:releaseAtlas).restore(parts))return false;
   page=screens?'museum':'releases';
   return true;
  }
  const m=view.match(/^(linux|windows|mac|ios|android)-(2d|3d|anatomy)$/);
  if(!m||raw.length>1)return false;
  if(m[2]==='anatomy'){
   if(!layerAtlas.restore(raw[0]))return false;
  }else if(raw.length)return false;
  os=m[1];space=m[2]==='3d';welcome=false;
  page=m[2]==='anatomy'?'anatomy':'tree';
  return true;
 }
 applyLink();
 const home=()=>{os='linux';space=false;welcome=true;camera=defaultCamera()};
 const linux=()=>{os='linux';welcome=false};
 const special=()=>space||os!=='linux';
 const isTree=()=>page==='tree'&&special();
 // Keep direct links, Back and Forward usable for the 3D and anatomy views.
 function updateLink(push=false){
  const hash=page==='requirements'?hardwareAtlas.route():page==='museum'&&editionAtlas.comparing?screenPair.route():page==='releases'?releaseAtlas.route():
    page==='anatomy'?layerAtlas.route():page==='tree'&&!welcome?'#'+os+(space?'-3d':'-2d'):'';
  if(hash===location.hash)return;
  try{
   history[push?'pushState':'replaceState'](null,'',hash||location.href.split('#')[0]);
  }catch{} // Some local file viewers disable history writes.
 }
 function followLink(){
  pause();closeLayer();full=false;camera=defaultCamera();
  if(!applyLink()){
   if(location.hash)return;
   home();page='tree';
  }
  render();scrollTo(0,0);
 }
 window.addEventListener('hashchange',followLink);
 function change(a,id){
  switch(a){
   case 'welcome':welcome=!welcome;setPref('welcome',welcome?'1':'0');updateLink();render();scrollTo(0,0);break;
   case 'treeOS':case 'dimension':case 'treeBack':case 'anatomyOS':{
    if(page==='anatomy'&&a==='anatomyOS'){
     const fromCard=!!document.activeElement?.closest('.layer-other');
     setOS(id);
     updateLink(true);
     render();
     const target=fromCard?$('.layer-stack [aria-pressed=true]'):$('.platform-rail [aria-pressed=true]');
     target.focus({preventScroll:true});
     if(fromCard)$('#layer-detail article').scrollIntoView({block:'nearest'});
     break;
    }
    if(a==='dimension')space=id==='3d';
    if(a==='treeOS'||a==='anatomyOS')setOS(id);
    if(a==='treeBack'&&page==='releases'){
     const dest=$('#rel-system').value;
     const target=systems.includes(dest)?dest:'linux';
     if(os!==target){os=target;camera=defaultCamera()}
     if(os!=='linux'){
      const version=$('#release-card')?.dataset.release;
      const n=geneData(os).nodes.find(o=>o.version===version);
      if(n)historyKeys[os]=n.id;
     }
    }
    if(a==='dimension'&&!space&&os==='linux'){
     if(mode==='universal')mode='overview';
     setFocus(selected);
    }
    if(a!=='treeBack')camera=defaultCamera();
    welcome=false;
    navigate(a==='anatomyOS'?'anatomy':'tree',true);
    break;
   }
   case 'studioProfile':openCurrent();break;
   case 'studioRelease':{
    const node=graph.lookup.get(id);
    if(node?.version)releaseAtlas.open(os,node.version);
    break;
   }
   case 'studioPick':pick(id);break;
   case 'cam':scene?.control(id);break;
   case 'universeOS':os='linux';space=false;mode='universal';welcome=false;navigate('tree',true);break;
   default:return false;
  }
  return true;
 }
 function defaultCamera(){return {yaw:0,tilt:.56,scale:1,x:0,y:0}}
 let camera=defaultCamera();
 function mount(){
  scene?.stop();scene=null;
  const area=$('#gene-scene');
  if(area&&isTree())scene=geneScene(area,graph,camera,space,pick,openCurrent);
 }
 function choose(id){
  if(os==='linux')selected=id;else historyKeys[os]=id;
 }
 function pick(id,center=false){
  if(!graph.lookup.has(id))return;
  if(id===graph.active&&!center){openCurrent();return}
  choose(id);
  if(isolated&&os==='linux'){render();return}
  graph.active=id;
  $('#gene-pick').value=id;
  const panel=$('.treegrid>aside');
  panel.innerHTML=profile();
  scene?.refresh(center);revealAtlas(panel);
  if(!center&&(full||matchMedia('(max-width:900px)').matches))openCurrent();
 }
 function openCurrent(){
  const n=graph.lookup.get(graph.active);
  if(n.linux)return openLayer('profile',n.linux);
  if(n.version)return releaseAtlas.open(os,n.version);
  openLayer('platform',n.id);
 }
 function profile(){
  const n=graph.lookup.get(graph.active);
  if(n.linux)return os==='linux'?summary(n.linux):headingCard(S[n.linux])+`<div class="cardActions">${action('profile:'+n.linux,T('Ver ficha','View profile'),'btn primary')}</div>`;
  if(!n.version)return holograms.markup(n.icon)+platformDetails(n.id);
  const row=n.record;
  const parent=graph.lookup.get(n.parent);
  const role=row.types.has('mobile')?mobileLabel():row.types.has('server')?T('Servidor','Server'):L('Escritorio','Desktop','Bureau','Escriptori','デスクトップ','Pataku');
  return holograms.markup(os)+`<div class="desc"><div class="pTitle"><h2>${esc(row.product||title(os))} ${esc(row.label)}</h2></div>
   <p>${esc([row.codename,role].filter(Boolean).join(' · '))}</p>
   <dl>${[[T('Registro','Record'),row.date||row.year],[coreTitle(),row.kernel],[T('Interfaz','Interface'),row.interface],[T('Arquitecturas¹','Architectures¹').replace('¹',''),row.architectures?.join(' · ')]].filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
   ${parent?`<p>${typeNames()[n.edge]} · ${action('studioPick:'+parent.id,esc(parent.name),'inline')}</p>`:''}
   <p>${link(esc(row.url.slice(8)),T('Referencia','Reference'))}</p></div>
   <div class="cardActions">${action('studioRelease:'+n.id,T('Ver ficha','View profile')+I('arrow-right',16),'btn primary')}</div>`;
 }
 function renderScene(){
  const linux=os==='linux';
  graph=geneData(os,linux?selected:historyKeys[os]);
  choose(graph.active);
  const names=linux?[...graph.nodes].sort((a,b)=>a.name.localeCompare(b.name,lang)):graph.nodes;
  const count=graph.nodes.length;
  const options=names.map(n=>`<option value="${n.id}" ${n.id===graph.active?'selected':''}>${esc(n.name)}${n.year?' · '+n.year:''}</option>`).join('');
  const caption=space?holograms.hint():T('Arrastra para mover el árbol','Drag to pan');
  const help=L('Selecciona un nodo o búscalo en la lista.','Pick a node or find it in the list.','Choisissez un nœud ou cherchez-le dans la liste.','Tria un node o cerca’l a la llista.','ノードを選択するか一覧から探してください。','Shuk iñuta akllay uta shutikunapi maskay.');
  const tools=linux?familyMenu()+action('catalog',I('layout-grid',16)+T('Catálogo','Catalog'),'btn'):releaseAtlas.launchLink(os)+editionAtlas.panelLink(os);
  const header=heading(linux?T('Genealogía de Linux','Linux genealogy'):treeLabel()+' · '+title(os),help+' '+wheelHint(),tools);
  const legend=linux?(fam?['',...famList]:famList).map(f=>action('family:'+f,f?dot(f)+famName(f):I('arrow-left',14)+T('Todas','All'),active(f===fam))).join(''):
    [...new Set(graph.nodes.flatMap(n=>n.parents.map(p=>p.edge)))].map(k=>`<span class="g-key ${k}">${typeNames()[k]}</span>`).join('');
  return header+bar()+`<div class="treegrid${full?' full':''}"><section class="panel board gene-board">
    <div class="tabline"><label>${I('list-tree',16)}<select id="gene-pick" aria-label="${T('Sistema','System')}">${options}</select></label>
     <small>${count} ${T('registros','records')}</small>
     ${action('studioProfile',T('Ver ficha','View profile')+I('arrow-up-right',15),'btn')}
     ${linux?action('isolate',I('route',17),'tool'+active(isolated),T('Resaltar antepasados y descendientes','Highlight ancestors and descendants')):action('universeOS',I('globe',16),'tool',T('Árbol universal','Universal tree'))}
     ${action('expand',I(full?'minimize':'maximize',16),'tool',full?T('Salir','Exit'):T('Ampliar árbol','Expand tree'))}</div>
    <div id="gene-scene"><canvas tabindex="0" role="img" aria-label="${caption} · ${wheelHint()}"></canvas>
      <span class="spin-guide">${I('hand',14)} ${caption}</span>
      <div class="zoom">${action('cam:out',I('minus',16),'',T('Alejar','Zoom out'))}${action('cam:reset','100%','zoomLabel',T('Centrar y restablecer','Recenter and reset'))}${action('cam:in',I('plus',16),'',T('Acercar','Zoom in'))}<em></em>${action('cam:center',I('focus',16),'',T('Centrar y restablecer','Recenter and reset'))}</div>
      ${space?`<div class="cam-turn">${action('cam:left',I('chevron-left',18),'tool',T('Anterior','Previous'))}${action('cam:spin',I('play',14),'tool',caption)}${action('cam:right',I('chevron-right',18),'tool',T('Siguiente','Next'))}</div>`:''}
    </div>${linux?timeBar():''}<div class="legend">${legend}</div></section>
    <aside class="panel">${profile()}</aside></div>`;
 }
 document.addEventListener('change',e=>{if(e.target.id==='gene-pick')pick(e.target.value,true)});
 document.addEventListener('keydown',e=>{
  if(!isTree()||modal.open||e.target.matches('select,input')||e.ctrlKey||e.metaKey)return;
  if(['+','-','0'].includes(e.key))scene?.control(({'+':'in','-':'out','0':'reset'})[e.key]);
 });
 function liveYear(){
  const slider=$('#range');
  if(slider&&document.activeElement===slider){
   // Preserve the range element and its pointer capture for continuous scrubbing.
   const fragment=document.createElement('template');
   fragment.innerHTML=renderScene();
   for(const key of ['.treegrid aside','#gene-pick','.tabline small','.launches','.machineInfo','.machineRow output','.playtime']){
    const target=$(key),source=$(key,fragment.content);
    if(target&&source)target.replaceWith(source);
   }
   slider.value=year;slider.style.setProperty('--pct',(year-1991)/35*100+'%');
   mount();
  }else render();
 }
 return {intro,bar,rail,back,home,linux,updateLink,change,mount,renderScene,special,isTree,liveYear,anatomyLabel,selectedName,
  get os(){return os},get space(){return space},reset(){camera=defaultCamera()}};
})();
