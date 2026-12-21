"use strict";
const $=(q,base=document)=>base.querySelector(q);
const $$=(q,base=document)=>Array.from(base.querySelectorAll(q));
const getPref=(k,fallback)=>{try{return localStorage.getItem('atlas-'+k)||fallback}catch{return fallback}};
const setPref=(k,v)=>{try{localStorage.setItem('atlas-'+k,v)}catch{}};

const languages=[['es','Español'],['en','English'],['fr','Français'],['ca','Català'],['ja','日本語'],['qu-EC','Kichwa (Ecuador)']];
const slots=new Map(languages.map(([code],idx)=>[code,idx-2]));
// A shared link can preview a translation without changing a saved preference.
const linkedLanguage=new URLSearchParams(location.search).get('lang');
let lang=slots.has(linkedLanguage)?linkedLanguage:getPref('lang','es');
let dark=getPref('theme','dark')==='dark';
if(!slots.has(lang))lang='es';
function T(es,en){
 if(lang==='es')return es;
 if(lang==='en')return en;
 const value=I18N[es]?.[slots.get(lang)];
 if(!value)console.warn('Missing translation',lang,es);
 return value||en;
}
const val=(r,i)=>T(r[i],r[i+1]);
const many=(fr,ca,ja,qu)=>[fr,ca,ja,qu][slots.get(lang)];
const coreTitle=()=>T('Núcleo','Kernel');
const coreMenu=()=>many('Noyaux','Nuclis','カーネル','Shunkukuna')||'Kernels';
function profileText(o,second=false){
 const es=second?o.es2:o.es,en=second?o.en2:o.en;
 if(lang==='es'||lang==='en'||!o.archived)return T(es,en);
 const y=o.year,p=S[o.p].name,n=o.name,z=o.end,a=o.aka;
 if(second){
  const closing=z?many(`La période documentée se termine en ${z}.`,`El període documentat acaba el ${z}.`,`記録は${z}年までです。`,`Killkashka pachaka ${z} watapi tukurin.`):many('La source ne précise pas de date de fin. L’activité actuelle reste à confirmer.','La font no indica cap data de tancament. L’activitat actual resta per confirmar.','出典に終了日の記載はなく、現在の活動状況は未確認です。','Pukyupi tukurishka wata mana tiyanchu. Kunan llamkakunrachu, mana yachanchikchu.');
  return closing+(a?many(` Autres noms dans les archives · ${a}.`,` Altres noms a l’arxiu · ${a}.`,`記録上の別名は ${a} です。`,` Shuktak shutikuna · ${a}.`):'');
 }
 if(o===qubes)return many('Qubes OS repose sur l’hyperviseur Xen. Fedora correspond au domaine d’administration. Les machines virtuelles peuvent utiliser d’autres distributions.','Qubes OS fa servir l’hipervisor Xen. Fedora correspon al domini d’administració. Les màquines virtuals poden executar altres distribucions.','Qubes OS は Xen ハイパーバイザーを使います。Fedora 系なのは管理ドメインで、仮想マシンは別の配布版も実行できます。','Qubes OSka Xen nishka hipervisorpi llamkan. Kamachina rakika Fedoramanta shamun. Virtual antanikichikkunaka shuktak rakiykunatapash llamkachiyta ushankuna.');
 return o.p==='linux'?many(`La chronologie situe ${n} sur une branche indépendante de Linux à partir de ${y}.`,`La cronologia situa ${n} en una branca pròpia de Linux a partir del ${y}.`,`年表では ${n} は${y}年に始まった Linux の独立した系統です。`,`Killkashkaman shinaka ${n} ${y} watapi Linuxpa kikin mallki shina kallarirka.`):many(`La chronologie fait remonter cette branche à ${y} et indique ${p} comme base d’origine.`,`La cronologia situa l’inici d’aquesta branca el ${y} i indica ${p} com a base original.`,`年表によると、この系統は ${p} を基盤として${y}年に始まりました。`,`Killkashkaman shinaka kay mallkika ${y} watapi kallarirka. Kallari sapika ${p} karka.`);
}

const S=Object.fromEntries(RECORDS.map(([id,name,year,p,f,author,pkg,es,en,es2,en2,url])=>[id,{id,name,year:+year,p,f,author,pkg,es,en,es2,en2,url}]));
const all=Object.values(S), kids=id=>all.filter(o=>o.p===id);
const families={
 deb:['Debian','#ff527c','debian'],red:['Red Hat','#ff644b','redhat'],slack:['Slackware','#8ca6d2','slack'],suse:['SUSE','#52ce89','suse'],arch:['Arch','#33acff','arch'],gentoo:['Gentoo','#b484ff','gentoo'],other:['','#ffb851','android']
};
const famName=f=>f==='other'?T('Otras ramas','Other branches'):families[f]?.[0]||T('Núcleo','Kernel');
const famList=Object.keys(families);
const retired=new Set('sls redhat centos steam1 mandrake coreos funtoo suse'.split(' '));
const aliases={redhat:'Red Hat',centos:'CentOS',suse:'SUSE',sles:'SLES',pi:'Raspberry Pi OS',asahi:'Asahi Remix',coreos:'CoreOS',mandrake:'Mandrake'};
const name=id=>aliases[id]||S[id].name;
const modal=$('dialog');
let page='tree',fam='',selected='ubuntu',full=false,layer='',profile='',filter='',catFam='',era='all',timelineType='all',version='0.01';
let view={z:1,x:0,y:0},drag=null;
const I=(id,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]}</svg>`;
const logo=(id,n=28)=>`<img width="${n}" height="${n}" alt="" draggable="false" src="${LOGOS[id]}">`;
const dot=f=>`<i style="--color:${families[f][1]}"></i>`;
const action=(a,b,cl='',title='')=>`<button type="button" class="${cl}" data-a="${a}" ${title?`title="${title}" aria-label="${title}"`:''}>${b}</button>`;
const link=(url,t)=>`<a href="https://${url}" target="_blank" rel="noopener noreferrer">${t} ${I('external-link',14)}</a>`;
const active=b=>b?' active':'';
const picks=(items,k,sel,cls='choices')=>`<div class="${cls}">${items.map(([x,label])=>action(k+':'+x,label,active(sel===x))).join('')}</div>`;
function nav(){
 document.documentElement.lang=lang;document.documentElement.dataset.theme=dark?'dark':'light';
 const titles={tree:T('Genealogía','Genealogy'),time:T('Cronología','Timeline'),kernel:coreMenu(),compare:T('Comparativa','Comparison'),...(PHASE>=4?{world:T('Mapa','Map'),study:T('Aprender','Learn')}:{})};
 document.title='Linux Atlas';
 if(PHASE>=4)document.documentElement.dataset.palette=palette;
 $('header').innerHTML=`<div class="shell topbar">
 ${action('home',logo('linux',38)+'<span>Linux <b>Atlas</b></span>','brand')}
 <nav>${Object.entries(titles).map(([key,title],i)=>action('tab:'+key,I(['git-fork','history','cpu','columns-3','earth','graduation-cap'][i],18)+title,active(page===key))).join('')}</nav>
 <div class="toptools">
 ${PHASE>=4?exploreButton():''}
 ${action('search',I('search')+`<span>${T('Buscar sistema…','Search systems…')}</span><kbd>/</kbd>`,'search',T('Buscar sistema','Search systems'))}
 <div class="dropdown">${action('language',I('globe',17)+lang.split('-')[0].toUpperCase()+I('chevron-down',14),'language',T('Idioma','Language'))}
 <div class="menu" hidden>${languages.map(([k,v])=>action('lang:'+k,'<span lang="'+k+'">'+v+'</span>'+(lang===k?I('check',15):''),active(k===lang))).join('')}</div></div>
 ${action('theme',I(dark?'sun':'moon',20),'iconBtn',T('Cambiar tema','Change theme'))}
 </div></div>`;
 $('footer').innerHTML=`<div class="shell foot">${page==='tree'&&!(PHASE>=4&&studio.special())&&mode!=='branches'&&mode!=='universal'?`<span>${I('hand',15)} ${T('Arrastra para mover el árbol','Drag to pan')} <b>·</b> ${PHASE>=4?wheelHint():T('Usa la rueda para hacer zoom','Scroll to zoom')}</span>`:'<span>Linux Atlas</span>'}${action('sources',I('book-open',16)+T('Fuentes y metodología','Sources and methodology'))}</div>`;
}
function heading(title,sub,tools=''){
 return `<div class="intro"><div><h1>${I('terminal', 28)}<span>${title}</span></h1><p>${sub}</p></div>${tools?`<div class="toolbar">${tools}</div>`:''}</div>`;
}
function familyMenu(){
 return `<div class="dropdown">${action('families',(fam?dot(fam):I('layers-3',17))+(fam?famName(fam):T('Todas las familias','All families'))+I('chevron-down',15),'btn famMenu')}
 <div class="menu family" hidden>${['',...famList].map(f=>action('family:'+f,`${f?dot(f):I('network',16)}${f?famName(f):T('Todas las familias','All families')} <small>${f?all.filter(d=>d.f===f).length:all.length-1}</small>`,active(f===fam))).join('')}</div></div>`;
}
const overview={
 linux:[84,314],debian:[260,110],ubuntu:[503,64],mint:[860,48],zorin:[871,156],pop:[660,140],kali:[423,165],
 redhat:[260,254],fedora:[421,300],rhel:[601,263],centos:[854,264],rocky:[863,370],
 slack:[260,373],suse:[511,389],opensuse:[690,389],
 arch:[260,495],manjaro:[421,526],endeavour:[655,526],steam:[870,484],
 gentoo:[260,616],chromium:[535,616],chrome:[780,619]
};
const layouts={
 deb:{debian:[115,321],ubuntu:[375,158],mint:[629,48],pop:[851,48],zorin:[629,143],elementary:[851,143],kubuntu:[629,240],xubuntu:[851,240],lubuntu:[629,337],neon:[851,337],kali:[337,484],tails:[337,595],lmde:[480,484],mx:[480,595],pi:[649,484],devuan:[649,595],knoppix:[860,484],steam1:[860,595]},
 red:{redhat:[110,300],rhel:[417,130],centos:[786,65],alma:[786,180],rocky:[563,225],fedora:[417,366],nobara:[786,305],asahi:[786,425],stream:[588,482],mandrake:[417,577],mageia:[786,577]},
 slack:{sls:[99,290],slack:[360,290],slax:[601,187],suse:[601,410],porteus:[860,187],opensuse:[860,410]},
 suse:{slack:[100,318],suse:[300,318],opensuse:[570,215],sles:[570,454],tumble:[842,119],leap:[842,316]},
 gentoo:{gentoo:[130,308],chromium:[457,218],coreos:[829,115],chrome:[829,319],funtoo:[457,470]},
 arch:{arch:[155,319],manjaro:[658,75],endeavour:[658,195],steam:[658,315],artix:[658,435],garuda:[658,555]},
 other:{linux:[150,315],android:[500,106],lineage:[822,106],alpine:[500,245],nix:[500,384],void:[500,523]}
};
function graphPath(x,y,u,v,pct=.5){
 let m=x+(u-x)*pct,r=Math.min(Math.abs(y-v)/2,(u-x)*.36,42,(m-x)*.9,(u-m)*.9),sign=Math.sign(v-y);
 if(!sign)return `M${x} ${y}H${u}`;
 if(Math.abs(y-v)<44)return `M${x} ${y}C${m+15} ${y} ${m-15} ${v} ${u} ${v}`;
 return `M${x} ${y} H${m-r} Q${m} ${y} ${m} ${y+r*sign} V${v-r*sign} Q${m} ${v} ${m+r} ${v} H${u}`;
}
// Use the same coastlines as the geography view, without adding a second data set.
const land = Object.values(WORLD).map(country => country[4]).join(' ');
function mapBackdrop(){
 if (!land) return '';
 const waves=Array.from({length:23},(_,i)=>`<path d="M-50 ${315+i*7} C240 ${610-i*6} 336 ${240+i*8} 627 ${402+i*2} S950 ${194+i*10} 1140 ${352-i*4}"/>`).join('');
 return `<svg class="holo-mesh" viewBox="0 0 1080 450" preserveAspectRatio="none" aria-hidden="true">
   <defs><linearGradient id="holo-band"><stop stop-color="#31dfff"/><stop offset=".48" stop-color="#498bff" stop-opacity=".25"/><stop offset="1" stop-color="#b578ff"/></linearGradient></defs>
   <g fill="none" stroke="url(#holo-band)" stroke-width=".8" opacity=".34">${waves}</g>
  </svg><svg class="meridians" viewBox="0 0 1080 450" preserveAspectRatio="none" aria-hidden="true">
   <g fill="none" stroke="currentColor" stroke-width=".75">
    ${[138,268,380,460,510].map(r=>`<ellipse cx="540" cy="225" rx="${r}" ry="270"/>`).join('')}
    ${[-2,-1,1,2].map(j=>`<path d="M0 ${225+j*70} Q540 ${225+j*116} 1080 ${225+j*70}"/>`).join('')}
    <path d="M0 225H1080 M540 0V450" stroke-dasharray="3 6"/>
   </g>
  </svg><svg class="land" viewBox="0 0 1080 450" preserveAspectRatio="none" aria-hidden="true">
  <defs><pattern id="atlas-dots" width="5" height="5" patternUnits="userSpaceOnUse">
   <circle cx="2.5" cy="2.5" r="1.45" fill="currentColor"/>
  </pattern></defs>
  <path d="${land}" fill="url(#atlas-dots)" fill-rule="evenodd"/>
 </svg>`;
}

function graph(){
 const small=matchMedia('(max-width: 680px)').matches;
 const phone={linux:[96,345],debian:[307,75],ubuntu:[568,66],mint:[833,66],redhat:[307,193],fedora:[568,178],stream:[833,178],rhel:[568,284],rocky:[833,284],slack:[307,366],suse:[568,394],opensuse:[833,394],arch:[307,474],manjaro:[650,502],gentoo:[307,580],chromium:[573,603],chrome:[839,603]};
 let pts=layouts[fam]||(small?phone:overview);
 if(mode==='radial')return radialGraph();
 if(!Object.keys(pts).some(i=>visible(S[i])))pts={linux:[500,307]};
 const keep=new Set(Object.keys(pts).filter(i=>visible(S[i])).flatMap(lineage));pts=Object.fromEntries(Object.entries(pts).filter(([id])=>keep.has(id)&&S[id].year<=year));
 let edges='',nodes='';
 const ancestors = new Set(lineage(selected));
 const route=(p,id,x,y,u,v)=>{
    const c=families[S[id].f][1];
    let path=graphPath(x,y,u,v);
    if(small&&!fam&&p==='linux'){
 const m={debian:157,redhat:190,slack:239,arch:190,gentoo:157}[id];
 path=graphPath(x,y,u,v,(m-x)/(u-x));
 }else if(!fam&&!small){
      if(p==='linux'){
        const offsets={debian:-24,redhat:-9,slack:6,arch:17,gentoo:26};
        const bend={debian:137,redhat:168,slack:190,arch:161,gentoo:132}[id];
        let b=y+offsets[id];
        path=`M${x+8} ${b} C${bend+25} ${b} ${bend-35} ${v} ${u-36} ${v} H${u}`;
      }
      if(id==='pop')path=graphPath(x,y,u,v,.55);
      if(id==='zorin')path=`M503 64 H554 C597 64 596 89 640 89 H746 C811 89 776 156 842 156 H871`;
      if(id==='mint')path='M503 64 H554 C637 64 624 48 686 48 H860';
      if(id==='rocky')path=graphPath(x,y,u,v,.52);
      if(id==='steam')path='M260 495 H344 C377 495 384 480 420 480 H779 Q824 480 870 484';
      if(id==='endeavour')path='M260 495 H338 C386 495 362 490 406 490 H528 C566 490 559 526 613 526 H655';
    }else if(fam==='deb'){
       if(p==='ubuntu') {
         const bus=u===629?526:748;
         path=`M375 158 H490 Q505 158 505 143 V${u===629?142:35} ${u===629?'H526':'Q505 12 528 12 H719 Q748 12 748 39'} V${v} H${u}`;
       }else if(id!=='ubuntu'){
         const bus=u-88;
         path=`M115 321 H187 Q210 321 210 344 V401 Q210 429 232 429 H${bus} V${v} H${u}`;
       }
    }else if(fam==='arch')path=graphPath(x,y,u,v,.51);
    else if(fam==='red'&&['rocky','stream'].includes(id))path=graphPath(x,y,u,v,.55);
    const state = ancestors.has(id) ? ' class="ancestral"' : '';
    edges += `<path data-branch="${id}"${state} vector-effect="non-scaling-stroke" d="${path}" stroke="${c}"/>`;
 };
 for(const [id,[x,y]] of Object.entries(pts)){
   let p=S[id].p;
   while(p!=='-'&&!pts[p])p=S[p].p;
   if(p!=='-')route(p,id,...pts[p],x,y);
   const label=name(id);
   nodes+=`<button class="node ${nodeStyle(id)} ${id===selected?'chosen ':''}${id==='linux'?'root':''} ${fam&&['red','deb'].includes(fam)?'dense':''}" style="left:${x/10}%;top:${y/7}%;--tint:${id==='ubuntu'?'#f65b22':families[S[id].f]?.[1]||'var(--blue)'}" data-a="node:${id}" aria-pressed="${id===selected}"><span class="orb">${logo(id,38)}</span><span class="label">${label}<small>${S[id].year}</small></span></button>`;
 }
 return `<div id="plane" class="${fam?'familyPlane':''}"><svg class="lines" viewBox="0 0 1000 700" fill="none" preserveAspectRatio="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${edges}</svg>${nodes}</div>`;
}
function oldTree(){
 let count=all.filter(d=>d.f===fam).length;
 return `<div class="treegrid${full?' full':''}"><section class="board panel">
 ${treeControls()}
  ${mode==='branches'?branchTree():`<div id="viewport">${mapBackdrop()}${graph()}<div class="zoom">${action('minus',I('minus',17),'',T('Alejar','Zoom out'))}${action('reset','100%','zoomLabel',T('Centrar y restablecer','Recenter and reset'))}${action('plus',I('plus',17),'',T('Acercar','Zoom in'))}<em></em>${action('reset',I('scan',18),'',T('Ajustar al área','Fit to view'))}</div>
 ${action('expand',I(full?'minimize':'maximize',18),'maximize',full?T('Salir','Exit'):T('Ampliar árbol','Expand tree'))}
 ${full?action('profile:'+selected,logo(selected,23)+name(selected)+I('arrow-up-right',16),'btn fullProfile'):''}
 </div>`}
 ${timeBar()}<div class="legend">${(fam?['',...famList]:famList).map(f=>action('family:'+f,f?dot(f)+famName(f):I('arrow-left',15)+T('Todas','All'),active(f===fam))).join('')}</div></section>
 <aside class="panel">${summary(selected)}</aside></div>`;
}

function panorama(o){
 const hue = { ubuntu: 0, linux: 135, mint: 85, zorin: 177, fedora: 192, rocky: 131 };
 const familyHue = { deb: 320, red: 345, slack: 211, suse: 86, arch: 182, gentoo: 248, other: 140 };
 const rotation = hue[o.id] ?? familyHue[o.f] ?? 0;
 return `<div class="cover" style="--rotation:${rotation}deg" aria-hidden="true"></div>`;
}
function facts(o){
 const rows=[
 ['calendar-days',o.id==='ubuntu'?T('Lanzamiento','Released'):T('Año de origen','Year of origin'),o.id==='ubuntu'?T('20 oct 2004','Oct 20, 2004'):o.year],
 ['git-fork',T('Familia','Family'),o.id==='linux'?'Unix-like':action('family:'+o.f,dot(o.f)+famName(o.f),'inline')],
 ['building-2',T('Desarrollo','Developer'),o.author],
 ['cpu',coreTitle(),action('tab:kernel','Linux','inline')],
 ['package',T('Paquetes','Packages'),o.pkg]];
 if(o.archived)return archiveFacts(o);if(o.id==='linux')rows.splice(3,2,['code-xml',T('Lenguajes','Languages'),'C · ASM · Rust'],['file-text',T('Licencia','License'),'GPL-2.0-only']);
 return `<dl>${rows.map(([icon,k,v])=>`<div><dt>${I(icon,16)} ${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
const statusPill=o=>o.archived?archiveStatus(o):retired.has(o.id)?`<span class="status old">${T('Histórica','Historical')}</span>`:`<span class="status">${T('Activa','Active')}</span>`;
function headingCard(o){
 return `${PHASE>=4?holograms.markup(o.id):`<div class="art">${panorama(o)}<div class="badge">${logo(o.id,56)}</div></div>`}<div class="desc"><div class="pTitle"><h2>${o.name}</h2>${o.id==='linux'?'':statusPill(o)}</div><p>${profileText(o)}</p>${facts(o)}</div>`;
}
function summary(id){
 let o=S[id],children=kids(id).filter(d=>d.year<=year);
 return `${headingCard(o)}<div class="relate">
 ${children.length?`<h4>${id==='linux'?T('Ramas principales','Main branches'):T('Derivadas','Derivatives')}</h4><div class="relatives">${children.slice(0,5).map(d=>action('goto:'+d.id,logo(d.id,24),'child',d.name)).join('')}${children.length>5?action('profile:'+id,'+'+(children.length-5),'child more',T('Ver todas','View all')):''}</div>`:`<h4>${T('Rama de origen','Parent branch')}</h4>${o.p==="-"?T("Primera versión del núcleo","First kernel release"):chip(o.p)}`}</div>
 <div class="cardActions">${action('focus:'+id,I('route',18),'btn',T('Aislar linaje','Isolate lineage'))}${PHASE>=4?releaseAtlas.launchLink(id):''}${action('profile:'+id,T('Ver ficha','View profile')+I('arrow-right',17),'primary')}</div>`;
}
const chip=id=>action('profile:'+id,logo(id,22)+name(id),'chip');
function detail(id){
 const o=S[id],children=kids(id);
 let path=[o.id],q=o;
 while(q.p!=='-'){path.unshift(q.p);q=S[q.p]}
 const other={steam:'steam1',steam1:'steam',lmde:'mint',mint:'lmde',asahi:'linux',slax:'debian',stream:'rhel',rhel:'stream',leap:'sles',sles:'leap'}[id];
 return `${headingCard(o)}<div class="details">
 <h3>${T('Historia','History')}</h3><p>${profileText(o,true)}</p>${expandedFacts(o)}
 ${path.length>1?`<h3>${T('Linaje en el atlas','Lineage in the atlas')}</h3><div class="chips">${path.map(chip).join(I('chevron-right',14))}</div>`:''}
 ${children.length?`<h3>${T('Ramas y derivadas','Branches and derivatives')}</h3><div class="chips">${children.map(d=>chip(d.id)).join('')}</div>`:''}
 ${other?`<h3>${T('Ver también','See also')}</h3>${chip(other)}`:''}
 <div class="bottom">${link(o.url,T('Referencia','Reference'))}${action('show:'+o.id,I('git-fork',16)+T('Ver en el árbol','Show in tree'),'btn')}</div></div>`;
}
function catalog(){
 let catalogMode=layer==='catalog';
 return `<div class="padded"><h2>${catalogMode?T('Catálogo de sistemas','System catalog'):T('Buscar sistema','Search systems')}</h2>
 <label class="input">${I('search',19)}<input type="search" id="query" autocomplete="off" placeholder="${T('Nombre, año, familia o paquetes…','Name, year, family or packages…')}"></label>
 ${catalogMode?picks([['',T('Todas','All')],...famList.map(f=>[f,famName(f)])],'catFam',catFam,'choices compact'):''}
 <div id="results"></div></div>`;
}
const norm=s=>s.normalize("NFD").replace(/\p{M}/gu,'').toLowerCase().trim();
function results(){
 const qs=norm(filter);
 const matches=all.filter(o=>(!catFam||catFam===o.f)&&(!qs||norm([o.name,o.aka||'',o.id,o.year,famName(o.f),o.pkg,o.author, o.id==='pi'?'Raspbian':'',o.id==='rhel'?'Red Hat Enterprise Linux':'',o.id==='mandrake'?'mandriva':''].join(' ')).includes(qs))&&(layer!=='catalog'||o.id!=='linux')).sort((a,b)=>(Number(norm(b.name).startsWith(qs))-Number(norm(a.name).startsWith(qs)))||a.name.localeCompare(b.name));
 const comp=PHASE>=3&&qs?Object.entries(platforms).filter(([k,d])=>norm([d[0],d[2]].join(' ')).includes(qs)).slice(0,7).map(([k,d])=>action('platform:'+k,(LOGOS[k]?logo(k,26):I('network'))+d[0]+I('arrow-up-right',15),'result')).join(''):['macOS Apple Mac OS X Darwin XNU','Windows Microsoft NT WSL'].map((str,i)=>qs&&norm(str).includes(qs)?action('tab:compare',logo(i?'windows':'mac',27)+(i?'Windows':'macOS')+I('arrow-right',15),'result'):'').join('');
 $('#results').innerHTML=`<div class="results">${comp}${matches.map(o=>action(layer==='catalog'?'profile:'+o.id:'show:'+o.id,logo(o.id,29)+`<span>${o.name}<small>${famName(o.f)} · ${o.year}</small></span>${I('chevron-right',16)}`,'result')).join('')||(!comp?`<p>${T('No hay coincidencias. Prueba con otro nombre.','No results. Try another name.')}</p>`:'')}</div>`;
}
function openLayer(kind,id){
 layer=kind;profile=id||'';
 modal.className=kind;
 modal.innerHTML=action('close',I('x',18),'close',T('Cerrar','Close'))+(kind==='explore'?exploreMenu():kind==='appearance'?appearanceMenu():kind==='profile'?detail(id):kind==='sources'?sources():kind==='yearbook'?yearBook():kind==='save'?exportsPanel(id):kind==='overview'?platformOverview(id):kind==='platform'?platformDetails(id):catalog());
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 if($('#query')){$('#query').value=filter;results();$('#query').focus()}
}
function closeLayer(){if(modal.open)modal.close();layer=''}


const refs=[
 ['www.nokia.com/bell-labs/about/history/innovation-stories/50-years-unix/','Bell Labs · Unix'],
 ['www.gnu.org/gnu/linux-and-gnu.html','GNU · GNU/Linux'],
 ['github.com/FabioLolix/LinuxTimeline','Fabio Loli et al. · Linux Distributions Timeline'],
 ['www.kernel.org/pub/linux/kernel/','Linux Kernel Archives'],
 ['kernelnewbies.org/LinuxVersions','KernelNewbies · Linux Versions'],
 ['www.debian.org/doc/manuals/project-history/','Debian · Project History'],
 ['ubuntu.com/about','Canonical · Ubuntu'],
 ['www.suse.com/company/history/','SUSE · History'],
 ['access.redhat.com/articles/4981','Red Hat · Red Hat Linux'],
 ['www.slackware.com/info/','Slackware · Linux'],
 ['www.chromium.org/chromium-os/packages/portage/','ChromiumOS · Portage'],
 ['learn.microsoft.com/en-us/windows/wsl/compare-versions','Microsoft · WSL'],
 ['github.com/apple-oss-distributions/xnu','Apple · XNU'],
 ['asahilinux.org/fedora/','Fedora Asahi Remix'],
 ['github.com/ValveSoftware/Proton','Valve · Proton']
];
function sources(){
 return `<div class="padded"><h2>${T('Fuentes y metodología','Sources and methodology')}</h2>
 <p>${many(`Sélection de ${all.length-1} systèmes, éditions et projets utilisant Linux. Choisissez une famille dans l’arbre ou parcourez le catalogue complet.`,`Selecció de ${all.length-1} sistemes, edicions i projectes amb Linux. Tria una família a l’arbre o obre tot el catàleg.`,`Linux を使うシステム、エディション、プロジェクトを${all.length-1}件収録。概要で主な系統を選ぶか、一覧を開いてください。`,`Linuxwan llamkak ${all.length-1} llikata, layata, llamkaytapash akllashkanchik. Yurapi shuk aylluta akllay uta tukuy shutikunata rikuy.`)||T(`Selección histórica de ${all.length-1} sistemas, ediciones y proyectos que usan Linux. El árbol general resume las ramas principales. Elige una familia para ver sus integrantes o abre el catálogo completo.`,`A historical selection of ${all.length-1} systems, editions and projects using Linux. The overview summarizes the main branches. Choose a family to see its members or open the full catalog.`)}</p>
 <p>${T('Lee el árbol de izquierda a derecha. Las líneas desde Linux indican el núcleo compartido. Las demás señalan una base, una derivación o una continuidad histórica. La posición horizontal no mide el tiempo. Las fichas explican los cambios de base y los años de referencia, que pueden señalar el inicio del proyecto o una primera edición.','Read the tree from left to right. Lines from Linux indicate a shared kernel. Other lines represent a base, a derivative or historical continuity. Horizontal position does not measure time. Profiles explain changes of base and reference years, which can mark the start of a project or a first release.')}</p>
 <p>${T('«Otras ramas» agrupa sistemas de orígenes diferentes. Las etiquetas de actividad se refieren al proyecto o a la edición, no al soporte de versiones individuales. La selección llega hasta diciembre de 2026. Cada ficha incluye una referencia.','“Other branches” groups systems of different origins. Activity labels refer to the project or edition, not support for individual releases. The selection runs through December 2026. Each profile includes a reference.')}</p>
 <h3>${T('Bibliografía y documentación','References and documentation')}</h3><div class="refs">${refs.map(r=>link(...r)).join('')}</div>
 ${sourceNotes()}<h3>${T('Créditos visuales','Visual credits')}</h3><p>Tux © Larry Ewing · ${link('github.com/gilbarbara/logos','SVG Logos')} · ${link('simpleicons.org','Simple Icons')} · ${link('lucide.dev','Lucide')} · ${link('github.com/microsoft/cascadia-code','Cascadia Mono')}. ${T('Los logotipos pertenecen a sus titulares. Algunas fichas se identifican con iniciales.','Logos belong to their owners. Some profiles are identified by initials.')}</p></div>`;
}
function oldTimeline(){
 const events=EVENTS.map(([y,id,es,en,des,den,url])=>({y:+y,type:'history',html:`<div class="event">${LOGOS[id]?logo(id,29):I('history',26)}<div><h3>${T(es,en)}</h3><p>${T(des,den)}</p>${link(url,T('Fuente','Source'))}</div></div>`}));
 KERNELS.forEach(k=>events.push({y:+k[0],type:'kernel',html:action('version:'+k[1],I('cpu',23)+`<strong>Linux ${k[1]}</strong><span>${val(k,2)}</span>${I('arrow-up-right',15)}`,'kEvent')}));
 all.slice(1).filter(o=>!o.archived||timelineType==='distro').forEach(o=>events.push({y:o.year,type:'distro',html:chip(o.id)}));
 const periods=[['all',T('Todo','All')],['1969','1969 – 1989'],['1990','1990 – 1999'],['2000','2000 – 2009'],['2010','2010 – 2019'],['2020','2020 – 2026']];
 const show=events.filter(e=>(timelineType==='all'||timelineType===e.type)&&(era==='all'||(e.y>=+era&&e.y<(era==='1969'?1990:+era+10))));
 const years=Array.from(new Set(show.map(e=>e.y))).sort((a,b)=>a-b);
 return heading(T('Cronología','Timeline'),T('De Unix a Linux, con los hitos de Windows y macOS.','From Unix to Linux, with milestones from Windows and macOS.'),picks([['all',T('Todo','All')],['history',T('Historia','History')],['distro',T('Sistemas','Systems')],['kernel',coreMenu()]],'type',timelineType))+`<div class="historywrap"><div class="years">${picks(periods,'era',era)}</div><div class="yearslist">${years.map(y=>`<section class="year"><h2>${y}</h2><div class="panel">${show.filter(e=>e.y===y).map(e=>e.html).join('')}</div></section>`).join('')||`<div class="panel empty">${T('No hay hitos de esta categoría en el período.','No events in this category during this period.')}${action('era:all',T('Ver todos los años','Show all years'),'btn')}</div>`}</div></div>`;
}
function oldKernels(){
 let i=KERNELS.findIndex(k=>k[1]===version),k=KERNELS[i];
 let url=+k[0]>=2011?'kernelnewbies.org/Linux_'+version:'kernelnewbies.org/LinuxVersions';
 return heading(T('Evolución del kernel','Kernel evolution'),T('18 hitos del núcleo Linux, desde el primer código hasta la serie 7.x.','18 Linux kernel milestones, from the first code to the 7.x series.'),PHASE>=4?experienceLink('anatomy'):'')+
 `<section class="panel kernelGrid"><div class="klist">${KERNELS.map(k=>action('version:'+k[1],`<span>${k[0]}</span><b>${k[1]}</b>`,active(k[1]===version))).join('')}</div>
 <div class="kCard"><div class="kNum">${I('cpu',32)}Linux ${version} <small>${k[0]}</small></div><h2>${val(k,2)}</h2><p>${val(k,4)}</p><div class="bottom">${link(url,T('Documentación','Documentation'))}<div class="arrows">${action('version:'+KERNELS[(i+17)%18][1],I('arrow-left'),'btn',T('Anterior','Previous'))}${action('version:'+KERNELS[(i+1)%18][1],I('arrow-right'),'btn',T('Siguiente','Next'))}</div></div></div></section>
 <div class="reading"><section><h3>${T('¿Qué hace el núcleo?','What does the kernel do?')}</h3><p>${T('Un programa que abre un archivo le pide al núcleo que acceda al disco. El núcleo comprueba permisos y usa un controlador para obtener los datos. También gestiona la memoria y el tiempo de CPU.','A program opening a file asks the kernel to access the disk. The kernel checks permissions and uses a driver to retrieve the data. It also manages memory and CPU time.')}</p></section>
 <section><h3>${T('¿Qué versión usa cada sistema?','Which version does each system use?')}</h3><p>${T('Cada distribución elige una serie y puede añadir parches. Ubuntu LTS puede ofrecer varias, mientras Arch publica cambios de forma continua. Ejecuta','Each distribution chooses a series and can add patches. Ubuntu LTS may offer several, while Arch ships continuous updates. Run')} <code>uname -r</code> ${T('para ver la versión en uso en Linux.','to see the running version on Linux.')}</p></section>
 <section><h3>Mainline · Stable · LTS</h3><p>${T('La rama principal recibe las novedades. Las ramas estables incorporan correcciones. Algunas reciben mantenimiento prolongado (LTS). Los números de versión no indican el tamaño del cambio.','The mainline branch receives new work. Stable branches get fixes. Some receive long-term support (LTS). Version numbers do not measure the size of a change.')}</p>${link('www.kernel.org/releases.html',T('Ramas del kernel','Kernel branches'))}</section></div>`;
}
function classicCompare(){
 const items=[
  ['linux','Linux','1991','Linux',T('Tipo Unix','Unix-like'),T('Torvalds escribió un núcleo inspirado en Unix. Muchas distribuciones lo combinan con las herramientas del proyecto GNU.','Torvalds wrote a Unix-inspired kernel. Many distributions combine it with tools from the GNU project.'),T('Código abierto, GPL v2','Open source, GPL v2'),'Bash · Zsh · Fish','ext4 · Btrfs · XFS'],
  ['windows','Windows','1985','Windows NT',T('Línea propia','Independent lineage'),T('Windows 1.0 se ejecutaba sobre MS-DOS. La línea NT, iniciada en 1993, es la base del Windows moderno.','Windows 1.0 ran on MS-DOS. The NT line, started in 1993, underpins modern Windows.'),T('Propietario','Proprietary'),'PowerShell · cmd','NTFS · ReFS'],
  ['mac','macOS','2001','XNU',T('Herencia Unix','Unix heritage'),T('Mac OS X sucedió al sistema clásico de Macintosh. Su base Darwin hereda tecnología de NeXT y combina Mach con componentes de BSD.','Mac OS X succeeded the classic Macintosh system. Its Darwin base inherits technology from NeXT and combines Mach with BSD components.'),T('XNU abierto, sistema mixto','Open XNU, mixed system'),'Zsh · Bash','APFS · HFS+']
 ];
 return heading(T('Linux, Windows y macOS','Linux, Windows and macOS'),T('Tres núcleos distintos y varias formas de compartir herramientas y aplicaciones.','Three distinct kernels and several ways to share tools and applications.'))+
 `<div class="platforms">${items.map(([id,title,y,k,f,about,license,sh,fs])=>`<section class="panel"><div class="pTitle">${logo(id,44)}<h2>${title}</h2><small>${y}</small></div><h3>${f}</h3><p>${about}</p><dl>${[[coreTitle(),k],[T('Licencia','License'),license],[T('Intérpretes','Shells'),sh],[T('Archivos','File systems'),fs]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('')}</div>
 <h2 class="subhead">${T('¿Cómo se relacionan?','How are they connected?')}</h2>
 <div class="reading"><section><h3>Windows → Linux</h3><p>${T('WSL 1 traduce llamadas al sistema. WSL 2 ejecuta un núcleo Linux en una máquina virtual ligera, junto a Windows NT. Permite usar distribuciones como Ubuntu.','WSL 1 translates system calls. WSL 2 runs a Linux kernel in a lightweight virtual machine alongside Windows NT. It supports distributions such as Ubuntu.')}</p>${link(refs[11][0],'Microsoft · WSL')}</section>
 <section><h3>Linux → Windows</h3><p>${T('Wine permite ejecutar aplicaciones de Windows en Linux al implementar interfaces de Windows. Proton, basado en Wine, adapta esa idea a los juegos de SteamOS. La compatibilidad varía según el programa.','Wine runs Windows applications on Linux by implementing Windows interfaces. Proton builds on Wine to adapt this approach to SteamOS games. Compatibility varies by program.')}</p>${link(refs[14][0],'Valve · Proton')}</section>
 <section><h3>macOS ↔ Linux</h3><p>${T('Comparten convenciones de Unix y muchas herramientas de terminal. Sus programas compilados usan formatos distintos. Asahi permite iniciar Linux directamente en algunos Mac con Apple Silicon.','They share Unix conventions and many command-line tools. Compiled programs use different formats. Asahi allows Linux to boot directly on some Apple silicon Macs.')}</p>${link(refs[13][0],'Fedora Asahi Remix')}</section></div>`;
}


const reset=()=>{view={z:1,x:0,y:0}};
function position(){
 let pl=$('#plane');if(!pl)return;
 pl.style.transform=`translate(${view.x}px,${view.y}px) scale(${view.z})`;
 $('.zoomLabel').textContent=Math.round(view.z*100)+'%';
 if(PHASE>=4)updateMiniMap(pl);
}
function zoom(f,e){
 if(!$('#viewport'))return;const r=$('#viewport').getBoundingClientRect();
 let z=Math.min(3.5,Math.max(.5,view.z*f)),x=e?e.clientX-r.x-r.width/2:0,y=e?e.clientY-r.y-r.height/2:0;
 view={z,x:x-(x-view.x)*z/view.z,y:y-(y-view.y)*z/view.z};position();
}
function traceBranch(viewport, target){
 const node = target?.closest('.node');
 const id = node?.dataset.a.split(':')[1];
 if (viewport.dataset.trace === id) return;
 if (id) viewport.dataset.trace = id;
 else delete viewport.dataset.trace;
 const path = id && new Set(lineage(id));
 for (const edge of viewport.querySelectorAll('[data-branch]')) {
  edge.classList.toggle('traced', Boolean(path?.has(edge.dataset.branch)));
 }
}
function render(){
 nav();document.body.classList.toggle('fullscreen',full);
 $('main').className='shell '+page;
 $('main').innerHTML=({tree,time:timeline,kernel:kernels,compare:comparison,...(PHASE>=4?{world,study,museum:desktopMuseum,releases:releaseAtlas.render,requirements:hardwareAtlas.render,anatomy:layerAtlas.render,terminal:terminalPage}:{})})[page]();
 position();afterPaint();
 if(PHASE>=4)studio.mount();
 if(page==="requirements")hardwareAtlas.align();
 if(PHASE>=4 && page==='world' && worldView==='globe')mountGlobe();
 if(page==='terminal'){
  const out=$('#cmdOutput');out.scrollTop=out.scrollHeight;
 }
 const vp=$('#viewport');
 if(!vp)return;
 window.onresize=()=>{if(!document.body.contains(vp))return;sizeNodes()}; const sizeNodes=()=>{
  const plane=$('#plane',vp);if(!plane)return;if(matchMedia('(max-width:680px)').matches){plane.removeAttribute('style');position();return;}
  const w=vp.clientWidth,h=vp.clientHeight;
  plane.style.setProperty('--base',Math.min(70,Math.max(31,Math.min(w*.063,h*.076)))+'px');
  plane.style.setProperty('--font',Math.min(16,Math.max(10.5,Math.min(w*.018,h*(fam ? .023 : .0265))))+'px');
 };
 sizeNodes();requestAnimationFrame(sizeNodes);

 const highlight = event => traceBranch(vp, event.target);
 const clearHighlight = () => traceBranch(vp);
 vp.addEventListener('pointerover', highlight);
 vp.addEventListener('pointerleave', clearHighlight);
 vp.addEventListener('focusin', highlight);
 vp.addEventListener('focusout', clearHighlight);
 vp.onwheel=e=>{if((!full&&!e.altKey)||e.ctrlKey||e.metaKey||e.target.closest('.zoom'))return;e.preventDefault();zoom(Math.exp(-Math.max(-130,Math.min(130,e.deltaY))*.0016),e)};
 vp.onpointerdown=e=>{
   if(e.button!==0||e.target.closest('button:not(.node),.miniMap'))return;
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:view.x,b:view.y,moved:false};
 };
 vp.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>5&&!drag.moved){drag.moved=true;vp.setPointerCapture(e.pointerId);vp.classList.add('dragging')}
   if(drag.moved){view.x=drag.a+dx;view.y=drag.b+dy;position()}
 };
 vp.onpointerup=vp.onpointercancel=()=>{drag=null;vp.classList.remove('dragging')};
}
// Animate explicit navigation only. Filtering and resizing keep the reading position still.
function revealAtlas(element, node=false){
 if(!element?.animate || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const frames=node ? [{transform:'perspective(480px) translateZ(-92px) rotateY(-25deg)'},{transform:'perspective(480px) translateZ(16px)'}]
   : [{opacity:.6,transform:'perspective(880px) translateZ(-48px) rotateX(7deg)'},{opacity:1,transform:'perspective(880px) translateZ(0)'}];
 element.animate(frames,{duration:node?380:320,easing:'cubic-bezier(.2,.8,.25,1)'});
}
function startHologram(){
 if(!document.documentElement.matches('[data-theme=dark][data-palette=atlas]')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const mesh=$('.holo-mesh');
 if(!mesh?.animate)return;
 mesh.animate([{transform:'translateY(10%) scale(1.12)',opacity:0},{opacity:1,offset:.65},{transform:'translateY(0) scale(1)',opacity:1}],{duration:950,easing:'cubic-bezier(.18,.75,.2,1)'});
 traceLineage();
}
function traceLineage(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const paths=$$('.lines path.ancestral');
 paths.forEach((path,i)=>{
   const ray=path.cloneNode();
   ray.removeAttribute('data-branch');
   ray.removeAttribute('class');
   ray.setAttribute('pathLength','100');
   ray.style.cssText='stroke:#e1fcff;stroke-width:3;stroke-dasharray:12 110;filter:drop-shadow(0 0 4px #63eaff);pointer-events:none';
   path.after(ray);
   ray.animate([{strokeDashoffset:12,opacity:0},{opacity:1,offset:.22},{opacity:1,offset:.72},{strokeDashoffset:-101,opacity:0}],
     {duration:430,delay:330*i/paths.length,fill:'both',easing:'ease-in-out'}).finished.finally(()=>ray.remove());
 });
}
function navigate(k,push=false){
 if(PHASE>=4&&k==='anatomy'&&page!=='anatomy')layerAtlas.restore();
 pause();closeLayer();page=k;full=false;if(PHASE>=4)studio.updateLink(push);render();window.scrollTo(0,0);revealAtlas($('main .intro'));
}
function hideMenus(except){$$('.menu').forEach(el=>{if(el!==except)el.hidden=true})}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeLayer()}
 hideMenus(b?.nextElementSibling);
 if(!b)return;
 const [a,id]=b.dataset.a.split(':');
 if(extendedActions(a,id,b))return;
 switch(a){
 case 'theme': dark=!dark;setPref('theme',dark?'dark':'light');render();break;
 case 'lang':{
  if(!slots.has(id))break;
  lang=id;
  setPref('lang',lang);
  const url=new URL(location.href);
  if(url.searchParams.has('lang')){
   url.searchParams.set('lang',lang);
   try{history.replaceState(history.state,'',url)}catch{} // Some local file viewers disable history writes.
  }
  render();break;
 }
 case 'language':case 'families': b.nextElementSibling.hidden=!b.nextElementSibling.hidden;break;
 case 'tab':if(PHASE>=4&&id==='tree'&&page==='tree'&&$('.welcome')){studio.change('welcome');break}navigate(id);break;
 case 'overview':if(PHASE>=4 && ['windows','mac','ios'].includes(id))openLayer('overview',id);break;
 case 'editions':if(PHASE>=4 && releaseSystems[id])editionAtlas.launch(id);break;
 case 'releases':if(PHASE>=4 && releaseSystems[id])releaseAtlas.open(id);break;
 case 'releaseEdition':if(PHASE>=4 && EDITIONS.editions[id])releaseAtlas.openEdition(EDITIONS.editions[id]);break;
 case 'museumEdition':if(PHASE>=4 && EDITIONS.editions[id])editionAtlas.openEdition(EDITIONS.editions[id]);break;
 case 'expand':full=!full;reset();render();break;
 case 'plus':zoom(1.22);break;
 case 'minus':zoom(1/1.22);break;
 case 'reset':reset();position();break;
 case 'search':case 'catalog':filter='';catFam='';openLayer(a);break;
 case 'catFam':catFam=id;openLayer('catalog');break;
 case 'close':closeLayer();break;
 case 'sources':case 'profile':openLayer(a,id);break;
 case 'version':version=id;if(page!=='kernel')navigate('kernel');else render();break;
 case 'era':era=id;render();window.scrollTo(0,0);break;
 case 'type':timelineType=id;render();break;
 }
});
document.addEventListener('input',e=>{if(e.target.id==='query'){filter=e.target.value;results()}});
modal.oncancel=()=>{layer=''};
document.addEventListener('keydown',e=>{
 if(modal.open){
   if(e.target.id==='query'&&e.key==='Enter')$('.result')?.click();
   if(e.target.id==='query'&&e.key==='ArrowDown')$('.result')?.focus();
   return;
 }
 if(e.key==='Escape'){hideMenus();if(full){full=false;reset();render()}}
 if(e.target.matches('input,select'))return;
 if(PHASE>=4 && e.key==='`'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();navigate('terminal');$('#cmdLine').focus()}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('.search').click()}
 if(e.target.matches('select,input'))return; if(page==='tree'&&!e.ctrlKey&&!e.metaKey){if(e.key==='+')zoom(1.22);if(e.key==='-')zoom(1/1.22);if(e.key==='0'){reset();position()}}
});


matchMedia('(max-width: 680px)').addEventListener('change',()=>{if(page==='tree'){reset();render()}});
