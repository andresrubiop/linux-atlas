
let selectedOS='linux',compareIDs=['ubuntu','arch','windows','mac'],compView='table',coreTab='linux',processStep=0;
const unixRef='www.unix.org/unix_history.html',bsdRef='docs.freebsd.org/en/articles/explaining-bsd/',appleRef='github.com/apple-oss-distributions/xnu',ntRef='learn.microsoft.com/en-us/windows-hardware/drivers/kernel/';
const platforms={
 unix:['Unix',1969,'AT&T','En Bell Labs nacieron ideas como las tuberías y los archivos como interfaz común. Su influencia alcanza sistemas con núcleos independientes.','Bell Labs pioneered ideas such as pipes and files as a common interface. Its influence reaches systems with independent kernels.',unixRef],
 sysv:['System V',1983,'AT&T','Una línea comercial de Unix. La cuarta edición incorporó también ideas de BSD y de SunOS.','A commercial line of Unix. Its fourth release also incorporated ideas from BSD and SunOS.',unixRef],
 aix:['AIX',1986,'IBM','Unix comercial de IBM para sus plataformas empresariales. Combina elementos de System V y BSD.','IBM’s commercial Unix for enterprise platforms. It combines elements of System V and BSD.','www.ibm.com/products/aix'],
 hp:['HP-UX',1984,'HP','Adaptación de Unix para estaciones de trabajo y servidores de Hewlett-Packard.','A Unix adaptation for Hewlett-Packard workstations and servers.','en.wikipedia.org/wiki/HP-UX'],
 solaris:['Solaris 2',1992,'Sun','La línea Solaris 2 adoptó System V Release 4. Las versiones anteriores de SunOS tenían raíces en BSD.','The Solaris 2 line adopted System V Release 4. Earlier SunOS versions had BSD roots.','en.wikipedia.org/wiki/Oracle_Solaris'],
 bsd:['BSD',1977,'Berkeley','Las distribuciones de Berkeley añadieron a Unix herramientas y código de redes. Con el tiempo surgieron distintas familias BSD.','Berkeley distributions added tools and networking code to Unix. Separate BSD families emerged over time.',bsdRef],
 freebsd:['FreeBSD',1993,'BSD','Sistema completo con núcleo y herramientas desarrollados juntos. Su historia arranca del trabajo sobre 386BSD.','A complete system with kernel and tools developed together. Its history grew from work on 386BSD.',bsdRef],
 netbsd:['NetBSD',1993,'BSD','El proyecto dio prioridad a la portabilidad entre arquitecturas muy distintas.','The project prioritized portability across very different architectures.',bsdRef],
 openbsd:['OpenBSD',1995,'BSD','Nació como bifurcación de NetBSD. Su trabajo en software portátil incluye OpenSSH.','It began as a NetBSD fork. Its portable software work includes OpenSSH.','www.openbsd.org/'],
 mach:['Mach',1985,'CMU','Proyecto de investigación sobre tareas, memoria y paso de mensajes. Sus ideas y su código llegaron a NeXT y a XNU.','A research project on tasks, memory and message passing. Its ideas and code reached NeXT and XNU.','developer.apple.com/library/archive/documentation/Darwin/Conceptual/KernelProgramming/Mach/Mach.html'],
 next:['NeXTSTEP',1989,'NeXT','Reunió Mach, componentes de BSD y un entorno gráfico orientado a objetos. Apple adquirió NeXT en 1997.','Combined Mach, BSD components and an object-oriented graphical environment. Apple acquired NeXT in 1997.','en.wikipedia.org/wiki/NeXTSTEP'],
 classic:['Macintosh',1984,'Apple','La línea clásica de Macintosh precedió a Mac OS X. La transición cambió por completo la arquitectura del sistema.','The classic Macintosh line preceded Mac OS X. The transition replaced its underlying system architecture.',EVENTS.find(e=>e[0]==='1984')[6]],
 darwin:['Darwin',2000,'Apple','La base abierta de los sistemas de Apple incluye el núcleo XNU, que combina Mach y componentes BSD.','The open foundation of Apple systems includes the XNU kernel, combining Mach and BSD components.',appleRef],
 mac:['macOS',2001,'Apple · XNU','La familia moderna comenzó con Mac OS X. Darwin sustenta las capas de interfaz y aplicaciones de Apple.','The modern family started with Mac OS X. Darwin underpins Apple’s interface and application layers.',EVENTS.find(e=>e[0]==='2001')[6]],
 ios:['iOS',2007,'Apple · XNU','El sistema original del iPhone comparte raíces y tecnologías con macOS. Adoptó el nombre iOS en 2010.','The original iPhone system shares roots and technology with macOS. It took the name iOS in 2010.','www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/'],
 dos:['MS-DOS',1981,'Microsoft','El sistema de línea de comandos fue la base de las primeras versiones de Windows para PC.','This command-line system underpinned the early PC versions of Windows.','github.com/microsoft/MS-DOS'],
 win1:['Windows 1.0',1985,'Microsoft','Era un entorno gráfico para MS-DOS. La línea de Windows NT surgió más adelante con otra arquitectura.','It was a graphical environment for MS-DOS. The Windows NT line arrived later with a different architecture.',EVENTS.find(e=>e[0]==='1985')[6]],
 win9:['Windows 9x',1995,'Microsoft','Windows 95, 98 y Me conservaron una base compatible con DOS. XP llevó la arquitectura NT al gran público.','Windows 95, 98 and Me retained DOS compatibility. XP brought the NT architecture to the mainstream.','en.wikipedia.org/wiki/Windows_9x'],
 nt:['Windows NT',1993,'Microsoft','NT debutó con la versión 3.1. La línea fue diseñada para varias arquitecturas y separó el trabajo del núcleo del de las aplicaciones.','NT debuted with version 3.1. It was designed for multiple architectures and separated kernel work from applications.',EVENTS.find(e=>e[0]==='1993')[6]],
 windows:['Windows 11',2021,'Microsoft · NT','Esta generación de Windows pertenece a la línea NT. La compatibilidad con Linux mediante WSL 2 utiliza un segundo núcleo virtualizado.','This Windows generation belongs to the NT line. Linux compatibility through WSL 2 uses a second, virtualized kernel.','learn.microsoft.com/en-us/windows/whats-new/windows-11-requirements'],
 wsl:['WSL 2',2020,'Microsoft','El subsistema ejecuta un núcleo Linux en una máquina virtual ligera. Windows conserva su núcleo NT.','The subsystem runs a Linux kernel in a lightweight virtual machine. Windows retains its NT kernel.',refs[11][0]],
 react:['ReactOS',1996,'ReactOS','El precursor FreeWin95 buscaba compatibilidad con Windows. El proyecto cambió su objetivo a NT y adoptó el nombre ReactOS.','The precursor FreeWin95 aimed for Windows compatibility. The project shifted its target to NT and adopted the ReactOS name.','reactos.org/blogs/30yrs-of-ros/'],
 gnu:['GNU',1983,'GNU Project','El proyecto creó herramientas libres compatibles con Unix. Al combinarlas con Linux se pudieron construir sistemas GNU/Linux.','The project created free Unix-compatible tools. Combining these with Linux made GNU/Linux systems possible.',refs[1][0]],
 minix:['MINIX',1987,'Andrew Tanenbaum','Sistema educativo de tipo Unix. Torvalds lo usó durante el desarrollo inicial de Linux. MINIX 3 ejecuta muchos servicios fuera del micronúcleo.','An educational Unix-like system. Torvalds used it in early Linux development. MINIX 3 runs many services outside the microkernel.','wiki.minix3.org/doku.php?id=developersguide:overviewofminixarchitecture'],
 beos:['BeOS',1995,'Be Inc.','Un sistema pensado para trabajo multimedia. Su interfaz y sus aplicaciones sirvieron como referencia para Haiku.','A system designed for multimedia work. Its interface and applications provided a reference for Haiku.','en.wikipedia.org/wiki/BeOS'],
 haiku:['Haiku',2001,'Haiku','Comenzó como OpenBeOS con el objetivo de recuperar la experiencia de BeOS en un sistema abierto e independiente.','It began as OpenBeOS, aiming to recreate the BeOS experience in an independent open system.','www.haiku-os.org/about/'],
 yocto:['Yocto Project',2010,'Linux Foundation','Herramientas y recetas de compilación para crear sistemas Linux a medida para dispositivos embebidos.','Build tools and recipes for creating custom Linux systems for embedded devices.','docs.yoctoproject.org/current/overview-manual/yp-intro.html']
};
const paths=[
 ['unix','code','bsd','code','freebsd'],['bsd','code','netbsd','code','openbsd'],
 ['unix','code','sysv','code','solaris'],['sysv','code','aix'],['sysv','code','hp'],
 ['mach','code','next','code','darwin','code','mac'],['bsd','code','darwin','code','ios'],['classic','next','mac'],
 ['unix','idea','minix','idea','linux'],['unix','idea','gnu','use','debian'],['linux','use','debian','code','ubuntu'],
 ['linux','use','android','code',IDS.CyanogenMod,'code','lineage'],['linux','use',IDS.OpenWRT],['linux','use','pi'],['linux','use','yocto'],
 ['dos','use','win1','next','win9'],['nt','code','windows','use','wsl','use','linux'],['nt','compat','react'],['beos','compat','haiku']
];
let strand='all';
const groups=()=>[['all',T('Todas','All')],['unix','Unix/BSD'],['apple','Apple'],['penguin','Linux'],['ms','Windows'],['ind',T('Otras','Other')]];
const groupAt=i=>i<5?'unix':i<8?'apple':i<15?'penguin':i<18?'ms':'ind';
const typeNames=()=>({code:T('Herencia de código','Code lineage'),idea:T('Influencia','Influence'),use:T('Integración','Integration'),next:T('Sucesión','Succession'),compat:T('Compatibilidad','Compatibility')});
function platformDetails(id){
 const [title,y,by,es,en,url]=platforms[id];
 return `<div class="padded"><h2>${title}</h2><h3>${by} · ${y}</h3><p>${T(es,en)}</p>${link(url,T('Referencia','Reference'))}${PHASE>=4?platformLinks(id):''}</div>`;
}
function universe(){
 const legend=Object.entries(typeNames());
 const node=id=>action('platformPick:'+id,(LOGOS[id]?logo(id,24):'')+`<span>${S[id]?.name||platforms[id][0]}<small>${S[id]?.year||platforms[id][1]}</small></span>`,'platformNode'+active(id===selectedOS));
 const rows=paths.map((r,i)=>strand!=='all'&&groupAt(i)!==strand?'':`<div class="pathway ${r.includes(selectedOS)?'lit':''}">${r.map((id,k)=>k%2===0?node(id):`<span title="${typeNames()[id]}" class="edge ${id}"></span>`).join('')}</div>`).join('');
 const o=S[selectedOS];
 return heading(T('Árbol universal','Universal tree'),T('Cada fila muestra una ruta histórica. Selecciona un sistema para seguir sus conexiones.','Each row shows a historical path. Select a system to trace its connections.'),action('mode:overview',I('arrow-left')+T('Volver a Linux','Back to Linux'),'btn'))+
 `<div class="atlasColumns"><section class="panel routePanel">${picks(groups(),'strand',strand)}
 <div class="keys">${legend.map(([id,t])=>`<span><b class="edge ${id}"></b>${t}</span>`).join('')}</div><div class="routes">${rows}</div></section>
 <div class="panel infoPanel">${o?`<div class="padded">${logo(selectedOS,46)}<h2>${o.name}</h2><p>${profileText(o)}</p>${action('profile:'+o.id,T('Ver ficha','View profile')+I('arrow-up-right',15),'btn')}${PHASE>=4?platformLinks(selectedOS):''}</div>`:platformDetails(selectedOS)}
 <div class="padded"><h3>${T('Vínculos directos','Direct links')}</h3>
 ${paths.flatMap(r=>r.map((k,i)=>i%2&&[r[i-1],r[i+1]].includes(selectedOS)?[r[i-1],k,r[i+1]].join('|'):'')).filter((v,i,a)=>v&&a.indexOf(v)===i).map(str=>{const [a,t,b]=str.split('|');const id=a===selectedOS?b:a;return action('takeLink:'+id,(a===selectedOS?'→ ':'← ')+(S[id]?.name||platforms[id][0])+`<small>${typeNames()[t]}</small>`,'direct')}).join('')}</div></div></div>`;
}
const compareChoices=()=>[...Object.keys(tech),'windows','mac','freebsd','ios','minix',...all.filter(o=>!o.archived&&o.id!=='linux'&&!tech[o.id]).map(o=>o.id)];
const titleOf=id=>S[id]?.name||platforms[id][0];
function compareItem(id){
 const o=S[id],t=tech[id];
 if(o)return [o.year,famName(o.f),'Linux',T('Monolítico modular','Modular monolithic'),o.pkg,t?releaseLabel(t[2]):'—',t?t[1]:'—',t?techLines(o)[0]:'—',t?.[3]||'—',T('GPL v2 (núcleo)','GPL v2 (kernel)'),t?val(t,6):profileText(o)];
 const h=T('Híbrido','Hybrid'),m=T('Monolítico modular','Modular monolithic'),p=T('Propietario','Proprietary'),v=releaseLabel('fixed');
 return [platforms[id][1],...({
  windows:['Windows NT','NT',h,'MSIX · WinGet',v,'x86-64 · ARM64','Windows Shell','4 GB · 64 GB',p],
  mac:['Darwin','XNU',h,'PKG · App Store',v,T('Apple Silicon · Intel según versión','Apple silicon · Intel by release'),'Aqua','—',T('XNU abierto · sistema mixto','Open XNU · mixed system')],
  freebsd:['BSD','FreeBSD',m,'pkg · Ports',v,'x86-64 · ARM64','KDE · Xfce','—','BSD'],
  ios:['Darwin','XNU',h,'App Store',v,'ARM64','SpringBoard','—',T('XNU abierto · sistema mixto','Open XNU · mixed system')],
  minix:['MINIX','MINIX 3',T('Micronúcleo','Microkernel'),'pkgin',v,'x86 · ARM','—','—','BSD']
 })[id],val(platforms[id],3)]
}
function comparePage(){
 let options=compareChoices();
 const intro=heading(T('Comparador de sistemas','System comparison'),compView==='lineage'?L('Elige dos sistemas para rastrear su origen.','Pick two systems to trace their origins.','Choisissez deux systèmes pour retracer leurs origines.','Tria dos sistemes per seguir-ne els orígens.','2つのシステムを選んで起源をたどります。','Sapita maskankapak ishkay llikata akllay.'):T('Elige de dos a cuatro sistemas. Un guion indica que falta un dato comparable.','Select two to four systems. A dash indicates unavailable comparable data.'),picks([['table',T('Comparar','Compare')],['story',T('Conexiones','Connections')],...(PHASE>=4?[['lineage',lineageLabel()]]:[])],'compView',compView));
 if(compView==='lineage')return intro+lineagePanel();
 if(compView==='story')return intro+classicCompare().slice(classicCompare().indexOf('<div class="platforms">'));
 const fields=[T('Desde','Since'),T('Familia','Family'),coreTitle(),T('Diseño del núcleo','Kernel design'),T('Paquetes','Packages'),T('Actualizaciones','Updates'),T('Arquitecturas¹','Architectures¹'),T('Interfaz','Interface'),T('RAM · disco¹','RAM · disk¹'),T('Licencia','License'),T('En la práctica','In practice')];
 const arr=compareIDs.map(compareItem);
 return intro+`<div class="compareWrap panel"><div class="tableTools"><strong>${compareIDs.length} / 4</strong>${compareIDs.length<4?action('newColumn',I('plus',16)+T('Añadir sistema','Add system'),'btn'):''}${action('defaultColumns',I('refresh-ccw',15)+T('Restablecer','Reset'),'tool')}</div>
 <div class="tableScroll"><table><thead><tr><th>Linux Atlas</th>${compareIDs.map((id,i)=>`<th><div class="thLogo">${LOGOS[id]?logo(id,31):I('cpu',30)}${compareIDs.length>2?action('delColumn:'+i,I('x',15),'tool',T('Quitar','Remove')):''}</div>
 <select class="compareSelect" aria-label="${T('Sistema','System')} ${i+1}" data-index="${i}">${options.filter(x=>x===id||!compareIDs.includes(x)).map(x=>`<option value="${x}" ${id===x?'selected':''}>${titleOf(x)}</option>`).join('')}</select></th>`).join('')}</tr></thead>
 <tbody>${fields.map((field,n)=>`<tr><th>${field}</th>${arr.map((d,i)=>`<td>${d[n]}${!n?`<div class="meter" title="${2026-d[0]} ${T('años hasta 2026','years to 2026')}"><div style="width:${(2026-d[0])/40*100}%"></div></div>`:''}</td>`).join('')}</tr>`).join('')}
 <tr><th></th>${compareIDs.map(id=>`<td>${action((S[id]?'profile:':'platform:')+id,T('Ver ficha','View profile')+I('arrow-up-right',14),'chip')} ${PHASE>=4&&releaseSystems[id]?releaseAtlas.launchLink(id):''}</td>`).join('')}</tr></tbody></table></div>
 <p>${T('Las barras muestran los años transcurridos hasta 2026. ¹ Arquitecturas de ejemplo y cifras orientativas de instalación. Los requisitos dependen de la edición. Consulta la ficha antes de elegir.','Bars show years elapsed to 2026. ¹ Example architectures and indicative installation figures. Requirements depend on the edition. Check the profile before choosing.')}</p></div>`;
}
document.addEventListener('change',e=>{
 if(!e.target.matches('.compareSelect'))return;
 const x=$('.tableScroll').scrollLeft;compareIDs[+e.target.dataset.index]=e.target.value;render();$('.tableScroll').scrollLeft=x;
});
const architectures={
 linux:['Linux','Monolítico modular','Modular monolithic','Planificación, memoria, sistemas de archivos y muchos controladores comparten el espacio del núcleo. Los módulos permiten agregar funciones sin recompilarlo entero.','Scheduling, memory, file systems and many drivers share kernel space. Modules can add features without recompiling the entire kernel.','docs.kernel.org/'],
 nt:['Windows NT','Híbrido','Hybrid','El núcleo de bajo nivel trabaja con el Executive de Windows, que organiza objetos, memoria y entrada y salida. Muchos controladores trabajan en modo núcleo.','The low-level kernel works with the Windows Executive, which manages objects, memory and I/O. Many drivers operate in kernel mode.',ntRef],
 mac:['XNU','Híbrido','Hybrid','Mach se ocupa de tareas, memoria virtual y mensajes. El componente BSD añade procesos e interfaces de archivos y redes. I/O Kit aporta infraestructura para controladores.','Mach handles tasks, virtual memory and messages. The BSD component adds processes, file and network interfaces. I/O Kit provides driver infrastructure.',appleRef],
 freebsd:['FreeBSD','Monolítico modular','Modular monolithic','La pila de red, la memoria y los sistemas de archivos comparten núcleo. El proyecto también mantiene las herramientas básicas que acompañan al sistema.','Networking, memory and file systems share a kernel. The project also maintains the tools that ship with the base system.','docs.freebsd.org/en/books/arch-handbook/'],
 minix:['MINIX 3','Micronúcleo','Microkernel','Un pequeño núcleo gestiona interrupciones y comunicación. Muchos controladores y servicios viven como procesos separados, que intercambian mensajes.','A small kernel handles interrupts and communication. Many drivers and services live in separate processes that exchange messages.',platforms.minix[5]]
};
const flow=[
 ['Aplicación','Application','El programa pide leer datos con read(). La llamada entra en el núcleo y el descriptor identifica un archivo ya abierto.','The program requests data with read(). The call enters the kernel and the descriptor identifies an open file.'],
 ['Archivos','Files','VFS ofrece una interfaz común a sistemas de archivos como ext4. Las operaciones concretas dependen del sistema que contiene el archivo.','VFS provides a common interface to file systems such as ext4. Specific operations depend on the file system holding the file.'],
 ['Memoria','Memory','Se consulta la caché de páginas. Si los datos están allí, el núcleo puede devolverlos sin acceder al dispositivo.','The page cache is checked. If the data is present, the kernel can return it without reading the device.'],
 ['Controlador','Driver','Si faltan datos en caché, la capa de bloques puede enviar una petición al controlador del dispositivo de almacenamiento.','On a cache miss the block layer may send a request to the storage device driver.'],
 ['Procesos','Processes','Mientras espera, el proceso puede dormir y el planificador asigna la CPU a otro. Al completarse la lectura, el proceso puede volver a ejecutarse.','While waiting, the process can sleep and the scheduler assigns the CPU to another task. Once the read completes, the process can run again.']
];
function kernelLab(){
 const d=architectures[coreTab];
 return `<h2 class="subhead" id="lab">${T('Arquitectura del núcleo','Kernel architecture')}</h2><div class="lab panel">
 ${picks(Object.entries(architectures).map(([k,v])=>[k,v[0]]),'core',coreTab)}
 <h3>${d[0]} · ${val(d,1)}</h3><p>${val(d,3)}</p>${link(d[5],T('Documentación','Documentation'))}
 <h3>${T('Qué ocurre al leer un archivo en Linux','What happens when Linux reads a file')}</h3><div class="flow">${flow.map((s,i)=>action('process:'+i,`<b>0${i+1}</b>${val(s,0)}`,active(processStep===i))).join('')}</div><p>${val(flow[processStep],2)}</p>${link('docs.kernel.org/filesystems/vfs.html','Linux · VFS')}</div>`
}
function phaseThree(a,id){
 switch(a){
 case 'strand':strand=id;selectedOS=paths[paths.findIndex((r,i)=>strand==='all'||groupAt(i)===id)][0];render();break;
 case 'platformPick':case 'takeLink':{
   const offset=$('.routes').scrollTop,left=$('.routes').scrollLeft;
   if(a==='takeLink')strand='all';
   selectedOS=id;render();$('.routes').scrollTop=offset;$('.routes').scrollLeft=left;
   if(a==='takeLink')$('.lit')?.scrollIntoView({block:'nearest'});
   if(innerWidth<901)openLayer(S[id]?'profile':'platform',id);break}
 case 'platform':openLayer('platform',id);break;
 case 'addCompare':if(!compareIDs.includes(id)){if(compareIDs.length===4)compareIDs.pop();compareIDs.push(id)}compView='table';navigate('compare');break;
 case 'compView':compView=id;render();break;
 case 'newColumn':if(compareIDs.length<4)compareIDs.push(compareChoices().find(k=>!compareIDs.includes(k)));render();break;
 case 'delColumn':if(compareIDs.length>2)compareIDs.splice(+id,1);render();break;
 case 'defaultColumns':compareIDs=['ubuntu','arch','windows','mac'];render();break;
 case 'core':coreTab=id;render();break;
 case 'process':processStep=+id;render();break;
 default:return false;
 }
 return true;
}
