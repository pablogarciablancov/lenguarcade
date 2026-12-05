# Plumín: mascota y hogar evolutivo de Narratoria

Narratoria ofrece ocho compañeros originales de trazo a lápiz: Plumín, Garabato, Nube, Miga, Chispa, Tinta, Brote y Pompón. Cada uno tiene una silueta y paleta propia, contorno doble e irregular y pequeñas marcas de boceto. El catálogo permite elegir entre criaturas libres y otras que se desbloquean con plumillas.

Los accesorios existentes siguen funcionando junto a skins, estudios y muebles. La selección de compañero se guarda en la misma ranura persistente; los perfiles previos conservan progreso y reciben tres compañeros iniciales.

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
