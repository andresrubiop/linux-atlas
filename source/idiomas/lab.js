// One gesture in five example stacks. Same step index for comparison, never a
// claim about the internal implementation of a vendor's bundled calculator.
const inputLab=(()=>{
 let step=0,interval,playing=false;
 const refs={
  win:'learn.microsoft.com/en-us/windows/win32/',
  hid:'learn.microsoft.com/en-us/windows-hardware/drivers/hid/keyboard-and-mouse-hid-client-drivers',
  cocoa:'developer.apple.com/library/archive/documentation/Cocoa/Conceptual/EventOverview/EventArchitecture/EventArchitecture.html',
  ui:'developer.apple.com/documentation/uikit/',
  darwin:'github.com/apple-oss-distributions/xnu',
  droid:'source.android.com/docs/core/interaction/input',
  view:'developer.android.com/reference/android/view/View',
  events:'developer.android.com/develop/ui/views/touch-and-input/input-events'
 };
 const phone=os=>os==='ios'||os==='android';
 function model(os){
  if(os==='linux')return [5,4,1,2,3,0].map(i=>atlasExhibits.layers()[i]);
  const hw=L('Hardware','Hardware','Matériel','Maquinari','ハードウェア','Hillaykuna');
  const kernel=coreTitle();
  const touch=L('Toca «=» y levanta el dedo. El sensor registra el contacto y su posición.',
   'Touch “=” and lift your finger. The sensor detects contact and its position.',
   'Touchez « = » et levez le doigt. Le capteur détecte le contact et sa position.',
   'Toca «=» i aixeca el dit. El sensor detecta el contacte i la posició.',
   '「=」に触れ、指を離します。センサーが接触と位置を検出します。','«=» hawata llankashpa rukata hatarichiy. Rikuk hillayka maypi llankashkata riksin.');
  const mouse=L('Pulsa y suelta el botón izquierdo del ratón sobre «=». El dispositivo informa de ambos cambios.',
   'Press and release the left mouse button over “=”. The device reports both changes.',
   'Cliquez sur « = ». La souris signale la pression puis le relâchement.',
   'Prem i deixa anar el botó esquerre sobre «=». El ratolí comunica els dos canvis.',
   '「=」の上でマウスの左ボタンを押して離すと、両方の変化が通知されます。','«=» hawapi lluki ñitinata ñitishpa kachay. Ukucha ishkantin tikrayta willan.');
  const driver=L('Los controladores convierten la señal del dispositivo en datos de entrada que puede procesar el sistema.',
   'Drivers turn device signals into input data the system can process.',
   'Les pilotes convertissent le signal du périphérique en données que le système peut traiter.',
   'Els controladors converteixen el senyal del dispositiu en dades que el sistema pot processar.',
   'ドライバーが機器の信号をシステムで処理できる入力データに変換します。','Pushakkunaka hillaypa unanchata llika hamutay atina willayman tikrachinkuna.');
  const result=L('La aplicación ejecuta la multiplicación y actualiza el texto de la pantalla.',
   'The application performs the multiplication and updates the display text.',
   'L’application effectue la multiplication et actualise le résultat à l’écran.',
   'L’aplicació fa la multiplicació i actualitza el text de la pantalla.',
   'アプリが掛け算を実行し、画面の表示を更新します。','Programa mirachishpa rikuchikpi killkata mushukyachin.');
  const stepData={
   windows:[
    [hw,'USB · HID',refs.hid,mouse],
    [kernel,'Windows NT · Mouclass',refs.hid,driver],
    ['Win32','HWND · WM_LBUTTONUP',refs.win+'inputdev/wm-lbuttonup',
     L('Windows dirige los mensajes del ratón a la ventana correspondiente. Un control puede capturar el ratón.','Windows directs mouse messages to the appropriate window. A control can capture the mouse.','Windows envoie les messages à la fenêtre concernée. Un contrôle peut capturer la souris.','Windows envia els missatges a la finestra adient. Un control pot capturar el ratolí.','Windows は対象のウィンドウにマウスメッセージを送ります。コントロールはマウスをキャプチャできます。','Windowska ukuchapa willayta tupak punkuman kachan. Ñitina ukuchata hapinalla kan.')],
    ['User32','GetMessage → DispatchMessage',refs.win+'winmsg/about-messages-and-message-queues',
     L('El hilo de la interfaz recoge el mensaje de su cola y lo envía al procedimiento de ventana.','The UI thread retrieves the queued message and dispatches it to the window procedure.','Le fil d’interface lit le message en attente et le transmet à la procédure de fenêtre.','El fil de la interfície recull el missatge i el passa al procediment de finestra.','UI スレッドがキューからメッセージを取り出し、ウィンドウプロシージャに渡します。','Punkupa llamkayka shuyak willayta chaskishpa punkupa rurayman kachan.')],
    ['Button','WM_COMMAND · BN_CLICKED',refs.win+'controls/bn-clicked',
     L('Un botón Win32 avisa a la ventana principal mediante la notificación BN_CLICKED.','A Win32 button notifies its parent window with BN_CLICKED.','Le bouton Win32 avertit sa fenêtre parente avec BN_CLICKED.','El botó Win32 avisa la finestra mare amb BN_CLICKED.','Win32 ボタンは親ウィンドウに BN_CLICKED を通知します。','Win32 ñitinaka BN_CLICKED unanchawan hatun punkuman willan.')]
   ],
   mac:[
    [hw,'USB · HID','developer.apple.com/documentation/iokit',mouse],
    [kernel,'XNU · I/O Kit',refs.darwin,driver],
    ['WindowServer','NSEvent',refs.cocoa,
     L('El servidor de ventanas dirige el evento a la aplicación que corresponde.','The window server routes the event to the appropriate app.','Le serveur de fenêtres dirige l’événement vers la bonne application.','El servidor de finestres dirigeix l’esdeveniment a l’aplicació adient.','ウィンドウサーバーが対象のアプリにイベントを送ります。','Punkukunapa karak tupak programaman willayta kachan.')],
    ['AppKit','NSApplication → NSWindow',refs.cocoa,
     L('AppKit entrega el evento a la ventana. La ventana localiza la vista que recibe la pulsación.','AppKit dispatches the event to the window, which locates the view receiving the press.','AppKit transmet l’événement à la fenêtre qui détermine la vue visée.','AppKit envia l’esdeveniment a la finestra, que identifica la vista que rep la pulsació.','AppKit がイベントをウィンドウに渡し、ウィンドウが対象のビューを特定します。','AppKit punkuman willan. Punkuka maykan rikuna ñitishkata chaskinata riksin.')],
    ['NSButton','target → action','developer.apple.com/documentation/appkit/nsbutton',
     L('Al completar el clic, el botón envía la acción configurada a su destinatario.','On a completed click the button sends its configured action to the target.','À la fin du clic, le bouton envoie son action à la cible.','En completar el clic, el botó envia l’acció a la destinació.','クリックが完了すると、ボタンが設定されたアクションをターゲットに送ります。','Ñitishpa tukuchikpi ñitinaka akllashka rurayta chaskikman kachan.')]
   ],
   android:[
    [hw,'Touch',refs.droid+'/touch-devices',touch],
    [kernel,'Linux · evdev',refs.droid,driver],
    ['InputReader','EventHub → InputReader',refs.droid,
     L('EventHub lee eventos del núcleo. InputReader interpreta los contactos y sus coordenadas.','EventHub reads kernel events. InputReader interprets contacts and coordinates.','EventHub lit les événements du noyau. InputReader interprète les contacts et leurs coordonnées.','EventHub llegeix els esdeveniments del nucli. InputReader interpreta els contactes i les coordenades.','EventHub がカーネルのイベントを読み、InputReader が接触と座標を解釈します。','EventHub shunkupa willayta killkakatin. InputReader maypi llankashkata hamutan.')],
    ['InputDispatcher','MotionEvent',refs.droid,
     L('El distribuidor entrega el evento a la ventana de destino. La aplicación recibe el gesto como eventos de movimiento.','The dispatcher targets a window. The app receives the gesture as motion events.','Le répartiteur choisit la fenêtre. L’application reçoit les événements du geste.','El distribuïdor tria la finestra. L’aplicació rep el gest com a esdeveniments de moviment.','対象のウィンドウにイベントが送られ、アプリはジェスチャーを MotionEvent として受け取ります。','Rikuchikka punkuta akllan. Programa kuyuriypa willayta chaskin.')],
    ['Android Views','View.OnClickListener',refs.events,
     L('Si el toque completa un clic, la vista llama al método onClick registrado para el botón.','If the tap completes a click, the view calls the button’s registered onClick method.','Si le geste produit un clic, la vue appelle la méthode onClick du bouton.','Si el toc completa un clic, la vista crida el mètode onClick del botó.','タップがクリックとして成立すると、ビューは登録された onClick を呼び出します。','Ñitishka tukurikpi rikunaka ñitinapa onClick rurayta kayan.')]
   ],
   ios:[
    [hw,'Multi-Touch',refs.ui+'handling-touches-in-your-view',touch],
    [kernel,'XNU · Darwin',refs.darwin,driver],
    ['UIKit','UIEvent · UITouch',refs.ui+'handling-touches-in-your-view',
     L('UIKit representa cada contacto mediante UITouch y agrupa los contactos en un evento.','UIKit represents each contact with a UITouch and groups the touches in an event.','UIKit associe un UITouch à chaque contact et les regroupe dans un événement.','UIKit representa cada contacte amb UITouch i els agrupa en un esdeveniment.','UIKit は各タッチを UITouch で表し、イベントにまとめます。','UIKit sapan llankayta UITouch nishkawan rikuchin, shuk willaypi tantachin.')],
    ['UIWindow','hitTest(_:with:)',refs.ui+'uiview/hittest(_:with:)',
     L('Al comenzar el toque, UIKit busca en la jerarquía la vista que lo recibe.','At the start of a touch, UIKit searches the view hierarchy for the receiving view.','Au début du contact, UIKit détermine la vue qui le reçoit.','En començar el toc, UIKit cerca la vista que el rep.','タッチが始まると UIKit はビュー階層を調べて対象を決めます。','Llankay kallaripi UIKit chaskik rikunata maskan.')],
    ['UIButton','touchUpInside → action',refs.ui+'uicontrol/event/touchupinside',
     L('En este ejemplo, levantar el dedo dentro del botón activa la acción asociada.','Here, lifting the finger inside the button triggers the associated action.','Ici, lever le doigt dans le bouton déclenche l’action associée.','Aquí, aixecar el dit dins del botó activa l’acció associada.','この例では、ボタンの内側で指を離すと対応するアクションが実行されます。','Kaypi ñitina ukupi rukata hatarichikpi akllashka ruray kallarín.')]
   ]
  }[os];
  const app=L('Aplicación','Application','Application','Aplicació','アプリ','Programa');
  const names=['mouse-pointer-2','cpu','panels-top-left','workflow','command','layout-grid'];
  stepData.push([app,'7 × 6 = 42',null,result]);
  return stepData.map(([name,code,url,description],i)=>[name,names[i],code,name,url,description,'']);
 }
 const stepLabel=()=>L('Paso','Step','Étape','Pas','ステップ','Puriy');
 const systems=['linux','windows','mac','android','ios'];
 const label=os=>os==='linux'?'Linux':releaseSystems[os].name;
 function lesson(rows,i){
  const [name,icon,code,ref,url,info,example]=rows[i];
  return `<div class="mu-eyebrow">${I(icon,18)} ${stepLabel()} ${i+1} / 6</div>
   <h2>${name}</h2><p>${info}</p>
   <div class="mu-demo"><code>${code}</code>${example?`<p>${example}</p>`:''}</div>
   <div class="mu-links">${url?link(url,T('Referencia','Reference')+' · '+esc(ref)):''}
   ${studio.os==='linux'&&i===3?link('wayland.freedesktop.org/docs/html/apa.html','wl_pointer'):''}</div>`;
 }
 function comparison(i){
  return systems.map(os=>`<button type="button" data-a="anatomyOS:${os}" aria-pressed="${studio.os===os}">
   <span>${logo(os,19)} ${label(os)}</span><code>${model(os)[i][2]}</code></button>`).join('');
 }
 function renderLab(){
  stop();
  const os=studio.os,rows=model(os);
  const title=os==='linux'?L('Anatomía de Linux','Anatomy of Linux','Anatomie de Linux','Anatomia del Linux','Linux のしくみ','Linuxpa rakikuna'):studio.anatomyLabel()+' · '+label(os);
  const caption=L('Sigue «7 × 6» hasta el resultado. Cambia de sistema para comparar el mismo paso.','Follow “7 × 6” to the result. Switch systems to compare the same step.','Suivez « 7 × 6 » jusqu’au résultat. Changez de système pour comparer la même étape.','Segueix «7 × 6» fins al resultat. Canvia de sistema per comparar el mateix pas.','「7 × 6」の結果が出るまでを追い、同じ段階を別のシステムと比較します。','«7 × 6» yupaypa kutichiykama katiy. Shuk llikata akllashpa kikin puriyta chimpapuray.');
  const prev=L('Paso anterior','Previous step','Étape précédente','Pas anterior','前の手順','Ñawpa puriy');
  const next=L('Paso siguiente','Next step','Étape suivante','Pas següent','次の手順','Shamuk puriy');
  const compare=L('Este paso en otros sistemas','This step on other systems','Cette étape sur les autres systèmes','Aquest pas en altres sistemes','ほかのシステムでの同じ段階','Kay puriy shuk llikakunapi');
  const hint=L('Selecciona una pieza o un paso','Pick a part or a step','Choisissez une pièce ou une étape','Tria una peça o un pas','部品またはステップを選択','Shuk rakita uta puriyta akllay');
  const note=L('Modelo didáctico. Las capas de software comparten el hardware. El recorrido depende de la aplicación y su entorno.',
    'Teaching model. Software layers share hardware. The path depends on the app and its environment.',
    'Modèle pédagogique. Les couches logicielles partagent le matériel. Le parcours dépend de l’application et de son environnement.',
    'Model didàctic. Les capes de programari comparteixen el maquinari. El recorregut depèn de l’aplicació i l’entorn.',
    '学習用モデルです。ソフトウェア層はハードウェアを共有し、処理経路はアプリと環境によって変わります。',
    'Yachana rikchay. Programakuna kikin hillayta llamkachinkuna. Ñanka programamanta, paypa muyuntinmantapash tikran.');
  const arch=architectures[({linux:'linux',windows:'nt',mac:'mac',ios:'mac',android:'linux'})[os]];
  const fig=LAB_ART[phone(os)?1:0].replace('>Linux</text>','>'+label(os)+'</text>');
  return heading(title,caption,studio.back()+releaseAtlas.launchLink(os))+studio.rail('anatomyOS')+
    `<section class="panel mu-lab">
     <figure class="iso iso-plate" aria-label="${title}" data-theme="${dark?'dark':'light'}">
      <div class="bench-cap"><span>FIG. 01</span><strong>${label(os)} · ${({linux:'GNOME / Wayland',windows:'Win32',mac:'AppKit',ios:'UIKit',android:'Views'})[os]}</strong></div>
      <div class="bench-object">${fig}</div>
      <figcaption class="bench-cap"><span>${hint}</span><output class="iso-readout"></output></figcaption>
     </figure>
     <div class="mu-detail">
      <div class="mu-steps"><strong>${I(phone(os)?'tablet-smartphone':'mouse-pointer-2',17)} 7 × 6 =</strong>
       <button data-lab-play aria-label="${T('Reproducir historia','Play history')}">${I('play',16)}</button>
       <button data-mu-step="-1" aria-label="${prev}">${I('arrow-left')}</button>
       <span>${step+1} / 6</span>
       <button data-mu-step="1" aria-label="${next}">${I('arrow-right')}</button>
      </div>
      <div class="bench-path" role="group" aria-label="${title}">${rows.map(([name,icon],i)=>`<button type="button" data-part-step="${i}"><small>0${i+1}</small> ${I(icon,16)} ${name}</button>`).join('')}</div>
      <article class="mu-lesson" aria-live="polite"></article>
      <details class="arch-detail"><summary>${T('Arquitectura del núcleo','Kernel architecture')} · ${arch[0]}</summary>
       <p><strong>${val(arch,1)}</strong> · ${val(arch,3)}</p>${link(arch[5],T('Documentación','Documentation'))}</details>
     </div></section>
     <section class="lab-comparison"><h3>${compare}</h3><div></div><p>${note}</p></section>`;
 }
 function paint(){
  const root=$('.mu-lab');if(!root)return;
  const rows=model(studio.os);
  for(const el of $$('[data-part-step]',root)){
   const active=Number(el.dataset.partStep)===step;
   el.classList.toggle('engaged',active);
   if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(active));
  }
  $('.answer',root).textContent=step===5?'42':'7 × 6';
  $('output',root).textContent=rows[step][2];
  $('.mu-steps span',root).textContent=(step+1)+' / 6';
  $('.mu-lesson',root).innerHTML=lesson(rows,step);
  $('.lab-comparison>div').innerHTML=comparison(step);
  root.dataset.stage=String(step);
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
   const target=step===0&&!phone(studio.os)?$('svg .engaged',root):$('.answer',root);
   if(step===0||step===5)target?.animate([{opacity:.55},{opacity:1}],{duration:370});
  }
 }
 function stop(){
  clearInterval(interval);playing=false;
  const b=$('[data-lab-play]');
  if(b){b.innerHTML=I('play',16);b.setAttribute('aria-label',T('Reproducir historia','Play history'))}
 }
 function mount(){if(page==='anatomy')paint();else stop()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-part-step],[data-mu-step],[data-lab-play]');
  if(!btn||page!=='anatomy')return;
  if(btn.hasAttribute('data-lab-play')){
   if(playing){stop();return}
   if(step===5)step=0;
   playing=true;paint();btn.innerHTML=I('pause',16);btn.setAttribute('aria-label',T('Pausa','Pause'));
   interval=setInterval(()=>{
    if(!btn.isConnected||!playing||modal.open||!$('.mu-lab')||$('.mu-lab').getBoundingClientRect().bottom<0||$('.mu-lab').getBoundingClientRect().top>innerHeight){stop();return}
    step++;paint();if(step>=5)stop();
   },3300);
   return;
  }
  stop();step=btn.dataset.muStep?(step+Number(btn.dataset.muStep)+6)%6:Number(btn.dataset.partStep);paint();
 });
 document.addEventListener('keydown',e=>{
  if(!e.target.closest('.bench-path'))return;
  const at=({ArrowRight:step+1,ArrowLeft:step+5,Home:0,End:5})[e.key];
  if(at==null)return;
  e.preventDefault();const target=$$('.bench-path button')[at%6];target.focus();target.click();
 });
 return {mount,render:renderLab};
})();
