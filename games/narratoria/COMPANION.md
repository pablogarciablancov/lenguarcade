# Plumín: mascota y hogar evolutivo de Narratoria

Plumín usa 80 fotogramas WebP independientes de 256×256, limpiados para conservar la silueta principal y ajustados a una línea de apoyo común. Una imagen completa sustituye a la anterior en cada paso; no se desplaza una tira de sprites ni se funden dos poses distintas. Así no aparecen restos de dibujos vecinos ni el efecto de encogerse. Tiene secuencias tranquilas, de aleteo, saludo, pensamiento y celebración. En reposo permanece quieto; solo se mueve al escribir, saludar o completar una acción.

Los accesorios son capas vectoriales ancladas al movimiento de la cabeza y el cuerpo. La capa se dibuja en profundidad, detrás del búho, y su cuello por delante. Gorro, corona, gafas y trajes conservan una escala legible, además del sistema existente de skins y jaulas.

La guía narrativa permanece plegable y Plumín aparece una sola vez, grande y siempre visible en el lateral. Su escena es un escritorio nocturno con luz cálida, ventana, cuaderno y sus propias animaciones; los estudios comprables cambian la paleta del rincón. Al escribir, Plumín trabaja; al parar, levanta la cabeza y piensa, y tras una pausa larga se queda dormido. Las cinco páginas del manuscrito se llenan con las cinco fases de la historia. Cada fase evaluada añade una página al cuaderno de recuerdos y cinco plumillas; las fases ya premiadas no vuelven a pagar al reabrir una historia. Las plumillas mejoran el estudio y compran muebles; los tinteros siguen pagando skins y accesorios. El vínculo crece con las palabras nuevas acumuladas. Estudio, muebles, saldo y vínculo se guardan en el estado de Narratoria.

La progresión toma como punto de partida la idea de acompañar la escritura de [Little Writer Desktop Companion](https://store.steampowered.com/app/4672770/Little_Writer_Desktop_Companion/), adaptada aquí al manuscrito por fases de Narratoria y a una economía propia para el hogar de Plumín.

## Preparación de poses

Para regenerar los fotogramas a partir de las 80 poses fuente, instala Pillow, NumPy y SciPy y ejecuta:

- `python -m pip install pillow numpy scipy`
- `python games/narratoria/prepare-plumin-poses.py`

El proceso conserva el componente conectado más grande de cada dibujo, elimina fragmentos separados, normaliza el tamaño y alinea los pies a la misma base. Escribe un manifiesto con dimensiones, caja visible y hashes. El navegador carga solo los WebP resultantes.

## Validación

- `node games/narratoria/check-companion.mjs` comprueba los 80 WebP, transparencia, tamaño común, manifiesto, movimientos, accesorios, inventario y progresión.
- `node scripts/check-syntax.mjs` valida el JavaScript.
- En Narratoria, prueba reposo, escritura, saludo, celebración y cambio de fase; compra un mueble, amplía la casa, recarga y comprueba que el hogar y el saldo permanecen.
- Todos los cambios pertenecen a `games/narratoria/`.
