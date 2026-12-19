# Continuidad de Linux Atlas

El sitio se publica en GitHub Pages a partir del archivo `index.html` en la raíz de `main`. El HTML integra los datos, las imágenes y las fuentes tipográficas para abrirlo directamente en el navegador sin conexión. [Sitio público](https://andresrubiop.github.io/linux-atlas/)

El atlas ofrece seis idiomas y conserva la genealogía, la cronología, el explorador de núcleos, las comparativas con Windows y macOS, el mapa y las actividades. Incluye 54 fichas detalladas, 402 registros históricos y la ficha del núcleo Linux. La revisión lingüística del kichwa por hablantes sigue pendiente.

## Edición

- Los datos en español e inglés están en `source/src/` y en los módulos JavaScript de `source/idiomas/`. Los registros históricos, la geografía y las imágenes se cargan desde `source/idiomas/data/`.
- `source/idiomas/pairs.json` enumera los textos base de cada grupo. En el archivo `.txt` correspondiente, cada línea tiene las traducciones de la entrada en el mismo orden, con las columnas francés, catalán, japonés y kichwa separadas por `|`. Usa `=` para conservar un texto común y `@` para reutilizar una traducción ya definida. Los párrafos de las fichas históricas se generan a partir de plantillas en `base.js`.
- Si una traducción japonesa añade caracteres, amplía el subconjunto WOFF2 de `source/idiomas/assets/`. Se generó a partir de Noto Sans CJK JP 2.004 regular con FontTools, seleccionando el índice 0 del TTC y el repertorio japonés de los archivos `.txt` y `.js`.
- La pila tipográfica se define como `--atlas-font` en `source/idiomas/base.css`. El navegador usa Consolas cuando está instalada y recurre a Cascadia Mono y a los glifos japoneses integrados en el HTML.

- `source/idiomas/observatory.css` concentra la paleta, los meridianos, los estados de selección y la adaptación móvil. Space Grotesk distingue los títulos y la tipografía del sistema facilita la lectura de párrafos. Se mantienen Consolas y Cascadia Mono para datos y controles. Las pautas de diseño y movimiento proceden de [frontend-design](https://www.skills.sh/anthropics/skills/frontend-design) y [Animate](https://www.skills.sh/pbakaus/impeccable/animate).
- `revealAtlas` en `base.js` anima solo la navegación y las selecciones explícitas durante 170 o 235 ms. Respeta `prefers-reduced-motion`. El globo y la genealogía usan Alt y la rueda para ampliar. La rueda normal desplaza la página excepto si el árbol ocupa la pantalla completa.
- La genealogía de `base.js` reutiliza los contornos del mapa como fondo. La posición de cada logo muestra parentesco. La pestaña Mapa muestra el origen geográfico. Las barras de `v2.js` cuentan los inicios por año para la familia o el linaje seleccionado.

## Experiencias interactivas

La compilación de la fase 4 añade cuatro pares de archivos JS y CSS a partir de `source/idiomas/`.

- `explore` define el menú, los temas, el arranque opcional, el minimapa, el comparador de linajes, la terminal simulada y el gráfico de requisitos de Ubuntu Desktop. La función `L` recibe textos en el orden español, inglés, francés, catalán, japonés y kichwa.
- `globe` convierte las costas de `WORLD` en una proyección ortográfica interactiva sobre canvas. Usa los países de `regions` en `v4.js`. Al añadir un país, revisa la lista de continentes.
- `museum` genera los escritorios y la anatomía. `insights` calcula las estadísticas y clasifica las recomendaciones. Las reglas del asistente se encuentran en `options` y `suggestions`.
- `explore-check.cjs` prueba las interacciones durante la verificación general. Para ampliar el repertorio japonés, usa FontTools y Brotli con la colección regular de Noto Sans CJK antes de compilar.

```sh
uv run --with fonttools --with brotli python source/idiomas/japanese.py /usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc
```

## Desktop Time Machine

Desde **Explorar → Escritorios** se accede a **Ediciones y requisitos**. La vista reúne 429 fichas de 96 sistemas con 367 de escritorio, 23 de servidor y 39 de otras ediciones. Hay 120 referencias de requisitos, entre ellas los mínimos de instalación para imágenes concretas de los [archivos de Ubuntu](https://old-releases.ubuntu.com/releases/). La RAM para instalar y las recomendaciones de uso tienen etiquetas diferentes. **Historia de los escritorios** conserva el museo por décadas y el gráfico de Ubuntu.

El filtro **Con captura** comprueba la edición elegida y está disponible cuando alguna versión del tipo seleccionado tiene imagen. Las 281 capturas se reparten entre 273 registros de 56 sistemas. Todas se abren sin conexión en el visor y en el museo. En ausencia de imagen se puede iniciar una búsqueda específica en Wikimedia Commons. Los créditos y licencias están en [CREDITS.md](CREDITS.md).

- `source/idiomas/editions.js` conserva la selección, traduce la interfaz y genera la vista de cada edición. `editions.css` define el diseño. Las recreaciones de GNOME, KDE y Xfce se reutilizan desde `museum.js`. Las demás ilustraciones incluyen consolas, paneles de administración web, dispositivos móviles y modos de juego.
- `source/idiomas/data/editions.json` contiene el catálogo. `system` referencia un identificador válido del atlas. `release`, `edition` y `type` describen la versión, variante y uso. `kind` distingue una edición del proyecto, una variante oficial, una opción del instalador, una configuración documentada o un modo. `year` es optativo para opciones continuas. `collections` permite consultar variantes de Ubuntu o ramas de openSUSE desde su ficha principal.
- `requirements` asocia cada ficha con cifras y una fuente. `scope` indica si corresponden a la versión, la configuración, la documentación general del proyecto o un dispositivo. `minRam`, `minDisk`, `recRam` y `recDisk` son independientes. Conserva ausentes los datos sin cifra documentada. `deviceRam` representa una especificación de dispositivo como Steam Deck.
- `source/idiomas/data/edition-images.json` conserva las atribuciones y licencias. Guarda las capturas verificadas para una edición en `source/idiomas/assets/editions/` y enlaza su clave en `image`. Para una captura del archivo anterior, usa `gallery:<id>`. El compilador integra las imágenes en el HTML.
- Para ampliar la cobertura, documenta primero las ediciones de sistemas que aún muestran la ficha vacía. Consulta las notas de versión y la guía de instalación. Añade las cifras con su arquitectura y contexto. Conserva las versiones históricas junto a las vigentes.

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

### Cobertura por familia

| Familia | Fichas | Con historial | Registros |
| --- | ---: | ---: | ---: |
| Debian | 185 | 185 | 1.260 |
| Red Hat | 81 | 81 | 435 |
| Slackware | 36 | 36 | 110 |
| SUSE | 13 | 13 | 71 |
| Arch | 26 | 26 | 418 |
| Gentoo | 23 | 23 | 188 |
| Otras ramas | 92 | 91 | 1.189 |
| Núcleo Linux | 1 | 1 | 5.269 |
| Total | 457 | 456 | 8.940 |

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

## Última fase reservada para otra sesión

Por petición del usuario, mantener Linux como eje y dejar para el final la ampliación de Windows, macOS, Android e iOS. Esta sesión conserva la comparativa y las entradas previas. En la siguiente fase, revisar primero los identificadores ya presentes para evitar duplicados y aplicar el mismo visor de versiones, fichas, filtros, fuentes, capturas e idiomas. Diferenciar parentesco, núcleo compartido, compatibilidad e influencia histórica.
