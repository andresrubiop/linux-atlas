// Hardware histories use the same objects and sources as the two edition viewers.
const hardwareAtlas=(()=>{
 const title=()=>L('Evolución de requisitos','Hardware requirements over time','Évolution des prérequis','Evolució dels requisits','動作要件の変遷','Mutsurishkakunapa wiñaykawsay');
 const subtitle=()=>L('RAM y almacenamiento por versión','RAM and storage by release','RAM et stockage par version','RAM i espai per versió','バージョン別のメモリと容量','Sapan rikchaypa RAM, wakaychina kuskapash');
 const oldest=()=>L('Modelo compatible más antiguo','Oldest compatible model','Modèle compatible le plus ancien','Model compatible més antic','最も古い対応モデル','Ashtawan ñawpa llamkak hillay');
 const version=()=>L('Versión','Release','Version','Versió','バージョン','Rikchay');
 const storage=()=>L('Almacenamiento','Storage','Stockage','Emmagatzematge','ストレージ','Wakaychina kuska');
 const tiers=()=>[L('Mínimo','Minimum','Minimum','Mínim','最小','Ashtawan pishi'),L('Recomendado','Recommended','Recommandé','Recomanat','推奨','Alli llamkankapak')];
 const systemName=id=>releaseSystems[id].name;
 const button=(id,edition)=>action('hardware:'+(edition?'@'+EDITIONS.editions.indexOf(edition):id),I('chart-column',16)+title(),'btn hw-link');
 const specOf=e=>EDITIONS.requirements[e?.requirements];
 function alternatives(item){
  const row=releaseAtlas.records(item.system).find(r=>r.editions.includes(item));
  const choices=groups(item.system).flatMap(g=>g.points.filter(p=>p.row===row));
  if(!choices.length)return '';
  const label=L('Otras configuraciones con datos en esta versión','Other setups with data for this release','Autres configurations documentées pour cette version','Altres configuracions amb dades per a aquesta versió','この版で要件が分かる他の構成','Kay rikchaypa shuktak allichiykuna');
  return `<div class="hw-more"><p>${label}</p>${choices.map(p=>{
   const e=p.editions[0];
   return action('hardware:@'+EDITIONS.editions.indexOf(e),esc(e.edition),'');
  }).join('')}</div>`;
 }
 const state={id:'ubuntu',group:'',metric:'Ram',key:'',edition:null,all:false};
 const featured=['ubuntu','debian','mint','fedora','slack','windows','mac','android','ios'];
 const available=new Set(EDITIONS.editions.filter(specOf).map(e=>e.system));
 const dataCache=new Map();
 // Never combine boot memory with installed systems. Where configurations are
 // shared, show a single point per version, preserving the selected edition.
 function groupOf(e){
  const spec=specOf(e);
  if(spec?.note==='installRam')return 'iso';
  if(e.system==='fedora'){
   if(spec?.note==='defaultInstall')return 'desktop-Default';
   if(e.edition==='Workstation'||spec?.note==='workstation')return 'desktop-Workstation';
  }
  if(e.system==='centos'&&spec?.note==='liveInstall')return 'desktop-Live';
  if(['slack','mint','lmde','pi','sles','garuda','asahi','fedora','zorin'].includes(e.system))return e.type+'-'+e.edition;
  if(e.system==='ubuntu'&&e.edition==='Server · Cloud')return 'cloud';
  if(e.system==='ubuntu'&&e.edition==='Ubuntu Unity')return 'unity';
  return e.type;
 }
 function groupName(group){
  if(group==='iso')return L('Arranque del instalador','Installer startup','Démarrage de l’installeur','Arrencada de l’instal·lador','インストーラーの起動','Churakpa kallariy')+' · ISO';
  if(group==='desktop-Default')return L('Instalación predeterminada','Default installation','Installation par défaut','Instal·lació per defecte','標準インストール','Kallaripi akllashka churay');
  if(group==='desktop-Workstation'&&state.id==='fedora')return 'Workstation · GNOME';
  if(group==='desktop-Live')return 'LiveGNOME / LiveKDE';
  if(group==='cloud')return 'Server · Cloud';
  if(group==='unity')return 'Ubuntu Unity';
  const [role,...name]=group.split('-');
  const suffix=name.length?name.join('-'):state.id==='debian'&&role==='server'?
   L('Sin escritorio','No desktop','Sans bureau','Sense escriptori','デスクトップなし','Patakunak'):
   state.id==='windows'&&role==='server'?'Server Core':'';
  return releaseAtlas.category(role)+(suffix?' · '+suffix:'');
 }
 function groups(id){
  if(dataCache.has(id))return dataCache.get(id);
  const map=new Map();
  for(const row of releaseAtlas.records(id).slice().reverse()){
   for(const e of row.editions){
    const spec=specOf(e);
    if(!spec)continue;
    const name=groupOf(e);
    if(!map.has(name))map.set(name,{name,points:[],refs:[]});
    const g=map.get(name);
    const ref=spec.scope==='product'||(spec.scope==='device'&&!spec.model);
    const items=ref?g.refs:g.points;
    const found=items.find(p=>ref?p.spec===spec:p.row===row);
    if(found&&found.spec!==spec)throw new Error('Conflicting hardware profiles: '+id+' '+row.key+' '+name);
    if(found)found.editions.push(e);
    else items.push({row,spec,editions:[e]});
   }
  }
  const list=[...map.values()].sort((a,b)=>b.points.length-a.points.length);
  const featuredGroup={ubuntu:'desktop',mint:'desktop-Cinnamon',debian:'desktop',windows:'desktop',centos:'server'}[id];
  list.sort((a,b)=>Number(b.name===featuredGroup)-Number(a.name===featuredGroup));
  dataCache.set(id,list);
  return list;
 }
 const active=()=>groups(state.id).find(g=>g.name===state.group)||{name:'',points:[],refs:[]};
 function select(id,group='',metric='Ram',key='',edition=null){
  if(!Object.hasOwn(releaseSystems,id))return false;
  const list=groups(id);
  const g=list.find(o=>o.name===group)||list[0];
  if(group&&g?.name!==group)return false;
  const points=g?.points||[];
  if(key&&!points.some(p=>p.row.key===key)&&!edition)return false;
  Object.assign(state,{id,group:g?.name||'',metric,key:key||points.at(-1)?.row.key||'',edition,all:false});
  if(id==='ios')state.metric='model';
  else if(!['Ram','Disk'].includes(metric)||!points.some(p=>hasMetric(p,metric))){
   state.metric=points.some(p=>hasMetric(p,'Ram'))?'Ram':'Disk';
  }
  return true;
 }
 function open(id){
  const e=id?.startsWith('@')?EDITIONS.editions[Number(id.slice(1))]:null;
  if(e){
   const group=groups(e.system).find(g=>g.name===groupOf(e));
   const row=releaseAtlas.records(e.system).find(r=>r.editions.includes(e));
   select(e.system,group?.name,'Ram',row.key,e);
   if(!group||!specOf(e))state.group='';
  }else if(!select(id||'ubuntu'))return;
  navigate('requirements',true);
 }
 function restore(parts){
  if(parts.length>5)return false;
  let [id='ubuntu',group,metric,key,edition]=parts;
  // Older public dashboards used the installer label as the SLES record key.
  if(id==='sles'&&key==='15 SP7')key='15.7';
  if(id==='fedora'&&group==='desktop-GNOME'&&key&&Number(key)>=20&&Number(key)<=29)group='desktop-Default';
  if(metric&&!['Ram','Disk','model'].includes(metric))return false;
  if(!Object.hasOwn(releaseSystems,id))return false;
  const e=edition&&releaseAtlas.records(id).find(r=>r.key===key)?.editions.find(x=>x.edition===edition);
  if(edition&&!e)return false;
  if(e&&group&&groupOf(e)!==group)return false;
  if(!select(id,group,metric,key,e))return false;
  if(e&&(!group||!specOf(e)))state.group='';
  return true;
 }
 function route(){
  const parts=[state.id];
  if(state.group||state.key)parts.push(state.group,state.metric);
  if(state.key)parts.push(state.key);
  if(state.edition&&state.key)parts.push(state.edition.edition);
  return '#requirements/'+parts.map(encodeURIComponent).join('/');
 }
 const hasMetric=(p,m)=>p.spec['min'+m]||p.spec['rec'+m];
 const year=p=>p.row.date?.slice(0,4)||p.row.year||p.editions[0].year||'';
 const edition=p=>p.editions.includes(state.edition)?state.edition:p.editions[0];
 // Scale only unqualified comparable quantities. Source strings are retained
 // for labels and the data table. SI and IEC units have distinct multipliers.
 function bytes(value){
  const m=value?.match(/^(\d+(?:\.\d+)?) (MB|MiB|GB|GiB)$/);
  return m?Number(m[1])*({MB:1e6,MiB:2**20,GB:1e9,GiB:2**30})[m[2]]:null;
 }
 const number=(n,d=1)=>Intl.NumberFormat(lang,{maximumFractionDigits:d}).format(n);
 const pair=(p,m=state.metric)=>['min','rec'].map(k=>p.spec[k+m]);
 function summary(points,m){
  const series=[0,1].map(i=>points.map(p=>({p,label:pair(p,m)[i]})).filter(x=>bytes(x.label)));
  const i=Number(series[1].length>series[0].length);
  const rows=series[i],start=rows[0],end=rows.at(-1);
  const change=rows.length>1?(bytes(end.label)/bytes(start.label)-1)*100:null;
  return `<button type="button" class="hw-stat" data-hw-metric="${m}" aria-pressed="${m===state.metric}" ${!points.some(p=>hasMetric(p,m))?'disabled':''}>
   <span>${I(m==='Ram'?'cpu':'server',17)} ${m==='Ram'?'RAM':storage()}${end?' · '+tiers()[i]:''}</span>
   <strong>${rows.length>1?start.label+' → ':''}${end?.label||'—'}${change!==null?`<em>${change>0?'+':''}${number(change)}%</em>`:''}</strong>
   <small>${end?esc((rows.length>1?start.p.row.key+' → ':'')+end.p.row.key):'—'}</small>
   </button>`;
 }
 function field(id,title,body){
  return `<label class="ed-field"><span>${title}</span><select id="hw-${id}">${body}</select></label>`;
 }
 const option=(key,label,current)=>`<option value="${esc(key)}" ${current===key?'selected':''}>${esc(label)}</option>`;
 function controls(g){
  const systems=releaseCatalog.slice().sort((a,b)=>a.name.localeCompare(b.name,lang));
  const labels=[L('Con requisitos','With requirements','Avec prérequis','Amb requisits','要件あり','Mutsurishkayuk'),L('Resto del catálogo','Rest of catalog','Reste du catalogue','Resta del catàleg','その他のシステム','Shuktak llikakuna')];
  const trends=systems.filter(o=>available.has(o.id)&&groups(o.id).some(group=>group.points.length>1));
  labels.unshift(L('Con varias versiones','Multiple releases','Plusieurs versions','Diverses versions','複数の版あり','Tawka rikchaykunawan'));
  const sets=[trends,systems.filter(o=>available.has(o.id)&&!trends.includes(o)),systems.filter(o=>!available.has(o.id))];
  const choices=labels.map((label,i)=>`<optgroup label="${label} · ${sets[i].length}">${sets[i].map(o=>option(o.id,o.name,state.id)).join('')}</optgroup>`).join('');
  const fallback=state.edition&&!g.name?option('',state.edition.edition,''):'';
  const extra=state.edition&&!g.points.some(p=>p.row.key===state.key)?option(state.key,state.key+' · —',state.key):'';
  const variant=L('Edición o configuración','Edition or setup','Édition ou configuration','Edició o configuració','エディションと構成','Laya uta allichiy');
  return `<div class="hw-shortcuts">${featured.map(id=>`<button type="button" data-hw-id="${id}" aria-pressed="${id===state.id}">${logo(id,18)}${esc(systemName(id))}</button>`).join('')}</div>
   <div class="hw-controls">${field('system',T('Sistema','System'),choices)}
    ${groups(state.id).length?field('group',variant,fallback+groups(state.id).map(o=>option(o.name,groupName(o.name),g.name)).join('')):''}
    ${g.points.length?field('version',version(),extra+g.points.slice().reverse().map(p=>option(p.row.key,p.row.key+(year(p)?' · '+year(p):''),state.key)).join('')):''}
   </div>`;
 }
 function delta(points,p){
  if(state.metric==='model')return '';
  const earlier=points.slice(0,points.indexOf(p)).reverse();
  return pair(p).map((v,i)=>{
   if(!bytes(v))return '';
   const prior=earlier.find(x=>bytes(pair(x)[i]));
   if(!prior)return '';
   const diff=(bytes(v)/bytes(pair(prior)[i])-1)*100;
   return `<span>${tiers()[i]} <b>${diff>0?'+':''}${number(diff)}%</b> vs. ${esc(prior.row.key)}</span>`;
  }).join('');
 }
 function profile(p,points){
  const item=edition(p);
  const jump=action('releaseEdition:'+EDITIONS.editions.indexOf(item),I('file-text',15)+L('Abrir ficha','Open profile','Ouvrir la fiche','Obre la fitxa','詳細を開く','Willayta paskay'),'btn');
  return `<aside class="hw-profile" aria-live="polite">
    <div class="hw-profile-head">${logo(state.id,32)}<div><small>${year(p)} · ${esc(item.edition)}</small><h2>${esc(systemName(state.id))} ${esc(p.row.key)}</h2></div></div>
    ${p.editions.length>1?field('edition',L('Edición','Edition','Édition','Edició','エディション','Laya'),p.editions.map(e=>option(e.edition,e.edition,item.edition)).join('')):''}
    ${editionAtlas.requirements(item,false)}
    ${points?`<div class="hw-delta">${delta(points,p)}</div>`:''}
    ${jump}
   </aside>`;
 }
 function stepper(points,selected){
  const i=points.indexOf(selected);
  if(i<0||points.length<2)return '';
  const step=(offset,icon,label)=>{
   const target=points[i+offset];
   const hint=label+(target?' · '+target.row.key:'');
   return `<button type="button" data-hw-step="${offset}" aria-label="${esc(hint)}" title="${esc(hint)}" ${target?'':'disabled'}>${I(icon,18)}</button>`;
  };
  return `<div class="hw-stepper">
    ${step(-1,'chevron-left',L('Versión anterior','Previous release','Version précédente','Versió anterior','前のバージョン','Ñawpa rikchay'))}
    <span>${i+1} / ${points.length}</span>
    ${step(1,'chevron-right',L('Versión siguiente','Next release','Version suivante','Versió següent','次のバージョン','Shamuk rikchay'))}
   </div>`;
 }
 function chart(points){
  const mobile=state.metric==='model';
  const selected=points.find(p=>p.row.key===state.key);
  const heading=mobile?oldest():state.metric==='Ram'?'RAM':storage();
  const max=Math.max(0,...points.flatMap(p=>pair(p).map(bytes)));
  const unit=max>=1e9?'GB':'MB', divisor=unit==='GB'?1e9:1e6;
  const ceiling=Math.ceil(max/divisor*10)/10;
  const legend=tiers().map((t,i)=>`<span><i class="hw-tone-${i}"></i>${t} <b>${selected?pair(selected)[i]||'—':'—'}</b></span>`).join('');
  const columns=points.map((p,i)=>{
   const values=pair(p);
   const text=mobile?p.spec.model:values.map((v,n)=>tiers()[n]+' '+(v||'—')).join(' · ');
   const bars=values.map((v,n)=>bytes(v)?`<i class="hw-tone-${n}" style="--level:${100*bytes(v)/divisor/ceiling}%"></i>`:'').join('');
   return `<button type="button" data-hw-point="${i}" aria-pressed="${state.key===p.row.key}" title="${esc(p.row.key+' · '+text)}" aria-label="${esc(p.row.key+' · '+year(p)+' · '+text)}">
    ${mobile?`<span class="hw-device">${I('tablet-smartphone',23)}${esc(p.spec.model)}</span>`:`<span class="hw-bars">${bars||'—'}</span>`}
    <b>${esc(p.row.key)}</b><small>${year(p)}</small></button>`;
  }).join('');
  const help=L('Selecciona una versión. Solo se grafican datos documentados.','Pick a release. Only documented data is plotted.','Sélectionnez une version. Seules les données documentées figurent ici.','Tria una versió. Només es mostren dades documentades.','バージョンを選択してください。確認できた値のみ表示します。','Shuk rikchayta akllay. Killkashka willayllami rikurin.');
  return `<div class="hw-chart">
    ${mobile?'':`<div class="hw-stats">${summary(points,'Ram')}${summary(points,'Disk')}</div>`}
    <div class="hw-chart-head"><h2>${heading}${mobile?'':' · '+unit}</h2>
     <div class="hw-key">${mobile?'':legend}</div></div>
    <div class="hw-plot ${mobile?'hw-models':''}">
     ${mobile?'':`<div class="hw-axis">${[1,.75,.5,.25,0].map(k=>`<span>${number(k*ceiling,3)}</span>`).join('')}</div>`}
     <div class="hw-scroll" role="group" aria-label="${heading}">${columns}</div>
    </div>
    <div class="hw-under"><div class="hw-help">${I('hand',15)}${help}</div>${stepper(points,selected)}</div>
    ${mobile?'':`<small class="hw-units">1 GB = 1 000 MB · 1 GiB = 1 024 MiB</small>`}
   </div>`;
 }
 function table(g){
  const byKey=new Map(g.points.map(p=>[p.row.key,p]));
  const rows=state.all?releaseAtlas.records(state.id).filter(r=>!r.base):g.points.map(p=>p.row).reverse();
  const all=L('Incluir las demás versiones del sistema','Include other system releases','Inclure les autres versions du système','Inclou les altres versions del sistema','システムの他の版も含める','Llikapa shuktak rikchaykunatapash rikuchiy');
  const headers=state.id==='ios'?[oldest()]:['RAM',storage()].flatMap(name=>tiers().map(t=>name+' · '+t)).concat('CPU');
  return `<section class="hw-table panel"><div><h2>${releaseAtlas.title()} · ${rows.length}</h2>
    ${g.points.length?`<label><input id="hw-all" type="checkbox" ${state.all?'checked':''}> ${all}</label>`:''}</div>
    <div class="hw-table-scroll" tabindex="0"><table><thead><tr><th>${version()}</th>${headers.map(t=>`<th>${t}</th>`).join('')}<th>${T('Referencia','Reference')}</th></tr></thead>
    <tbody>${rows.map(row=>{
     const p=byKey.get(row.key);
     const values=p?(state.id==='ios'?[p.spec.model]:[...pair(p,'Ram'),...pair(p,'Disk'),p.spec.cpu]):[];
     return `<tr class="${row.key===state.key?'hw-current':''}"><th scope="row"><button type="button" data-hw-release="${esc(row.key)}">${esc(row.key)} ${I('arrow-up-right',13)}</button></th>
      ${p?values.map(v=>`<td>${v?esc(v):'—'}</td>`).join(''):`<td colspan="${headers.length}">—</td>`}
      <td>${p?link(esc(p.spec.source),p.spec.source.endsWith('.deb')?'§3.4 · .deb':esc(new URL('https://'+p.spec.source).hostname.replace(/^www\./,'')))+(p.spec.ramSource?link(p.spec.ramSource,'RAM'):''):'—'}</td></tr>`;
    }).join('')}</tbody></table></div></section>`;
 }
 function render(){
  if(!state.group&&!state.edition)select(state.id);
  const g=active(),p=g.points.find(o=>o.row.key===state.key&&(!state.edition||o.editions.includes(state.edition)));
  const context=state.edition&&!p?{row:releaseAtlas.records(state.id).find(r=>r.key===state.key),editions:[state.edition],spec:specOf(state.edition)}:null;
  const refs=g.refs.filter(r=>r.spec!==context?.spec);
  const generic=L('Referencias generales y dispositivos','General guidance and devices','Références générales et appareils','Referències generals i dispositius','共通の目安と対応機器','Tukuy willay, hillaykunapash');
  const empty=L('Sin datos históricos para esta selección.','No historical data for this selection.','Aucune donnée historique pour cette sélection.','Sense dades històriques per a aquesta selecció.','この選択には履歴データがありません。','Kay akllaypak ñawpa willay mana tiyanchu.');
  return heading(title(),subtitle(),releaseAtlas.launchLink(state.id))+
   `<div id="hardware"><section class="hw-board panel">${controls(g)}
    ${g.points.length?`<div class="hw-grid">${chart(g.points)}${p?profile(p,g.points):profile(context)}</div>`:
     `<div class="hw-empty">${logo(state.id,36)}<div><h2>${esc(systemName(state.id))}</h2>${empty}</div>${releaseAtlas.launchLink(state.id)}</div>`}
    </section>
    ${context&&!g.points.length?`<section class="hw-refs panel">${profile(context)}</section>`:''}
    ${refs.length?`<section class="hw-refs panel"><h2>${generic}</h2>${refs.map(p=>profile(p)).join('')}</section>`:''}
    ${g.points.length||state.all?table(g):''}</div>`;
 }
 function align(){
  const scroll=$('.hw-scroll'),el=$('[data-hw-point][aria-pressed=true]');
  const tab=$('[data-hw-id][aria-pressed=true]');
  if(tab)tab.parentElement.scrollLeft=tab.offsetLeft-(tab.parentElement.clientWidth-tab.offsetWidth)/2;
  if(scroll&&el)scroll.scrollLeft=el.offsetLeft-(scroll.clientWidth-el.offsetWidth)/2;
 }
 function repaint(focus){
  const top=scrollY;
  studio.updateLink();
  $('main').innerHTML=render();
  align();
  $(focus)?.focus({preventScroll:true});
  scrollTo(0,top);
 }
 function pickPoint(point,focus){
  if(!point)return;
  const name=state.edition?.edition;
  state.key=point.row.key;
  state.edition=point.editions.length>1?point.editions.find(e=>e.edition===name)||null:null;
  repaint(focus);
 }
 document.addEventListener('keydown',e=>{
  const point=e.target.closest('[data-hw-point]');
  if(!point||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const buttons=[...point.parentElement.children];
  const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Number(point.dataset.hwPoint)+(e.key==='ArrowLeft'?-1:1);
  buttons[next]?.click();
 });
 document.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(id==='hw-system')select(value);
  else if(id==='hw-group')select(state.id,value,state.metric);
  else if(id==='hw-version')return pickPoint(active().points.find(p=>p.row.key===value),'#hw-version');
  else if(id==='hw-edition')state.edition=active().points.find(p=>p.row.key===state.key).editions.find(e=>e.edition===value);
  else if(id==='hw-all')state.all=e.target.checked;
  else return;
  repaint('#'+id);
 });
 document.addEventListener('click',e=>{
  const button=e.target.closest('#hardware button');
  if(!button)return;
  const {hwPoint,hwMetric,hwId,hwRelease,hwStep}=button.dataset;
  if(hwStep){
   const points=active().points;
   const i=points.findIndex(p=>p.row.key===state.key)+Number(hwStep);
   const dir=points[i+Number(hwStep)]?Number(hwStep):-Number(hwStep);
   return pickPoint(points[i],`[data-hw-step="${dir}"]`);
  }
  if(hwRelease!==undefined){
   const p=active().points.find(o=>o.row.key===hwRelease);
   if(p)releaseAtlas.openEdition(edition(p));else releaseAtlas.open(state.id,hwRelease);
   return;
  }
  if(hwId){select(hwId);repaint('[data-hw-id][aria-pressed=true]')}
  if(hwMetric){state.metric=hwMetric;repaint('[data-hw-metric][aria-pressed=true]')}
  if(hwPoint!==undefined)pickPoint(active().points[Number(hwPoint)],'[data-hw-point][aria-pressed=true]');
 });
 return {render,open,button,alternatives,title,subtitle,oldest,align,restore,route,groups};
})();
