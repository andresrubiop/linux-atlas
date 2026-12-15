
const regions={
 US:'debian redhat rhel fedora pop slack gentoo android steam steam1 chrome chromium a578 a139 a378 a396 a705 a99 elementary',
 DE:'suse opensuse sles knoppix',CA:'arch sls a35',GB:'pi a576 a201',IE:'zorin mint',FI:'a443',NO:'a129',FR:'mandrake mageia a311 a327',ES:'a148 a279 a280',NL:'nix endeavour',AT:'a301',SI:'a346',CH:'a671',PL:'a372 a337',HU:'a60',IT:'a362',LV:'a52',RO:'a58',TR:'a513 a339',RU:'a389 a515',CN:'a264 a360 a398',JP:'a397 a39',IN:'a297 garuda',NP:'a288',PH:'a422',BR:'a93 a370 a638',AR:'a50 a135 a283 a501 '+IDS.Dragora,VE:'a306',CU:'a519',AU:'a642',NZ:'a194',CZ:'slax'
};
const origins=Object.fromEntries(Object.entries(regions).flatMap(([c,ids])=>ids.split(' ').map(i=>[i,c])));
const countryName=c=>val(WORLD[c],0);
let country='US',worldView='map',statFamily='',statYear=2004,learning='tour',chapter=0,qIdx=0,responses=[],glossFilter='',priority='general',maintenance='easy';
const localRefs=[
 ['wiki.debian.org/Derivatives/CensusFull','Debian · Census'],
 ['www.opensourcefeed.org/government-linux-distributions/','OpenSourceFeed'],
 ['www.naturalearthdata.com/','Natural Earth'],
 ['wiki.archlinux.org/title/Arch_Linux','ArchWiki']
];
function world(){
 const h=heading(T('Geografía de Linux','Linux geography'),T('Explora dónde comenzaron los proyectos y cuándo aparecieron sus ramas.','Explore where projects began and when their branches appeared.'),picks([['map',I('earth',16)+T('Mapa','Map')],['stats',I('chart-column',16)+T('Estadísticas','Statistics')]],'worldView',worldView));
 if(worldView==='stats')return h+stats();
 const countries=Object.keys(regions).sort((a,b)=>countryName(a).localeCompare(countryName(b),lang));
 const mapPaths=Object.entries(WORLD).map(([c,[es,en,x,y,path]])=>{
  const shape=`<path d="${path}" fill-rule="evenodd"/>`;
  return !regions[c]?shape:`<g class="country${active(c===country)}" role="button" tabindex="0" aria-label="${esc(countryName(c))}" data-a="country:${c}"><title>${countryName(c)} · ${regions[c].split(' ').length}</title>${shape}<circle cx="${x}" cy="${y}" r="${c===country?6:3.1}"/></g>`;
 }).join('');
 const [es,en,x,y]=WORLD[country];
 const ids=regions[country].split(' ').sort((a,b)=>S[a].year-S[b].year);
 const text=countryName(country),labelWidth=Math.max(108,Math.ceil(text.length*(lang==='ja'?15:9))+24),cx=Math.max(labelWidth/2+1,Math.min(1079-labelWidth/2,x));
 return h+`<div class="atlasColumns geo"><section class="panel globePanel">
 <div class="mapTitle"><b>${Object.keys(origins).length} ${T('registros situados','mapped entries')}</b><span>${countries.length} ${T('países','countries')}</span></div>
 <div class="mapScroll"><svg viewBox="0 0 1080 450" class="earth" role="group" aria-label="${T('Origen de los sistemas','Origin of systems')}">
 <defs><pattern id="geoGrid" width="90" height="90" x="0" y="75" patternUnits="userSpaceOnUse"><path d="M0 90V0H90" stroke="var(--line)" stroke-width="1" fill="none"/></pattern></defs><rect width="1080" height="450" fill="url(#geoGrid)"/>
 ${mapPaths}<g style="pointer-events:none"><circle cx="${x}" cy="${y}" r="13" fill="#fa763a" opacity=".28"/><rect x="${cx-labelWidth/2}" y="${y-54}" width="${labelWidth}" height="31" rx="8" fill="#1c2c45"/><text x="${cx}" y="${y-33}" fill="white" font-size="15" text-anchor="middle" font-weight="650">${text}</text></g></svg></div>
 <div class="mapNote"><p>${T('El mapa incluye una selección con vínculos documentados al equipo fundador o a la institución promotora. Los puntos identifican países, sin indicar ciudades. Muchos proyectos son internacionales.','The map shows a selection linked to founding teams or sponsoring institutions. Markers identify countries, not cities. Many projects are international.')}</p>
 <div class="chips">${localRefs.map(r=>link(...r)).join('')}</div></div></section>
 <section class="panel countryBox"><select class="picker" id="location" aria-label="${T('País','Country')}">${countries.map(c=>`<option value="${c}" ${country===c?'selected':''}>${countryName(c)} · ${regions[c].split(' ').length}</option>`).join('')}</select>
 <div class="places">${ids.map(i=>action('profile:'+i,logo(i,25)+`<span>${S[i].name}</span><small>${S[i].year}</small>`+I('chevron-right',15),'result')).join('')}</div></section></div>`;
}
function stats(){
 const collection=scoped(statFamily),total=collection.length;
 const data=Array.from({length:36},(_,i)=>({y:1991+i,b:collection.filter(d=>d.year===i+1991),e:collection.filter(d=>d.end===i+1991)}));
 const max=Math.max(1,...data.flatMap(d=>[d.b.length,d.e.length])),pt=data.find(d=>d.y===statYear);
 return `<section class="panel statsPanel">${picks([['',T('Todas','All')],...famList.map(f=>[f,dot(f)+famName(f)])],'statFamily',statFamily)}
 <div class="numbers">${[[total,T('Registros totales','Total entries')],[collection.filter(d=>d.end).length,T('Con año de cierre','With a closing year')],[Math.max(...data.map(d=>d.b.length)),T('Máximo de inicios en un año','Most starts in one year')]].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>
 <div class="keys"><span><i style="--color:var(--blue)"></i>${T('Inicios','Starts')}</span><span><i style="--color:#ff8451"></i>${T('Finales registrados','Recorded ends')}</span></div>
 <div class="tableScroll"><div class="bars">${data.map(({y,b,e})=>action('bar:'+y,`<span class="pair"><i style="height:${b.length/max*100}%"></i><i style="height:${e.length/max*100}%"></i></span><small>${y%5===0||y===1991||y===statYear?y:''}</small>`,active(y===statYear),y+' · +'+b.length+' / −'+e.length)).join('')}</div></div>
 <h2>${statYear}</h2>${[[pt.b,T('Inicios','Starts')],[pt.e,T('Cierres','Ends')]].map(([items,l])=>`<h3>${l} · ${items.length}</h3><div class="chips">${items.map(o=>chip(o.id)).join('')}</div>`).join('')}
 <p>${T('El gráfico cuenta las entradas del catálogo, incluidas ediciones y etapas de un proyecto. Mide la cobertura de este atlas. No representa cuotas de mercado ni todos los lanzamientos de Linux.','This counts catalog entries, including different editions and periods of a project. It measures atlas coverage. It does not represent market share or all Linux releases.')}</p></section>`;
}
const tours=[
 ['linux','1991 · El comienzo','1991 · The beginning','Linux gestiona memoria, procesos y dispositivos. Las herramientas de GNU ayudaron a construir un sistema utilizable sobre este núcleo.','Linux manages memory, processes and devices. GNU tools helped build a usable system on this kernel.'],
 ['slack','1993 · De SLS a Slackware','1993 · From SLS to Slackware','Patrick Volkerding publicó los cambios que había hecho a SLS. La práctica de adaptar un sistema existente se repite en muchas ramas del árbol.','Patrick Volkerding published his changes to SLS. This pattern of adapting an existing system recurs across the tree.'],
 ['debian','1993 · Un proyecto comunitario','1993 · A community project','Debian organizó un archivo común de software. En Ramas, busca las distribuciones que tomaron esa colección como punto de partida.','Debian organized a shared software archive. In Branches, look for distributions that used this collection as a starting point.'],
 ['rhel','2002 · Diferentes prioridades','2002 · Different priorities','Red Hat desarrolló una línea empresarial de mantenimiento prolongado. Fedora apareció en 2003 y adopta antes muchas tecnologías nuevas.','Red Hat developed a long-lived enterprise line. Fedora appeared in 2003 and adopts many new technologies sooner.'],
 ['ubuntu','2004 · Del núcleo al escritorio','2004 · From kernel to desktop','Ubuntu tomó Debian como base. Kubuntu y Xubuntu muestran cómo una misma distribución puede ofrecer escritorios diferentes.','Ubuntu started from Debian. Kubuntu and Xubuntu show how the same distribution can offer different desktops.'],
 ['android','2008 · Linux en el bolsillo','2008 · Linux in your pocket','Android comparte el núcleo Linux con el escritorio. Su entorno de aplicaciones y sus bibliotecas siguen otra línea.','Android shares the Linux kernel with desktops. Its application environment and libraries follow a different line.'],
 ['steam','2022 · Cambio de familia','2022 · A family change','SteamOS usó Debian en sus primeras generaciones. Para Steam Deck, Valve eligió Arch. El nombre del sistema se mantuvo aunque cambió su linaje.','Early SteamOS generations used Debian. Valve chose Arch for Steam Deck. The system kept its name even as its lineage changed.']
];
const questions=[
 ['¿Qué comparten Android y Ubuntu?','What do Android and Ubuntu share?',['APT','Kernel Linux / Linux kernel','GNOME'],1,'Ambos usan Linux, aunque gestionan las aplicaciones de forma distinta.','Both use Linux even though they manage apps differently.'],
 ['¿De qué distribución procede Ubuntu?','Which distribution is Ubuntu based on?',['Debian','Arch','Fedora'],0,'La primera versión de Ubuntu tomó paquetes de Debian en 2004.','The first Ubuntu release drew on Debian packages in 2004.'],
 ['¿Cuál es el núcleo de macOS?','Which kernel does macOS use?',['NT','Linux','XNU'],2,'XNU combina Mach, componentes BSD e I/O Kit.','XNU combines Mach, BSD components and I/O Kit.'],
 ['¿Qué sistema usa actualización continua?','Which system follows a rolling release model?',['Ubuntu LTS','Arch Linux','Debian Stable'],1,'Arch incorpora paquetes sin exigir reinstalar una nueva edición numerada.','Arch delivers packages without requiring a reinstall for a numbered release.'],
 ['¿Qué ejecuta WSL 2 en una máquina virtual?','What does WSL 2 run in a virtual machine?',['Linux','Darwin','MS-DOS'],0,'Windows mantiene NT y ejecuta un núcleo Linux adicional.','Windows keeps NT and runs an additional Linux kernel.'],
 ['¿Qué familia sirve de base a SteamOS 3?','Which family underpins SteamOS 3?',['Gentoo','Debian','Arch'],2,'Las dos primeras generaciones se basaban en Debian.','The first two generations were based on Debian.'],
 ['¿Cuál es un ejemplo de micronúcleo?','Which is a microkernel example?',['Linux','MINIX 3','FreeBSD'],1,'MINIX 3 ejecuta muchos controladores y servicios como procesos independientes.','MINIX 3 runs many drivers and services as independent processes.']
];
const terms=[
 ['Núcleo','Kernel','Parte del sistema que administra el procesador, la memoria y los dispositivos.','The part of the system that manages the processor, memory and devices.'],
 ['Distribución','Distribution','Selección de núcleo, bibliotecas, herramientas y aplicaciones que se publica y mantiene en conjunto.','A selection of kernel, libraries, tools and applications maintained and released together.'],
 ['Bifurcación','Fork','Nuevo proyecto que parte del código de otro y toma sus propias decisiones de desarrollo.','A new project that starts from another project’s code and makes its own development decisions.'],
 ['Repositorio','Repository','Colección de software que el gestor de paquetes puede consultar para instalar o actualizar programas.','A software collection a package manager can query to install or update programs.'],
 ['Paquete','Package','Archivo con programas, metadatos e información sobre el software del que dependen.','An archive of programs, metadata and information about software dependencies.'],
 ['Gestor de paquetes','Package manager','Herramienta que instala, elimina y actualiza software y resuelve dependencias. APT y Pacman son ejemplos.','A tool that installs, removes and updates software and resolves dependencies. Examples include APT and Pacman.'],
 ['Actualización continua','Rolling release','Modelo que incorpora cambios progresivamente en un único sistema mantenido.','A model that delivers changes progressively within one continuously maintained system.'],
 ['Soporte prolongado','Long-term support','LTS identifica una rama que recibe mantenimiento durante un período extendido. La duración depende del proyecto.','LTS identifies a branch maintained for an extended period. The duration depends on the project.'],
 ['Espacio de usuario','User space','Entorno separado del núcleo donde se ejecutan la mayoría de aplicaciones.','An environment separate from the kernel where most applications run.'],
 ['Controlador','Driver','Software que permite al sistema comunicarse con un dispositivo.','Software that allows the system to communicate with a device.'],
 ['Llamada al sistema','System call','Petición que hace un programa al núcleo para solicitar una operación, por ejemplo abrir un archivo.','A request from a program to the kernel for an operation such as opening a file.'],
 ['Entorno de escritorio','Desktop environment','Conjunto de herramientas gráficas como paneles, ventanas, menús y preferencias. GNOME y KDE Plasma son ejemplos.','A collection of graphical tools such as panels, windows, menus and settings. Examples include GNOME and KDE Plasma.'],
 ['Máquina virtual','Virtual machine','Un entorno que ofrece a un sistema invitado su propio hardware virtualizado.','An environment that provides a guest system with its own virtualized hardware.'],
 ['Contenedor','Container','Un grupo aislado de procesos que comparte el núcleo del sistema anfitrión.','An isolated group of processes sharing the host kernel.'],
 ['Planificador','Scheduler','Componente que decide cuándo se ejecuta cada tarea en los núcleos del procesador.','The component that decides when tasks run on processor cores.']
];
const score=()=>responses.filter((a,i)=>questions[i][3]===a).length;
function quiz(){
 if(qIdx===questions.length)return `<div class="padded"><h2>${T('Resultado','Result')} · ${score()} / ${questions.length}</h2><p>${T('Repasa las explicaciones o vuelve a intentarlo.','Review the explanations or try again.')}</p>${action('restart',I('refresh-ccw',16)+T('Repetir','Try again'),'primary')}${questions.map((q,i)=>`<h3>${responses[i]===q[3]?'✓':'×'} ${val(q,0)}</h3><p>${val(q,4)}</p>`).join('')}</div>`;
 const q=questions[qIdx],answer=responses[qIdx],answered=answer!==undefined;
 return `<div class="padded"><small>${qIdx+1} / ${questions.length}</small><h2>${val(q,0)}</h2><div class="answers">${q[2].map((s,i)=>action('answer:'+i,(i===q[3]&&answered?'✓ ':answer===i?'× ':'')+(s.includes(' / ')?many('Noyau Linux','Nucli Linux','Linux カーネル','Linux shunku')||T('Kernel Linux','Linux kernel'):s),answered?(q[3]===i?'correct':answer===i?'incorrect':''):'')).join('')}</div>
 ${answered?`<h3>${answer===q[3]?T('¡Correcto!','Correct!'):T('Revisa la respuesta','Review the answer')}</h3><p>${val(q,4)}</p>${action('nextQuestion',T('Continuar','Continue')+I('arrow-right',17),'primary')}`:''}</div>`;
}
function tour(){
 const s=tours[chapter],id=s[0];
 return `<div class="tour"><section>${tours.map((q,i)=>action('chapter:'+i,logo(q[0],24)+val(q,1),active(i===chapter))).join('')}</section><div class="tourContent">${panorama(S[id])}<div class="padded"><h2>${val(s,1)}</h2><p>${val(s,3)}</p><div class="chips">${lineage(id).map(chip).join(I('chevron-right',15))}</div>
 <div class="bottom">${action('focus:'+id,I('git-fork',16)+T('Ver linaje','See lineage'),'btn')}${action(chapter===tours.length-1?'learn:quiz':'chapter:'+(chapter+1),(chapter===tours.length-1?T('Cuestionario','Quiz'):T('Siguiente','Next'))+I('arrow-right',15),'btn')}</div></div></div></div>`;
}
function recommend(){
 const options=[['general',T('Uso diario','Everyday use')],['light',T('Equipo modesto','Older hardware')],['dev',many('Développement','Desenvolupament','開発','Ruray')||T('Desarrollo','Development')],['server',T('Servidor','Server')],['games',T('Juegos','Gaming')],['custom',T('Personalización','Customization')]];
 const item=({general:['mint','ubuntu','fedora'],light:['xubuntu','lubuntu','alpine'],dev:['ubuntu','fedora','nix'],server:['debian','ubuntu','alpine'],games:['steam','pop','arch'],custom:['kubuntu','manjaro','gentoo']})[priority][['easy','middle','hands'].indexOf(maintenance)],o=S[item];
 return `<div class="padded"><h3>${T('¿Para qué usarás el equipo?','How will you use the computer?')}</h3>${picks(options,'priority',priority)}
 <h3>${T('¿Cuánto quieres configurar?','How much setup do you want?')}</h3>${picks([['easy',T('Lo mínimo','As little as possible')],['middle',T('Algunos ajustes','Some tweaks')],['hands',T('Configuración manual','Hands-on setup')]],'maintenance',maintenance)}
 <div class="recommendation">${logo(item,55)}<div><small>${T('Punto de partida','Starting point')}</small><h2>${o.name}</h2><p>${profileText(o)} ${tech[item]?val(tech[item],6):''}</p><div class="chips">${chip(item)}${action('addCompare:'+item,T('Comparar','Compare'),'btn')}</div></div></div>
 <p>${T('Orientación según el uso y la configuración que elegiste. Revisa la compatibilidad de tu equipo y tus aplicaciones en el sitio oficial.','Guidance based on your use and setup preferences. Check hardware and application compatibility on the official website.')}</p></div>`;
}
function definitions(){return terms.filter(t=>norm([...t,...I18N[t[0]],...I18N[t[2]]].join(' ')).includes(norm(glossFilter))).sort((a,b)=>val(a,0).localeCompare(val(b,0),lang)).map(t=>`<div><h3>${val(t,0)}</h3><small>${lang==='en'?t[0]:t[1]}</small><p>${val(t,2)}</p></div>`).join('')||T('Sin coincidencias','No results')}
function study(){
 return heading(T('Aprender Linux','Learn Linux'),T('Sigue una ruta histórica, prueba tus conocimientos o elige una distribución.','Follow history, test your knowledge or choose a distribution.'))+
 `<div class="panel classroom">${picks([['tour',T('Recorrido','Tour')],['quiz',T('Cuestionario','Quiz')],['gloss',T('Glosario','Glossary')],['finder',T('Recomendador','Distro finder')]],'learn',learning)}
 ${learning==='quiz'?quiz():learning==='finder'?recommend():learning==='tour'?tour():`<div class="padded"><label class="input">${I('search')}<input id="gloss" type="search" placeholder="${T('Buscar en los seis idiomas','Search all six languages')}" value="${esc(glossFilter)}"></label><div id="definitions">${definitions()}</div></div>`}</div>`;
}
document.addEventListener('input',e=>{if(e.target.id==='gloss'){glossFilter=e.target.value;$('#definitions').innerHTML=definitions()}});
document.addEventListener('change',e=>{if(e.target.id==='location'){country=e.target.value;render()}});
document.addEventListener('keydown',e=>{if(e.target.matches('.country')&&['Enter',' '].includes(e.key)){e.preventDefault();country=e.target.dataset.a.slice(8);render()}});
function phaseFour(a,id){
 switch(a){
 case 'country':country=id;worldView='map';if(layer)navigate('world');else render();return true;
 case 'worldView':worldView=id;break;
 case 'statFamily':statFamily=id;break;
 case 'bar':{let s=$('.tableScroll').scrollLeft;statYear=+id;render();$('.tableScroll').scrollLeft=s;return true}
 case 'learn':learning=id;break;
 case 'chapter':chapter=+id;break;
 case 'answer':if(responses[qIdx]===undefined)responses[qIdx]=+id;break;
 case 'nextQuestion':if(responses[qIdx]!==undefined)qIdx++;break;
 case 'restart':qIdx=0;responses=[];window.scrollTo(0,0);break;
 case 'priority':priority=id;break;
 case 'maintenance':maintenance=id;break;
 default:return false;
 }
 render();return true;
}
