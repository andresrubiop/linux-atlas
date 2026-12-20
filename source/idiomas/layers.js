// Six functional groups for comparison. Component names describe example configurations.
const layerAtlas=(()=>{
 const ids=['hardware','kernel','libraries','services','interface','apps'];
 const win='learn.microsoft.com/en-us/',mac='developer.apple.com/documentation/',android='source.android.com/docs/core/';
 const xnu='github.com/apple-oss-distributions/xnu';
 const systems=['linux','windows','mac','android','ios'];
 let selected='kernel';

 function descriptions(){
  const foundation=L('Foundation ofrece herramientas para manejar fechas, archivos y datos.',
   'Foundation provides tools for dates, files and data.','Foundation fournit des outils pour les dates, les fichiers et les données.',
   'Foundation ofereix eines per gestionar dates, fitxers i dades.','Foundation は日付やファイル、データを扱う機能を提供します。','Foundationka punchakunawan, kipukunawan, willaykunawanpash llamkankapak hillaykunata kun.');
  const kernel=id=>val(architectures[id],3);
  return {
   hardware:{
    title:L('Hardware','Hardware','Matériel','Maquinari','ハードウェア','Hillaykuna'),icon:'circuit-board',
    role:L('El procesador ejecuta instrucciones, la memoria guarda los datos en uso y los dispositivos conectan el equipo con el exterior.',
     'The processor runs instructions, memory holds data in use, and devices connect the computer to the outside world.',
     'Le processeur exécute les instructions, la mémoire conserve les données en cours d’utilisation et les périphériques relient la machine au monde extérieur.',
     'El processador executa instruccions, la memòria desa les dades en ús i els dispositius connecten l’equip amb l’exterior.',
     'プロセッサーが命令を実行し、メモリーが使用中のデータを保持します。周辺機器を通して外部とやり取りします。',
     'CPUka kamachiykunata paktachin. Yuyay hillayka kunan llamkachishka willaykunata wakaychin. Shuktak hillaykunaka antanikichikta kanchawan tinkichinkuna.'),
    linux:['x86-64 · Arm64 · RISC-V','www.kernel.org/doc/html/latest/arch/index.html',
     L('Linux funciona en equipos tan distintos como un PC x86-64 y una placa con procesador Arm.',
      'Linux runs on machines as different as an x86-64 PC and an Arm development board.',
      'Linux fonctionne aussi bien sur un PC x86-64 que sur une carte de développement Arm.',
      'Linux funciona en equips tan diferents com un PC x86-64 i una placa amb processador Arm.',
      'Linux は x86-64 の PC から Arm の開発ボードまで、さまざまな機器で動きます。','Linuxka x86-64 antanikichikpipash Arm procesadoryuk tarjetapipash llamkan.')],
    windows:['PC · x64 / Arm64',win+'windows/arm/overview',
     L('Hay equipos Windows con procesadores x64 y otros con procesadores Arm64. Cada uno necesita controladores compatibles.',
      'Windows PCs can use x64 or Arm64 processors. Each needs compatible drivers.',
      'Les PC Windows peuvent utiliser un processeur x64 ou Arm64. Chacun a besoin de pilotes compatibles.',
      'Els PC amb Windows poden tenir processadors x64 o Arm64. Cadascun necessita controladors compatibles.',
      'Windows の PC には x64 と Arm64 があり、それぞれに対応したドライバーが必要です。','Windowswan llamkak antanikichikka x64 uta Arm64 procesadorta charin. Sapan procesadormi paywan pakta llamkak pushak programakunata mutsun.')],
    mac:['Mac · Apple silicon','www.apple.com/macbook-air/specs/',
     L('En un Mac con Apple silicon, la CPU y la GPU comparten la memoria unificada.',
      'On a Mac with Apple silicon, the CPU and GPU share unified memory.',
      'Sur un Mac à puce Apple, le CPU et le GPU partagent la mémoire unifiée.',
      'En un Mac amb xip d’Apple, la CPU i la GPU comparteixen la memòria unificada.',
      'Apple シリコンを搭載した Mac では CPU と GPU がユニファイドメモリーを共有します。','Apple silicon chipyuk Macpika CPUwan GPUwan shuk yuyay hillayllata llamkachinkuna.')],
    android:['Arm64 · SoC',android+'architecture/hal',
     L('En muchos teléfonos, un chip integra CPU y GPU. La capa de abstracción de hardware (HAL) ofrece al sistema una interfaz común para componentes como la cámara.',
      'On many phones, one chip integrates the CPU and GPU. The hardware abstraction layer (HAL) gives the system a common interface to components such as the camera.',
      'De nombreux téléphones intègrent CPU et GPU sur une puce. La couche d’abstraction matérielle (HAL) offre une interface commune pour des composants comme la caméra.',
      'Molts telèfons integren CPU i GPU en un xip. La capa d’abstracció de maquinari (HAL) ofereix una interfície comuna per a components com la càmera.',
      '多くの機種は CPU と GPU を一つのチップに搭載しています。ハードウェア抽象化層（HAL）がカメラなどの機器との共通の窓口になります。',
      'Achka karuyarikunapika CPUwan GPUwan shuk chipllapi kankuna. HAL nishka pataka llikata cámara shina hillaykunawan tinkichin.')],
    ios:['iPhone · Apple A18','www.apple.com/iphone-16/specs/',
     L('El iPhone 16 integra la CPU, la GPU y el Neural Engine en el chip A18.',
      'The iPhone 16 integrates its CPU, GPU and Neural Engine in the A18 chip.',
      'L’iPhone 16 réunit le CPU, le GPU et le Neural Engine dans la puce A18.',
      'L’iPhone 16 integra la CPU, la GPU i el Neural Engine al xip A18.',
      'iPhone 16 の A18 チップには CPU、GPU、Neural Engine が搭載されています。','iPhone 16 karuyaripa A18 chip ukupi CPU, GPU, Neural Enginepash tiyan.')]
   },
   kernel:{
    title:coreTitle(),icon:'cpu',
    role:L('El núcleo reparte tiempo de CPU, gestiona la memoria y coordina el acceso a los dispositivos mediante controladores.',
     'The kernel shares CPU time, manages memory and coordinates access to devices through drivers.',
     'Le noyau répartit le temps processeur, gère la mémoire et coordonne l’accès aux périphériques via les pilotes.',
     'El nucli reparteix el temps de CPU, gestiona la memòria i coordina l’accés als dispositius mitjançant controladors.',
     'カーネルは CPU 時間を割り当て、メモリーを管理し、ドライバーを通して機器へのアクセスを調整します。',
     'Shunkuka CPU pachata rakin, yuyay hillayta kamachin, pushak programakunawan shuktak hillaykunatapash kamachin.'),
    linux:['Linux · '+val(architectures.linux,1),'docs.kernel.org/driver-api/index.html',kernel('linux')],
    windows:['Windows NT · Executive',win+'windows-hardware/drivers/gettingstarted/user-mode-and-kernel-mode',kernel('nt')],
    mac:['XNU · Mach + BSD',xnu,kernel('mac')],
    android:['Linux · Android Common Kernel',android+'architecture/kernel',
     L('Android parte del núcleo Linux. Los núcleos comunes de Android (ACK) incorporan cambios para la plataforma móvil.',
      'Android builds on the Linux kernel. Android Common Kernels (ACKs) include changes for the mobile platform.',
      'Android repose sur le noyau Linux. Les noyaux communs Android (ACK) intègrent des adaptations à la plateforme mobile.',
      'Android es basa en el nucli Linux. Els nuclis comuns d’Android (ACK) incorporen adaptacions per a la plataforma mòbil.',
      'Android は Linux カーネルを基盤とし、Android 共通カーネル（ACK）にモバイル向けの変更を加えています。',
      'Androidpa sapika Linux shunkumi kan. Android Common Kernel (ACK) nishka shunkukunataka karuyaripi llamkachun allichinkuna.')],
    ios:['XNU · Mach + BSD',xnu,
     L('El iPhone comparte con el Mac la familia de núcleos XNU. Mach gestiona tareas y memoria virtual. BSD aporta, entre otras funciones, las redes.',
      'The iPhone shares the XNU kernel family with the Mac. Mach manages tasks and virtual memory. BSD provides networking among other features.',
      'L’iPhone partage la famille de noyaux XNU avec le Mac. Mach gère les tâches et la mémoire virtuelle. BSD apporte notamment le réseau.',
      'L’iPhone comparteix amb el Mac la família de nuclis XNU. Mach gestiona les tasques i la memòria virtual. BSD aporta, entre altres funcions, les xarxes.',
      'iPhone も Mac と同じ XNU 系のカーネルを使います。Mach がタスクと仮想メモリーを管理し、BSD がネットワークなどの機能を担います。',
      'iPhonewan Macwan XNU ayllumanta shunkuta charinkuna. Machka llamkaykunata, virtual yuyaytapash kamachin. BSDka shuktak ruraykunawanpash antanikichikkunata tinkichin.')]
   },
   libraries:{
    title:L('Bibliotecas','Libraries','Bibliothèques','Biblioteques','ライブラリ','Programa kamukuna'),icon:'boxes',
    role:L('Las bibliotecas ofrecen funciones que muchas aplicaciones pueden reutilizar. Algunos programas también necesitan un entorno de ejecución.',
     'Libraries provide functions that many apps can reuse. Some programs also need a runtime.',
     'Les bibliothèques proposent des fonctions réutilisables par plusieurs applications. Certains programmes ont aussi besoin d’un environnement d’exécution.',
     'Les biblioteques ofereixen funcions que moltes aplicacions poden reutilitzar. Alguns programes també necessiten un entorn d’execució.',
     'ライブラリは多くのアプリで使える機能を提供します。プログラムによっては実行環境も必要です。',
     'Programa kamupi tantachishka códigotaka tawka programakunapi kutin llamkachiyta ushanchik. Wakin programakuna llamkankapakka kikin llamkana kuskatapash mutsunkuna.'),
    linux:['glibc · GTK · Qt','docs.gtk.org/gtk4/',
     L('Muchas distribuciones incluyen glibc para funciones básicas. GTK y Qt permiten crear ventanas, menús y botones.',
      'Many distributions use glibc for basic functions. GTK and Qt let developers build windows, menus and buttons.',
      'De nombreuses distributions utilisent glibc pour les fonctions de base. GTK et Qt permettent de créer des fenêtres, des menus et des boutons.',
      'Moltes distribucions fan servir glibc per a funcions bàsiques. GTK i Qt permeten crear finestres, menús i botons.',
      '多くのディストリビューションが基本機能に glibc を使います。GTK や Qt でウィンドウやメニュー、ボタンを作れます。',
      'Achka rakiykunapi glibcka kallari ruraykunapak yanapan. GTKwan Qtwan tukukunata, akllanakunata, ñitinakunatapash rurayta ushanki.')],
    windows:['Win32 · .NET',win+'windows/win32/apiindex/windows-api-list',
     L('La API Win32 permite abrir archivos y crear ventanas. Las aplicaciones .NET también cuentan con sus propias bibliotecas y entorno de ejecución.',
      'The Win32 API can open files and create windows. .NET applications also have their own libraries and runtime.',
      'L’API Win32 permet d’ouvrir des fichiers et de créer des fenêtres. Les applications .NET ont aussi leurs bibliothèques et leur environnement d’exécution.',
      'L’API Win32 permet obrir fitxers i crear finestres. Les aplicacions .NET també tenen biblioteques i un entorn d’execució propis.',
      'Win32 API でファイルを開いたりウィンドウを作ったりできます。.NET アプリには専用のライブラリと実行環境もあります。',
      'Win32 APIwan kipukunata paskayta, tukukunata rurayta ushanki. .NET programakunaka kikin kamukunata, llamkana kuskatapash charinkuna.')],
    mac:['Foundation · AppKit',mac+'foundation',foundation],
    android:['ART · Bionic',android+'runtime',
     L('Android Runtime (ART) ejecuta el código DEX de las aplicaciones. Bionic contiene la biblioteca C de Android.',
      'Android Runtime (ART) runs DEX code from apps. Bionic includes Android’s C library.',
      'Android Runtime (ART) exécute le code DEX des applications. Bionic contient la bibliothèque C d’Android.',
      'Android Runtime (ART) executa el codi DEX de les aplicacions. Bionic conté la biblioteca C d’Android.',
      'Android Runtime（ART）がアプリの DEX コードを実行します。Bionic には Android の C ライブラリが含まれます。',
      'Android Runtime (ART) nishkaka programakunapa DEX códigota llamkachin. Bionic ukupi Androidpa C kamu tiyan.')],
    ios:['Foundation · UIKit',mac+'foundation',foundation]
   },
   services:{
    title:L('Servicios','Services','Services','Serveis','システムサービス','Yanapaykuna'),icon:'server',
    role:L('Los servicios trabajan en segundo plano. Pueden mantener la conexión de red, gestionar la ubicación o iniciar otros procesos.',
     'Services work in the background. They can maintain network connections, manage location or start other processes.',
     'Les services travaillent en arrière-plan. Ils peuvent maintenir la connexion réseau, gérer la localisation ou lancer d’autres processus.',
     'Els serveis treballen en segon pla. Poden mantenir la connexió de xarxa, gestionar la ubicació o iniciar altres processos.',
     'サービスはバックグラウンドで動作し、ネットワーク接続の維持や位置情報の管理、プロセスの起動などを行います。',
     'Yanapak programakunaka washapi llamkankuna. Antanikichikpa tinkiyta wakaychiyta, maypi kashkata rikuyta, shuktak llamkaykunata kallarichiytapash ushankuna.'),
    linux:['systemd · NetworkManager','systemd.io/',
     L('En muchas distribuciones, systemd inicia y supervisa servicios como NetworkManager, que configura las conexiones de red.',
      'On many distributions, systemd starts and monitors services such as NetworkManager, which configures network connections.',
      'Sur de nombreuses distributions, systemd lance et surveille des services comme NetworkManager, qui configure les connexions réseau.',
      'En moltes distribucions, systemd inicia i supervisa serveis com el NetworkManager, que configura les connexions de xarxa.',
      '多くのディストリビューションで systemd がサービスを起動・監視します。ネットワーク接続を設定する NetworkManager もその一例です。',
      'Achka rakiykunapi systemdka yanapak programakunata kallarichin, imashina llamkashkatapash rikun. Shukmi NetworkManager kan. Kayka tinkiykunata allichin.')],
    windows:['Service Control Manager',win+'windows/win32/services/service-control-manager',
     L('El administrador de control de servicios (SCM) registra los servicios instalados y permite iniciarlos o detenerlos.',
      'The Service Control Manager (SCM) tracks installed services and lets you start or stop them.',
      'Le gestionnaire de contrôle des services (SCM) répertorie les services installés et permet de les démarrer ou de les arrêter.',
      'El gestor de control de serveis (SCM) registra els serveis instal·lats i permet iniciar-los o aturar-los.',
      'サービス制御マネージャー（SCM）で、インストール済みのサービスを管理、起動、停止できます。',
      'SCM nishkaka churashka yanapak programakunapa shutikunata wakaychin. Chay programakunata kallarichiyta uta shayachiyta ushanki.')],
    mac:['launchd · LaunchAgents','developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html',
     L('launchd puede iniciar servicios para todo el Mac y agentes para una sesión de usuario.',
      'launchd can start system-wide services and agents for a user session.',
      'launchd peut lancer des services pour tout le Mac et des agents pour une session utilisateur.',
      'launchd pot iniciar serveis per a tot el Mac i agents per a una sessió d’usuari.',
      'launchd は Mac 全体のサービスと、ユーザーごとのエージェントを起動できます。',
      'launchd nishkaka tukuy Macpak yanapak programakunata, sapan runapak yanapakkunatapash kallarichiyta ushan.')],
    android:['ActivityManager · WindowManager',android+'graphics/surfaceflinger-windowmanager',
     L('ActivityManager gestiona las actividades de las aplicaciones. WindowManager organiza las ventanas y decide cuál recibe el foco.',
      'ActivityManager manages app activities. WindowManager arranges windows and determines which one gets focus.',
      'ActivityManager gère les activités des applications. WindowManager organise les fenêtres et détermine celle qui reçoit le focus.',
      'ActivityManager gestiona les activitats de les aplicacions. WindowManager organitza les finestres i determina quina rep el focus.',
      'ActivityManager がアプリのアクティビティを管理し、WindowManager がウィンドウの配置やフォーカスを決めます。',
      'ActivityManagerka programakunapa ruraykunata kamachin. WindowManagerka tukukunata allichin, maykan tukuman kamachiy chayana kashkatapash akllan.')],
    ios:['Core Location',mac+'corelocation',
     L('Con tu permiso, una aplicación puede usar Core Location para pedir al sistema la ubicación del iPhone.',
      'With your permission, an app can use Core Location to request the iPhone’s location from the system.',
      'Avec votre autorisation, une app peut utiliser Core Location pour demander la position de l’iPhone au système.',
      'Amb el teu permís, una aplicació pot fer servir Core Location per demanar al sistema la ubicació de l’iPhone.',
      '許可を得たアプリは Core Location を通して iPhone の位置情報を取得できます。',
      'Kan sakikpika, shuk programaka Core Locationwan iPhone maypi kashkata llikaman tapuyta ushan.')]
   },
   interface:{
    title:L('Interfaz gráfica','Graphical interface','Interface graphique','Interfície gràfica','画面と操作','Shuyuwan tinkichik'),icon:'panels-top-left',
    role:L('La interfaz organiza lo que ves en la pantalla y permite interactuar con las aplicaciones.',
     'The interface arranges what you see on screen and lets you interact with apps.',
     'L’interface organise le contenu de l’écran et permet d’interagir avec les applications.',
     'La interfície organitza el contingut de la pantalla i permet interactuar amb les aplicacions.',
     '画面の表示を整え、アプリを操作できるようにします。','Kay tinkichikka pantallapi rikurikkunata allichin. Chaywanmi programakunata llamkachiyta ushanki.'),
    linux:['GNOME · KDE Plasma · Xfce','gnome.pages.gitlab.gnome.org/mutter/',
     L('Puedes elegir distintos escritorios. En GNOME con Wayland, Mutter combina las ventanas en la imagen que llega al monitor.',
      'You can choose among desktops. On GNOME with Wayland, Mutter combines windows into the image sent to the display.',
      'Vous pouvez choisir le bureau. Sous GNOME avec Wayland, Mutter assemble les fenêtres pour produire l’image à afficher.',
      'Pots triar entre diversos escriptoris. Al GNOME amb Wayland, el Mutter combina les finestres en la imatge que arriba al monitor.',
      'デスクトップ環境を選べます。Wayland 上の GNOME では Mutter がウィンドウを合成し、画面に表示します。',
      'Tawka patakukunamanta shukta akllayta ushanki. Waylandwan llamkak GNOMEpika Mutter tukukunata shuk shuyullapi tantachishpa pantallaman kachan.')],
    windows:['Explorer · DWM',win+'windows/win32/dwm/dwm-overview',
     L('Explorer proporciona el escritorio y la barra de tareas. Desktop Window Manager (DWM) combina las ventanas para mostrarlas en pantalla.',
      'Explorer provides the desktop and taskbar. Desktop Window Manager (DWM) combines windows for display.',
      'Explorer fournit le bureau et la barre des tâches. Desktop Window Manager (DWM) assemble les fenêtres à afficher.',
      'L’Explorer ofereix l’escriptori i la barra de tasques. El Desktop Window Manager (DWM) combina les finestres per mostrar-les.',
      'Explorer はデスクトップとタスクバーを提供し、デスクトップウィンドウマネージャー（DWM）が各ウィンドウを合成します。',
      'Explorerka patakuta, llamkaykunapa wachutapash rikuchin. Desktop Window Manager (DWM) tukukunata tantachishpa pantallapi rikuchin.')],
    mac:['Dock · AppKit',mac+'appkit',
     L('El Dock da acceso a las aplicaciones. AppKit proporciona ventanas, menús y controles para el escritorio del Mac.',
      'The Dock gives you access to apps. AppKit provides windows, menus and controls for the Mac desktop.',
      'Le Dock donne accès aux apps. AppKit fournit les fenêtres, menus et commandes du bureau du Mac.',
      'El Dock dona accés a les aplicacions. AppKit proporciona finestres, menús i controls per a l’escriptori del Mac.',
      'Dock からアプリを開けます。AppKit は Mac のウィンドウ、メニュー、コントロールを提供します。',
      'Dockmanta programakunata paskayta ushanki. AppKitka Macpa patakupak tukukunata, akllanakunata, ñitinakunatapash kun.')],
    android:['System UI · SurfaceFlinger',android+'graphics/surfaceflinger-windowmanager',
     L('System UI muestra elementos como la barra de estado. SurfaceFlinger combina las superficies visibles para formar la imagen final.',
      'System UI shows elements like the status bar. SurfaceFlinger combines visible surfaces into the final image.',
      'System UI affiche notamment la barre d’état. SurfaceFlinger assemble les surfaces visibles pour former l’image finale.',
      'System UI mostra elements com la barra d’estat. SurfaceFlinger combina les superfícies visibles per formar la imatge final.',
      'System UI がステータスバーなどを表示し、SurfaceFlinger が表示対象の面を合成して最終画像を作ります。',
      'System UIka karuyari imashina kashkata rikuchik wachuta rikuchin. SurfaceFlingerka rikurik shuyukunata shukllapi tantachin.')],
    ios:['UIKit · SwiftUI',mac+'uikit',
     L('La pantalla de inicio permite abrir aplicaciones. UIKit y SwiftUI ofrecen controles para crear interfaces táctiles.',
      'The Home Screen lets you open apps. UIKit and SwiftUI provide controls for building touch interfaces.',
      'L’écran d’accueil permet d’ouvrir les apps. UIKit et SwiftUI proposent des commandes pour les interfaces tactiles.',
      'La pantalla d’inici permet obrir aplicacions. UIKit i SwiftUI ofereixen controls per crear interfícies tàctils.',
      'ホーム画面からアプリを開けます。UIKit と SwiftUI はタッチ操作のための部品を提供します。',
      'Kallari pantallamanta programakunata paskayta ushanki. UIKitwan SwiftUIwan rukawan ñitina tinkichikkunata rurayta ushanki.')]
   },
   apps:{
    title:L('Aplicaciones','Applications','Applications','Aplicacions','アプリ','Programakuna'),icon:'layout-grid',
    role:L('Son los programas que abres para realizar una tarea. Usan bibliotecas y piden recursos al sistema.',
     'These are the programs you open to get something done. They use libraries and request resources from the system.',
     'Ce sont les programmes que vous ouvrez pour réaliser une tâche. Ils utilisent des bibliothèques et demandent des ressources au système.',
     'Són els programes que obres per fer una tasca. Utilitzen biblioteques i demanen recursos al sistema.',
     '目的に応じて開くプログラムです。ライブラリを利用し、システムに必要な資源を要求します。',
     'Shuk llamkayta rurankapakmi programata paskanki. Programaka kamukunata llamkachin, llikaman mutsushkatapash mañan.'),
    linux:['Nautilus · Firefox','apps.gnome.org/Nautilus/',
     L('En GNOME, Nautilus te ayuda a buscar archivos, crear carpetas y mover documentos.',
      'On GNOME, Nautilus helps you find files, create folders and move documents.',
      'Sous GNOME, Nautilus permet de chercher des fichiers, de créer des dossiers et de déplacer des documents.',
      'Al GNOME, el Nautilus permet cercar fitxers, crear carpetes i moure documents.',
      'GNOME の Nautilus でファイルの検索、フォルダーの作成、書類の移動ができます。',
      'GNOMEpi Nautiluswan kipukunata maskayta, wakaychinakunata rurayta, kipukunata shuk kuskaman apaytapash ushanki.')],
    windows:['Microsoft Edge · Paint',win+'deployedge/',
     L('Con Edge puedes consultar una página y guardar un archivo. Paint te permite abrir y editar imágenes.',
      'Edge lets you browse a page and save a file. Paint lets you open and edit images.',
      'Edge permet de consulter une page et d’enregistrer un fichier. Paint sert à ouvrir et modifier des images.',
      'Amb l’Edge pots consultar una pàgina i desar un fitxer. El Paint permet obrir i editar imatges.',
      'Edge でページを閲覧しファイルを保存できます。ペイントで画像を開き編集できます。',
      'Edgewan web pankata rikuyta, kiputa wakaychiytapash ushanki. Paintwan shuyukunata paskayta, allichiytapash ushanki.')],
    mac:['Finder · Safari','www.apple.com/safari/',
     L('Puedes descargar un documento en Safari y encontrarlo después en el Finder.',
      'You can download a document in Safari and find it later in the Finder.',
      'Vous pouvez télécharger un document dans Safari et le retrouver dans le Finder.',
      'Pots baixar un document amb el Safari i trobar-lo després al Finder.',
      'Safari でダウンロードした書類は Finder で探せます。','Safariwan kiputa urayachiyta ushanki. Chay kipaka Finderpi chay kiputa maskayta ushanki.')],
    android:['Chrome · Gmail','www.google.com/chrome/',
     L('Chrome y Gmail son ejemplos de aplicaciones que puedes instalar. Las aplicaciones incluidas varían según el fabricante.',
      'Chrome and Gmail are examples of apps you can install. Preinstalled apps vary by manufacturer.',
      'Chrome et Gmail sont des exemples d’applications à installer. Les applications préinstallées varient selon le fabricant.',
      'Chrome i Gmail són exemples d’aplicacions que pots instal·lar. Les aplicacions incloses varien segons el fabricant.',
      'Chrome や Gmail はインストールできるアプリの例です。初めから入っているアプリはメーカーによって異なります。',
      'Chrome, Gmail nishkakunata churayta ushanki. Karuyarita rurakman shinami kallarimanta churashka programakuna chikanyarin.')],
    ios:['Safari · Mail','support.apple.com/guide/iphone/open-apps-iphca3d8b4e3/ios',
     L('Desde la pantalla de inicio o la biblioteca de apps puedes abrir Safari para navegar o Mail para leer tu correo.',
      'From the Home Screen or App Library, open Safari to browse or Mail to read email.',
      'Depuis l’écran d’accueil ou la bibliothèque d’apps, ouvrez Safari pour naviguer ou Mail pour lire vos messages.',
      'Des de la pantalla d’inici o la biblioteca d’apps pots obrir el Safari per navegar o el Mail per llegir el correu.',
      'ホーム画面やアプリライブラリから Safari を開いてウェブを閲覧したり、メールを開いて受信したメールを読んだりできます。',
      'Kallari pantallamanta uta programakunapa wakaychinamanta Safari nishkata paskashpa web pankakunata rikuyta ushanki. Mail nishkata paskashpaka kachashka killkakunata killkakatiyta ushanki.')]
   }
  };
 }

 const number=id=>'0'+(ids.indexOf(id)+1);
 function restore(id='kernel'){
  if(!ids.includes(id))return false;
  selected=id;
  return true;
 }
 function route(){return '#'+studio.os+'-anatomy'+(selected==='kernel'?'':'/'+selected)}
 function detail(row){
  const [example,url,info]=row[studio.os];
  const compare=L('Esta capa en otros sistemas','This layer on other systems','Cette couche sur les autres systèmes','Aquesta capa en altres sistemes','ほかのシステムの同じ層','Shuktak llikakunapi kay pata');
  const badge=L('Capa','Layer','Couche','Capa','層','Pata');
  return `<article aria-live="polite" aria-atomic="true">
   <div class="layer-id">${I(row.icon,19)} ${badge} ${number(selected)} <span>/ 06</span> <b>${logo(studio.os,20)} ${studio.selectedName()}</b></div>
   <h2>${row.title}</h2>
   <p>${row.role}</p>
   <div class="layer-example"><strong>${example}</strong><p>${info}</p>
    ${link(url,T('Documentación','Documentation'))}
   </div></article>
   <h3>${compare}</h3><div class="layer-other">
    ${systems.filter(os=>os!==studio.os).map(os=>`<button type="button" data-a="anatomyOS:${os}">
     ${logo(os,20)}<span>${os==='linux'?'Linux':releaseSystems[os].name}</span><strong>${row[os][0]}</strong>${I('chevron-right',15)}</button>`).join('')}
   </div>`;
 }
 function render(){
  const os=studio.os, label=studio.selectedName();
  const title=L(`Anatomía de ${label}`,`Anatomy of ${label}`,(os==='android'||os==='ios'?'Anatomie d’':'Anatomie de ')+label,
   (os==='android'||os==='ios'?'Anatomia d’':'Anatomia de ')+label,`${label} のしくみ`,`${label}pa rakikuna`);
  const caption=L('Selecciona una capa y cambia de sistema para comparar sus componentes.',
   'Select a layer and switch systems to compare their components.',
   'Sélectionnez une couche puis changez de système pour comparer les composants.',
   'Tria una capa i canvia de sistema per comparar-ne els components.',
   '層を選んでシステムを切り替えると、構成要素を比較できます。','Shuk patata akllay. Chay kipaka shuk llikata akllashpa sapan patapi tiyakta chimpapurachiy.');
  const note=L('Las capas agrupan funciones. Un componente puede participar en varias y los ejemplos varían según la versión.',
   'Layers group related functions. Components can span layers, and examples vary by version.',
   'Les couches regroupent des fonctions. Un composant peut intervenir dans plusieurs couches et les exemples varient selon la version.',
   'Les capes agrupen funcions. Un component pot intervenir en diverses capes i els exemples varien segons la versió.',
   '機能別に層を分けた模式図です。複数の層にまたがる要素もあり、構成例はバージョンによって異なります。',
   'Sapan patapi pakta ruraykunata tantachishkanchik. Shuk rakika tawka patakunapi llamkayta ushan. Sapan rikchaypi shuktak rakikunapash tiyayta ushankuna.');
  const rows=descriptions();
  return heading(title,caption,studio.back()+releaseAtlas.launchLink(os))+studio.rail('anatomyOS')+
   `<section class="panel layer-atlas">
    <div class="iso layer-stack" role="group" aria-label="${title}" data-theme="${dark?'dark':'light'}">
     ${ids.slice().reverse().map(id=>`<button type="button" data-layer="${id}" aria-pressed="${selected===id}" aria-controls="layer-detail">
       <span class="layer-model" style="z-index:${ids.indexOf(id)}">${LAYER_ART[id]}</span>
       <span class="layer-caption"><b>${number(id)}</b><span>${rows[id].title}<small>${rows[id][os][0]}</small></span>${I('chevron-right',16)}</span>
      </button>`).join('')}
    </div>
    <div id="layer-detail" data-layer="${selected}">${detail(rows[selected])}</div>
    <p class="layer-note">${I('info',16)}${note}</p>
   </section>`;
 }
 function select(button){
  const id=button.dataset.layer;
  if(id===selected||!restore(id))return;
  $('.layer-stack [aria-pressed=true]').setAttribute('aria-pressed','false');
  button.setAttribute('aria-pressed','true');
  const info=$('#layer-detail');
  info.dataset.layer=id;
  info.innerHTML=detail(descriptions()[id]);
  studio.updateLink();
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('.layer-stack button');
  if(!button)return;
  select(button);
  if(e.detail&&matchMedia('(max-width:870px)').matches){
   const card=$('#layer-detail article');
   const remaining=card.getBoundingClientRect().bottom-innerHeight+12;
   // Reveal the text while keeping the selected drawing in sight.
   if(remaining>0)scrollBy(0,Math.max(0,Math.min(remaining,button.getBoundingClientRect().top-8)));
  }
 });
 document.addEventListener('keydown',e=>{
  const button=e.target.closest('.layer-stack button');
  if(!button||e.altKey||e.ctrlKey||e.metaKey)return;
  const items=$$('.layer-stack button'),i=items.indexOf(button);
  const index={ArrowUp:i-1,ArrowDown:i+1,Home:0,End:items.length-1}[e.key];
  if(index===undefined)return;
  e.preventDefault();
  const target=items[(index+items.length)%items.length];
  target.focus();
  select(target);
 });
 return {render,route,restore};
})();
