# Kichwa unificado del Ecuador en Linux Atlas

[Leer la portada en kichwa](https://andresrubiop.github.io/linux-atlas/?lang=qu-EC) · [Explorar las capas](https://andresrubiop.github.io/linux-atlas/?lang=qu-EC#linux-anatomy/interface) · [Consultar una versión](https://andresrubiop.github.io/linux-atlas/?lang=qu-EC#release/ubuntu/24.04)

El 20 de diciembre de 2026 se hizo una revisión asistida por IA de la ortografía, la terminología y el sentido de las traducciones respecto de los textos de referencia. **Queda pendiente la validación por hablantes de kichwa ecuatoriano.** Las equivalencias informáticas son decisiones editoriales del atlas y pueden mejorarse.

## Alcance

La comparación se hizo con la versión [0144c3c](https://github.com/andresrubiop/linux-atlas/tree/0144c3c70c50d350a923b121257ba3730a840245). Se cuenta cada lugar que contiene una traducción, incluso cuando un mismo texto se usa en varias vistas.

| Fuente en `source/idiomas/` | Entradas revisadas | Con cambios |
| --- | ---: | ---: |
| Cuarta columna de los archivos de traducciones de `pairs.json` | 536 | 273 |
| Último argumento de `L` y `many` en JavaScript | 306 | 173 |
| Sexto elemento de `summary` en `data/release-notes.json` | 16 | 16 |
| **Total** | **858** | **462** |

Los marcadores de texto compartido y de reutilización quedan fuera del recuento. Las 858 entradas incluyen etiquetas, párrafos y plantillas para datos variables. Una plantilla puede dar lugar a centenares de fichas. Se conservan nombres de productos y ediciones, comandos, cifras, créditos, identificadores y texto de las capturas originales.

## Vocabulario y contexto

El [diccionario del Ministerio de Educación](https://www.educacion.gob.ec/wp-content/uploads/downloads/2013/03/RK_diccionario_kichwa_castellano.pdf) y su [gramática pedagógica](https://educacion.gob.ec/wp-content/uploads/downloads/2013/03/RK_gramatica_kichwa.pdf) sirven de referencia para el vocabulario general, la escritura y la formación de palabras. También se consultaron las listas de [neologismos de DINEIB](https://www.kichwa.net/mushuk-shimikuna-nuevas-palabras-kichwas/mushuk-kichwa-shimikuna-dineib/) y [ciencias aplicadas en Kichwa.net](https://www.kichwa.net/mushuk-shimikuna-nuevas-palabras-kichwas/ciencias-aplicadas/).

| Concepto | Forma usada | Criterio editorial |
| --- | --- | --- |
| Computadora | antanikichik | Se eligió la forma de la [gramática, página 22 del PDF](https://educacion.gob.ec/wp-content/uploads/downloads/2013/03/RK_gramatica_kichwa.pdf#page=22). También se documenta la variante *antanikik*. |
| Teléfono | karuyari | Se distingue del grupo más amplio de dispositivos móviles, *apana hillay*. |
| Buscar, abrir, cerrar, guardar | maskay, paskay, wichkay, wakaychiy | Se usa el imperativo singular en los controles. |
| Comparar | chimpapurachiy | Se usa en el comparador de sistemas y en el de capturas. |
| Sistema y red | llika, tinkiy llika | Se añade contexto cuando se habla de conexiones de red. |
| Núcleo y capa | shunku, pata | El nombre de Anatomía usa *rakikuna* para las partes del sistema. Cada nivel del dibujo se identifica con *pata*. |
| Escritorio y ventana | pataku, tuku | Se extienden por analogía términos de objetos cotidianos. Se distingue la ventana de la puerta. |
| Versión y edición | rikchay, laya | En Ubuntu 24.04 Desktop, *24.04* identifica la versión y *Desktop* la edición. |
| Archivo y paquete | kipu, kipi | Se diferencian los archivos de datos y los paquetes instalables. Su semejanza merece una prueba de lectura. |
| Biblioteca de software | programa kamu | En la ficha se explica que varios programas pueden reutilizar el código reunido en ella. |

Para fechas completas de versión se sigue la serie de meses del diccionario ministerial. Se usan *kamay, panchiy, pawkar, ayriwa, aymuray, inti, purun, chakmay, kuya, yaku, ayar* y *kapak*. La ficha de Ubuntu 24.04 muestra **25 ayriwa 2024**. Si la fuente solo registra un año, se conserva ese dato.

## Comprobaciones

- La revisión cotejó la numeración, las fechas, las variables de las plantillas y los nombres técnicos. En la genealogía se corrigieron usos de *sacha* para el árbol del atlas. En la interfaz se distinguieron el tipo de registro y la fecha de publicación.
- `npm --prefix source test` incluye [pruebas específicas de kichwa](source/idiomas/kichwa-check.cjs) para la fecha, los recuentos, la versión y la edición, la comparación de capas, los enlaces directos y el cambio de idioma.
- El parámetro `?lang=qu-EC` abre una vista en kichwa sin sobrescribir la preferencia guardada. Seleccionar explícitamente otro idioma en el menú sí guarda la elección.

## Para la revisión con hablantes

1. En [Ubuntu 24.04](https://andresrubiop.github.io/linux-atlas/?lang=qu-EC#release/ubuntu/24.04), pedir que se identifiquen la versión, la edición y el almacenamiento mínimo. Anotar si *rikchay* y *laya* se distinguen sin traducción adicional.
2. En [Anatomía](https://andresrubiop.github.io/linux-atlas/?lang=qu-EC#linux-anatomy/libraries), pedir que se explique qué se reutiliza en una biblioteca. Comprobar si *programa kamu* se entiende como código y si *pata* identifica una capa.
3. En **Yachakuy → Shimiyuk kamu**, buscar *kipi*. Contrastar el significado de *kipi* con el de *kipu* en la ficha sobre lectura de archivos. Revisar también si *pataku* se entiende como el escritorio gráfico.
4. Registrar la pantalla, la frase completa, la alternativa sugerida, su contexto de uso y, cuando proceda, la variante regional. Conservar las distintas propuestas hasta confirmar cuál funciona mejor en esta interfaz.
