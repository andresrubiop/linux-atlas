// This browser indexes actual releases from source snapshots and the edition museum.
const releaseAtlas = (() => {
 const state = { system:'ubuntu', family:'', key:'26.04', query:'', photos:false, external:false, updates:false, parent:'', types:new Set(), page:0, edition:null };
 const pageSize = 16;
 const categoryIds = ['desktop','server','mobile','other','unknown'];
 const allLabel = () => L('Todos los tipos','All types','Tous les types','Tots els tipus','すべての種類','Tukuy layakuna');
 const title = () => L('Versiones','Releases','Versions','Versions','リリース','Rikchaykuna');
 const category = id => ({
  desktop:L('Escritorio','Desktop','Bureau','Escriptori','デスクトップ','Pataku'),
  server:L('Servidor','Server','Serveur','Servidor','サーバー','Karak'),
  mobile:mobileLabel(),
  other:L('Otras','Other','Autres','Altres','その他','Shuktakkuna'),
  unknown:L('Sin clasificar','Unclassified','Non classé','Sense classificar','未分類','Mana rakishka')
 })[id];
 const kindLabel = id => ({
  setup:L('Configuración documentada','Documented setup','Configuration documentée','Configuració documentada','文書化された構成','Killkashka allichiy'),
  series:L('Serie','Series','Série','Sèrie','系列','Rikchay tantachishka'),
  snapshot:L('Imagen fechada','Dated image','Image datée','Imatge datada','日付付きイメージ','Punchayuk shuyu'),
  point:L('Actualización puntual','Point release','Version intermédiaire','Actualització puntual','ポイントリリース','Rikchaypa mushukyachiy'),
  release:L('Lanzamiento','Release','Publication','Llançament','リリース','Llukshishka rikchay')
 })[id];

 // Base releases and point releases are different keys. Only verified aliases share a key.
 function editionKey(system, name) {
  let key = name.replace(/ LTS$/,'');
  if (system==='redhat' && key==='9 Shrike') return '9';
  if (system==='elementary' && key==='7.0') return '7';
  if (system==='debian') {
   if (/^(?:[789]|1[0-3])$/.test(key)) return key+'.0';
   const version = key.match(/^\d+(?:\.\d+)?(?= )/)?.[0];
   return version && !version.includes('.') ? version+'.0' : version || key;
  }
  if (system==='mint' || system==='lmde') return key.split(' ')[0];
  if (system==='centos') return key.replace(/^(\d+\.\d+) \((\d+)\)$/,'$1.$2');
  if (system==='android') return key.replace(/^AOSP /,'');
  return key;
 }

 const cached = new Map();
 function records(system) {
  if(cached.has(system))return cached.get(system);
  const byKey = new Map(Object.entries(RELEASE_INDEX.systems[system] || {}).map(([key,row])=>[
   key, {...row, key, types:new Set(row.types || []), editions:[]}
  ]));
  for(const [label,entry] of Object.entries(RELEASE_ARCHIVE.systems[system] || {})){
   const key=editionKey(system,label);
   const current=byKey.get(key);
   const types=new Set([...(current?.types || []), ...(entry.types || [])]);
   byKey.set(key,{...entry,...current,key,types,editions:[],archiveURL:entry.url});
  }
  const merged = EDITIONS.editions.filter(row => row.system===system);
  for(const edition of merged){
   const key = editionKey(system,edition.release);
   if(!byKey.has(key)){
    byKey.set(key,{key,label:edition.release,url:'https://'+edition.source,year:edition.year,
       kind:edition.configuration?'setup':edition.release==='Rolling'?'series':'release',types:new Set(),editions:[]});
   }
   const row=byKey.get(key);
   row.editions.push(edition);
   row.types.add(edition.type);
   if(!row.year && edition.year) row.year=edition.year;
   if(edition.release.includes(' LTS') && !row.label.includes(' LTS')) row.label=edition.release;
  }
  for(const row of byKey.values()) {
   const update = RELEASE_UPDATES[system]?.[row.key];
   const confirmedDate = RELEASE_NOTES[system]?.[row.key]?.date || update?.date;
   if(confirmedDate) row.date = confirmedDate;
   if(update) row.kind = 'point';
   if(!row.types.size) row.types.add('unknown');
  }
  const compare = new Intl.Collator('en',{numeric:true});
  // Leap 42.x preceded Leap 15.x.
  const numberKey = row => system==='leap'?row.key.replace(/^42\./,'14.'):row.key.replace(/^Core /,'');
  const time = row => row.date || row.imageDate || (row.year ? String(row.year).padEnd(10,'-') : '');
  const rows=[...byKey.values()].sort((a,b)=>{
   if(!!a.base!==!!b.base)return a.base?1:-1;
   if(['windows','mac','ios'].includes(system))return time(b).localeCompare(time(a))||compare.compare(b.key,a.key);
   if(a.kind==='snapshot' && b.kind==='snapshot' && time(a) && time(b)) {
    const order=time(b).localeCompare(time(a));
    if(order)return order;
   }
   if(/^\d/.test(numberKey(a)) && /^\d/.test(numberKey(b))) return compare.compare(numberKey(b),numberKey(a));
   return time(b).localeCompare(time(a)) || compare.compare(b.key,a.key);
  });
  cached.set(system,rows);
  return rows;
 }
 function prepare(system, release='', edition=null) {
  if (!releaseSystems[system]) return;
  if (state.family && releaseSystems[system].f!==state.family) state.family='';
  state.system=system;
  state.key=release ? editionKey(system,release) : '';
  state.query='';
  state.photos=false;
  state.external=false;
  state.updates=false;
  state.parent='';
  state.types.clear();
  state.page=0;
  state.edition=edition;
  state.updates=!!records(system).find(row=>row.key===state.key)?.base;
  const i=filterRows().findIndex(row=>row.key===state.key);
  if (i>=0) state.page=Math.floor(i/pageSize);
 }
 function open(system, release='', edition=null){
  if(!releaseSystems[system])return;
  prepare(system,release,edition);
  navigate('releases',page!=='releases');
 }
 function route(){
  const parts=[state.system,state.key];
  const selected=EDITIONS.editions[state.edition];
  if(selected)parts.push(selected.edition);
  return '#release/'+parts.map(encodeURIComponent).join('/');
 }
 function restore(parts){
  const [system,version,choice]=parts;
  if(!Object.hasOwn(releaseSystems,system)||parts.length>3)return false;
  const row=records(system).find(r=>r.key===version);
  if(!row)return false;
  const item=row.editions.find(e=>e.edition===choice);
  prepare(system,version,item?EDITIONS.editions.indexOf(item):null);
  return true;
 }
 function openEdition(row) {
  open(row.system,row.release,EDITIONS.editions.indexOf(row));
  if(matchMedia('(max-width:700px)').matches) showCard();
 }
 function showCard(){
  const card=$('#release-card');
  if(!card)return;
  card.focus({preventScroll:true});
  card.scrollIntoView({block:'start'});
 }
 function launchLink(id, text=title()) {
  return action('releases:'+id,I('list',16)+text,'btn');
 }
 const formatted=n=>new Intl.NumberFormat(lang).format(n);
 const selectedSystem=()=>releaseSystems[state.system];
 // The browser's generic Quechua fallback can return Spanish months for Ecuador.
 const kichwaMonths=['kamay','panchiy','pawkar','ayriwa','aymuray','inti','purun','chakmay','kuya','yaku','ayar','kapak'];
 function rowDate(row,day=row.date || row.imageDate) {
  if(lang==='qu-EC'&&day){
   const [year,month,date]=day.split('-');
   if(date&&kichwaMonths[+month-1])return [+date,kichwaMonths[+month-1],year].join(' ');
  }
  const opts={year:'numeric',month:'short',day:'numeric',timeZone:'UTC'};
  return day ? new Intl.DateTimeFormat(lang,opts).format(new Date(day+'T00:00:00Z')) : row.year || '';
 }
 function hasCapture(row){
  return row.editions.some(e=>(!state.types.size||state.types.has(e.type)) && editionAtlas.photoFor(e));
 }
 const updateText=()=>L('Actualizaciones y compilaciones','Updates and builds','Mises à jour et builds','Actualitzacions i compilacions','更新とビルド','Mushukyachiykuna, hatarichishkakunapash');
 function hasExternal(row){
  return !!row.external||row.editions.some(e=>e.external&&(!state.types.size||state.types.has(e.type)));
 }
 function inScope(row){
  if(state.updates)return !!row.base&&(!state.parent||row.base===state.parent);
  return !row.base||!!norm(state.query);
 }
 function filterRows() {
  const term=norm(state.query);
  const matches=records(state.system).filter(row =>
   inScope(row) && (!state.external||hasExternal(row)) && (!state.photos || hasCapture(row)) &&
   (!state.types.size || [...state.types].some(id=>row.types.has(id))) &&
   (!term || norm([row.key,row.label,row.kb,row.build,row.product,row.patch,row.date??'',row.imageDate??'',row.year??'',row.codename??'',
     ...(row.desktops || []),...(row.architectures || []),
     ...row.editions.map(e=>[e.release,e.edition,e.environment].join(' '))].join(' ')).includes(term)));
  const exact=term&&matches.findIndex(row=>norm(row.key)===term);
  if(exact>0)matches.unshift(...matches.splice(exact,1));
  return matches;
 }
 function chips(types) {
  return [...types].map(id=>`<span class="rel-tag rel-${id}">${category(id)}</span>`).join('');
 }
 function press(key,value,body,isActive){
  return `<button type="button" data-rel-control="${key}" data-rel-value="${esc(value)}" ${key==='row'?'aria-controls="release-card"':''} aria-pressed="${isActive}">${body}</button>`;
 }
 function filters(){
  const name=L('Filtrar por tipo','Filter by type','Filtrer par type','Filtra per tipus','種類で絞り込む','Layaman shina akllay');
  const icon={desktop:'monitor',server:'server',mobile:'tablet-smartphone',other:'boxes',unknown:'circle-help'};
  const source=records(state.system);
  const updates=source.filter(row=>row.base).length;
  const external=source.filter(row=>hasExternal(row)&&(!state.types.size||[...state.types].some(t=>row.types.has(t)))).length;
  const webLabel=L('Captura externa','External screenshot','Capture externe','Captura externa','外部の画像','Kancha shuyu');
  const captures=source.filter(hasCapture).length;
  const photoLabel=L('Con captura','With screenshot','Avec capture','Amb captura','画像あり','Shuyuyuk');
  const totals = {};
  for(const row of source.filter(inScope)) for(const id of row.types) totals[id]=(totals[id]||0)+1;
  return `<div class="rel-filter" role="group" aria-label="${name}">
    ${press('type','all',allLabel(),!state.types.size)}
    ${categoryIds.filter(id=>totals[id]||(!updates&&!['unknown','mobile'].includes(id))).map(id=>press('type',id,
     I(icon[id],15)+`<span>${category(id)}</span><small>${formatted(totals[id]||0)}</small>`,state.types.has(id))).join('')}
    ${updates?press('updates','only',I('layers-3',15)+`<span>${updateText()}${state.parent?' · '+esc(state.parent):''}</span><small>${formatted(state.parent?source.filter(inScope).length:updates)}</small>`,state.updates):''}
    ${external||state.external?press('external','only',I('external-link',15)+`<span>${webLabel}</span><small>${formatted(external)}</small>`,state.external):''}
    ${captures||state.photos?press('photos','only',I('monitor',15)+`<span>${photoLabel}</span><small>${formatted(captures)}</small>`,state.photos):''}
   </div>`;
 }
 function selector(){
  const groups = [
   [L('Con historial documentado','With documented history','Avec historique documenté','Amb historial documentat','履歴の収録あり','Killkashka wiñaykawsaywan'),true],
   [L('Resto del catálogo','Rest of the catalog','Reste du catalogue','Resta del catàleg','その他のシステム','Shuk llikakuna'),false]
  ];
  const ordered=releaseCatalog.filter(o=>!state.family||o.f===state.family).sort((a,b)=>a.name.localeCompare(b.name,lang));
  const known=new Set([...Object.keys(RELEASE_INDEX.systems),...Object.keys(RELEASE_ARCHIVE.systems),...EDITIONS.editions.filter(e=>!e.configuration).map(e=>e.system)]);
  return `<label class="rel-field"><span>${T('Sistema','System')}</span><select id="rel-system">
    ${groups.map(([label,present])=>`<optgroup label="${esc(label)}">${ordered.filter(o=>known.has(o.id)===present)
      .map(o=>`<option value="${o.id}"${state.system===o.id?' selected':''}>${esc(o.name)}</option>`).join('')}</optgroup>`).join('')}
   </select></label>`;
 }
 function familySelector(){
  return `<label class="rel-field"><span>${T('Familia','Family')}</span><select id="rel-family">
   <option value="">${T('Todas las familias','All families')}</option>
   ${releaseFamilies.map(f=>`<option value="${f}"${state.family===f?' selected':''}>${releaseFamily(f)}</option>`).join('')}
  </select></label>`;
 }
 function chooseEdition(row) {
  const items=row.editions.filter(e=>(!state.external||e.external)&&(!state.photos||editionAtlas.photoFor(e))&&(!state.types.size||state.types.has(e.type)));
  const selected=items.find(e=>EDITIONS.editions.indexOf(e)===state.edition) ||
    items.find(e=>editionAtlas.photoFor(e)) || items[0];
  return {items,selected};
 }
 function availableLinks(row,edition) {
  const urls = new Set([row.url,row.archiveURL,edition && 'https://'+edition.source]);
  const shot = edition && editionAtlas.photoFor(edition);
  if(shot)urls.delete('https://'+shot.url);
  return [...urls].filter(url=>url?.startsWith('https://'));
 }
 function contextLinks(){
  const o=selectedSystem();
  const refs=Object.entries({...RELEASE_ARCHIVE.indexes[o.id],...RELEASE_INDEX.indexes[o.id]});
  const heading=L('Archivos consultados','Indexes consulted','Archives consultées','Arxius consultats','参照した公開履歴','Rikushka willay wakaychikuna');
  if(!refs.length) return `<div class="rel-index-links rel-ref">
   ${o.url?link(esc(o.url),T('Referencia','Reference')):''}
   ${o.ref&&o.ref!==o.url?link(esc(o.ref),L('Fuente complementaria','Supplementary source','Source complémentaire','Font complementària','補助資料','Yapashka pukyu')):''}
   </div>`;
  return `<details class="rel-index-links"><summary>${heading}</summary><ul>${refs.map(([url,kind])=>
    `<li>${link(esc(url.slice(8)),esc(new URL(url).hostname))}${kind==='supplement'?' · '+L('Fuente complementaria','Supplementary source','Source complémentaire','Font complementària','補助資料','Yapashka pukyu'):''}</li>`).join('')}</ul></details>`;
 }
 // Keep the atlas offline until the reader requests an official remote image.
 const official=edition=>edition?.external?.startsWith('www.linuxmint.com/pictures/screenshots/');
 function remotePhoto(edition){
  const label=L('Cargar en la ficha','Load in profile','Charger dans la fiche','Carrega a la fitxa','詳細に読み込む','Willaypi rikuy');
  return `<div class="rel-no-photo"><button class="btn" type="button" data-load-shot="${EDITIONS.editions.indexOf(edition)}">${I('images',16)}${label}</button> ${externalShot(edition)} <span role="status"></span></div>`;
 }
 document.addEventListener('click',async e=>{
  const button=e.target.closest('[data-load-shot]');
  if(!button||button.disabled)return;
  const row=EDITIONS.editions[Number(button.dataset.loadShot)];
  if(!official(row))return;
  const box=button.parentElement;
  const status=$('[role=status]',box);
  button.disabled=true;
  status.textContent=L('Cargando…','Loading…','Chargement…','Carregant…','読み込み中…','Apamun…');
  const img=new Image();
  img.referrerPolicy='no-referrer';
  img.src='https://'+row.external;
  try{
   await img.decode();
   if(!button.isConnected)return;
   const caption=releaseSystems[row.system].name+' '+row.release+' · '+row.edition;
   const figure=document.createElement('figure');
   figure.className='rel-capture';
   figure.innerHTML=editionAtlas.captureButton({src:img.src,caption})+`<figcaption>${esc(caption)} · ${externalShot(row)}</figcaption>`;
   box.replaceWith(figure);
   $('button',figure).focus({preventScroll:true});
  }catch{
   button.disabled=false;
   status.textContent=L('No se pudo cargar. Prueba el enlace oficial.','Could not load. Try the official link.','Échec du chargement. Essayez le lien officiel.','No s’ha pogut carregar. Prova l’enllaç oficial.','読み込めません。公式リンクをお試しください。','Mana apamuyta usharkachu. Kikin tinkiyta rikuy.');
  }
 });
 function photo(edition,row){
  const capture = edition && editionAtlas.photoFor(edition);
  if (capture) {
   const label=L('Captura de esta edición','Screenshot of this edition','Capture de cette édition','Captura d’aquesta edició','この版のスクリーンショット','Kay layapa shuyu');
   return `<figure class="rel-capture">${editionAtlas.captureButton(capture)}
    <figcaption>${label} · ${link(capture.url,esc(capture.credit))}</figcaption></figure>`;
  }
  if(official(edition))return remotePhoto(edition);
  if(edition?.external||row.external)return `<div class="rel-no-photo">${I('monitor',16)} ${externalShot(edition?.external?edition:row)}</div>`;
  if(row.base)return '';
  const search=L('Buscar en Wikimedia Commons','Search Wikimedia Commons','Chercher sur Wikimedia Commons','Cerca a Wikimedia Commons','ウィキメディア・コモンズで検索','Wikimedia Commonspi maskay');
  const term=[selectedSystem().name,'"'+row.key+'"',edition?.environment||edition?.edition||'', 'screenshot'].join(' ');
  const dest='commons.wikimedia.org/wiki/Special:MediaSearch?type=image&amp;search='+encodeURIComponent(term);
  return `<div class="rel-no-photo">${I('monitor',16)} ${L('Sin captura en el atlas para esta versión y edición.','No screenshot in the atlas for this release and edition.','Aucune capture dans l’atlas pour cette version et cette édition.','Cap captura a l’atles per a aquesta versió i edició.','このリリースと版の画像は未収録です。','Kay rikchaypa kay layapa shuyuka atlaspi mana tiyanchu.')} ${link(dest,search)}</div>`;
 }
 function releaseInfo(system,row) {
  const note=RELEASE_NOTES[system]?.[row.key];
  const facts=RELEASE_FACTS[system]?.[row.key];
  // The kernel history already contains translated notes for selected kernel versions.
  const kernel=system==='linux'&&KERNELS.find(item=>item[1]===row.key);
  return {
   summary:note?.summary?.[slots.get(lang)+2] || (kernel ? val(kernel,4) : ''),
   values:{...facts?.values,...note?.values,...(row.kernel?{kernel:row.kernel}:{})},
   sources:[...new Set([note?.source,facts?.source,row.components,kernel && row.url].filter(Boolean))]
  };
 }
 function factGrid(row,selected,values) {
  const exactDate = row.date && rowDate(row);
  const facts=[
   [L('Compilación','Build','Build','Compilació','ビルド','Hatarichishka'),row.build],
   ['KB',row.kb],
   ['Darwin',row.darwin],
   [L('Base de paquetes','Package base','Base de paquets','Base de paquets','パッケージの基盤','Kipikunapa sapi'),row.packageBase],
   [L('Nivel de parche','Patch level','Niveau de correctif','Nivell de pedaç','パッチレベル','Allichina pata'),row.patch],
   [L('Publicación','Published','Publication','Publicació','公開日','Llukshishka puncha'),exactDate],
   [L('Fecha de la imagen','Image date','Date de l’image','Data de la imatge','イメージの日付','Shuyupa puncha'),row.imageDate&&row.imageDate!==row.date&&rowDate(row,row.imageDate)],
   [L('Año documentado','Recorded year','Année documentée','Any documentat','記録年','Killkashka wata'),!exactDate&&!row.imageDate&&row.year],
   [L('Nombre en clave','Codename','Nom de code','Nom en clau','コードネーム','Pakashka shuti'),row.codename],
   [L('Tipo de registro','Record type','Type de fiche','Tipus de registre','収録区分','Killkashka laya'),kindLabel(row.kind)],
   [L('Núcleo de publicación','Release kernel','Noyau de la version','Nucli de la versió','公開時のカーネル','Llukshikpi charishka shunku'),values.kernel],
   [L('Nivel de API','API level','Niveau d’API','Nivell d’API','API レベル','API pata'),values.api],
   [L('Edición','Edition','Édition','Edició','エディション','Laya'),selected?.edition!==row.codename&&selected?.edition!==selected?.environment?selected?.edition:null],
   [L('Entorno o interfaz','Environment or interface','Bureau ou interface','Entorn o interfície','環境・インターフェース','Pataku uta tinkichik'),selected?editionAtlas.envName(selected):values.desktop||row.desktops?.join(' · ')],
   [L('Arquitecturas documentadas','Documented architectures','Architectures documentées','Arquitectures documentades','収録アーキテクチャ','Killkashka CPU layakuna'),row.architectures?.join(' · ')]
  ];
  return `<dl class="rel-facts">${facts.filter(([,value])=>value).map(([label,value])=>
   `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
 }
 function updateDetails(update) {
  if(!update)return '';
  const heading=L('Cambios documentados','Documented changes','Changements documentés','Canvis documentats','収録された変更点','Killkashka tikraykuna');
  const method=L('Incidencias distintas por sección de las notas oficiales.','Distinct issues per section of the official release notes.','Incidents distincts par section des notes officielles.','Incidències diferents per secció de les notes oficials.','公式リリースノートの各項目で重複を除いた件数です。','Kikin killkakunapa sapan rakipi chikan chikan pantaykuna.');
  const examples=L('Algunos paquetes con cambios','Selected packages with changes','Exemples de paquets modifiés','Alguns paquets amb canvis','変更されたパッケージの例','Wakin tikrashka kipikuna');
  const notes=L('Notas oficiales de esta versión','Official notes for this release','Notes officielles de cette version','Notes oficials d’aquesta versió','この版の公式リリースノート','Kay rikchaypa kikin killkay');
  const announcement=L('Anuncio de publicación','Release announcement','Annonce de publication','Anunci del llançament','リリース告知','Llukshishkapa willay');
  const areas={
   packages:L('Paquetes con correcciones','Packages with fixes','Paquets corrigés','Paquets corregits','修正対象パッケージ','Allichishka kipikuna'),
   advisories:L('Avisos de seguridad','Security advisories','Avis de sécurité','Avisos de seguretat','セキュリティ勧告','Wakaychiy willaykuna'),
   added:L('Paquetes añadidos','Added packages','Paquets ajoutés','Paquets afegits','追加パッケージ','Yapashka kipikuna'),
   removed:L('Paquetes retirados','Removed packages','Paquets retirés','Paquets retirats','削除パッケージ','Anchuchishka kipikuna'),
   installer:L('Instalación','Installation','Installation','Instal·lació','インストール','Churay'),
   upgrade:L('Actualización del sistema','System upgrade','Mise à niveau du système','Actualització del sistema','システムのアップグレード','Llikata mushukyachiy'),
   desktop:category('desktop'),
   server:L('Servidor y nube','Server and cloud','Serveur et cloud','Servidor i núvol','サーバーとクラウド','Karakwan puyu'),
   platform:L('Sistema base','Base system','Système de base','Sistema base','基本システム','Sapi llika'),
   hardware:L('Núcleo y hardware','Kernel and hardware','Noyau et matériel','Nucli i maquinari','カーネルとハードウェア','Shunku, hillaykunapash'),
   otherChanges:L('Otros cambios','Other changes','Autres changements','Altres canvis','その他の変更','Shuk tikraykuna')
  };
  const counts=Object.keys(areas).filter(id=>update.counts?.[id]);
  return `<section class="rel-update">
   ${counts.length?`<h3>${heading}</h3>
    ${update.announcement?`<p>${method}</p>`:''}
    <dl>${counts.map(id=>`<div data-update-area="${id}"><dt>${areas[id]}</dt><dd>${formatted(update.counts[id])}</dd></div>`).join('')}</dl>`:''}
   ${update.packages?.length?`<p class="rel-update-packages">${examples}
    ${update.packages.map(name=>`<code>${esc(name)}</code>`).join(' ')}</p>`:''}
   <div class="rel-ref">
    ${link(esc(update.source.slice(8)),update.source===update.announcement?announcement:notes)}
    ${update.announcement&&update.announcement!==update.source?link(esc(update.announcement.slice(8)),announcement):''}
   </div>
  </section>`;
 }
 function detail(row) {
  const system=selectedSystem();
  const {items,selected}=chooseEdition(row);
  const info=releaseInfo(system.id,row);
  const update=RELEASE_UPDATES[system.id]?.[row.key];
  const more=L('Elegir edición de esta versión','Choose an edition of this release','Choisir une édition de cette version','Tria una edició d’aquesta versió','このリリースの版を選択','Kay rikchaypa layata akllay');
  const notesTitle=L('Novedades de esta versión','What changed in this release','Nouveautés de cette version','Novetats d’aquesta versió','このリリースの変更点','Kay rikchaypa mushukkuna');
  const sourceLabel=L('Fuente de la versión','Release source','Source de la version','Font de la versió','リリースの出典','Rikchaypa pukyu');
  const technicalSource=L('Fuente de los datos técnicos','Technical data source','Source des données techniques','Font de les dades tècniques','技術情報の出典','Hillay willaypa pukyu');
  const noNotes=L('Notas de versión pendientes de documentar.','Release notes are awaiting documentation.','Notes de version à documenter.','Notes de versió pendents de documentar.','リリースノートは未収録です。','Kay rikchaypa willaykuna manarak killkashkachu.');
  const cardLabel=L('Ficha de versión','Release profile','Fiche de version','Fitxa de versió','リリース詳細','Rikchaypa willay');
  const systemLabel=L('Ficha general del sistema','System overview','Fiche générale du système','Fitxa general del sistema','システム概要','Llikapa tukuy willay');
  const back=L('Volver a la lista','Back to the list','Retour à la liste','Torna a la llista','リリース一覧に戻る','Rikchaykunaman kutiy');
  const children=!row.base&&records(state.system).filter(item=>item.base===row.key).length;
  const parentText=L('Versión de origen','Base release','Version de base','Versió de base','元のバージョン','Sapi rikchay');
  const exactId=selected && EDITIONS.editions.indexOf(selected);
  const urls=availableLinks(row,selected).filter(url=>![update?.source,update?.announcement].includes(url));
  return `<article class="rel-detail" id="release-card" tabindex="-1" aria-labelledby="release-card-title" data-release="${esc(row.key)}">
   <div class="rel-fiche-toolbar"><p>${I('file-text',15)}${cardLabel}</p>
    <button type="button" class="rel-back" data-rel-control="back">${I('arrow-left',15)}${back}</button>
   </div>
   <div class="rel-name">${logo(system.id,38)}<h2 id="release-card-title">${esc(row.product||system.name)} <span>${esc(row.label)}</span></h2></div>
   <div class="rel-type-tags">${chips(row.types)}</div>
   ${['windows','mac','ios','android'].includes(system.id)&&!row.base&&!selected?.image?`<div class="rel-mobile-logo">${holograms.markup(system.id)}</div>`:''}
   ${row.base||children?`<div class="rel-parent">${row.base?
    press('parent',row.base,parentText+' · '+esc(row.base),false):
    press('children',row.key,updateText()+' · '+formatted(children),false)}</div>`:''}
   ${items.length>1?`<div class="rel-variants" role="group" aria-label="${more}">${items.map(item=>{
    const idx=EDITIONS.editions.indexOf(item);
    return press('edition',String(idx),esc(item.edition)+(editionAtlas.photoFor(item)?I('monitor',14):''),item===selected);
   }).join('')}</div>`:''}
   ${official(selected)?photo(selected,row):''}
   ${selected && editionAtlas.photoFor(selected)?
    `<div class="rel-visual">${photo(selected,row)}${factGrid(row,selected,info.values)}</div>`:
    factGrid(row,selected,info.values)}
   <section class="rel-notes">
    ${info.summary?`<h3>${notesTitle}</h3><p>${esc(info.summary)}</p>`:!selected&&!update&&!row.media?.length&&!Object.keys(info.values).length?`<p class="rel-summary">${noNotes}</p>`:''}
    <div class="rel-ref">
     ${info.sources.map((url,i)=>link(esc(url.slice(8)),i===0?(info.summary?T('Documentación','Documentation'):technicalSource):esc(new URL(url).hostname))).join('')}
     ${urls.filter(url=>!info.sources.includes(url)).map((url,i)=>link(esc(url.slice(8)),i===0?sourceLabel:esc(new URL(url).hostname))).join('')}
    </div>
   </section>
   ${updateDetails(update)}
   ${row.media?.length?`<details class="rel-index-links rel-media">
    <summary>${L('Imágenes conservadas','Archived images','Images conservées','Imatges conservades','保存されたイメージ','Wakaychishka shuyukuna')} · ${formatted(row.media.length)}</summary>
    <ul>${row.media.map(name=>`<li><code>${esc(name)}</code></li>`).join('')}</ul>
   </details>`:''}
   ${system.id!=='linux'&&!official(selected)&&(!selected||!editionAtlas.photoFor(selected))?photo(selected,row):''}
   ${selected?editionAtlas.requirements(selected):!row.base&&system.id!=='linux'?`<p class="rel-summary">
    ${L('Requisitos de esta versión pendientes de documentar.','Requirements for this release are awaiting documentation.','Configuration requise pour cette version à documenter.','Requisits d’aquesta versió pendents de documentar.','この版の動作要件は未収録です。','Kay rikchaypa mutsurishkakuna manarak killkashkachu.')}</p>`:''}
   <div class="rel-ref rel-secondary">
    ${selected?screenPair.button(selected):''}
    ${selected?action('museumEdition:'+exactId,I('monitor',16)+L('Ver en Desktop Time Machine','View in Desktop Time Machine','Voir dans le musée des bureaux','Mostra a la màquina del temps dels escriptoris','デスクトップのタイムマシンで開く','Patakukunapa pacha ñanpi rikuy'),'btn'):''}
    ${action(releaseProfile(system.id),I('external-link',15)+systemLabel,'btn')}
   </div>
   ${contextLinks()}
   ${projectDetails(system, true)}
   </article>`;
 }

 function projectDetails(system, collapsed=false){
  const range=[system.year,system.end].filter(Boolean).join(' – ');
  const parent=releaseSystems[system.p];
  const info=RELEASE_ARCHIVE.projects[system.id];
  const scope=L('Datos del proyecto','Project context','Données du projet','Dades del projecte','プロジェクトの概要','Llamkaypa willaykuna');
  const facts=[
   [T('Registro','Record'),range],
   [T('Familia','Family'),releaseFamily(system.f)],
   [T('Origen','Origin'),parent?.name],
   [L('Otros nombres','Other names','Autres noms','Altres noms','別名','Shuktak shutikuna'),system.aka],
   [L('Escritorios del proyecto','Project desktops','Bureaux du projet','Escriptoris del projecte','プロジェクトのデスクトップ','Llamkaypa patakukuna'),info?.desktops?.join(' · ')],
   [L('Arquitecturas del proyecto','Project architectures','Architectures du projet','Arquitectures del projecte','プロジェクトのアーキテクチャ','Llamkaypa CPU layakuna'),info?.architectures?.join(' · ')]
  ];
  const content=`<dl class="rel-project-facts">${facts.filter(([,value])=>value).map(([label,value])=>
   `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
   <p>${esc(releaseIntro(system.id))}</p>
   ${info?link(esc(info.source.slice(8)),esc(new URL(info.source).hostname)):''}`;
  return collapsed?`<details class="rel-index-links rel-project"><summary>${scope}</summary>${content}</details>`:content;
 }
 function empty(){
  const system = selectedSystem();
  const hasHistory=records(state.system).length>0;
  const note=hasHistory?L('No hay versiones que coincidan con estos filtros.','No releases match these filters.','Aucune version ne correspond à ces filtres.','Cap versió coincideix amb aquests filtres.','条件に一致するリリースがありません。','Kay akllaywan rikchay mana taririnchu.') :
   L('Historial de versiones pendiente de documentar.','Release history is awaiting documentation.','Historique des versions à documenter.','Historial de versions pendent de documentar.','リリース履歴は調査中です。','Rikchaykunapa wiñaykawsay manarak killkashkachu.');
  const context=hasHistory?'':projectDetails(system);
  return `<article class="rel-empty" aria-labelledby="rel-project-title">
    <div class="rel-name">${logo(system.id,36)}<h2 id="rel-project-title">${esc(system.name)}</h2></div>
    <p>${note}</p>${context}${contextLinks()}
    ${action(releaseProfile(system.id),T('Ver ficha','View profile'),'btn')}</article>`;
 }
 function resultPanel(){
  const rows = filterRows();
  if(!rows.length){state.key='';state.edition=null;studio.updateLink();return empty()}
  state.page=Math.max(0,Math.min(state.page,Math.ceil(rows.length/pageSize)-1));
  const list=rows.slice(state.page*pageSize,(state.page+1)*pageSize);
  const current=list.find(row=>row.key===state.key)||list[0];
  if(state.key!==current.key)state.edition=null;
  state.key=current.key;
  const item=chooseEdition(current).selected;
  state.edition=item?EDITIONS.editions.indexOf(item):null;
  studio.updateLink();
  const label=L('Lista de versiones','Release list','Liste des versions','Llista de versions','リリース一覧','Rikchaykunapa shutikuna');
  const countLabel=(lang==='qu-EC'||rows.length===1)?L('versión','release','version','versió','件','rikchay'):title().toLocaleLowerCase(lang);
  const pagination=(rows.length>pageSize)?`<div class="rel-pages">
   <button type="button" data-rel-control="page" data-rel-value="-1" ${state.page===0?'disabled':''} aria-label="${T('Anterior','Previous')}">${I('chevron-left',18)}</button>
   <span>${state.page+1} / ${Math.ceil(rows.length/pageSize)}</span>
   <button type="button" data-rel-control="page" data-rel-value="1" ${list.at(-1)===rows.at(-1)?'disabled':''} aria-label="${T('Siguiente','Next')}">${I('chevron-right',18)}</button>
  </div>`:'';
  return `<div class="rel-layout">
   <section class="rel-list-panel" aria-label="${label}"><div class="rel-count" aria-live="polite">
    <strong>${formatted(rows.length)} ${countLabel}</strong>${rows.length!==records(state.system).length?`<span>${formatted(records(state.system).length)} ${L('en el índice','in the index','dans l’index','a l’índex','件収録','shutikunapi')}</span>`:''}
   </div><div class="rel-list">${list.map(row=>press('row',row.key,`<span><strong>${esc(row.label)}</strong>
    ${row.codename?`<small>${esc(row.codename)}</small>`:''}</span><small>${rowDate(row)} ${hasCapture(row)?I('monitor',14):hasExternal(row)?I('external-link',14):''}</small>`,row===current)).join('')}</div>${pagination}</section>
   ${detail(current)}</div>`;
 }
 function pageMarkup(){
  const headingText=L('Visor de versiones','Release browser','Explorateur de versions','Visualitzador de versions','リリース一覧','Rikchaykunata rikuna');
  const description=L('Consulta lanzamientos, actualizaciones puntuales e imágenes fechadas por sistema.','Browse releases, point updates and dated images by system.','Parcourez les versions, les mises à jour et les images datées par système.','Consulta llançaments, actualitzacions puntuals i imatges datades per sistema.','システムごとにリリース、ポイント更新、日付付きイメージを確認できます。','Sapan llikapa rikchaykunata, mushukyachiykunata, punchayuk shuyukunata rikuy.');
  const terms=L('Buscar versión, año o entorno','Find a release, year or desktop','Chercher une version, une année ou un bureau','Cerca una versió, any o escriptori','版・年・デスクトップを検索','Rikchayta, watata uta patakuta maskay');
  const coverage=L('Índice de fuentes consultadas hasta','Sources indexed through','Sources indexées jusqu’au','Fonts indexades fins al','資料の確認日','Pukyukunata kay punchakama rikushkanchik');
  return heading(headingText,description,studio.back()+(state.system==='linux'?action('tab:kernel',I('cpu',16)+coreMenu(),'btn'):
    action('editions:'+state.system,I('monitor',16)+(lang==='qu-EC'?experiences().museum[1]:'Desktop Time Machine'),'btn')))+
    platformRail(state.system)+`<section class="panel rel-browser"><div class="rel-controls">${familySelector()}${selector()}
    <label class="rel-field"><span>${terms}</span><input type="search" id="rel-query" value="${esc(state.query)}" autocomplete="off"></label>
    </div><div id="rel-filters">${filters()}</div><div id="rel-results">${resultPanel()}</div>
    <p class="rel-coverage">${coverage} <time datetime="${RELEASE_ARCHIVE.checked||RELEASE_INDEX.checked}">${RELEASE_ARCHIVE.checked||RELEASE_INDEX.checked}</time>.</p></section>`;
 }
 function paint(key,value){
  const listScroll=$('.rel-list')?.scrollTop || 0;
  $('#rel-filters').innerHTML=filters();
  $('#rel-results').innerHTML=resultPanel();
  const focus=$$('[data-rel-control]').find(button=>button.dataset.relControl===key && button.dataset.relValue===value && !button.disabled);
  if(key==='row'||key==='edition') {
   const list=$('.rel-list');
   if(list)list.scrollTop=listScroll;
  }
  (focus||$('#rel-query')).focus({preventScroll:true});
 }
 document.addEventListener('change',e=>{
  const id=e.target.id;
  const value=e.target.value;
  if(id==='rel-family'){
   if(value&&!releaseFamilies.includes(value))return;
   state.family=value;
   if(value&&releaseSystems[state.system].f!==value) {
    const members=releaseCatalog.filter(o=>o.f===value).sort((a,b)=>a.name.localeCompare(b.name,lang));
    state.system=(members.find(o=>records(o.id).length)||members[0]).id;
   }
  } else if(id==='rel-system'&&releaseSystems[value]){
   state.system=value;
  } else return;
  state.key='';
  state.query='';
  state.photos=false;
  state.external=false;
  state.updates=false;
  state.parent='';
  state.types.clear();
  state.page=0;
  state.edition=null;
  render();
  $('#'+id).focus({preventScroll:true});
 });
 document.addEventListener('input',e=>{
  if(e.target.id!=='rel-query') return;
  state.query=e.target.value;
  state.key='';
  $('#rel-filters').innerHTML=filters();
  state.page=0;
  $('#rel-results').innerHTML=resultPanel();
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest('[data-rel-control]');
  if(!button)return;
  const {relControl:key,relValue:value}=button.dataset;
  if(key==='back'){
   $('.rel-list [aria-pressed="true"]')?.focus();
   return;
  }
  if(key==='parent'){open(state.system,value);showCard();return}
  if(key==='updates'||key==='children'){
   state.updates=key==='children'||!state.updates;
   state.parent=key==='children'?value:'';
   state.query=$('#rel-query').value='';
   state.photos=false;
   state.external=false;
   state.page=0;
   state.edition=null;
   state.types.clear();
  }
  if(key==='photos'||key==='external'){
   state.updates=false;
   state.parent='';
   state[key]=!state[key];
   if(state[key])state[key==='photos'?'external':'photos']=false;
   state.page=0;
   state.edition=null;
  }
  if(key==='type'){
   if(value==='all')state.types.clear();
   else if(state.types.has(value))state.types.delete(value);
   else state.types.add(value);
   if(!records(state.system).some(hasCapture))state.photos=false;
   if(!records(state.system).some(r=>hasExternal(r)&&[...state.types].some(t=>r.types.has(t)))&&state.types.size)state.external=false;
   state.page=0;
   state.edition=null;
  }
  if(key==='page')state.page+=Number(value);
  if(key==='row'){state.key=value;state.edition=null}
  if(key==='edition')state.edition=Number(value);
  paint(key,value);
  if(['row','edition','children','updates'].includes(key))revealAtlas($('.rel-detail'));
  if((key==='row'||key==='children') && matchMedia('(max-width:700px)').matches) showCard();
 });
 return {title,render:pageMarkup,open,openEdition,launchLink,records,route,restore};
})();
