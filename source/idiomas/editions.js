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
   basic:L('Uso local y navegación sencilla. Para servicios web exigentes se pedía al menos 1 GB.','Local apps and light browsing. Demanding web services required at least 1 GB.','Applications locales et navigation simple. Les services web exigeants nécessitaient au moins 1 Go.','Ús local i navegació senzilla. Els serveis web exigents requerien almenys 1 GB.','ローカル作業と軽い閲覧用。負荷の高いウェブサービスには 1 GB 以上必要でした。','Antanikichikpi llamkankapak, llikapi asha maskankapakpash. Llikapi ashtawan llamkankapakka 1 GB uta ashtawantami mutsurirka.'),
   fullInstall:L('La guía de instalación orienta sobre la RAM y el espacio para instalar todos los paquetes.','The guide gives memory and disk estimates for installing all packages.','Le guide estime la mémoire et l’espace nécessaires pour installer tous les paquets.','La guia estima la memòria i l’espai per instal·lar tots els paquets.','全パッケージをインストールする場合のメモリとディスク容量の目安です。','Tukuy yuyaykunata churankapak RAM, wakaychina kuskapash.'),
   workstation:L('Recomendación para Fedora Workstation con GNOME en x86-64.','Recommendation for Fedora Workstation with GNOME on x86-64.','Recommandation pour Fedora Workstation avec GNOME sur x86-64.','Recomanació per a Fedora Workstation amb GNOME en x86-64.','x86-64 版 Fedora Workstation（GNOME）の推奨構成です。','Fedora Workstation, GNOME, x86-64 alli llamkankapak.'),
   liveInstall:L('RAM recomendada para instalar desde LiveGNOME o LiveKDE.','Recommended RAM for installation from LiveGNOME or LiveKDE.','RAM recommandée pour installer depuis LiveGNOME ou LiveKDE.','RAM recomanada per instal·lar des de LiveGNOME o LiveKDE.','LiveGNOME または LiveKDE からのインストール時の推奨メモリです。','LiveGNOME uta LiveKDE manta churankapak alli RAM.'),
   logicalCPU:L('El mínimo de 3 GB corresponde a dos procesadores lógicos. Cada uno requiere 1,5 GB.','The 3 GB minimum assumes two logical CPUs at 1.5 GB each.','Le minimum de 3 Go correspond à deux processeurs logiques de 1,5 Go chacun.','El mínim de 3 GB correspon a dos processadors lògics amb 1,5 GB cadascun.','論理 CPU 1 基あたり 1.5 GB で、最小構成の 2 基では 3 GB 必要です。','Ishkay CPU pak 3 GB mutsurin. Sapan CPU pak 1,5 GB.'),
   defaultInstall:L('Mínimo recomendado para la instalación predeterminada.','Recommended minimum for a default installation.','Minimum recommandé pour l’installation par défaut.','Mínim recomanat per a la instal·lació per defecte.','標準インストール時の推奨最低構成。','Kallarina allichiywan churankapak pishilla mutsurishka.'),
   clean:L('Instalación nueva de 64 bits.','New 64-bit installation.','Nouvelle installation 64 bits.','Instal·lació nova de 64 bits.','64 ビット版の新規インストール。','64 bits mushuk churay.'),
   upgrade:L('Espacio libre para actualizar. Depende de la versión de origen.','Free space for the upgrade depends on the starting version.','L’espace libre pour la mise à niveau dépend de la version de départ.','L’espai lliure per actualitzar depèn de la versió de partida.','アップグレードに必要な空き容量は元のバージョンによって異なります。','Mushukyachinkapak mutsurishka chushak kuskaka kallarina rikchayman shinami.'),
   cdd:L('Teléfono FHD de 64 bits. RAM disponible para el núcleo y las aplicaciones. El espacio corresponde a /data.','64-bit FHD handset. RAM available to kernel and apps. Storage refers to /data.','Téléphone FHD 64 bits. RAM disponible pour le noyau et les applications. Stockage de /data.','Telèfon FHD de 64 bits. RAM disponible per al nucli i les aplicacions. Espai de /data.','64 ビット FHD 端末。カーネルとアプリが使える RAM と /data の容量です。','64 bits FHD karuyari. Shunku, programakunapash hapina RAM. /data wakaychina kuska.'),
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
 function requirements(row,jump=true) {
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
    ${spec.model?`<p>${hardwareAtlas.oldest()} · <strong>${esc(spec.model)}</strong></p>`:deviceRam?`<p><strong>RAM · ${deviceRam}</strong></p>`:known?
     `<table aria-label="${label}"><thead><tr><th scope="col">${hardwareHeading}</th><th scope="col">${memory}</th><th scope="col">${storage}</th></tr></thead>
      <tbody>${tier(min,spec.minRam,spec.minDisk)}${tier(recommended,spec.recRam,spec.recDisk)}</tbody></table>`:`<p>${unknown}</p>`}
    ${spec.note?`<p>${notes()[spec.note]??''}${spec.origin?' · ≥ '+spec.origin:''}</p>`:''}
    ${link(spec.source,ref+(spec.source.endsWith('.deb')?' · .deb §3.4':spec.source.endsWith('.zip')?' · ZIP':''))}
    ${spec.ramSource?link(spec.ramSource,'RAM'):''}${spec.compat?link(spec.compat,row.system==='windows'?'Microsoft':'Apple'):''}`:`<p>${unknown}</p>${hardwareAtlas.alternatives(row)}`}
   ${jump?hardwareAtlas.button(row.system,row):''}
   </section>`;
 }
 const releaseName = name => name==='Rolling'
  ? L('Actualización continua','Rolling release','Publication continue','Actualització contínua','ローリングリリース','Katinlla mushukyachiy') : name;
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
 function missing(row) {
  return row?.external ? externalShot(row) : L('Sin captura de escritorio verificada.','No verified desktop screenshot.','Aucune capture du bureau vérifiée.','Sense captura de l’escriptori verificada.','確認済みのデスクトップ画像はありません。','Patakupa rikushka shuyuka mana tiyanchu.');
 }
 function preview(row) {
  const photo = photoFor(row);
  if(!photo)return '';
  return `<figure class="ed-preview">
    <div class="ed-stage">${captureButton(photo)}</div>
    <figcaption>${esc(envName(row))} · ${link(photo.url,esc(photo.credit))}</figcaption>
   </figure>`;
 }
 function details(row) {
  return `<article class="ed-result" data-ed-current="${ri(row)}">${preview(row)}
   <div class="ed-details"><div class="ed-meta">${logo(row.system,30)}<span>${esc(releaseName(row.release))}${row.year?' · '+row.year:''}</span></div>
    <h2>${esc(releaseSystems[row.system].name)} <span>${esc(['mac','ios','windows','android'].includes(row.system)?row.release:row.edition)}</span></h2>
    <p class="ed-kind">${kinds()[row.kind]} · ${envName(row)}</p>
    <div class="ed-source">${link(row.source,L('Documentación de la edición','Edition documentation','Documentation de l’édition','Documentació de l’edició','エディションの資料','Layapa killkakuna'))}</div>
    ${row.type==="desktop"&&!row.image?`<p class="ed-missing">${missing(row)}</p>`:""}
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
   ${state.mode==='screens'?screenPair.render():state.mode==='editions'?platformRail(state.system,'editions')+editionPanel():atlasExhibits.museum()}`;
 }
 function render() {
  const title = L('Máquina del tiempo de escritorios','Desktop Time Machine','Voyage dans le temps des bureaux','Màquina del temps dels escriptoris','デスクトップのタイムマシン','Patakukunapa pacha ñan');
  const intro = L('Explora cómo se veía cada edición y qué equipo necesitaba.','See what each edition looked like and what hardware it required.','Découvrez l’interface de chaque édition et ses besoins matériels.','Explora l’aspecte de cada edició i quin maquinari necessitava.','各エディションの画面と必要な機器を調べましょう。','Sapan laya imashina rikurishkata, ima hillayta mutsushkatapash rikuy.');
  return heading(title,state.mode==='screens'?screenPair.intro():intro,hardwareAtlas.button(state.system)+releaseAtlas.launchLink(state.system))+`<div id="editionMuseum">${content()}</div>`;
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
  const dashboard=$(".intro .hw-link");if(dashboard)dashboard.dataset.a="hardware:"+state.system;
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
 return {render,launch,panelLink,openEdition,envName,missing,requirements,photoFor,captureButton,showScreens,
  get comparing(){return state.mode==='screens'}};

})();
