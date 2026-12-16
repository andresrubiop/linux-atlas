// These views keep the selection in their own controls, including across theme/language renders.
function desktopMuseum(){ return atlasExhibits.museum() }
function anatomyLab(){ return atlasExhibits.anatomy() }

const atlasExhibits = (() => {
 const selectedIndex = (group, fallback=0) =>
   Number(document.querySelector(`[data-mu-group="${group}"] [aria-pressed=true]`)?.dataset.muPick ?? fallback);
 const pick = (i, current, html) =>
   `<button type="button" data-mu-pick="${i}" aria-pressed="${i===current}">${html}</button>`;
 const group = (key, label, items, current) =>
   `<div role="group" aria-label="${label}" data-mu-group="${key}">${items.map((item,i)=>pick(i,current,item)).join('')}</div>`;
 const desktopLabel = () => L('Escritorio','Desktop','Bureau','Escriptori','デスクトップ','Hampata');
 const appsLabel = () => L('Aplicaciones','Applications','Applications','Aplicacions','アプリ','Programakuna');
 const hardwareLabel = () => L('Hardware','Hardware','Matériel','Maquinari','ハードウェア','Hillaykuna');
 const reCreation = () => L('Recreación','Recreation','Reconstitution','Recreació','再現図','Kutichishka shuyu');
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
     'Ishkay patapi llamkanki. Hawapi programakunata paskanki, kuskakunata mashkanki. Urapi punkuta uta llamkana kuskata tikranki.')],
    ['GNOME 3.0',2011,'release.gnome.org/3-0/',L(
     'Actividades reúne las ventanas abiertas. Las miniaturas de la derecha permiten mover una ventana a otro espacio de trabajo.',
     'Activities brings open windows together. Thumbnails on the right let you move a window to another workspace.',
     'La vue Activités réunit les fenêtres ouvertes. Les vignettes à droite permettent de déplacer une fenêtre vers un autre espace de travail.',
     'Activitats aplega les finestres obertes. Les miniatures de la dreta permeten moure una finestra a un altre espai de treball.',
     'アクティビティ画面に開いたウィンドウが並びます。右の小さな画面にドラッグすると、別のワークスペースへ移せます。',
     'Ruraykunapi paskashka punkukuna tantarin. Shuk punkuta alli maki manyapi uchilla shuyuman aysashpa shuk llamkana kuskaman apanki.')],
    ['GNOME 40',2021,'release.gnome.org/40/',L(
     'En Actividades, los espacios se alinean de izquierda a derecha. El movimiento vertical lleva de la vista general a la cuadrícula de aplicaciones.',
     'In Activities, workspaces line up from left to right. Move vertically between the overview and the app grid.',
     'Dans Activités, les espaces de travail s’alignent de gauche à droite. Un geste vertical fait passer de la vue d’ensemble à la grille des applications.',
     'A Activitats, els espais s’ordenen d’esquerra a dreta. Un gest vertical et porta de la vista general a la graella d’aplicacions.',
     'アクティビティ画面ではワークスペースが横に並びます。上下の移動で全体表示とアプリ一覧を切り替えます。',
     'Ruraykunapi llamkana kuskakuna llukimanta alliman churarin. Hawaman, uraman kuyushpa tukuy shuyumanta programakunaman yallinki.')]
   ],[
    ['KDE 3.5',2005,'kde.org/announcements/1-2-3/3.5/',L(
     'Fíjate en la barra de direcciones de Konqueror. En la misma ventana podías explorar una carpeta local o escribir una dirección web.',
     'Look at the address bar in Konqueror. You could browse a local folder or enter a web address in the same window.',
     'Observez la barre d’adresse de Konqueror. On pouvait parcourir un dossier local ou saisir une adresse web dans la même fenêtre.',
     'Fixa’t en la barra d’adreces del Konqueror. Podies explorar una carpeta local o escriure una adreça web a la mateixa finestra.',
     'Konqueror のアドレス欄に注目してください。同じウィンドウでフォルダーを開いたりウェブのアドレスを入力したりできました。',
     'Konquerorpa ñan killkana kuskata rikuy. Chay punkullapi kikin wakaychikta paskayta uta web ñanta killkayta usharkanki.')],
    ['KDE Plasma 5.0',2014,'kde.org/announcements/plasma/5/5.0/',L(
     'Breeze reduce los relieves y da más peso al contraste. El lanzador Kickoff renovado conserva un punto de partida familiar en la esquina del panel.',
     'Breeze trades raised edges for stronger contrast. The redesigned Kickoff launcher keeps a familiar starting point in the corner of the panel.',
     'Breeze atténue les reliefs et renforce le contraste. Le lanceur Kickoff remanié garde sa place dans le coin du tableau de bord.',
     'El Breeze redueix els relleus i reforça el contrast. El llançador Kickoff renovat conserva el lloc habitual al cantó del plafó.',
     'Breeze は立体感を抑え、明暗の差を強めました。新しいランチャー Kickoff は使い慣れたパネルの隅にあります。',
     'Breeze manyakunata llampuyachin, tullpukunata ashtawan rikuchin. Mushuk Kickoff paskaka patapa kuchullapi katin.')],
    ['KDE Plasma 6.0',2024,'kde.org/announcements/megarelease/6/',L(
     'El panel flotante deja ver el fondo por debajo. Con la ocultación inteligente, puede apartarse cuando una ventana llega hasta él.',
     'The floating panel leaves a strip of wallpaper visible below it. It can also hide when a window touches it.',
     'Le tableau de bord flottant laisse voir le fond d’écran en dessous. Il peut aussi se masquer quand une fenêtre le touche.',
     'El plafó flotant deixa veure el fons per sota. També es pot amagar quan una finestra el toca.',
     '浮いたパネルの下には背景が見えます。ウィンドウが触れるとパネルを隠す設定もできます。',
     'Patarishka kuskapa urapi washapi tiyashka shuyuta rikunki. Shuk punku chayakpi pataka pakariyta ushan.')]
   ],[
    ['Xfce 4.4',2007,'www.xfce.org/about/tour44/',L(
     'Thunar sustituye a Xffm. Sus bibliotecas también permiten al escritorio mostrar archivos y carpetas como iconos sobre el fondo.',
     'Thunar replaces Xffm. Its libraries also let the desktop display files and folders as icons on the wallpaper.',
     'Thunar remplace Xffm. Ses bibliothèques permettent aussi au bureau d’afficher des icônes de fichiers et de dossiers sur le fond d’écran.',
     'El Thunar substitueix l’Xffm. Les seves biblioteques també permeten mostrar fitxers i carpetes com a icones sobre el fons de l’escriptori.',
     'Xffm に代わり Thunar が登場しました。そのライブラリを使ってデスクトップにもファイルやフォルダーのアイコンを表示します。',
     'Thunar Xffmpa rantinpi shamun. Paypa kamukunawan hampatapipash killkakunata, wakaychikkunata uchilla shuyukunawan rikuchin.')],
    ['Xfce 4.12',2015,'www.xfce.org/about/tour412/',L(
     'El selector Alt+Tab añade dos vistas. Puedes reconocer una ventana por su nombre en una lista o por su contenido en una vista previa.',
     'The Alt+Tab switcher adds two views. Find a window by name in a list or recognize it by its contents in a preview.',
     'Deux vues enrichissent le sélecteur Alt+Tab. Repérez une fenêtre par son nom dans une liste ou par son contenu dans un aperçu.',
     'El selector Alt+Tab incorpora dues vistes. Identifica una finestra pel nom en una llista o pel contingut en una previsualització.',
     'Alt+Tab に二つの表示方法が加わりました。リストの名前やプレビューの内容からウィンドウを選べます。',
     'Alt+Tab akllanapi ishkay mushuk rikuy tiyan. Shutipantapi shutita rikushpa uta uchilla shuyupi ukuta rikushpa punkuta akllanki.')],
    ['Xfce 4.18',2022,'www.xfce.org/about/tour418/',L(
     'Thunar permite dividir la ventana en dos. Al copiar fotos puedes mantener a la vista la carpeta de origen y la de destino.',
     'Thunar can split a window into two panes. Keep the source and destination folders in sight while copying photos.',
     'Thunar peut diviser une fenêtre en deux volets. Gardez les dossiers de départ et d’arrivée sous les yeux en copiant des photos.',
     'El Thunar pot dividir la finestra en dues parts. Quan copies fotos pots veure alhora les carpetes d’origen i de destinació.',
     'Thunar でウィンドウを二分割できます。写真をコピーするときに元のフォルダーと保存先を同時に見られます。',
     'Thunar shuk punkuta ishkaypi rakiyta ushan. Shuyukunata mirachishpa maymanta, mayman apak wakaychikkunata pakta rikunki.')]
   ]
  ];
 }

 function machine(era){
  const [model, year, ram, url, display] = [
   ['OLPC XO-1',2007,'256 MB','wiki.laptop.org/mediawiki/images/d/d6/CL1_Hdwe_Design_Spec.pdf',
    L('Su pantalla de 7,5″ ofrecía 1200 × 900 píxeles en modo monocromo.','Its 7.5″ display offered 1200 × 900 pixels in monochrome mode.','Son écran de 7,5″ affichait 1200 × 900 pixels en mode monochrome.','La pantalla de 7,5″ oferia 1200 × 900 píxels en mode monocrom.','7.5 型の画面は白黒モードで 1200 × 900 ピクセルを表示しました。','7,5″ pantalla shuk tullpupi 1200 × 900 píxelkunata rikuchirka.')],
   ['Raspberry Pi 4',2019,'1 / 2 / 4 GB','www.raspberrypi.com/news/raspberry-pi-4-on-sale-now-from-35/',
    L('Dos salidas micro-HDMI permitían extender el escritorio a un segundo monitor.','Two micro-HDMI outputs let you extend the desktop to a second monitor.','Deux sorties micro-HDMI permettaient d’étendre le bureau à un second écran.','Dues sortides micro-HDMI permetien estendre l’escriptori a un segon monitor.','二つの micro-HDMI 出力でデスクトップを二画面に広げられました。','Ishkay micro-HDMI llukshinawan hampatata ishkay pantallapi rikuchiyta usharkanki.')],
   ['Raspberry Pi 5',2023,'4 / 8 GB','www.raspberrypi.com/news/introducing-raspberry-pi-5/',
    L('Puede enviar imagen a dos pantallas 4K a 60 Hz a la vez.','It can drive two 4K displays at 60 Hz at the same time.','Elle peut piloter deux écrans 4K à 60 Hz en même temps.','Pot enviar imatge a dues pantalles 4K a 60 Hz alhora.','二つの 4K 画面に同時に 60 Hz で出力できます。','Ishkay 4K pantallaman pakta 60 Hz shuyuta kachayta ushan.')]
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
    'Chay pachapa rikuchina. RAM yupayka hillay llukshikpi tiyashkami. Hampatapa mutsushkata mana rikuchinchu.')}</small>
  </section>`;
 }

 // Small components shared by the nine original illustrations. The wallpaper, windows,
 // panels and dock are separate so the overview can show whole workspaces in miniature.
 function scene(d,e){
  const g=d===0, k=d===1, classic=e===0, overview=g&&!classic;
  const fileApp=k?(classic?'Konqueror':'Dolphin'):g?'Nautilus':'Thunar';
  const places=L('Lugares','Places','Raccourcis','Llocs','場所','Kuskakuna');
  const search=L('Buscar','Search','Rechercher','Cerca','検索','Mashkay');
  const labels=[L('Fotos','Photos','Photos','Fotos','写真','Shuyukuna'), L('Música','Music','Musique','Música','音楽','Taki'), L('Proyectos','Projects','Projets','Projectes','プロジェクト','Llamkay')];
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
  const title=L('Máquina del tiempo de escritorios','Desktop time machine','Voyage dans le temps des bureaux','Màquina del temps dels escriptoris','デスクトップのタイムマシン','Hampatakunapa pacha purina');
  const intro=L('Elige un escritorio y cambia de década. ¿Dónde abrirías una aplicación?',
   'Pick a desktop and switch decades. Where would you launch an app?',
   'Choisissez un bureau et changez de décennie. Où ouvririez-vous une application ?',
   'Tria un escriptori i canvia de dècada. On obriries una aplicació?',
   'デスクトップと年代を選びましょう。どこからアプリを開きますか？',
   'Hampatata akllashpa chunka watakunata tikray. Maypita programata paskanki?');
  return heading(title,intro)+`<section class="panel mu-museum">
   <div class="mu-controls">
   ${group('desktop',desktopLabel(),['GNOME','KDE','Xfce'].map((n,i)=>I(['layout-grid','panels-top-left','layers-3'][i],16)+n),d)}
   ${group('era',L('Década','Decade','Décennie','Dècada','年代','Chunka wata'),['2000–09','2010–19','2020–29'],e)}
   </div><div class="mu-content">${exhibitPanel(d,e,slide)}</div></section>`;
 }

 // Diagram order describes roles. The guided example follows one Wayland input event.
 const route=[5,4,1,2,3,0];
 function layers(){
  return [
   [appsLabel(),'layout-grid','7 × 6 = 42','GNOME','apps.gnome.org/Calculator/',
    L('Cada aplicación decide qué hacer con las acciones que recibe.','Each app decides what to do with the actions it receives.','Chaque application décide comment réagir aux actions reçues.','Cada aplicació decideix com respon a les accions que rep.','受け取った操作をどう処理するかはアプリが決めます。','Sapan programa chaskishka ruraywan imata ruranata akllan.'),
    L('Al activar «=», la calculadora evalúa 7 × 6 y muestra 42.','When you activate “=”, the calculator evaluates 7 × 6 and displays 42.','Quand vous activez « = », la calculatrice calcule 7 × 6 et affiche 42.','Quan actives «=», la calculadora calcula 7 × 6 i mostra 42.','「=」を押すと電卓が 7 × 6 を計算し、42 を表示します。','«=» ñitishpaka yupak 7 × 6 yupashpa 42 rikuchin.')],
   [desktopLabel(),'panels-top-left','GNOME Shell · Mutter','Mutter','gnome.pages.gitlab.gnome.org/mutter/',
    L('El escritorio organiza las ventanas, los paneles y los espacios de trabajo.','The desktop organizes windows, panels and workspaces.','Le bureau organise les fenêtres, les panneaux et les espaces de travail.','L’escriptori organitza finestres, plafons i espais de treball.','デスクトップはウィンドウやパネル、作業場所をまとめます。','Hampata punkukunata, patakunata, llamkana kuskakunata allichin.'),
    L('En GNOME con Wayland, el compositor Mutter identifica la ventana bajo el puntero.','In GNOME on Wayland, the Mutter compositor identifies the window under the pointer.','Dans GNOME sous Wayland, le compositeur Mutter repère la fenêtre sous le pointeur.','Al GNOME amb Wayland, el compositor Mutter identifica la finestra sota el punter.','Wayland 上の GNOME では、コンポジターの Mutter がポインターの下のウィンドウを特定します。','Waylandwan GNOMEpi Mutter tantachikka rikuchikpa urapi kak punkuta riksin.')],
   ['Wayland / X.Org','workflow','wl_pointer.button','Wayland','wayland.freedesktop.org/architecture.html',
    L('Wayland es un protocolo entre aplicaciones y compositor. En una sesión X11, Xorg es el servidor que comunica las aplicaciones con el sistema gráfico.',
     'Wayland is a protocol between apps and the compositor. In an X11 session, the Xorg server connects apps to the graphics system.',
     'Wayland est un protocole entre applications et compositeur. En session X11, le serveur Xorg relie les applications au système graphique.',
     'Wayland és un protocol entre aplicacions i compositor. En una sessió X11, el servidor Xorg connecta les aplicacions al sistema gràfic.',
     'Wayland はアプリとコンポジターの通信規約です。X11 ではサーバーの Xorg がアプリと画面表示の仕組みをつなぎます。',
     'Wayland programakunawan tantachikwan willarinapak kamachimi. X11 llika ukupi Xorg karak programakunata shuyu llikawan tinkichin.'),
    L('Aquí el compositor envía por Wayland la pulsación y la liberación del botón a la calculadora.','Here the compositor sends the button press and release to the calculator over Wayland.','Ici, le compositeur transmet à la calculatrice la pression et le relâchement du bouton via Wayland.','Aquí el compositor envia a la calculadora per Wayland quan prems i deixes anar el botó.','ここではコンポジターが Wayland でボタンを押したことと離したことを電卓に伝えます。','Kaypi tantachikka Waylandwan ñitishkata, kachashkata yupakman kachan.')],
   [L('Bibliotecas','Libraries','Bibliothèques','Biblioteques','ライブラリ','Kamukuna'),'boxes','GtkButton::clicked','GTK','docs.gtk.org/gtk4/signal.Button.clicked.html',
    L('Las bibliotecas aportan código reutilizable. GTK ofrece controles como botones y menús.','Libraries provide reusable code. GTK offers controls such as buttons and menus.','Les bibliothèques fournissent du code réutilisable. GTK propose des boutons et des menus.','Les biblioteques aporten codi reutilitzable. GTK ofereix controls com botons i menús.','ライブラリではコードを再利用できます。GTK はボタンやメニューを提供します。','Kamukuna kutin llamkachina códigota kun. GTK ñitinakunata, akllanakunata kun.'),
    L('GTK reconoce el clic sobre «=» y emite la señal clicked para la aplicación.','GTK recognizes the click on “=” and emits the clicked signal for the app.','GTK reconnaît le clic sur « = » et émet le signal clicked pour l’application.','GTK reconeix el clic a «=» i emet el senyal clicked per a l’aplicació.','GTK は「=」のクリックを認識し、アプリに clicked シグナルを送ります。','GTK «=» ñitishkata riksishpa programaman clicked willayta kachan.')],
   [L('Núcleo','Kernel','Noyau','Nucli','カーネル','Shunku'),'cpu','EV_KEY · 1 → 0','Linux','docs.kernel.org/input/event-codes.html',
    L('El núcleo Linux gestiona la memoria, reparte tiempo de CPU y se comunica con dispositivos mediante controladores.','The Linux kernel manages memory, shares CPU time and talks to devices through drivers.','Le noyau Linux gère la mémoire, répartit le temps processeur et communique avec les appareils via des pilotes.','El nucli Linux gestiona la memòria, reparteix temps de CPU i es comunica amb els dispositius mitjançant controladors.','Linux カーネルはメモリと CPU 時間を管理し、ドライバーを通じて機器と通信します。','Linux shunku yuyayta kamachin, CPU pachata rakin, pushakkunawan hillaykunaman willan.'),
    L('El subsistema de entrada representa el botón pulsado con 1 y el botón suelto con 0.','The input subsystem reports a press as 1 and a release as 0.','Le système d’entrée indique 1 à la pression et 0 au relâchement.','El sistema d’entrada indica 1 quan prems el botó i 0 quan el deixes anar.','入力システムはボタンを押すと 1、離すと 0 を通知します。','Yaykuna llika ñitishkata 1, kachashkata 0 rikuchin.')],
   [hardwareLabel(),'mouse-pointer-2','USB','Linux · USB','docs.kernel.org/input/input.html',
    L('Los componentes físicos captan acciones, procesan datos y muestran resultados.','Physical components capture actions, process data and display results.','Les composants physiques captent les actions, traitent les données et affichent les résultats.','Els components físics capten accions, processen dades i mostren resultats.','機器は操作を受け取り、データを処理し、結果を表示します。','Hillaykuna rurayta chaskin, willayta allichin, tukurita rikuchin.'),
    L('Pulsa y suelta el botón izquierdo sobre «=». El ratón USB comunica ambos cambios al equipo.','Press and release the left button over “=”. The USB mouse reports both changes to the computer.','Appuyez puis relâchez le bouton gauche sur « = ». La souris USB transmet les deux changements à l’ordinateur.','Prem i deixa anar el botó esquerre sobre «=». El ratolí USB comunica tots dos canvis a l’ordinador.','「=」の上で左ボタンを押して離します。USB マウスは両方の変化をコンピューターに伝えます。','«=» hawapi lluki ñitinata ñitishpa kachay. USB ukucha ishkantin kuyuyta antanikichikman willan.')]
  ];
 }
 function plate([name,icon],i){
  return `<span class="mu-plate" aria-hidden="true">
   <svg viewBox="0 0 220 88" fill="none" stroke="currentColor" stroke-linejoin="round">
    <path class="mu-edge" d="M5 36v12l105 35 105-35V36L110 71Z"/>
    <path class="mu-face" d="M5 36 110 1l105 35-105 35Z"/>
    <path opacity=".5" d="M18 36 110 6l92 30-92 30Z M26 36h43l10-5h10m42 10h14l10-5h39M62 50l19-9h9m38-10h13l16-8"/>
    <path stroke-width="3" stroke-dasharray="3 4" d="m20 47 35 12m143-11-35 12"/>
   </svg>${I(icon,26)}</span>
   <span class="mu-line"></span><span class="mu-label"><small>0${i+1}</small>${name}</span>`;
 }
 function lesson(rows,i){
  const [name,icon,code,ref,url,info,example]=rows[i];
  return `<div class="mu-eyebrow">${I(icon)}${L('Capa','Layer','Couche','Capa','レイヤー','Pata')} 0${i+1}</div>
   <h2>${name}</h2><p>${info}</p>
   <div class="mu-demo"><code>${code}</code><p>${example}</p></div>
   <div class="mu-links">${link(url,ref)}${i===2?link('www.x.org/','X.Org')+link('wayland.freedesktop.org/docs/html/apa.html','wl_pointer'):''}</div>`;
 }
 function anatomy(){
  const rows=layers(), i=selectedIndex('layers',5);
  const title=L('Anatomía de Linux','Anatomy of Linux','Anatomie de Linux','Anatomia del Linux','Linux のしくみ','Linuxpa rakikuna');
  const intro=L('Explora cada capa o sigue un clic en la calculadora de GNOME con Wayland.',
   'Explore each layer or follow a click in GNOME Calculator on Wayland.',
   'Explorez chaque couche ou suivez un clic dans la calculatrice de GNOME sous Wayland.',
   'Explora cada capa o segueix un clic a la calculadora del GNOME amb Wayland.',
   '各層を選ぶか、Wayland 上の GNOME 電卓でクリックの流れを追いましょう。',
   'Sapan patata rikuy uta Waylandwan GNOME yupakpi shuk ñitina ñanta katiy.');
  return heading(title,intro)+`<section class="panel mu-lab">
   ${group('layers',title,rows.map(plate),i)}
   <div class="mu-detail"><div class="mu-steps">
    <strong>${I('mouse-pointer-2',17)} 7 × 6 =</strong>
    <button type="button" data-mu-step="-1" aria-label="${L('Paso anterior','Previous step','Étape précédente','Pas anterior','前の手順','Ñawpa puriy')}">${I('arrow-left')}</button>
    <span>${route.indexOf(i)+1} / 6</span>
    <button type="button" data-mu-step="1" aria-label="${L('Paso siguiente','Next step','Étape suivante','Pas següent','次の手順','Shamuk puriy')}">${I('arrow-right')}</button>
   </div><div class="mu-lesson" aria-live="polite" aria-atomic="true">${lesson(rows,i)}</div></div>
  </section>`;
 }
 document.addEventListener('click',event=>{
  let btn=event.target.closest('[data-mu-pick],[data-mu-step]');
  if(!btn)return;
  const root=btn.closest('.mu-museum,.mu-lab');
  if(btn.dataset.muStep){
   const step=route.indexOf(selectedIndex('layers'))+Number(btn.dataset.muStep);
   btn=root.querySelectorAll('[data-mu-pick]')[route[(step+route.length)%route.length]];
  }
  if(btn.getAttribute('aria-pressed')==='true')return;
  const controls=btn.parentElement;
  controls.querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
  btn.setAttribute('aria-pressed','true');
  switch(controls.dataset.muGroup){
   case 'layers':{
    const i=Number(btn.dataset.muPick);
    root.querySelector('.mu-steps span').textContent=`${route.indexOf(i)+1} / 6`;
    root.querySelector('.mu-lesson').innerHTML=lesson(layers(),i);
    break;
   }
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
 return {museum,anatomy};
})();
