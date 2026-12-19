// Extra views share the catalog, the active language and the original navigation.
const L=(es,en,fr,ca,ja,qu)=>[es,en,fr,ca,ja,qu][slots.get(lang)+2];
const wheelHint=()=>L('Zoom con Alt + rueda','Alt + scroll to zoom','Zoom avec Alt + molette','Zoom amb Alt + roda','Alt + ホイールで拡大・縮小','Alt + ruedawan hatunyachiy');
const globeLabel=()=>L('Globo 3D','3D globe','Globe 3D','Globus 3D','3D地球儀','3D Allpa');
const lineageLabel=()=>L('Linajes','Lineages','Lignées','Llinatges','系統比較','Ayllukuna');
const exploreLabel=()=>L('Explorar','Explore','Explorer','Explora','探索','Maskay');
const studioLabel=()=>L('Temas y arranque','Themes and startup','Thèmes et démarrage','Temes i inici','テーマと起動','Rikchaykunapash kallariypash');
const experiences=()=>({
 globe:['earth',globeLabel(),Object.keys(regions).length+' '+T('países','countries')],
 terminal:['square-terminal','Terminal','~/atlas'],
 lineage:['git-compare',lineageLabel(),T('Comparar','Compare')],
 museum:['monitor',L('Escritorios','Desktops','Bureaux','Escriptoris','デスクトップ','Llamkana pampakuna'),L('Escritorio · servidor','Desktop · server','Bureau · serveur','Escriptori · servidor','デスクトップ・サーバー','Hampata · karak')],
 releases:['list',releaseAtlas.title(),L('Historial por sistema','History by system','Historique par système','Historial per sistema','システム別履歴','Llikapa wiñaykawsay')],
 anatomy:['cpu',L('Anatomía de Linux','Linux anatomy','Anatomie de Linux','Anatomia de Linux','Linuxの構造','Linuxpa ukupi'),'Linux · GNU'],
 finder:['sparkles',T('Recomendador','Distro finder'),T('Sistemas','Systems')],
 stats:['chart-column',T('Estadísticas','Statistics'),'1991 – 2026'],
 appearance:['palette',studioLabel(),'Cyberpunk · Nord · +5']
});
function exploreButton(){
 return action('explore',I('grid-3x3',17)+'<span>'+exploreLabel()+'</span>','exploreBtn',exploreLabel());
}
function experienceLink(key,tile=false){
 const [icon,title,hint]=experiences()[key];
 return action('experience:'+key,I(icon,tile?22:17)+`<span>${title}${tile?`<small>${hint}</small>`:''}</span>`+I('arrow-up-right',15),tile?'launchTile':'btn experienceLink');
}
function shortcuts(){
 return `<section class="quickLinks" aria-label="${exploreLabel()}">${['globe','terminal','lineage','museum','anatomy','finder'].map(k=>experienceLink(k,true)).join('')}</section>`;
}
function exploreMenu(){
 return `<h2>${exploreLabel()}</h2><div class="allTools">${Object.keys(experiences()).map(k=>experienceLink(k,true)).join('')}</div>`;
}
const paletteColors={atlas:'#66dfff',cyberpunk:'#22edff',matrix:'#72ff83',amber:'#ffbf54',nord:'#88c0d0',dracula:'#bd93f9'};
let palette=getPref('palette','atlas');
if(!Object.hasOwn(paletteColors,palette))palette='atlas';
function appearanceMenu(){
 const labels={atlas:L('Holograma','Hologram','Hologramme','Holograma','ホログラム','Achik shuyu'),cyberpunk:'Cyberpunk',matrix:'Matrix',amber:L('Ámbar','Amber','Ambre','Ambre','琥珀','Killu'),nord:'Nord',dracula:'Dracula',light:L('Claro','Light','Clair','Clar','ライト','Achik')};
 const checked=dark?palette:'light';
 return `<h2>${studioLabel()}</h2><div class="allTools">
 ${Object.entries(labels).map(([id,label])=>action('palette:'+id,`<i style="--tone:${paletteColors[id]||'#ecf2f3'}"></i>${label}${id===checked?I('check'):''}`,'swatch'+active(id===checked))).join('')}</div>
 <label class="bootOption"><input type="checkbox" id="bootChoice" ${getPref('boot','0')==='1'?'checked':''}>${L('Mostrar el arranque al abrir el atlas','Show startup on launch','Afficher le démarrage à l’ouverture','Mostra l’arrencada en obrir','起動時に演出を表示','Kallarishpa rikuchiy')}</label>
 ${action('previewBoot',I('play',15)+L('Vista previa','Preview','Aperçu','Previsualitza','プレビュー','Ñawpa rikuy'),'btn')}`;
}
function bootScreen(){
 const boot=document.createElement('dialog');
 boot.className='bootScreen';
 const skip=L('Omitir','Skip','Passer','Omet','スキップ','Yalliy');
 boot.innerHTML=`<div>${logo('linux',64)}<h2>Linux Atlas<span>_</span></h2>
 <p>[ OK ] GNU/Linux</p><p>[ OK ] ${T('Catálogo','Catalog')} · ${all.length-1}</p>
 <p>[ OK ] ${globeLabel()} · ${Object.keys(regions).length} ${T('países','countries')}</p>
 <button class="btn">${skip} ${I('chevrons-right',17)}</button></div>`;
 document.body.append(boot);
 boot.showModal();
 const finish=setTimeout(()=>boot.close(),2200);
 $('button',boot).onclick=()=>boot.close();
 boot.onclose=()=>{clearTimeout(finish);boot.remove()};
}
document.addEventListener('change',e=>{
 if(e.target.id==='bootChoice')setPref('boot',e.target.checked?'1':'0');
});
if(getPref('boot','0')==='1'&&!matchMedia('(prefers-reduced-motion: reduce)').matches)queueMicrotask(bootScreen);

function exploreAction(a,id){
 switch(a){
 case 'explore':openLayer('explore');break;
 case 'palette':
  dark=id!=='light';
  if(dark){palette=id;setPref('palette',id)}
  setPref('theme',dark?'dark':'light');render();openLayer('appearance');
  $('[data-a="palette:'+id+'"]').focus();break;
 case 'cmdCompare':pairIDs=id.split(',');compView='lineage';navigate('compare');break;
 case 'previewBoot':bootScreen();break;
 case 'experience':
  if(id==='appearance'){openLayer(id);break}
  if(id==='lineage'){compView=id;pairIDs=[selected,selected==='mint'?'ubuntu':'mint'];navigate('compare');break}
  if(id==='stats'||id==='globe'){worldView=id;navigate('world');break}
  if(id==='finder'){learning=id;navigate('study');break}
  navigate(id);if(id==='terminal'&&matchMedia('(min-width:761px) and (pointer:fine)').matches)$('#cmdLine').focus({preventScroll:true});break;
 default:return false;
 }
 return true;
}

// Shared ancestors are computed from the full catalog, independent of the tree's year filter.
let pairIDs=['mint','zorin'];
function lineagePanel(){
 const branches=pairIDs.map(lineage);
 const shared=branches[0].filter(id=>branches[1].includes(id));
 const common=shared.at(-1);
 const options=all.slice().sort((a,b)=>a.name.localeCompare(b.name,lang));
 const route=ids=>ids.map(id=>action('profile:'+id,logo(id,28)+`<span>${esc(S[id].name)}</span><small>${S[id].year}</small>`,'pathNode')).join('');
 return `<section class="panel ancestry">
 <div class="pairPicks">${pairIDs.map((id,i)=>`<label>${logo(id,32)}<select class="picker" data-pair="${i}" aria-label="${lineageLabel()} ${i+1}">${options.map(o=>`<option value="${o.id}" ${o.id===id?'selected':''} ${o.id===pairIDs[1-i]?'disabled':''}>${esc(o.name)} · ${o.year}</option>`).join('')}</select></label>`).join('')}</div>
 <h2>${L('Último antepasado común','Last common ancestor','Dernier ancêtre commun','Darrer avantpassat comú','直近の共通祖先','Tukuri shuklla sapika')} · ${esc(S[common].name)}</h2>
 <div class="trunk">${route(shared)}</div>
 <div class="forked">${branches.map((ids,i)=>`<div style="--route:${families[S[pairIDs[i]].f]?.[1]||'var(--blue)'}">${route(ids.slice(shared.length))||chip(common)}
 ${action('focus:'+pairIDs[i],I('git-branch',15)+T('Linaje','Lineage'),'btn')}</div>`).join('')}</div></section>`;
}
document.addEventListener('change',e=>{
 const el=e.target;
 if(!el.matches('[data-pair]'))return;
 pairIDs[+el.dataset.pair]=el.value;render();
 $('[data-pair="'+el.dataset.pair+'"]').focus({preventScroll:true});
});

// Draw the navigator in the diagram's own coordinate system. Its frame follows pan and zoom.
function updateMiniMap(plane){
 let map=$('.miniMap');
 if(view.z<=1.01){map?.remove();return}
 if(!map){
  map=document.createElement('button');
  map.className='miniMap';
  map.setAttribute('aria-label',L('Centrar el árbol','Center tree','Centrer l’arbre','Centra l’arbre','ツリーを中央へ','Chawpipi churay'));
  const nodes=$$('.node',plane).map(el=>`<circle cx="${parseFloat(el.style.left)*10}" cy="${parseFloat(el.style.top)*7}" r="17" fill="${el.style.getPropertyValue('--tint')}"/>`);
  map.innerHTML=`<svg viewBox="0 0 1000 700" fill="none" aria-hidden="true">${$('.lines',plane).innerHTML.replaceAll('data-branch=','data-mini=').replaceAll('traced','')}${nodes.join('')}<rect/></svg>`;
  map.onclick=e=>{
   const r=$('svg',map).getBoundingClientRect();
   view.x=e.detail?(.5-(e.clientX-r.left)/r.width)*plane.clientWidth*view.z:0;
   view.y=e.detail?(.5-(e.clientY-r.top)/r.height)*plane.clientHeight*view.z:0;
   position();
  };
  plane.after(map);
 }
 const frame=$('rect',map),w=1000/view.z,h=700/view.z;
 for(const [key,val] of Object.entries({width:w,height:h,x:500-w*(.5+view.x/plane.clientWidth),y:350-h*(.5+view.y/plane.clientHeight)}))frame.setAttribute(key,val);
}

// This is a catalog query interface. Input never reaches a shell or a JS evaluator.
const exampleCommands=['neofetch','atlas ubuntu','history debian','compare arch fedora','tree linux','help','clear'];
let sessionLines=['neofetch'],commandHistory=[],historyIndex=0;
const promptLabel='<b class="promptLabel">atlas@linux<span> ~ $</span></b>';
function recordFor(term){
 const q=norm(term);
 return all.find(o=>o.id===q)||all.find(o=>norm(o.name)===q||norm(name(o.id))===q);
}
function commandOutput(raw){
 const [cmd,...args]=raw.trim().split(/\s+/);
 const o=recordFor(args.join(' '));
 if(cmd==='neofetch'){
  return `<div class="fetch">${logo('linux',108)}<div><strong>Linux Atlas</strong><hr>
  ${T('Catálogo','Catalog')}<b>${all.length-1}</b>
  ${L('Familias','Families','Familles','Famílies','系統','Ayllukuna')}<b>${famList.length}</b>
  ${T('Idioma','Language')}<b>${lang}</b>
  ${T('Año','Year')}<b>1991 – 2026</b>
  <div>${famList.map(f=>dot(f)).join('')}</div></div></div>`;
 }
 if(cmd==='help')return `<p>atlas &lt;id&gt; · history &lt;id&gt; · tree &lt;id&gt; · compare &lt;id&gt; &lt;id&gt; · neofetch · clear</p>`;
 if(cmd==='compare'&&args.length===2){
  const pair=args.map(recordFor);
  if(pair.every(Boolean)&&pair[0]!==pair[1]){
   return `<div class="cmdPair">${pair.map(d=>`<div>${chip(d.id)}<p>${d.year} · ${famName(d.f)} · ${esc(d.pkg)}</p></div>`).join('')}</div>`+
    action('cmdCompare:'+pair.map(d=>d.id).join(','),I('git-compare',16)+lineageLabel(),'chip');
  }
 }
 if(o){
  if(cmd==='atlas')return `<p>${esc(profileText(o))}</p>${chip(o.id)} ${action('show:'+o.id,I('git-fork',16)+T('Genealogía','Genealogy'),'chip')}`;
  if(cmd==='history')return `<div class="historyList">${lineage(o.id).map(k=>`<div>${S[k].year} ─ ${chip(k)}</div>`).join('')}</div>`;
  if(cmd==='tree')return `<p>${esc(o.name)} · ${kids(o.id).length} ${T('Ramas directas','Direct branches')}</p><div class="chips">${kids(o.id).map(k=>chip(k.id)).join('')}</div>${action('focus:'+o.id,I('list-tree')+T('Ramas','Branches'),'btn')}`;
 }
 const results=args.length?all.filter(item=>norm(item.name).includes(norm(args.join(' ')))).slice(0,5):[];
 return `<p class="cmdError">${L('Revisa el comando o el nombre. Prueba con','Check the command or name. Try','Vérifiez la commande ou le nom. Essayez','Revisa l’ordre o el nom. Prova','コマンドまたは名前を確認してください','Kamachitash shutitash rikuy')} <b>help</b></p>${results.map(d=>chip(d.id)).join('')}`;
}
const commandBlock=raw=>`<section><div>${promptLabel} ${esc(raw)}</div>${commandOutput(raw)}</section>`;
function terminalPage(){
 const subtitle=L('Simulador del atlas. Solo consulta el catálogo local.','Atlas simulator. Queries only the local catalog.','Simulateur limité au catalogue local.','Simulador que només consulta el catàleg local.','ローカルのカタログだけを検索するシミュレーターです。','Kay rikuchika kay antanikikpi killkashkallata maskan.');
 const labels=[T('Resumen','Overview'),T('Ficha','Profile'),T('Linaje','Lineage'),T('Comparar','Compare'),T('Ramas','Branches'),L('Ayuda','Help','Aide','Ajuda','使い方','Yanapay'),L('Limpiar','Clear','Effacer','Neteja','消去','Pichay')];
 return heading('Terminal',subtitle,experienceLink('appearance'))+`<div class="consoleGrid">
  <section class="panel shellPanel">
   <div class="consoleBar">${I('square-terminal')} ~/linux-atlas <span>${T('Catálogo','Catalog')} · ${all.length-1}</span></div>
   <div id="cmdOutput" role="log" tabindex="0">${sessionLines.map(commandBlock).join('')}</div>
   <form id="shellForm"><label for="cmdLine">${promptLabel}</label><input id="cmdLine" maxlength="128" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="help"><button aria-label="Enter">${I('arrow-right')}</button></form>
  </section>
  <section class="panel commandGuide"><h2>${L('Comandos','Commands','Commandes','Ordres','コマンド','Kamachikuna')}</h2>
   ${exampleCommands.map((c,i)=>`<button data-example="${i}"><small>${labels[i]}</small>${c} ${I('chevron-right',15)}</button>`).join('')}
  </section></div>`;
}
function submitCommand(raw){
 const text=raw.trim(),out=$('#cmdOutput'),field=$('#cmdLine');
 if(!text)return;
 commandHistory.push(text);
 commandHistory=commandHistory.slice(-50);historyIndex=commandHistory.length;
 if(text==='clear'){sessionLines=[];out.replaceChildren()}
 else{
  sessionLines.push(text);
  const line=document.createElement('template');
  line.innerHTML=commandBlock(text);out.append(line.content);
  if(sessionLines.length>30){sessionLines.shift();out.firstElementChild.remove()}
 }
 out.scrollTop=out.scrollHeight;field.value='';field.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-example]');
 if(btn)submitCommand(exampleCommands[+btn.dataset.example]);
});
document.addEventListener('submit',e=>{
 if(e.target.id!=='shellForm')return;
 e.preventDefault();submitCommand($('#cmdLine').value);
});
document.addEventListener('keydown',e=>{
 if(e.target.id!=='cmdLine'||!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();historyIndex=Math.max(0,Math.min(commandHistory.length,historyIndex+(e.key==='ArrowUp'?-1:1)));
 e.target.value=commandHistory[historyIndex]||'';
});

// Ubuntu Desktop requirements at specific releases, independent of the desktop exhibits.
function hardwareHistory(){
 const rows=[['12.04 LTS · 2012','512 MB',.5,5],['14.04 LTS · 2014','1 GB',1,5],['18.04 LTS · 2019*','4 GB',4,25],['26.04 LTS · 2026','6 GB',6,25]];
 const title=L('Requisitos de Ubuntu Desktop','Ubuntu Desktop requirements','Configuration requise pour Ubuntu Desktop','Requisits de l’Ubuntu Desktop','Ubuntu Desktop のシステム要件','Ubuntu Desktop mutsushkakuna');
 const note=L('Cifras orientativas para 64 bits. *En 2019, Ubuntu revisó la recomendación de 18.04 de 2 a 4 GB de RAM.',
 'Figures for 64-bit computers. *In 2019, Ubuntu revised its 18.04 RAM recommendation from 2 to 4 GB.',
 'Valeurs indicatives pour 64 bits. *En 2019, Ubuntu a relevé la recommandation de mémoire pour la 18.04 de 2 à 4 Go.',
 'Valors orientatius per a 64 bits. *El 2019, Ubuntu va revisar la recomanació de RAM de la 18.04 de 2 a 4 GB.',
 '64ビット版の目安です。*2019年に Ubuntu 18.04 の推奨メモリが 2 GB から 4 GB に変わりました。',
 '64 bits antanikikpak. *2019 watapi, Ubuntu 18.04 RAM mutsushkata 2 GB manta 4 GB kama tikrachirka.');
 return `<section class="panel hardwareHistory"><h2>${title}</h2>
 <table><thead><tr><th>Ubuntu</th><th>RAM</th><th>${L('Disco','Disk','Disque','Disc','ディスク','Muyu')}</th></tr></thead>
 <tbody>${rows.map(([v,ram,n,disk])=>`<tr><th scope="row">${v}</th>
 <td style="--level:${100*n/6}%">${ram}</td><td style="--level:${100*disk/25}%">${disk} GB</td></tr>`).join('')}</tbody></table>
 <p>${note}</p><div class="chips">${link('www.omgubuntu.co.uk/2026/04/ubuntu-2604-system-requriments','OMG! Ubuntu!')} ${link('documentation.ubuntu.com/release-notes/26.04/','Ubuntu 26.04 LTS')}</div></section>`;
}
