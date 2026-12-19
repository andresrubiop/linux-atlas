// Normalized points and typed links feed the same camera in both dimensions.
function geneData(os,active){
 const nodes=[],lookup=new Map();
 function put(id,name,year,icon,color,x,y,z,extra={}){
  const n={id,name,year,icon,color,x,y,z,parents:[],...extra};
  nodes.push(n);lookup.set(id,n);return n;
 }
 function connect(n,from,edge){
  if(!from)return;
  if(!n.parent){n.parent=from;n.edge=edge}
  n.parents.push({id:from,edge});
 }
 if(os==='linux'){
  const ids=hierarchy();
  const hubs={deb:[-.57,-.28],red:[.52,-.47],arch:[.64,.33],suse:[.09,.62],slack:[.1,.33],gentoo:[-.58,.48],other:[-.09,-.63]};
  const anchors={linux:[0,0],debian:hubs.deb,ubuntu:[-.82,-.08],mint:[-.85,-.43],redhat:hubs.red,rhel:[.77,-.28],fedora:[.45,-.78],
   arch:hubs.arch,manjaro:[.77,.62],slack:hubs.slack,suse:hubs.suse,opensuse:[-.14,.8],gentoo:hubs.gentoo,chromium:[-.77,.68],
   android:[-.14,-.78],alpine:[.14,-.65]};
  const sequence={};
  for(const id of ids){
   const o=S[id], f=o.f;
   const i=sequence[f]=(sequence[f]||0)+1;
   const a=i*2.39996323, d=Math.sqrt(i/Math.max(1,scoped(f).length))*.31;
   const [x,z]=anchors[id]||[hubs[f][0]+d*Math.cos(a),hubs[f][1]+d*1.1*Math.sin(a)];
   const h=id==='linux'?.19:anchors[id]?.12:.02+.20*(.5+.5*Math.sin(i*4.7));
   const n=put(id,o.name,o.year,id,families[f]?.[1]||'#73edff',x,h,z,{linux:id,major:!!anchors[id],root:id==='linux',historic:ended(o)});
   if(id!=='linux')connect(n,o.p,'code');
  }
  return {nodes,lookup,active:lookup.has(active)?active:'linux',linux:true};
 }
 const blue='#64dcff',violet='#a88fff',green='#55efaf',gold='#ffb867',pink='#ff82c7';
 const versionRows=releaseAtlas.records(os).filter(r=>!r.base).reverse();
 // Rows of releases are succession, not a claim that one version forked from another.
 let serial=0;
 function root(id,x,z,icon,color,from,kind,linux=false){
  if(!linux&&!LOGOS[id]){
   // Context nodes predate the current platforms. Give them their own monograms.
   const letters=({dos:'DOS',nt:'NT',wsl:'WSL',bsd:'BSD',mach:'M',darwin:'D',classic:'Mac',next:'NeXT'})[id];
   if(letters)LOGOS[id]='data:image/svg+xml;base64,'+btoa(`<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="${color}"/><text x="50" y="62" text-anchor="middle" font-family="sans-serif" font-size="${letters.length<3?45:32}" font-weight="700" fill="#081531">${letters}</text></svg>`);
  }
  if(!linux&&LOGOS[id])icon=id;
  const n=put(id,linux?S[id].name:platforms[id][0],linux?S[id].year:platforms[id][1],icon,color,x,.12,z,{major:true,root:true,linux:linux?id:null});
  connect(n,from,kind);return n;
 }
 function rowLine(rows,from,color,y,endY,cols,edge='use'){
  let last=from;
  const numRows=Math.ceil(rows.length/cols);
  rows.forEach((r,i)=>{
   const j=Math.floor(i/cols), t=i%cols, lastCol=Math.min(rows.length,cols)-1;
   const x=-.70+1.6*(j%2?lastCol-t:t)/Math.max(1,lastCol);
   const z=y+(endY-y)*j/Math.max(1,numRows-1);
   const key='r'+serial++, name=(os==='mac'?r.label+' '+r.codename:r.label);
   const n=put(key,name,Number(r.date?.slice(0,4)||r.year),os,color,x,.115+(os==='windows'?.018:.056)*Math.sin(t*.83+j),z,
    {record:r,version:r.key,major:i%Math.max(1,Math.ceil(cols/5))===0||i===rows.length-1});
   connect(n,last,i?'next':edge);last=key;
  });
  return last;
 }
 const byRole=type=>versionRows.filter(r=>r.types.has(type));
 let initial;
 if(os==='windows'){
  root('dos',-.92,-.86,'windows',gold);
  root('nt',-.92,-.32,'windows',blue);
  const pc=byRole('desktop'),mobile=byRole('mobile');
  const dos=r=>r.kernel.includes('DOS');
  rowLine(pc.filter(dos),'dos',gold,-.86,-.68,16);
  initial=rowLine(pc.filter(r=>!dos(r)),'nt',blue,-.48,-.23,16,'code');
  rowLine(byRole('server'),'nt',violet,.01,.23,14,'code');
  const ce=rowLine(mobile.filter(r=>r.kernel==='Windows CE'),null,green,.49,.49,10);
  rowLine(mobile.filter(r=>r.kernel==='Windows NT'),'nt',pink,.76,.76,6,'code');
  // The CE-based mobile line and NT-based phones share a product succession.
  const firstPhone=nodes.find(n=>n.version==='Phone 8');
  if(firstPhone&&ce)connect(firstPhone,ce,'next');
  root('wsl',-.92,.31,'windows',blue,'nt','use');
  root('linux',-.92,.72,'linux',green,'wsl','use',true);
 }else if(os==='android'){
  root('linux',-.92,-.62,'linux',blue,null,null,true);
  root('android',-.92,-.22,'android',green,'linux','use',true);
  initial=rowLine(versionRows,'android',green,-.79,.35,10,'next');
  const forks=all.filter(o=>o.p==='android'||o.p===IDS.CyanogenMod).sort((a,b)=>a.year-b.year);
  forks.forEach((o,i)=>root(o.id,-.68+i*.39,.77,o.id,violet,o.p,'code',true));
 }else{
  root('mach',-.91,-.74,'mac',violet);
  root('next',-.55,-.74,'mac',violet,'mach','code');
  root('bsd',-.91,-.37,'mac',blue);
  const darwin=root('darwin',-.18,-.6,'mac',blue,'next','code');
  connect(darwin,'bsd','code');
  const main=root(os,.27,-.6,os,pink,'darwin','code');
  if(os==='mac'){
   root('classic',.75,-.8,'mac',violet);
   connect(main,'classic','next');
  }
  root(os==='mac'?'ios':'mac',.78,-.38,os==='mac'?'ios':'mac',blue,'darwin','code');
  initial=rowLine(versionRows,os,pink,-.08,.78,8,'next');
 }
 if(!lookup.has(active))active=initial;
 return {nodes,lookup,active,linux:false};
}
