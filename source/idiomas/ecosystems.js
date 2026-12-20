// The release viewers also cover systems outside the Linux genealogy.
const releaseSystems = {...S,
 windows:{id:'windows',name:'Windows',year:1985,f:'ms',url:platforms.windows[5]},
 mac:{id:'mac',name:'macOS',year:2001,f:'apple',url:platforms.mac[5]},
 ios:{id:'ios',name:'iOS',year:2007,f:'apple',url:platforms.ios[5]}
};
const releaseCatalog=Object.values(releaseSystems);
const releaseFamilies=[...famList,'ms','apple'];
const releaseFamily=f=>({ms:'Microsoft',apple:'Apple'})[f]||famName(f);
const releaseProfile=id=>S[id]?'profile:'+id:'overview:'+id;
function platformOverview(id){
 const system=releaseSystems[id];
 const roots=id==='windows'?['win1','win9','nt','windows','wsl']:['mach','bsd','darwin',id];
 return holograms.markup(id)+`<div class="padded"><h2>${logo(id,30)} ${system.name}</h2>
  <p>${releaseFamily(system.f)} · ${system.year}</p>
  ${platformLinks(id)}
  <div class="platform-path">${roots.map(key=>`<section>
   <h3>${platforms[key][0]} · ${platforms[key][1]}</h3>
   <p>${T(platforms[key][3],platforms[key][4])}</p>
   ${link(platforms[key][5],T('Referencia','Reference'))}</section>`).join('')}</div></div>`;
}
function releaseIntro(id){
 if(S[id])return profileText(S[id]);
 const describe=k=>T(platforms[k][3],platforms[k][4]);
 return id==='windows'?describe('win1')+' '+describe('wsl'):describe(id)+' '+describe('darwin');
}
const mobileLabel=()=>L('Móvil','Mobile','Mobile','Mòbil','モバイル','Apana hillay');
const externalShot=row=>row.external?.startsWith('www.linuxmint.com/')?
 link(esc(row.external),L('Ver captura oficial','View official screenshot','Voir la capture officielle','Veure la captura oficial','公式の画面を見る','Kikin shuyuta rikuy')):
 row.external?link(esc(row.external),L('Ver captura en Wikipedia','View screenshot on Wikipedia','Voir la capture sur Wikipédia','Veure la captura a la Viquipèdia','Wikipedia で画像を見る','Wikipediapi shuyuta rikuy')):'';
let lastLinux='ubuntu';
function platformRail(active,destination='releases'){
 const current=['windows','mac','android','ios'].includes(active)?active:'linux';
 if(current==='linux'&&active!=='linux'&&S[active])lastLinux=active;
 const choices=[['linux','Linux'],['windows','Windows'],['mac','macOS'],['android','Android'],['ios','iOS']];
 return `<div class="platform-rail" role="group" aria-label="${T('Sistema','System')}">${choices.map(([key,name])=>{
   const id=key==='linux'?lastLinux:key;
   return `<button data-a="${destination}:${id}" aria-pressed="${current===key}">${logo(key,23)}${name}</button>`;
 }).join('')}</div>`;
}
function platformLinks(id){
 const key=['win1','win9','nt','wsl'].includes(id)?'windows':id;
 return releaseSystems[key]?`<div class="platform-links">${releaseAtlas.launchLink(key)}${editionAtlas.panelLink(key)}</div>`:'';
}
function platformScene(row){
 const mac=row.system==='mac';
 if(row.type==='server')return `<div class="ed-console"><div class="ed-window-head">${I('terminal',19)} cmd.exe <span>×</span></div>
  <div class="ed-console-body">Microsoft Windows ${esc(row.release)}<br><br>C:\\&gt; <i></i></div></div>`;
 const classic=!mac&&row.year<2001;
 return `<div class="ed-desktop ${mac?'ed-aqua':classic?'ed-win ed-classic':'ed-win'}">
   <div class="ed-panel">${I(mac?'command':'layout-grid',17)}<strong>${esc(row.environment)}</strong><span>10:24</span></div>
   <div class="ed-files"><div class="ed-window-head">${mac?'● ● ● &nbsp; Finder':esc(row.environment)+' <span>− □ ×</span>'}</div>
   <div class="ed-file-body"><span>${mac?'Macintosh HD':'C:\\'}</span><div>${['file-text','boxes','calendar'].map(i=>I(i,25)).join('')}</div></div></div>
   ${mac?`<div class="ed-shelf">${['command','globe','calendar','terminal','file-text'].map(i=>I(i,20)).join('')}</div>`:''}
  </div>`;
}
