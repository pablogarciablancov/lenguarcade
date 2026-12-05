# Compañeros de escritura de Narratoria

Narratoria ofrece ocho compañeros animados en pixel art: Plumín, Garabato, Nube, Miga, Chispa, Tinta, Brote y Pompón. Los tres primeros están disponibles desde el principio. Los demás se desbloquean con plumillas en la tienda de compañeros. El personaje elegido aparece junto al editor en su sprite original, sobre el fondo del panel. La guía de cartas, misión y objetivos sigue siendo plegable.

Cada fase evaluada concede cinco plumillas y registra un recuerdo, una sola vez por historia y fase. El vínculo crece con las palabras nuevas escritas, y el indicador del manuscrito muestra el progreso de las cinco fases. Se conservan el saldo, los compañeros elegidos y desbloqueados y la progresión de las partidas antiguas. La tienda solo ofrece compañeros y herramientas narrativas; se han retirado la habitación, la decoración, las jaulas y los muebles.

## Sprites pixel art

Los ocho compañeros usan una lámina PNG independiente en `assets/writelings/`. Cada lámina mide 1024×512 px y contiene una cuadrícula de 4×2 fotogramas de 256×256 px. El orden es: reposo, parpadeo, escritura, escritura animada, pensamiento, diálogo, celebración y sueño. `ui.setOwlMotion()` cambia el fotograma y respeta la preferencia de movimiento reducido.

## Validación

- `node games/narratoria/check-companion.mjs`: comprueba los atlas, las poses y la restauración de un guardado con datos del antiguo decorador.
- En la tienda, elige otro compañero y abre una partida. Comprueba el saludo y la animación al escribir, abre la guía y verifica que se muestran las cartas y los objetivos. Tras completar una fase y recargar, comprueba el compañero seleccionado y el saldo.
