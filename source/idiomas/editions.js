// Edition facts are independent of the upstream desktop exhibits in museum.js.
const editionAtlas = (() => {
 const data = EDITIONS.editions;
 const roles = ['desktop', 'server', 'mobile', 'other'];
 const state = {mode:'editions', system:'ubuntu', type:'desktop', release:'', edition:''};
 const systems = [...new Set([...data.map(row => row.system), ...Object.keys(EDITIONS.collections)])];
 const title = () => L('Ediciones y requisitos','Editions and requirements','Éditions et prérequis','Edicions i requisits','エディションと動作要件','Layakuna, mutsurishkakuna');
 const roleNames = () => ({
  desktop:L('Escritorio','Desktop','Bureau','Escriptori','デスクトップ','Pataku'),
  server:L('Servidor','Server','Serveur','Servidor','サーバー','Karak'),
  mobile:mobileLabel(),
  other:L('Otras ediciones','Other editions','Autres éditions','Altres edicions','その他の版','Shuktak layakuna')
 });
 const roleIcons = {desktop:'monitor', server:'server', mobile:'tablet-smartphone', other:'boxes'};
 const kinds = () => ({
  release:L('Edición del proyecto','Project edition','Édition du projet','Edició del projecte','公式エディション','Llamkaypa laya'),
  flavor:L('Variante oficial','Official variant','Variante officielle','Variant oficial','公式派生版','Kikin laya'),
  task:L('Opción del instalador','Installer option','Option d’installation','Opció de l’instal·lador','インストーラーの選択肢','Churana akllay'),
  setup:L('Configuración documentada','Documented setup','Configuration documentée','Configuració documentada','文書化された構成','Killkashka allichiy'),
  mode:L('Modo del mismo sistema','Mode of the same system','Mode du même système','Mode del mateix sistema','同じシステムのモード','Chay llikallapa llamkana ñan')
 });
 const ri = row => String(data.indexOf(row));
 const from = id => data.filter(row => row.system === id || EDITIONS.collections[id]?.includes(row.system));
 function setSystem(id) {
  state.system = id;
  const rows = from(id);
  if (rows.length && !rows.some(row => row.type === state.type)) state.type = rows[0].type;
  state.release = '';
  state.edition = '';
 }
 function launch(id) {
  state.mode = 'editions';
  setSystem(id);
  navigate('museum');
 }
 function openEdition(row) {
  state.mode = 'editions';
  setSystem(row.system);
  state.type = row.type;
  state.release = row.release;
  state.edition = ri(row);
  navigate('museum');
 }
 function panelLink(id) {
  if (id === 'linux') return '';
  return action('editions:'+id,I('monitor',16)+title(),'btn');
 }
 function envName(row) {
  if(row.environment) return row.environment;
  if(row.type==='desktop')return roleNames().desktop;
  return L('Consola','Console','Console','Consola','コンソール','Kamachina');
 }
 function notes() {
  return {
   installRam:L('RAM mínima para arrancar el instalador de esta imagen. Las aplicaciones pueden necesitar más memoria.','Minimum RAM for the installer on this image. Applications may need more memory.','Mémoire minimale pour le programme d’installation de cette image. Les applications peuvent en demander davantage.','RAM mínima per a l’instal·lador d’aquesta imatge. Les aplicacions poden necessitar més memòria.','このイメージのインストーラーに必要な最小メモリです。アプリにはさらに必要な場合があります。','Kay shuyupa churana programata kallarichinkapak ashtawan pishi RAM. Shuktak programakunapak ashtawan RAM mutsurinman.'),
   revision:L('RAM revisada en 2019.','RAM revised in 2019.','RAM révisée en 2019.','RAM revisada el 2019.','RAM は2019年に改訂。','2019 watapi RAM tupukunata kutin rikurkakuna.'),
   iso:L('Instalación desde imagen ISO.','Installation from an ISO image.','Installation depuis une image ISO.','Instal·lació des d’una imatge ISO.','ISO イメージからの導入。','ISO shuyumanta churana.'),
   cloud:L('Imagen de nube. El proveedor puede exigir más recursos.','Cloud image. Providers may require more resources.','Image cloud. Le fournisseur peut exiger plus de ressources.','Imatge de núvol. El proveïdor pot exigir més recursos.','クラウド用イメージ。提供元の要件も確認してください。','Puyu shuyu. Karakka ashtawan hillayta mañanman.'),
   core:L('Comprueba si hay una imagen para tu equipo.','Check for an image for your device.','Vérifiez la disponibilité d’une image pour votre appareil.','Comprova si hi ha una imatge per al teu equip.','機器に対応するイメージを確認してください。','Kanpa hillaypak shuyu tiyashkata rikuy.'),
   debian:L('Instalador amd64 con intercambio (swap). Valores generales para la configuración elegida.','amd64 installer with swap. General figures for the selected setup.','Installateur amd64 avec swap. Valeurs générales pour la configuration choisie.','Instal·lador amd64 amb swap. Valors generals per a la configuració triada.','amd64 インストーラーとスワップを使用する構成の一般的な目安。','Swapwan amd64 churana programa. Akllashka allichiypak tupukuna.'),
   screen1024:L('Pantalla de al menos 1024 × 768.','Display of at least 1024 × 768.','Écran d’au moins 1024 × 768.','Pantalla d’almenys 1024 × 768.','画面は 1024 × 768 以上。','1024 × 768 uta ashtawan hatun pantalla.'),
   workload:L('Dimensiona el servidor según los servicios y la carga esperada.','Size the server for the intended services and workload.','Dimensionnez le serveur selon les services et la charge prévue.','Dimensiona el servidor segons els serveis i la càrrega prevista.','用途と想定負荷に合わせてサーバーを構成してください。','Yanapaykunaman, mashna llamkay tiyankaman shina karakta allichiy.'),
   leap:L('Los repositorios en línea requieren al menos 1.5 GB de RAM. Para instantáneas Btrfs se recomiendan 40 GB en la partición raíz.','Online repositories require at least 1.5 GB of RAM. Btrfs snapshots call for 40 GB on the root partition.','Les dépôts en ligne demandent au moins 1,5 Go de RAM. Il est conseillé de prévoir 40 Go sur la partition racine pour les instantanés Btrfs.','Els repositoris en línia requereixen almenys 1,5 GB de RAM. Per a instantànies Btrfs es recomanen 40 GB a la partició arrel.','オンラインリポジトリには RAM が 1.5 GB 以上必要です。Btrfs スナップショットにはルート領域 40 GB が推奨されます。','Internetpi kipi wakaychikkunapak 1,5 GB RAM uta ashtawan mutsurin. Btrfswan llikapa kashkata wakaychinkapakka sapi rakipi 40 GBta charina alli kan.'),
   sles:L('Valores de instalación sin instantáneas. Con instantáneas Btrfs, el mínimo es de 16 GB y se recomiendan 32 GB.','Installation figures without snapshots. Btrfs snapshots require at least 16 GB, with 32 GB recommended.','Valeurs d’installation sans instantanés. Avec les instantanés Btrfs, prévoyez 16 Go au minimum et 32 Go de préférence.','Valors d’instal·lació sense instantànies. Amb instantànies Btrfs calen 16 GB com a mínim i se’n recomanen 32.','スナップショットを使わない導入時の値。Btrfs スナップショットを使うには 16 GB 以上、推奨は 32 GB です。','Llikapa kashkata mana wakaychishpa churanapak tupukuna. Btrfswan wakaychinkapakka 16 GB uta ashtawan mutsurin. 32 GBta charina alli kan.'),
   base:L('Valores para el sistema base x86-64 con glibc.','Figures for the x86-64 base system with glibc.','Valeurs pour le système de base x86-64 avec glibc.','Valors per al sistema base x86-64 amb glibc.','glibc を使う x86-64 基本システムの値。','glibcwan x86-64 sapi llikapak tupukuna.'),
   redhat:L('Requisitos históricos del instalador de Red Hat Linux 9.','Historic Red Hat Linux 9 installer requirements.','Prérequis historiques de l’installateur de Red Hat Linux 9.','Requisits històrics de l’instal·lador de Red Hat Linux 9.','当時の Red Hat Linux 9 インストーラーの必要条件。','Ñawpa Red Hat Linux 9 churana programapa mutsurishkakuna.'),
   local:L('Instalación local en x86-64. La instalación por red puede requerir más RAM.','Local x86-64 installation. A network install can require more RAM.','Installation locale x86-64. Une installation réseau peut demander plus de RAM.','Instal·lació local x86-64. Per xarxa es pot requerir més RAM.','x86-64 のローカル導入。ネットワーク導入ではメモリが増える場合があります。','x86-64 antanikichikllapi churay. Tinkiy llikamanta churankapakka ashtawan RAM mutsurinman.'),
   arch:L('Sistema base. Arrancar la ISO y añadir un escritorio puede exigir más memoria.','Base system. Booting the ISO and adding a desktop can require more memory.','Système de base. Démarrer l’ISO et ajouter un bureau peut demander plus de mémoire.','Sistema base. Arrencar la ISO i afegir un escriptori pot requerir més memòria.','基本システム。ISO の起動やデスクトップの導入ではさらにメモリが必要な場合があります。','Sapi llika. ISOta kallarichinkapak, patakuta yapankapakpash ashtawan yuyay mutsurinman.'),
   board:L('La imagen y la arquitectura dependen del modelo de Raspberry Pi.','Image and architecture depend on the Raspberry Pi model.','L’image et l’architecture dépendent du modèle Raspberry Pi.','La imatge i l’arquitectura depenen del model de Raspberry Pi.','対応するイメージとアーキテクチャは Raspberry Pi の機種によります。','Raspberry Pi layaman shinami shuyuta, CPU layatapash akllana kan.'),
   usb:L('La capacidad indicada es la de la memoria USB de arranque.','Storage refers to the bootable USB drive.','Le stockage indiqué correspond à la clé USB de démarrage.','L’emmagatzematge indicat és el de la memòria USB d’arrencada.','容量は起動用 USB メモリを示します。','Tupuka kallarichina USBpa yuyaymantami kan.'),
   qubes:L('Consulta también la lista de hardware compatible del proyecto.','Check the project’s hardware compatibility list as well.','Consultez aussi la liste du matériel compatible du projet.','Consulta també la llista de maquinari compatible del projecte.','プロジェクトの対応機器一覧も確認してください。','Pakta llamkak hillaykunapa shutikunatapash rikuy.'),
   guests:L('Reserva RAM para cada máquina virtual. Algunas configuraciones de almacenamiento necesitan memoria adicional.','Reserve memory for each virtual machine. Some storage setups need additional RAM.','Réservez de la mémoire pour chaque machine virtuelle. Certains stockages demandent plus de RAM.','Reserva memòria per a cada màquina virtual. Alguns emmagatzematges demanen més RAM.','仮想マシンごとにメモリを確保します。一部のストレージ構成では追加のメモリが必要です。','Sapan virtual antanikichikpak RAMta sakiy. Wakin wakaychina ñankunapak ashtawan RAM mutsurin.'),
   asahi:L('Consulta el modelo exacto y el espacio para conservar macOS junto a Asahi.','Check the exact model and the space needed to keep macOS alongside Asahi.','Vérifiez le modèle et l’espace nécessaire pour conserver macOS avec Asahi.','Comprova el model i l’espai per conservar macOS amb Asahi.','正確な機種と、macOS を Asahi と併存させる容量を確認してください。','Hillaypa kikin layata, macOSwan Asahiwan pakta wakaychinkapak mashna kuska mutsurishkatapash rikuy.'),
   steam:L('Configuración de fábrica de Steam Deck. Consulta los dispositivos admitidos para instalar SteamOS.','Steam Deck factory configuration. Check supported devices before installing SteamOS.','Configuration du Steam Deck à sa sortie. Vérifiez les appareils compatibles avec SteamOS.','Configuració de fàbrica de Steam Deck. Consulta els dispositius compatibles amb SteamOS.','Steam Deck の製品仕様です。SteamOS のインストール前に対応機種を確認してください。','Steam Deck rurakpa allichishka. SteamOS churankapak pakta llamkak hillaykunata rikuy.'),
   model:L('La compatibilidad depende del modelo exacto. Consulta el listado del proyecto.','Compatibility depends on the exact device. Check the project’s device list.','La compatibilité dépend du modèle exact. Consultez la liste du projet.','La compatibilitat depèn del model exacte. Consulta la llista del projecte.','対応状況は機種によります。プロジェクトの対応一覧を確認してください。','Sapan hillaypa layaman shinami llamkan. Llamkaypa hillay shutikunata rikuy.')
  };
 }
 const scopeNames = () => ({
  release:L('Para esta versión','Release-specific','Pour cette version','Per a aquesta versió','このリリースの要件','Kay rikchaypak'),
  setup:L('Para esta configuración','Setup-specific','Pour cette configuration','Per a aquesta configuració','この構成の要件','Kay allichiypak'),
  product:L('Referencia general del proyecto','Project-wide guidance','Indications générales du projet','Referència general del projecte','プロジェクト共通の目安','Llamkaypa willay pukyu'),
  device:L('Según el dispositivo','Device-specific','Selon l’appareil','Segons el dispositiu','機器に依存','Hillayman shina')
 });
 function requirements(row) {
  const spec = EDITIONS.requirements[row.requirements];
  const label = L('Requisitos','Requirements','Prérequis','Requisits','動作要件','Mutsurishkakuna');
  const known = spec && [spec.minRam,spec.minDisk,spec.recRam,spec.recDisk].some(Boolean);
  const min = L('Mínimo','Minimum','Minimum','Mínim','最小','Ashtawan pishi');
  const recommended = L('Recomendado','Recommended','Recommandé','Recomanat','推奨','Alli llamkankapak');
  const unknown = L('Sin cifras verificadas para esta edición.','No verified figures for this edition.','Chiffres non vérifiés pour cette édition.','Sense xifres verificades per a aquesta edició.','この版で確認済みの数値はありません。','Kay layapak tupukuna manarak yacharishkachu.');
  const memory = 'RAM';
  const storage = L('Almacenamiento','Storage','Stockage','Emmagatzematge','ストレージ','Wakaychina kuska');
  const cell = value => value ?? '—';
  const tier = (heading,ram,disk) => ram || disk ? `<tr><th scope="row">${heading}</th><td>${cell(ram)}</td><td>${cell(disk)}</td></tr>` : '';
  const deviceRam = spec?.deviceRam;
  const hardwareHeading = L('Equipo','Hardware','Matériel','Maquinari','機器','Hillay');
  const ref = L('Fuente de requisitos','Requirements source','Source des prérequis','Font dels requisits','要件の出典','Mutsurishkakunapa pukyu');
  return `<section class="ed-req"><h3>${I('cpu',18)}${label}</h3>
   ${spec?`<div class="ed-scope">${scopeNames()[spec.scope]}</div>
    ${spec.cpu?`<p class="ed-cpu">${spec.cpu}</p>`:''}
    ${deviceRam?`<p><strong>RAM · ${deviceRam}</strong></p>`:known?
     `<table aria-label="${label}"><thead><tr><th scope="col">${hardwareHeading}</th><th scope="col">${memory}</th><th scope="col">${storage}</th></tr></thead>
      <tbody>${tier(min,spec.minRam,spec.minDisk)}${tier(recommended,spec.recRam,spec.recDisk)}</tbody></table>`:`<p>${unknown}</p>`}
    ${spec.note?`<p>${notes()[spec.note]??''}</p>`:''}
    ${link(spec.source,ref)}`:`<p>${unknown}</p>`}
   </section>`;
 }
 const desktopNames = {x11:'xterm',gnome:'Nautilus',kde:'Dolphin',xfce:'Thunar',cinnamon:'Nemo',mate:'Caja',lxqt:'PCManFM-Qt',lxde:'PCManFM',fluxbox:'Fluxbox',chromeos:'Files',cosmic:'COSMIC Files',pantheon:'Files',unity:'Nautilus',pi:'PCManFM'};
 const samples = {gnome:0,kde:1,xfce:2};
 const profileTone = {ubuntu:'#dc6227',kubuntu:'#2178b8',xubuntu:'#437db1',debian:'#db4669',fedora:'#567fca',mint:'#74b849',lmde:'#74b849',pi:'#d13468',pop:'#46b7bd',arch:'#2da8e7',zorin:'#43a0e9',elementary:'#62b8e2',steam:'#577abe'};
 const releaseName = name => name==='Rolling'
  ? L('Actualización continua','Rolling release','Publication continue','Actualització contínua','ローリングリリース','Katinlla mushukyachiy') : name;
 const schematic = () => L('Vista ilustrada','Illustrated view','Vue illustrée','Vista il·lustrada','構成イメージ','Shuyushka rikuy');
 function scene(row) {
  if(row.view==='mac'||row.view==='windows')return platformScene(row);
  const app = desktopNames[row.view];
  const group = samples[row.view];
  const year = row.year ?? 2026;
  const env = envName(row);
  const term = `<div class="ed-console"><div class="ed-window-head">${I('terminal',19)} ${env} <span>×</span></div>
    <div class="ed-console-body"><span>atlas@linux</span> ~<br>${esc(releaseSystems[row.system].name)} ${esc(releaseName(row.release))}<br><br>atlas@linux:~$ <i></i></div></div>`;
  if (group !== undefined) {
   let era = year < 2010 ? 0 : year < 2020 ? 1 : 2;
   if (row.view === 'kde' && row.environment.startsWith('KDE Plasma 5')) era = 1;
   return atlasExhibits.scene(group,era);
  }
  if (row.view === 'terminal') return term;
  if (row.view === 'web') {
   const items = ['CPU','RAM',L('Red','Network','Réseau','Xarxa','ネットワーク','Tinkiy llika')];
   return `<div class="ed-web"><div class="ed-window-head">${I('globe',18)} ${env}</div>
    <div class="ed-web-body"><aside>${['server','activity','network','terminal'].map(i=>I(i,16)).join('')}</aside>
    <div><strong>${releaseSystems[row.system].name}</strong>
    <div class="ed-meters">${items.map((key,i)=>`<div>${key}<b style="--level:${[48,67,29][i]}%"></b></div>`).join('')}</div>
    <div class="ed-web-log">${I('server',18)} ${row.edition} ${I('circle-check',16)}</div></div></div></div>`;
  }
  if (row.view === 'mobile' || row.view === 'game') {
   const mobile = row.view === 'mobile';
   return `<div class="ed-device ${mobile?'ed-phone':'ed-game'}"><div class="ed-device-status">10:24 ${I('network',15)}</div>
    <strong>${env}</strong><div class="ed-apps">${(mobile?['calendar','globe','file-text','search','layout-grid','command']:['play','globe','layout-grid']).map(i=>I(i,25)).join('')}</div>
    <span></span></div>`;
  }
  const launcher = `<div class="ed-shelf">${['layout-grid','file-text','globe','terminal','calendar'].map(i=>I(i,20)).join('')}</div>`;
  return `<div class="ed-desktop ed-${row.view}"><div class="ed-panel">${I('layout-grid',17)} <strong>${env}</strong><span>10:24</span></div>
    <div class="ed-files"><div class="ed-window-head">${I('file-text',16)}${app}<span>− □ ×</span></div>
     <div class="ed-file-body"><span>/home/atlas</span><div>${['file-text','boxes','calendar'].map(i=>I(i,25)).join('')}</div></div></div>${launcher}</div>`;
 }
 function photoFor(row) {
  if(row.image?.startsWith('gallery:')) {
   const [url,caption,credit,src] = GALLERY[row.image.slice(8)][0];
   return {url,caption,credit,src};
  }
  return EDITION_IMAGES[row.image];
 }
 function captureButton(photo){
  const label=L('Ampliar captura','Enlarge screenshot','Agrandir la capture','Amplia la captura','画像を拡大','Shuyuta hatunyachiy');
  return `<button type="button" class="photo-zoom" aria-haspopup="dialog" aria-label="${label} · ${esc(photo.caption)}"><img referrerpolicy="no-referrer" src="${photo.src}" alt="${esc(photo.caption)}"></button>`;
 }
 document.addEventListener('click',event=>{
  const trigger=event.target.closest('.photo-zoom');
  if(!trigger)return;
  const dialog=document.createElement('dialog');
  const img=trigger.querySelector('img').cloneNode();
  dialog.className='capture-view';
  dialog.setAttribute('aria-label',img.alt);
  dialog.innerHTML=`<form method="dialog"><span>${esc(img.alt)}</span><button class="btn" autofocus>${I('x',16)}${T('Cerrar','Close')}</button></form>`;
  dialog.prepend(img);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  dialog.addEventListener('click',e=>{if(e.target===dialog||e.target===img)dialog.close()});
  document.body.append(dialog);
  dialog.showModal();
 });
 function preview(row) {
  const photo = photoFor(row);
  const title = photo ? L('Captura de la edición','Edition screenshot','Capture de l’édition','Captura de l’edició','この版のスクリーンショット','Layapa shuyu') : schematic();
  const caption = photo ? `${title} · ${link(photo.url,esc(photo.credit))}` :
   `${title} · ${envName(row)} · Linux Atlas ${externalShot(row)}`;
  return `<figure class="ed-preview">
    <div class="ed-stage" style="--edition-accent:${profileTone[row.system]||'#507c9f'}">
     ${photo?captureButton(photo):
      `<div class="ed-illustration" data-os="${row.system}" role="img" aria-label="${title} · ${esc(envName(row))}">${scene(row)}</div>`}
    </div><figcaption>${caption}</figcaption>
   </figure>`;
 }
 function details(row) {
  return `<article class="ed-result" data-ed-current="${ri(row)}">${preview(row)}
   <div class="ed-details"><div class="ed-meta">${logo(row.system,30)}<span>${esc(releaseName(row.release))}${row.year?' · '+row.year:''}</span></div>
    <h2>${esc(releaseSystems[row.system].name)} <span>${esc(['mac','ios','windows','android'].includes(row.system)?row.release:row.edition)}</span></h2>
    <p class="ed-kind">${kinds()[row.kind]} · ${envName(row)}</p>
    <div class="ed-source">${link(row.source,L('Documentación de la edición','Edition documentation','Documentation de l’édition','Documentació de l’edició','エディションの資料','Layapa killkakuna'))}</div>
    ${requirements(row)}
    <div class="ed-links">${screenPair.button(row)}${action('releaseEdition:'+ri(row),I('file-text',15)+L('Ficha de esta versión','This release profile','Fiche de cette version','Fitxa d’aquesta versió','このリリースの詳細','Kay rikchaypa willay'),'btn')}${action(releaseProfile(row.system),L('Ficha general del sistema','System overview','Fiche générale du système','Fitxa general del sistema','システム概要','Llikapa tukuy willay'),'btn')}</div>
   </div></article>`;
 }
 function button(key,value,body,isActive) {
  return `<button type="button" data-ed-control="${key}" data-ed-value="${esc(value)}" aria-pressed="${isActive}">${body}</button>`;
 }
 function selector(key,label,rows,choice) {
  return `<label class="ed-field"><span>${label}</span><select data-ed-control="${key}">
   ${rows.map(([value,name])=>`<option value="${esc(value)}"${value===choice?' selected':''}>${esc(name)}</option>`).join('')}
   </select></label>`;
 }
 function noEditions(rows) {
  const message = rows.length ? L('Esta distribución tiene fichas en otra categoría.','This distribution has entries in another category.','Cette distribution a des fiches dans une autre catégorie.','Aquesta distribució té fitxes en una altra categoria.','このディストリビューションの項目は別のカテゴリにあります。','Kay rakiypa willaykunaka shuktak rakipimi tiyan.') :
   L('Aún no hay ediciones documentadas en el atlas para este sistema.','This system has no documented editions in the atlas yet.','Aucune édition de ce système n’est encore documentée dans l’atlas.','Encara no hi ha edicions documentades per a aquest sistema.','このシステムのエディション情報はまだ収録されていません。','Kay llikapa layakuna atlaspi manarak killkashkachu.');
  return `<div class="ed-empty">${logo(state.system,42)}<h2>${esc(releaseSystems[state.system].name)}</h2><p>${message}</p>
    ${link(releaseSystems[state.system].url,T('Referencia','Reference'))}</div>`;
 }
 function editionPanel(){
  const rows = from(state.system);
  const typed = rows.filter(row=>row.type===state.type);
  const order = new Map(releaseAtlas.records(state.system).flatMap((row,index)=>row.editions.map(e=>[e.release,index])));
  const versions = [...new Set(typed.map(row=>row.release))].sort((a,b)=>(order.get(a)??Infinity)-(order.get(b)??Infinity));
  if(!versions.includes(state.release)) state.release = versions[0] ?? '';
  const versionRows = typed.filter(row=>row.release===state.release);
  const row = versionRows.find(row=>ri(row)===state.edition) || versionRows[0];
  state.edition = row ? ri(row) : '';
  const available = [...new Set([...systems,state.system])].sort((a,b)=>releaseSystems[a].name.localeCompare(releaseSystems[b].name,lang));
  const selectSystem = selector('system',T('Sistema','System'),available.map(id=>[id,releaseSystems[id].name]),state.system);
  const selectRelease = selector('release',L('Versión','Release','Version','Versió','リリース','Rikchay'),versions.map(v=>{
   const y = typed.find(row=>row.release===v).year;
   return [v,y?`${releaseName(v)} · ${y}`:releaseName(v)];
  }),state.release);
  const selectEdition = selector('edition',L('Edición o entorno','Edition or desktop','Édition ou bureau','Edició o escriptori','エディション・環境','Laya uta pataku'),
    versionRows.map(row=>[ri(row),row.edition+(row.environment&&row.environment!==row.edition?' · '+row.environment:'')]),state.edition);
  const cats = roleNames();
  const label = L('Tipo de edición','Edition type','Type d’édition','Tipus d’edició','エディションの種類','Layata akllay');
  return `<section class="panel ed-panel-wrap">
    <div class="ed-roles" role="group" aria-label="${label}">
     ${roles.filter(role=>['windows','mac','ios','android'].includes(state.system)?rows.some(e=>e.type===role):role!=='mobile').map(role=>button('type',role,I(roleIcons[role],17)+`<span>${cats[role]}</span>`,state.type===role)).join('')}
    </div>
    <div class="ed-filters">${selectSystem}${row?selectRelease+selectEdition:''}</div>
    ${row?details(row):noEditions(rows)}
   </section>`;
 }
 function content() {
  const desktopHistory = L('Historia de los escritorios','Desktop history','Histoire des bureaux','Història dels escriptoris','デスクトップの歴史','Patakukunapa wiñaykawsay');
  return `<div class="ed-mode" role="group" aria-label="${title()}">
   ${button('mode','editions',I('layers-3',17)+title(),state.mode==='editions')}
   ${button('mode','screens',I('columns-2',17)+screenPair.label(),state.mode==='screens')}
   ${button('mode','history',I('history',17)+desktopHistory,state.mode==='history')}
   </div>
   ${state.mode==='screens'?screenPair.render():state.mode==='editions'?platformRail(state.system,'editions')+editionPanel():atlasExhibits.museum()+hardwareHistory()}`;
 }
 function render() {
  const title = L('Máquina del tiempo de escritorios','Desktop Time Machine','Voyage dans le temps des bureaux','Màquina del temps dels escriptoris','デスクトップのタイムマシン','Patakukunapa pacha ñan');
  const intro = L('Explora cómo se veía cada edición y qué equipo necesitaba.','See what each edition looked like and what hardware it required.','Découvrez l’interface de chaque édition et ses besoins matériels.','Explora l’aspecte de cada edició i quin maquinari necessitava.','各エディションの画面と必要な機器を調べましょう。','Sapan laya imashina rikurishkata, ima hillayta mutsushkatapash rikuy.');
  return heading(title,state.mode==='screens'?screenPair.intro():intro,releaseAtlas.launchLink(state.system))+`<div id="editionMuseum">${content()}</div>`;
 }
 function update(control,value){
  const key = control.dataset.edControl;
  if(key==='mode'){
   if(value==='screens'){
    screenPair.start(data[state.edition],state.system);
    return;
   }
   state.mode=value;
   navigate('museum',!!location.hash);
   $('[data-ed-value="'+value+'"]')?.focus({preventScroll:true});
   return;
  }
  if(key==='system') setSystem(value);
  else state[key]=value;
  const root = control.closest('#editionMuseum');
  root.innerHTML = content();
  const launch=$('.intro [data-a^="releases:"]');
  if(launch)launch.dataset.a='releases:'+state.system;
  revealAtlas($('.ed-meta'));
  const focus = Array.from(root.querySelectorAll('[data-ed-control]')).find(el=>el.dataset.edControl===key && (el.tagName==='SELECT' || el.dataset.edValue===value));
  focus?.focus({preventScroll:true});
 }
 document.addEventListener('change',event=>{
  const control = event.target.closest('select[data-ed-control]');
  if(control) update(control,control.value);
 });
 document.addEventListener('click',event=>{
  const control = event.target.closest('button[data-ed-control]');
  if(control && control.getAttribute('aria-pressed')==='false') update(control,control.dataset.edValue);
 });
 function showScreens(row){
  state.mode='screens';
  setSystem(row.system);
  state.type=row.type;state.release=row.release;state.edition=ri(row);
 }
 return {render,launch,panelLink,openEdition,envName,requirements,photoFor,captureButton,showScreens,
  get comparing(){return state.mode==='screens'}};

})();
