// These views keep the selection in their own controls, including across theme/language renders.
function desktopMuseum(){ return editionAtlas.render() }

const atlasExhibits = (() => {
 const selectedIndex = (group, fallback=0) =>
   Number(document.querySelector(`[data-mu-group="${group}"] [aria-pressed=true]`)?.dataset.muPick ?? fallback);
 const pick = (i, current, html) =>
   `<button type="button" data-mu-pick="${i}" aria-pressed="${i===current}">${html}</button>`;
 const group = (key, label, items, current) =>
   `<div role="group" aria-label="${label}" data-mu-group="${key}">${items.map((item,i)=>pick(i,current,item)).join('')}</div>`;
 const desktopLabel = () => L('Escritorio','Desktop','Bureau','Escriptori','デスクトップ','Pataku');
 const appsLabel = () => L('Aplicaciones','Applications','Applications','Aplicacions','アプリ','Programakuna');
 const hardwareLabel = () => L('Hardware','Hardware','Matériel','Maquinari','ハードウェア','Hillaykuna');
 const reCreation = () => L('Recreación','Recreation','Reconstitution','Recreació','再現図','Kutin shuyushka');
 const archiveLabel = () => L('Capturas históricas','Historical screenshots','Captures historiques','Captures històriques','当時の画面','Ñawpa shuyukuna');

 function exhibits(){
  return [
   [
    ['GNOME 2.22',2008,'release.gnome.org/2-22/',L(
     'Dos paneles reparten el trabajo. Arriba abres aplicaciones y buscas lugares. Abajo cambias de ventana o de espacio de trabajo.',
     'Two panels share the work. Launch apps and browse places at the top. Switch windows or workspaces at the bottom.',
     'Deux tableaux de bord se partagent les tâches. En haut, ouvrez les applications et les dossiers. En bas, changez de fenêtre ou d’espace de travail.',
     'Dos plafons es reparteixen la feina. A dalt obres aplicacions i cerques llocs. A baix canvies de finestra o d’espai de treball.',
     '上下のパネルで役割を分けています。上でアプリや場所を開き、下でウィンドウやワークスペースを切り替えます。',
     'Ishkay patapi llamkanki. Hawapika programakunata paskanki, kuskakunatapash maskanki. Urapika shuktak tukuman uta shuktak llamkana kuskaman yallinki.')],
    ['GNOME 3.0',2011,'release.gnome.org/3-0/',L(
     'Actividades reúne las ventanas abiertas. Las miniaturas de la derecha permiten mover una ventana a otro espacio de trabajo.',
     'Activities brings open windows together. Thumbnails on the right let you move a window to another workspace.',
     'La vue Activités réunit les fenêtres ouvertes. Les vignettes à droite permettent de déplacer une fenêtre vers un autre espace de travail.',
     'Activitats aplega les finestres obertes. Les miniatures de la dreta permeten moure una finestra a un altre espai de treball.',
     'アクティビティ画面に開いたウィンドウが並びます。右の小さな画面にドラッグすると、別のワークスペースへ移せます。',
     '«Ruraykuna» ukupi paskashka tukukuna tantarinkuna. Alli maki manyapi tiyak uchilla shuyuman tukuta aysashpa shuktak llamkana kuskaman apayta ushanki.')],
    ['GNOME 40',2021,'release.gnome.org/40/',L(
     'En Actividades, los espacios se alinean de izquierda a derecha. El movimiento vertical lleva de la vista general a la cuadrícula de aplicaciones.',
     'In Activities, workspaces line up from left to right. Move vertically between the overview and the app grid.',
     'Dans Activités, les espaces de travail s’alignent de gauche à droite. Un geste vertical fait passer de la vue d’ensemble à la grille des applications.',
     'A Activitats, els espais s’ordenen d’esquerra a dreta. Un gest vertical et porta de la vista general a la graella d’aplicacions.',
     'アクティビティ画面ではワークスペースが横に並びます。上下の移動で全体表示とアプリ一覧を切り替えます。',
     '«Ruraykuna» ukupi llamkana kuskakuna llukimanta alliman churarinkuna. Hawaman, uraman kuyushpa tukuyta rikunamanta programakuna rikurina kuskaman yallinki.')]
   ],[
    ['KDE 3.5',2005,'kde.org/announcements/1-2-3/3.5/',L(
     'Fíjate en la barra de direcciones de Konqueror. En la misma ventana podías explorar una carpeta local o escribir una dirección web.',
     'Look at the address bar in Konqueror. You could browse a local folder or enter a web address in the same window.',
     'Observez la barre d’adresse de Konqueror. On pouvait parcourir un dossier local ou saisir une adresse web dans la même fenêtre.',
     'Fixa’t en la barra d’adreces del Konqueror. Podies explorar una carpeta local o escriure una adreça web a la mateixa finestra.',
     'Konqueror のアドレス欄に注目してください。同じウィンドウでフォルダーを開いたりウェブのアドレスを入力したりできました。',
     'Konquerorpa ñan killkana kuskata rikuy. Chay tukullapi antanikichikpa wakaychinata paskayta uta web ñanta killkayta usharkanki.')],
    ['KDE Plasma 5.0',2014,'kde.org/announcements/plasma/5/5.0/',L(
     'Breeze reduce los relieves y da más peso al contraste. El lanzador Kickoff renovado conserva un punto de partida familiar en la esquina del panel.',
     'Breeze trades raised edges for stronger contrast. The redesigned Kickoff launcher keeps a familiar starting point in the corner of the panel.',
     'Breeze atténue les reliefs et renforce le contraste. Le lanceur Kickoff remanié garde sa place dans le coin du tableau de bord.',
     'El Breeze redueix els relleus i reforça el contrast. El llançador Kickoff renovat conserva el lloc habitual al cantó del plafó.',
     'Breeze は立体感を抑え、明暗の差を強めました。新しいランチャー Kickoff は使い慣れたパネルの隅にあります。',
     'Breezeka manyakunata llampuyachin, tullpukunata ashtawan chikanyachin. Mushukyachishka Kickoffka patapa kuchupi katin.')],
    ['KDE Plasma 6.0',2024,'kde.org/announcements/megarelease/6/',L(
     'El panel flotante deja ver el fondo por debajo. Con la ocultación inteligente, puede apartarse cuando una ventana llega hasta él.',
     'The floating panel leaves a strip of wallpaper visible below it. It can also hide when a window touches it.',
     'Le tableau de bord flottant laisse voir le fond d’écran en dessous. Il peut aussi se masquer quand une fenêtre le touche.',
     'El plafó flotant deixa veure el fons per sota. També es pot amagar quan una finestra el toca.',
     '浮いたパネルの下には背景が見えます。ウィンドウが触れるとパネルを隠す設定もできます。',
     'Hatun shuyuka patapa urapipash rikurin. Shuk tuku chayman chayakpika pataka kikinmanta pakariyta ushan.')]
   ],[
    ['Xfce 4.4',2007,'www.xfce.org/about/tour44/',L(
     'Thunar sustituye a Xffm. Sus bibliotecas también permiten al escritorio mostrar archivos y carpetas como iconos sobre el fondo.',
     'Thunar replaces Xffm. Its libraries also let the desktop display files and folders as icons on the wallpaper.',
     'Thunar remplace Xffm. Ses bibliothèques permettent aussi au bureau d’afficher des icônes de fichiers et de dossiers sur le fond d’écran.',
     'El Thunar substitueix l’Xffm. Les seves biblioteques també permeten mostrar fitxers i carpetes com a icones sobre el fons de l’escriptori.',
     'Xffm に代わり Thunar が登場しました。そのライブラリを使ってデスクトップにもファイルやフォルダーのアイコンを表示します。',
     'Thunarka Xffmpa rantinpi shamun. Paypa kamukunawan patakupipash kipukunata, wakaychinakunatapash uchilla shuyukunawan rikuchiyta ushanchik.')],
    ['Xfce 4.12',2015,'www.xfce.org/about/tour412/',L(
     'El selector Alt+Tab añade dos vistas. Puedes reconocer una ventana por su nombre en una lista o por su contenido en una vista previa.',
     'The Alt+Tab switcher adds two views. Find a window by name in a list or recognize it by its contents in a preview.',
     'Deux vues enrichissent le sélecteur Alt+Tab. Repérez une fenêtre par son nom dans une liste ou par son contenu dans un aperçu.',
     'El selector Alt+Tab incorpora dues vistes. Identifica una finestra pel nom en una llista o pel contingut en una previsualització.',
     'Alt+Tab に二つの表示方法が加わりました。リストの名前やプレビューの内容からウィンドウを選べます。',
     'Alt+Tab akllanaka ishkay mushuk rikuna ñanta yapan. Shuk tukuta shutimanta uta uchilla shuyupi ima tiyashkata rikushpa riksiyta ushanki.')],
    ['Xfce 4.18',2022,'www.xfce.org/about/tour418/',L(
     'Thunar permite dividir la ventana en dos. Al copiar fotos puedes mantener a la vista la carpeta de origen y la de destino.',
     'Thunar can split a window into two panes. Keep the source and destination folders in sight while copying photos.',
     'Thunar peut diviser une fenêtre en deux volets. Gardez les dossiers de départ et d’arrivée sous les yeux en copiant des photos.',
     'El Thunar pot dividir la finestra en dues parts. Quan copies fotos pots veure alhora les carpetes d’origen i de destinació.',
     'Thunar でウィンドウを二分割できます。写真をコピーするときに元のフォルダーと保存先を同時に見られます。',
     'Thunarwan shuk tukuta ishkaypi rakiyta ushanki. Shuyukunata mirachikpi maymanta, mayman apana wakaychinakunata paktalla rikuyta ushanki.')]
   ]
  ];
 }

 function machine(era){
  const [model, year, ram, url, display] = [
   ['OLPC XO-1',2007,'256 MB','wiki.laptop.org/mediawiki/images/d/d6/CL1_Hdwe_Design_Spec.pdf',
    L('Su pantalla de 7,5″ ofrecía 1200 × 900 píxeles en modo monocromo.','Its 7.5″ display offered 1200 × 900 pixels in monochrome mode.','Son écran de 7,5″ affichait 1200 × 900 pixels en mode monochrome.','La pantalla de 7,5″ oferia 1200 × 900 píxels en mode monocrom.','7.5 型の画面は白黒モードで 1200 × 900 ピクセルを表示しました。','7,5″ pantallaka shuk tullpullapi 1200 × 900 píxelta rikuchirka.')],
   ['Raspberry Pi 4',2019,'1 / 2 / 4 GB','www.raspberrypi.com/news/raspberry-pi-4-on-sale-now-from-35/',
    L('Dos salidas micro-HDMI permitían extender el escritorio a un segundo monitor.','Two micro-HDMI outputs let you extend the desktop to a second monitor.','Deux sorties micro-HDMI permettaient d’étendre le bureau à un second écran.','Dues sortides micro-HDMI permetien estendre l’escriptori a un segon monitor.','二つの micro-HDMI 出力でデスクトップを二画面に広げられました。','Ishkay micro-HDMI llukshinawan patakuta ishkay pantallapi rikuchiyta usharkanki.')],
   ['Raspberry Pi 5',2023,'4 / 8 GB','www.raspberrypi.com/news/introducing-raspberry-pi-5/',
    L('Puede enviar imagen a dos pantallas 4K a 60 Hz a la vez.','It can drive two 4K displays at 60 Hz at the same time.','Elle peut piloter deux écrans 4K à 60 Hz en même temps.','Pot enviar imatge a dues pantalles 4K a 60 Hz alhora.','二つの 4K 画面に同時に 60 Hz で出力できます。','Ishkay 4K pantallaman 60 Hz shuyuta paktalla kachayta ushan.')]
  ][era];
  return `<section class="mu-hardware">
   <h3>${I('cpu')}${hardwareLabel()} · ${year}</h3>
   <div>${link(url,model)} <strong>${ram} RAM</strong></div>
   <p>${display}</p>
   <small>${L('Ejemplo de la época. La RAM corresponde al lanzamiento del equipo y no indica requisitos del escritorio.',
    'Period example. RAM figures describe the device at launch and do not indicate desktop requirements.',
    'Exemple d’époque. La RAM indiquée est celle de la machine à sa sortie et ne précise pas les besoins du bureau.',
    'Exemple de l’època. La RAM correspon al llançament de l’equip i no indica els requisits de l’escriptori.',
    '当時の機器の一例です。RAM は発売時の構成で、デスクトップの必要条件を示すものではありません。',
    'Chay pachamanta shuk rikuchiy. RAM tupuka hillay llukshikpi charishkami. Patakupak mashna RAM mutsurishkata mana rikuchinchu.')}</small>
  </section>`;
 }

 // Small components shared by the nine original illustrations. The wallpaper, windows,
 // panels and dock are separate so the overview can show whole workspaces in miniature.
 function scene(d,e){
  const g=d===0, k=d===1, classic=e===0, overview=g&&!classic;
  const fileApp=k?(classic?'Konqueror':'Dolphin'):g?'Nautilus':'Thunar';
  const places=L('Lugares','Places','Raccourcis','Llocs','場所','Kuskakuna');
  const search=L('Buscar','Search','Rechercher','Cerca','検索','Maskay');
  const labels=[L('Fotos','Photos','Photos','Fotos','写真','Shuyukuna'), L('Música','Music','Musique','Música','音楽','Taki'), L('Proyectos','Projects','Projets','Projectes','プロジェクト','Llamkaykuna')];
  const icons=['monitor','globe','file-text','terminal','calendar','layout-grid'];
  const tile=i=>`<span class="mu-icon mu-icon${i}">${I(icons[i])}</span>`;
  const dock=`<div class="mu-dock">${icons.map((_,i)=>tile(i)).join('')}</div>`;
  const scenery='<div class="mu-art"><b></b><b></b><b></b><b></b></div>';
  const folders=labels.map(s=>`<span><b class="mu-folder"></b>${s}</span>`).join('');
  const photos=[1,2,3].map(i=>`<span><b class="mu-photo"></b>${i}.png</span>`).join('');
  const head=title=>`<div class="mu-title">${title}<span>−　□　×</span></div>`;
  const fileWin=`<div class="mu-window mu-files">${head(fileApp)}
   <div class="mu-path">${I('arrow-left')}${I('arrow-right')}${I('refresh-ccw')}<span>${k&&classic?'file://':''}/home/atlas</span>${I('search')}</div>
   <div class="mu-body"><div class="mu-rail">${[tile(0)+'atlas',I('server')+'/',I('network')+'LAN'].join('')}</div>
   <div class="mu-items">${folders}${d===2&&e===2?'':photos}</div>
   ${d===2&&e===2?`<div class="mu-items">${photos}</div>`:''}</div></div>`;
  const term=`<div class="mu-window mu-term">${head('atlas@linux: ~')}
    <div><b>atlas@linux</b> ~ $ uname -s<br>Linux<br><b>atlas@linux</b> ~ $ <em></em></div></div>`;
  const pager='<span class="mu-pager"><b></b><b></b><b></b><b></b></span>';
  const clock=`<span class="mu-tray">${I('network')}${I('sun')} 10:24</span>`;
  const bar=`<div class="mu-bar">${k?`<strong>K</strong>${tile(1)}${tile(3)}`:I('monitor')}
   ${k&&e===2?tile(2)+tile(4):`<span class="mu-task">${tile(0)}${fileApp}</span>`}${classic?pager:''}${k?clock:''}</div>`;
  const launcher=`<div class="mu-launch"><strong>${I('user-round')} atlas</strong><div>${I('search')} ${search}…</div>
   ${['Dolphin','Konsole','Kate','KOrganizer'].map((app,i)=>`<span>${tile([0,3,2,4][i])}${app}</span>`).join('')}</div>`;
  const top=k?'':`<div class="mu-bar mu-top">${overview?L('Actividades','Activities','Activités','Activitats','アクティビティ','Ruraykuna'):
    tile(5)+appsLabel()+(g?'　'+places+'　'+L('Sistema','System','Système','Sistema','システム','Llika'):`<span class="mu-task">Thunar</span>`+pager)}${clock}</div>`;
  const shortcuts=`<div class="mu-shortcuts">${tile(0)}atlas<b class="mu-folder"></b>USB</div>`;
  let windows=fileWin+((g||e===1)?term:'');
  if(overview){
   const preview=`<div class="mu-spaces">${scenery}${scenery}${scenery}</div>`;
   windows=`<div class="mu-search">${I('search')}${search}…</div>${preview}
    <div class="mu-overview">${e===2?scenery:''}${windows}</div>${dock}`;
  }else{
   windows=(g?'':shortcuts)+windows+(g||k?bar:dock);
   if(k&&e===1) windows+=launcher;
   if(d===2&&e===1) windows+=`<div class="mu-switch"><span>${tile(0)}Thunar</span><span>${tile(3)}Xfce Terminal</span><span>${tile(1)}Firefox</span></div>`;
  }
  return `<div class="mu-desk mu-${['gn','kd','xf'][d]} mu-e${e}" aria-hidden="true">${scenery}${top}${windows}</div>`;
 }

 const archiveRows=()=>['fedora','debian','ubuntu'].flatMap(key=>GALLERY[key]||[]);
 const credit=entry=>entry?`${archiveLabel()} · ${link(entry[0],entry[1])} · ${entry[2]}`:reCreation()+' · Linux Atlas';

 function exhibitPanel(d,e,slide=0){
  const [name,year,source,description]=exhibits()[d][e];
  const photos=d===0&&e===0?archiveRows():[], entry=photos[slide-1];
  const archive=photos.length?group('archive',archiveLabel(),[I('monitor')+reCreation(),
   ...photos.map(([,caption,,img])=>`<img src="${img}" alt="">${caption}`)],slide):'';
  const also=d===0&&e===0?link('wiki.gnome.org/Projects/GnomePanel','GNOME Panel'):
   d===1&&e===0?link('apps.kde.org/konqueror/','Konqueror'):'';
  return `<div class="mu-showcase"><div class="mu-viewer">
   <div class="mu-screen"><div class="mu-drawing" role="img" aria-label="${reCreation()} · ${name}" ${entry?'hidden':''}>${scene(d,e)}</div>
    <img class="mu-original" ${entry?`src="${entry[3]}" alt="${entry[1]}"`:'alt="" hidden'}></div>
   ${archive}<div class="mu-credit" aria-live="polite">${credit(entry)}</div></div>
   <div class="mu-notes">
    <div aria-live="polite" aria-atomic="true"><div class="mu-eyebrow">${I('history')}${year}</div>
    <h2>${name}</h2><p>${description}</p>
    <div class="mu-links">${link(source,L('Notas de versión','Release notes','Notes de version','Notes de versió','リリースノート','Mushukmanta willay'))}${also}</div></div>
    ${machine(e)}
   </div></div>`;
 }

 function showArchive(root){
  const entry=archiveRows()[selectedIndex('archive')-1];
  const img=root.querySelector('.mu-original');
  img.hidden=!entry;
  root.querySelector('.mu-drawing').hidden=!!entry;
  if(entry){ img.src=entry[3]; img.alt=entry[1] }
  root.querySelector('.mu-credit').innerHTML=credit(entry);
 }

 function museum(){
  const d=selectedIndex('desktop'), e=selectedIndex('era'), slide=selectedIndex('archive');
  return `<section class="panel mu-museum">
   <div class="mu-controls">
   ${group('desktop',desktopLabel(),['GNOME','KDE','Xfce'].map((n,i)=>I(['layout-grid','panels-top-left','layers-3'][i],16)+n),d)}
   ${group('era',L('Década','Decade','Décennie','Dècada','年代','Chunka wata'),['2000–09','2010–19','2020–29'],e)}
   </div><div class="mu-content">${exhibitPanel(d,e,slide)}</div></section>`;
 }

 // Diagram order describes roles. The guided example follows one Wayland input event.
 document.addEventListener('click',event=>{
  const btn=event.target.closest('[data-mu-pick]');
  if(!btn)return;
  const root=btn.closest('.mu-museum');
  if(btn.getAttribute('aria-pressed')==='true')return;
  const controls=btn.parentElement;
  controls.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
  btn.setAttribute('aria-pressed','true');
  switch(controls.dataset.muGroup){
   case 'archive':showArchive(root);break;
   default:root.querySelector('.mu-content').innerHTML=exhibitPanel(selectedIndex('desktop'),selectedIndex('era'));
  }
 });
 document.addEventListener('keydown',event=>{
  const btn=event.target.closest('[data-mu-pick]');
  if(!btn||event.altKey||event.metaKey||event.ctrlKey)return;
  const items=btn.parentElement.children, i=Number(btn.dataset.muPick), n=items.length;
  const target={ArrowRight:i+1,ArrowDown:i+1,ArrowLeft:i-1,ArrowUp:i-1,Home:0,End:n-1}[event.key];
  if(target===undefined)return;
  event.preventDefault();
  const next=items[(target+n)%n];
  next.focus();
  next.click();
 });
 return {museum,scene};
})();
