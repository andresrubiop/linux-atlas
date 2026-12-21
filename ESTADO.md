# Continuidad de Linux Atlas

El sitio se publica en GitHub Pages a partir del archivo `index.html` en la raíz de `main`. El HTML integra los datos, las imágenes y las fuentes tipográficas para abrirlo directamente en el navegador sin conexión. [Sitio público](https://andresrubiop.github.io/linux-atlas/)

El atlas ofrece seis idiomas y conserva la genealogía, la cronología, el explorador de núcleos, las comparativas con Windows y macOS, el mapa y las actividades. Incluye 54 fichas detalladas, 402 registros históricos y la ficha del núcleo Linux. La [revisión editorial del kichwa](KICHWA.md) se completó el 20 de diciembre de 2026. La validación por hablantes sigue pendiente.

## Portada, genealogías y anatomía

- La entrada principal presenta el papel de Linux en servidores, ordenadores y teléfonos y sitúa Windows, macOS, Android e iOS en su contexto. La introducción se cierra con la X y se recupera desde el título Linux Atlas o el botón de información en Genealogía. El estado se guarda localmente.
- En `source/idiomas/`, `studio.js` coordina la plataforma, la vista y el historial del navegador. Las rutas combinan `linux`, `windows`, `mac`, `android` o `ios` con `2d`, `3d` o `anatomy`. Ejemplos de acceso directo son [Linux 3D](https://andresrubiop.github.io/linux-atlas/#linux-3d), [macOS 2D](https://andresrubiop.github.io/linux-atlas/#mac-2d) y [Anatomía de Android](https://andresrubiop.github.io/linux-atlas/#android-anatomy).
- `projection.js` da volumen a los logotipos y proyecta sus puntos en Canvas con control de profundidad. Algunos registros usan monogramas. Los hologramas son simulaciones interactivas que funcionan sin WebGL ni servicios externos. La entrada breve respeta el movimiento reducido. El giro continuo del árbol se activa manualmente.
- `gene-data.js` construye el árbol de Linux con el núcleo y los 456 registros del catálogo. Las otras vistas reúnen las versiones base documentadas y sus antecedentes. La leyenda distingue sucesión de versiones, parentesco e integración. El alcance de los historiales se detalla en [COBERTURA.md](COBERTURA.md). `gene-scene.js` dibuja y gestiona la cámara. Arrastrar gira, Mayús y arrastrar desplaza, Alt y rueda o un gesto de pinza cambia la escala. La lista permite encontrar nodos que se solapan.
- Por petición del usuario, Anatomía muestra las capas en los cinco sistemas y se retiró el recorrido de la calculadora. `layers.js` y `layers.css` presentan hardware, núcleo, bibliotecas, servicios, interfaz gráfica y aplicaciones. Son grupos funcionales orientativos que se pueden solapar. Cada una de las 30 fichas incluye un ejemplo y una referencia. Los nombres de productos se conservan en los seis idiomas.
- El núcleo aparece seleccionado al entrar. Se puede tocar el dibujo o su etiqueta, usar las flechas verticales, Inicio y Fin y cambiar de sistema sin perder la selección. Las rutas admiten `/hardware`, `/kernel`, `/libraries`, `/services`, `/interface` y `/apps`. Ejemplo de acceso directo a [servicios de Android](https://andresrubiop.github.io/linux-atlas/#android-anatomy/services). Cambiar de capa actualiza el enlace. Cambiar de plataforma añade una entrada al historial.
- [El modelo isométrico](source/idiomas/figure/README.md) contiene seis módulos y 52 sólidos. Para regenerarlo con la skill Anatomy, ejecuta `node source/idiomas/figure/build.mjs --audit`. La compilación normal incorpora los SVG, el CSS y la licencia MIT ya guardados. El HTML funciona sin conexión.
- `npm --prefix source test` incluye `studio-check.cjs`. Comprueba el giro de los emblemas, la cámara, el filtro de familias, las rutas, la vuelta desde una ficha y la comparación de las cinco plataformas. Tras cambiar glifos japoneses, actualiza la fuente antes de compilar. Las nuevas capturas de referencia son [Genealogía 3D](docs/holograma.png) y [Anatomía](docs/anatomia.png).

## Kichwa unificado del Ecuador

- Se revisaron 858 entradas y se modificaron 462 en los archivos de traducción, las llamadas a `L` y `many` y los resúmenes de versión. Se cotejaron términos, cifras, fechas y variables. [KICHWA.md](KICHWA.md) detalla el alcance, las fuentes y los casos para revisar con hablantes.
- El [acceso directo en kichwa](https://andresrubiop.github.io/linux-atlas/?lang=qu-EC) admite las mismas rutas del atlas. `base.js` valida el parámetro `lang` con los seis códigos disponibles. El enlace conserva la preferencia guardada hasta que se elige otro idioma en el menú.
- `releases.js` usa los doce meses del diccionario del Ministerio de Educación para las fechas completas en kichwa. `kichwa-check.cjs` verifica la localización en el HTML compilado y forma parte de las pruebas generales.

## Edición

- Los datos en español e inglés están en `source/src/` y en los módulos JavaScript de `source/idiomas/`. Los registros históricos, la geografía y las imágenes se cargan desde `source/idiomas/data/`.
- `source/idiomas/pairs.json` enumera los textos base de cada grupo. En el archivo `.txt` correspondiente, cada línea tiene las traducciones de la entrada en el mismo orden, con las columnas francés, catalán, japonés y kichwa separadas por `|`. Usa `=` para conservar un texto común y `@` para reutilizar una traducción ya definida. Los párrafos de las fichas históricas se generan a partir de plantillas en `base.js`.
- Si una traducción japonesa añade caracteres, amplía el subconjunto WOFF2 de `source/idiomas/assets/`. Se generó a partir de Noto Sans CJK JP 2.004 regular con FontTools, seleccionando el índice 0 del TTC y el repertorio japonés de los archivos `.txt` y `.js`.
- La pila tipográfica se define como `--atlas-font` en `source/idiomas/base.css`. El navegador usa Consolas cuando está instalada y recurre a Cascadia Mono y a los glifos japoneses integrados en el HTML.

- `source/idiomas/observatory.css` concentra la paleta, los meridianos, los estados de selección y la adaptación móvil. La opción 02, **Holograma**, se aplica desde `hologram.css` al tema oscuro predeterminado con la clave guardada `atlas`. Orbitron distingue los títulos y Oxanium, los controles. Los párrafos usan la tipografía del sistema y los datos conservan Consolas o Cascadia Mono. Las pautas de diseño y movimiento proceden de [frontend-design](https://www.skills.sh/anthropics/skills/frontend-design) y [Animate](https://www.skills.sh/pbakaus/impeccable/animate).
- `revealAtlas` aplica profundidad durante 320 o 380 ms. `startHologram` anima la malla al abrir el mapa y `traceLineage` recorre la rama seleccionada una sola vez. Las animaciones respetan `prefers-reduced-motion`. El globo y la genealogía usan Alt y la rueda para ampliar. La rueda normal desplaza la página excepto si el árbol ocupa la pantalla completa.
- La genealogía de `base.js` reutiliza los contornos del mapa como fondo. La posición de cada logo muestra parentesco. La pestaña Mapa muestra el origen geográfico. Las barras de `v2.js` cuentan los inicios por año para la familia o el linaje seleccionado.

## Experiencias interactivas

La compilación de la fase 4 añade varios pares de archivos JS y CSS a partir de `source/idiomas/`.

- `explore` define el menú, los temas, el arranque opcional, el minimapa, el comparador de linajes, la terminal simulada y el acceso a la evolución de requisitos. La función `L` recibe textos en el orden español, inglés, francés, catalán, japonés y kichwa.
- `globe` convierte las costas de `WORLD` en una proyección ortográfica interactiva sobre canvas. Usa los países de `regions` en `v4.js`. Al añadir un país, revisa la lista de continentes.
- `museum` genera los escritorios históricos. `insights` calcula las estadísticas y clasifica las recomendaciones. Las reglas del asistente se encuentran en `options` y `suggestions`.
- `explore-check.cjs` prueba las interacciones durante la verificación general. Para ampliar el repertorio japonés, usa FontTools y Brotli con la colección regular de Noto Sans CJK antes de compilar.

```sh
uv run --with fonttools --with brotli python source/idiomas/japanese.py /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc
```

## Evolución de requisitos

- [Panel interactivo](https://andresrubiop.github.io/linux-atlas/#requirements) en Explorar, Versiones y Escritorios. La ruta `#requirements/sistema/grupo/Ram/versión/edición` admite también `Disk` o `model`. Los componentes tras el sistema son opcionales. [Cobertura actual por sistema](COBERTURA.md#evolución-de-requisitos).
- `hardware.py` y `hardware_history.py` añaden las cifras y referencias históricas después de integrar las plataformas. `requirements.js` comparte los registros de las fichas, agrupa las configuraciones equivalentes y conserva las fuentes. Hay 40 sistemas con referencias de hardware, 29 con al menos una observación por versión y 23 con varias versiones comparables. El panel cuenta 406 observaciones de 288 versiones. Hay 36 series con dos o más puntos.
- Las flechas recorren las observaciones de la serie seleccionada. Las teclas Inicio y Fin llevan a los extremos desde las barras. Cuando varias ediciones comparten una cifra, un selector abre la ficha exacta. En una ficha sin datos, los accesos a otras configuraciones de la misma versión permiten consultar sus requisitos.
- El 21 de diciembre de 2026 se amplió el historial de once sistemas. En [Slackware](https://andresrubiop.github.io/linux-atlas/#requirements/slack) se conservan por separado las recomendaciones de la instalación completa en x86 y x86-64. Las ramas `f26` a `f44` del [repositorio de Fedora](https://gitlab.com/fedora/docs/fedora-linux-documentation/release-notes) documentan el mínimo recomendado de instalación. A partir de Fedora 30 también publican recomendaciones para Workstation con GNOME. La página `welcome/Hardware_Overview.adoc` pasó a llamarse `hardware_overview.adoc` en Fedora 40. Se mantiene la guía general de Fedora 45 fuera de las barras.
- [CentOS Linux](https://andresrubiop.github.io/linux-atlas/#requirements/centos) separa Anaconda, las imágenes Live y las instalaciones del sistema. Las notas de 7.7, 7.8 y 7.9 citan requisitos de la compilación 1810. No se trasladan a esas versiones. La fecha de [8.1.1911](https://wiki.centos.org/About%282f%29Building_8%282e%29x.html) se toma del lanzamiento final. También se corrigieron [RHEL 7.0](https://access.redhat.com/kb/3078) y [Proxmox VE 6.4](https://www.proxmox.com/en/about/company-details/press-releases/proxmox-virtual-environment-6-4-available).
- Para Leap se usan los manuales de inicio archivados por versión. Para SUSE Linux Enterprise Server, las guías antiguas se descargan como ZIP y contienen el PDF de Deployment Guide. Se unificó `15 SP7` con `15.7`. El gráfico de GNOME deja la RAM vacía donde el manual solo da el espacio de instalación. La cifra de Proxmox VE corresponde al anfitrión y los servicios. Añadir la RAM de las máquinas virtuales al dimensionarlo.
- Oracle Linux y Univention Corporate Server tienen fichas de serie. En Oracle se calcula la RAM de la configuración mínima con dos CPU lógicas a razón de 1,5 GB por CPU. Qubes OS 4.2 y 4.3 enlazan sus manuales específicos. La publicación de Zorin OS 17 compara su RAM mínima con la versión anterior.
- Cada barra corresponde a una versión documentada. El espacio entre versiones es uniforme. Las tarjetas comparan la primera y la última cifra del nivel con más observaciones y dan prioridad al mínimo en caso de empate. La ficha calcula el cambio respecto al dato anterior disponible del mismo nivel. Se distinguen las unidades decimales y binarias. No se interpolan ausencias. Las referencias generales o por dispositivo se muestran aparte.
- Para Debian se consultaron las tablas de la sección 3.4 de las guías amd64 publicadas en los [paquetes de instalación archivados](https://archive.debian.org/debian/pool/main/i/installation-guide/) y las guías en línea de Debian 12 y 13. Los enlaces .deb abren el paquete que contiene `en/ch03s04.html`. El perfil sin escritorio no incluye la carga de servicios adicionales.
- La RAM de arranque de las imágenes ISO tiene una serie independiente. Windows identifica la arquitectura y distingue Server Core. En macOS la cifra de disco depende de la versión desde la que se actualiza. En Android se usa el perfil de teléfono FHD de 64 bits del CDD, apartado 7.6.1, y el almacenamiento corresponde a /data. iOS muestra la generación de iPhone compatible más antigua según [iOS Ref](https://iosref.com/ios).
- `requirements-check.cjs` prueba los enlaces, las fichas de regreso, los filtros, la selección con teclado y la separación de cifras y guías generales. Al ampliar cobertura, documenta los sistemas y versiones pendientes con su fuente y el tipo exacto de equipo. Conserva las lagunas cuando falte evidencia.

## Desktop Time Machine

Desde **Explorar → Escritorios** se accede a **Ediciones y requisitos**. La vista reúne 1.018 fichas de 100 sistemas con 786 de escritorio, 106 de servidor, 73 móviles y 53 de otras ediciones. Hay 512 ediciones con referencias de requisitos. **Historia de los escritorios** conserva las recreaciones históricas por décadas en su propia pestaña.

El filtro **Con captura de escritorio** comprueba la edición elegida. Las 484 capturas locales se reparten entre 351 registros de 54 sistemas. Todas se abren sin conexión. Se revisaron las 566 imágenes integradas anteriormente y se retiraron de la publicación 82, entre ellas las pantallas de teléfonos, la consola de Ubuntu Server y las vistas centradas en aplicaciones. También se revisaron los 73 enlaces externos candidatos de equipos de escritorio y servidor. Se excluyeron 18 y los 20 de iOS. Los créditos y licencias de los archivos se conservan en [CREDITS.md](CREDITS.md).

- `source/idiomas/editions.js` mantiene la ficha de la edición y permite pasar al panel de requisitos. Cuando falta una imagen verificada se omite el espacio de la foto. Las ediciones móviles, de servidor y otras se conservan con sus datos y documentación.
- `source/idiomas/data/editions.json` contiene el catálogo. `system` referencia un identificador válido del atlas. `release`, `edition` y `type` describen la versión, variante y uso. `kind` distingue una edición del proyecto, una variante oficial, una opción del instalador, una configuración documentada o un modo. `year` es optativo para opciones continuas. `collections` permite consultar variantes de Ubuntu o ramas de openSUSE desde su ficha principal.
- `requirements` asocia cada ficha con cifras y una fuente. `scope` indica si corresponden a la versión, la configuración, la documentación general del proyecto o un dispositivo. `minRam`, `minDisk`, `recRam` y `recDisk` son independientes. Conserva ausentes los datos sin cifra documentada. `deviceRam` representa una especificación de dispositivo como Steam Deck.
- Conserva las imágenes y créditos en `assets/editions/` y `data/edition-images.json`. Para publicar una captura hay que comprobar visualmente el escritorio completo, su edición, versión y licencia. Añade a `data/desktop-review.json` una fila con sistema, versión, edición y SHA-256 del archivo local o URL externa sin protocolo. `desktop_review.py` solo publica las filas de escritorio revisadas. Si cambian los bytes o el enlace, la compilación pide una nueva revisión. Los archivos de origen que quedaron fuera del HTML conservan su atribución.
- Para ampliar la cobertura, documenta primero las ediciones de sistemas que aún muestran la ficha vacía. Consulta las notas de versión y la guía de instalación. Añade las cifras con su arquitectura y contexto. Conserva las versiones históricas junto a las vigentes.

### Capturas y fichas del 20 de diciembre de 2026

- El [comparador de capturas](https://andresrubiop.github.io/linux-atlas/#screens) muestra dos imágenes en paralelo o con un divisor móvil. Se abre desde las fichas con foto o en **Explorar → Escritorios → Comparar capturas**. [Vista del comparador](docs/capturas.png)
- El módulo `screens.js` agrupa las capturas locales por sistema y usa los identificadores de imagen en las rutas `#screens/<imagenA>/<imagenB>` y su variante `/wipe`. Mantén esas claves estables y únicas. `studio.js` y `releases.js` reconocen `#release/<sistema>/<versión>/<edición>`. Se puede omitir la edición. `screens-check.cjs` comprueba las claves, el divisor, los enlaces y el retorno a la pareja seleccionada.
- La primera ampliación incorporó 268 imágenes al archivo de origen. El filtro de escritorio se aplica antes de incrustarlas en el HTML. Los créditos originales permanecen disponibles para auditoría.
- Hay 26 enlaces oficiales de Mint y LMDE y 29 de Microsoft y Apple en Wikipedia. Son 55 enlaces externos separados del recuento local. **Cargar en la ficha** solicita la imagen oficial de Linux Mint bajo demanda. El enlace sigue disponible si falla la carga. Las imágenes externas pueden cambiar.
- `data/mint-releases.json` añade las versiones históricas y da prioridad a los anuncios oficiales de lanzamiento frente a las fechas secundarias de soporte en `release-index.json`. Cubre 44 versiones de Mint y seis de LMDE. Los enlaces de componentes documentan el núcleo y la base de paquetes de 17 versiones de Mint. `update_release_archive.py` filtra en OS.Watch las ediciones de Debian que se confundían con las primeras de Mint. Mantén separados [Mint 6 Felicia](https://blog.linuxmint.com/?p=492) y [LMDE 6 Faye](https://blog.linuxmint.com/?p=4570), así como [Mint 7 Gloria](https://blog.linuxmint.com/?p=847) y [LMDE 7 Gigi](https://blog.linuxmint.com/?p=4924). Consulta [las ediciones de Linux Mint](https://www.linuxmint.com/download_all.php) para ampliar el catálogo. Faltan capturas para las tres primeras versiones de Mint y para varios entornos de otras versiones.

## Visor de versiones

Desde **Explorar → Versiones**, **Cronología**, la ficha de cada sistema o Desktop Time Machine se abre el visor. Se puede buscar por versión, año, nombre en clave o entorno. Los filtros se combinan. **Sin clasificar** incluye entradas cuya fuente no documenta el tipo.

- `source/idiomas/releases.js` muestra la ficha al elegir una versión. En móvil desplaza el foco a esa ficha y ofrece volver a la lista. Desktop Time Machine abre la ficha con la misma versión y edición. Las capturas y requisitos se reutilizan únicamente cuando coinciden ambos datos.
- `data/release-notes.json` contiene resúmenes y correcciones de fecha con fuente por versión. Cada resumen usa el orden español, inglés, francés, catalán, japonés y kichwa. `data/release-facts.json` conserva datos técnicos comprobados en tablas de documentación de RHEL, Rocky, AlmaLinux, Android y Kali. `release_facts.py` los extrae durante la actualización del índice. Los datos generales de la distribución se consultan desde su ficha independiente.
- `data/release-updates.json` conserva la fecha y el anuncio de 27 actualizaciones puntuales de Debian y 23 de Ubuntu. Debian muestra los recuentos de sus tablas por categoría. Ubuntu muestra incidencias distintas por sección cuando publica tablas estructuradas en sus notas oficiales. La instantánea contiene recuentos para 11 actualizaciones de Ubuntu. La ficha vincula los datos a las fuentes de la versión exacta.
- `data/release-index.json` es una instantánea verificable para el HTML sin conexión. Cada entrada registra su sistema, versión, fuente y, cuando se conocen, fecha, nombre en clave y tipos. Las series de soporte y las imágenes fechadas se distinguen de los lanzamientos. La fecha de modificación de un directorio no se toma como fecha de lanzamiento.
- `source/idiomas/update_releases.py` consulta archivos de ISO y tablas de publicación. `release_sources.py` incluye los extractores de documentación específicos de cada proyecto. Los índices complementarios se identifican como tales. La instantánea del 16 de diciembre de 2026 integra 1.472 registros de versiones, series o imágenes de 38 sistemas y 5.269 del núcleo Linux. Las fichas del museo amplían esa cobertura. Para proyectos sin versiones documentadas se muestra la ficha del sistema y las referencias disponibles.
- `data/release-archive.json` incorpora 2.456 registros de 438 sistemas y metadatos de proyecto de 220 fichas. `update_release_archive.py` consulta archivos de proyectos, ArchiveOS, OS.Watch, ibiblio y referencias históricas. Conserva las fechas de las imágenes por separado de las de publicación. Los nombres de archivo permiten registrar escritorios y arquitecturas cuando están identificados. Las arquitecturas y escritorios de un proyecto tienen su propio apartado cuando la fuente describe el proyecto en general. El índice oficial de Arch Linux documenta el núcleo de sus imágenes.
- Al 19 de diciembre de 2026, el archivo complementario suma 131 registros de 79 proyectos que antes carecían de historial. Se conservaron las fechas solo cuando había evidencia. Tiny SliTaz describe una configuración de su [constructor oficial](https://tiny.slitaz.org/) para 386SX con Linux 2.6.20 y 4 MB. La marca `configuration` separa ese ejemplo de los lanzamientos numerados.
- Para actualizar la instantánea desde la raíz del repositorio, ejecuta el siguiente comando. El directorio de caché es opcional. Usa uno nuevo para volver a consultar todos los índices. Después recompila el HTML y ejecuta las pruebas.

```sh
uv run --with requests --with beautifulsoup4 python source/idiomas/update_releases.py
uv run --with requests --with beautifulsoup4 python source/idiomas/update_point_releases.py
uv run --with requests --with beautifulsoup4 python source/idiomas/update_release_archive.py
npm --prefix source run build
npm --prefix source test
```

### Windows, macOS, Android e iOS

- `ecosystems.js` incorpora Microsoft y Apple a los dos visores mediante `releaseSystems`. La genealogía y el catálogo principal siguen usando `S` con los 456 proyectos y el núcleo. Android conserva su identificador. La ficha de Windows explica WSL 2 y las de Apple enlazan las raíces BSD y Mach de XNU.
- `platform_data.py` une `data/platforms.json` y `data/platform-updates.json` al índice durante la compilación. Normaliza los alias de Android 8.0, 8.1 y 12L y conserva la edición AOSP 15. Cada actualización apunta a una versión de origen y permite volver a ella. Su ficha conserva su propia fuente. El nivel de parche de Android no implica fecha de publicación.
- Windows incluye 90 entradas de escritorio, servidor y móviles más 2.052 compilaciones. macOS reúne 23 versiones mayores y 201 actualizaciones. iOS reúne 20 versiones mayores y 255 actualizaciones. Android suma 37 versiones de referencia y 813 compilaciones. Las búsquedas priorizan la coincidencia exacta.
- Se conservan las fichas móviles sin imágenes. En Windows y macOS hay enlaces a capturas completas de escritorio. Las referencias de equipo pueden depender de la edición, del producto o del modelo.
- Para refrescar los historiales ejecuta `uv run --with requests --with beautifulsoup4 python source/idiomas/update_platforms.py`. Revisa las versiones de origen, fechas y fuentes antes de recompilar. Microsoft publica historiales de compilaciones compartidas. Algunas fechas de KB preceden a la disponibilidad general del producto.
- Queda trabajo para ampliar datos históricos de los cuatro sistemas, incluidas las ediciones, requisitos por modelo y capturas con licencia reutilizable. Las fichas de Apple cubren la línea de Mac OS X en adelante y la de iPhone OS en adelante.

### Cobertura por familia

| Familia | Fichas | Con historial | Registros |
| --- | ---: | ---: | ---: |
| Debian | 185 | 185 | 1.298 |
| Red Hat | 81 | 81 | 437 |
| Slackware | 36 | 36 | 110 |
| SUSE | 13 | 13 | 72 |
| Arch | 26 | 26 | 433 |
| Gentoo | 23 | 23 | 188 |
| Otras ramas | 92 | 91 | 2.000 |
| Microsoft | 1 | 1 | 2.142 |
| Apple | 2 | 2 | 499 |
| Núcleo Linux | 1 | 1 | 5.269 |
| Total | 460 | 459 | 12.448 |

El [informe por sistema](COBERTURA.md) se regenera con `node source/idiomas/coverage.cjs` después de compilar. Los registros incluyen 5.269 del núcleo y una configuración de Tiny SliTaz. La cobertura de versiones históricas, parches, capturas, requisitos y notas técnicas sigue siendo parcial. Priorizar ediciones con fuentes oficiales, conservar la atribución y evitar heredar capturas o requisitos de otra edición. Sigue pendiente una revisión lingüística del kichwa por hablantes.

## Compilación y prueba

Con Python 3, Node.js con npm y Chrome instalados, ejecuta estos comandos desde la raíz del repositorio.

```sh
npm --prefix source ci
npm --prefix source run build
npm --prefix source test
```

La prueba automatizada abre el HTML sin conexión, cambia entre los seis idiomas, revisa las vistas en siete anchos, recorre las fichas de ediciones, comprueba la selección y las capturas del visor de versiones y exporta una ficha japonesa en SVG y PNG. Para verificar la publicación, espera a que termine el flujo de GitHub Pages y abre el atlas o ejecuta la misma prueba contra la URL.

```sh
node source/idiomas/verify.cjs https://andresrubiop.github.io/linux-atlas/
```
