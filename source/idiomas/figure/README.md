# Anatomía por capas

Un bastidor de seis módulos extraíbles representa funciones del sistema operativo. Los módulos se ven separados de frente y desde arriba. Se puede seleccionar cada módulo desde su dibujo o su nombre. El módulo elegido se adelanta y se ilumina. Los seis conservan la misma escala y posición al cambiar de plataforma.

La ilustración relaciona las funciones por analogía. La altura no indica un orden de ejecución. Los componentes reales del sistema operativo se identifican en la ficha, fuera del dibujo.

## Despiece previsto, de abajo arriba

1. Placa base con disipador, zócalos de memoria, bancos de RAM y conectores.
2. Procesador con zócalo central, pistas y contactos para representar el núcleo.
3. Tres cartuchos con cierres y etiquetas para las bibliotecas reutilizables.
4. Unidades de servicio en dos bahías con indicadores de actividad.
5. Marco con pantalla, ventanas y barra de tareas para la interfaz gráfica.
6. Teclado de inicio con seis teclas grabadas para las aplicaciones.

Cada módulo incluye una bandeja biselada, tornillos de esquina y una franja luminosa en el canto. Las piezas se comprueban por módulo, en la misma proyección. La posición de cada conjunto completo la controla el CSS.

## Regenerar el dibujo

Con la skill Anatomy instalada, ejecuta `node source/idiomas/figure/build.mjs --audit`. La variable `ANATOMY_HOME` permite elegir la carpeta de la skill. Los seis SVG y el CSS del kit se guardan aquí para que la compilación normal del atlas y el lector funcionen sin la skill. La licencia del kit se incluye en `anatomy-license.txt`.
