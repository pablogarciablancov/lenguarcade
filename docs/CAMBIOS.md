## 2026-11-12 · Acceso exclusivo mediante Google de Fomento

- Se elimina el formulario antiguo de correo/PIN de la pantalla de alumno, incluso durante la carga. Queda únicamente la cuenta institucional Google: `@alumno.fomento.edu` para alumnos y `@fomento.edu` para profesores.
- Se retiran las rutas de login por PIN y clave docente en Apps Script y Supabase; las Edge Functions heredadas responden HTTP 410, y el cambio de PIN queda bloqueado. Las sesiones Google pueden conservarse y refrescarse.
- Se conserva el código efímero de 6 cifras **para conectar jugadores**, que no es una credencial de acceso.
- No se modifican perfiles, XP, partidas, talleres, RLS ni tablas. Las migraciones antiguas de hashes PIN quedan únicamente como legado, sin acceso desde las rutas operativas.
- Para actualizar el acceso publicado en Apps Script será necesario desplegar el nuevo HTML y los `.gs` del repositorio, manteniendo el ID de despliegue existente. Las Edge Functions se publican por separado.

## 2026-11-12 · Limitar las consultas simultáneas del panel del alumno

- La carga del panel lanzaba 12 consultas a la vez por alumno, una ráfaga de hasta 360 consultas con 30 alumnos. Los errores 546 persistían en `student-dashboard` incluso tras eliminar la segunda validación de GoTrue.
- Se limitan las consultas iniciales a lotes de dos por alumno; todas mantienen el orden de resultados, los campos, las reglas de XP, logros, sesiones, talleres y guardados. Sin cambio de esquema.
- Se incorpora simulación determinista de 30 alumnos y 12 lecturas con concurrencia máxima de 60 operaciones.
- La validación en producción con 30 alumnos reales sigue pendiente.

## 2026-11-12 · Accesos simultáneos a LenguArcade

- Diagnóstico en Supabase: `student-dashboard` y `google-student-login` devolvían 546/504 durante el acceso simultáneo de una clase; se observaron tiempos de espera en `/auth/v1/user` y consultas SQL, aunque el proyecto seguía activo.
- Las funciones de acceso Google/PIN, el panel del alumno y el guardado usan la identidad del JWT que **ya valida el gateway** (`verify_jwt=true`) y mantienen la comprobación de sesión de aplicación, perfil activo y permisos. Se elimina la segunda llamada a GoTrue por cada operación.
- Se conservan XP, logros, guardados, flota, talleres y funcionalidades docentes. Sin migraciones ni modificación de datos.
- Despliegue: funciones `google-student-login`, `pin-login`, `student-dashboard` y `save-progress` con su dependencia común. No requiere publicar Apps Script.
- La prueba de 30 accesos reales concurrentes queda pendiente de ejecución con alumnos autorizados; una ejecución local no equivale a tráfico de producción.

## 29/10/2026 · Recuperación de la arena de Tinta y Acero

- Conexión, creación y entrada con información inmediata; reintento al fallar la carga de contexto.
- Salir y editar palabras siguen disponibles durante consultas de sala. Las respuestas de sesiones cerradas se descartan y las salas terminadas dejan de consultar.
- Validación de respuestas y aclaración de que hacen falta dos perfiles distintos de la misma clase. La interfaz informa si se intenta ocupar ambas plazas con el mismo perfil.

## 2026-10-29 · Tinta y Acero (integración preparada)

- Alta canónica como juego oficial en pruebas, portada propia con título y mapas de portadas generados para alumno/profesor y talleres.
- Versión actual de aventura, sprites, guardado por perfil, turnos y defensa corregidos; XP servidor por combates y expediciones, sin XP por palabra.
- Cooperativo y duelo adaptados a sesiones, clases y controles docentes mediante `tinta-online`; se conserva la tabla de salas existente y la separación de otros juegos.
- Publicación pendiente de autorización. Detalles: `docs/game-notes/tinta_y_acero/INTEGRACION.md`.

## 2026-10-28 · Colores de finales y voto del profesor

Los finales buenos/perfectos se muestran en verde, los malos/derrotas en rojo y los agridulces/misteriosos/secretos en amarillo, tanto al finalizar como en la colección. Los no descubiertos no revelan su tipo.

El profesor puede valorar con los mismos cinco criterios después de llegar a un final, y modificar su voto sin duplicarlo. Su nombre y condición de profesor aparecen en participación; el voto cuenta una vez en la media. La autoría y el acceso por clase siguen protegidos. Jugar como profesor sigue sin otorgar XP de lectura.

## 2026-10-28 · Finales de Rayuela y XP de lectura

La galería registra cada final descubierto por alumno e historia. Los finales normales dan 20 XP al perfil de LenguArcade y los perfectos dan 80 XP en total. La repetición no vuelve a premiarse; autores y profesores pueden jugar sin obtener XP de lectura. El recorrido se valida en el servidor y un registro único junto a su evento de XP se guarda en una transacción. La escritura conserva sus premios y guardados. Las bonificaciones de lectura no se cuentan como aciertos, ataques al jefe ni XP de talleres.

Los finales muestran título y tipo (perfecto, bueno, agridulce, malo o misterioso); la colección se recupera entre sesiones. Revisión editorial de 476 finales en 25 historias, conservando textos y conexiones. Se identificaron 24 finales óptimos, 23 accesibles: en Pol y los Pirineos falta completar el camino al final feliz; Tu isla privada no contiene un final bueno escrito. No se inventan desenlaces ni enlaces.

## 2026-10-27 · Galería de Rayuela en profe-jugador

Al abrir Rayuela desde el perfil de respaldo de profesor, el panel intenta reconectar con la sesión de profesor de Supabase antes de lanzar el juego. Evita entrar silenciosamente en una biblioteca sin galería. Si la conexión falla, muestra el error y permite reintentar; los demás juegos y el acceso de alumnos mantienen su flujo.

## 2026-10-24 · Equilibrio de XP, práctica y Devorapalabras

- Nuevas recompensas de plataforma: Maniacgrafía 3 XP/palabra; Battlegrafía 12 XP/frase y 25/monstruo; Forja 12/18/24 por palabra según longitud (hasta 4, 5–6, 7+ letras). Los totales y los premios históricos permanecen intactos.
- Calibración inicial con sesiones de 5–40 minutos del 22–23/10: medianas anteriores 49,7/18,1/11,0 XP/min (Maniacgrafía/Battlegrafía/Forja). No es una promesa de igual rendimiento: revisar tras nuevas sesiones.
- Forja reconoce correctamente la primera palabra al cambiar de partida. Los XP válidos de lotes largos pasan al mecanismo de pendientes, sin recortarlos por el antiguo tope del snapshot.
- Talleres XP: segunda vía de práctica basada únicamente en nuevos eventos autoritativos (policyVersion 2). Para 400 XP: 300 puntos de práctica (100 palabras Maniacgrafía o 25 frases Battlegrafía o 25 palabras Forja; combinables), 10 min de intervalos entre aciertos separados como máximo 90 s y precisión >=70 %. Los umbrales escalan con el objetivo; actividad entre 5 y 20 min. No se paga por tiempo. Forja Fácil conserva su victoria específica.
- Mismo cálculo en alumno, profesor y emisor de Flotas, con la misma clave de premio. Resultados cerrados antiguos no adquieren una segunda vía retrospectiva.
- Devorapalabras v3: un ataque por acierto; daño 1 en Maniacgrafía, 4 en Battlegrafía y 4/6/8 en Forja. Podios por daño y vida ajustada; versiones 1/2 e instantáneas de resultados preservadas.
- Sin cambios de esquema ni recálculo de XP antiguos. Despliegue coordinado de save-progress, student-dashboard, teacher-dashboard, class-boss y Apps Script.

## 2026-10-22 · Rayuela: lectura, rúbrica y revisión ortográfica

- La galería se abre al entrar con cuenta de LenguArcade. Decisiones narrativas en lugar de botones de dirección; conversor de hojas con soporte de flechas antes y después del texto y ramas pendientes sin finales inventados.
- El alumno conectado puntúa diversión, opciones, originalidad, historia y final de 1 a 10. Identidad fijada por sesión, sin selector de votante ni votos propios. Los votos antiguos conservan su escala y se normalizan para consultar resultados.
- Ortografía separada de la votación: revisión con evidencia por escena y nota `máx(0, 10 − 0,2 × faltas)`. Los lectores no pueden modificar esta nota; el profesor puede consultar las correcciones.
- Preparado el lote de las dos carpetas de clase: 13 historias C y 10 D; siete documentos vacíos excluidos. Autoría contrastada con revisiones y cuentas de la clase; se conservan parejas previamente asignadas. Textos y datos de alumnos permanecen en el almacenamiento privado de clase, fuera del repositorio público.
- Corregida la prueba de galería para los saltos de línea CRLF de Windows.

## 2026-10-22 — Apariciones sorpresa

- Sin cuenta atrás ni aviso previo durante los descansos, tanto en alumno como en proyección. El reloj solo aparece durante el combate. Se conservan calendario interno, premios y Flotas.
- Validación: comprobar el descanso sin tiempos ni alertas y el combate con su reloj; pruebas de interfaz y sintaxis correctas.

## 2026-10-22 · Rayuela: galería y valoración entre compañeros

- Galería por clase separada de «Mis historias», con modo jugador sin edición ni cambios en el guardado o XP del lector.
- El profesor abre «Galería de Rayuela» en Juegos, importa un JSON de proyecto o biblioteca (hasta 30 historias / 2 MB), asigna uno o varios autores y publica o retira historias. Reimportar el mismo proyecto en la misma clase conserva la instantánea, los autores y los votos.
- Tras llegar a un final, el lector valora creatividad, historia/coherencia y decisiones/consecuencias de 1 a 5. Puede corregir su valoración; la clave única por historia y alumno impide duplicar votos.
- Autoría oculta en las tarjetas del alumno, voto propio bloqueado en servidor, resultados individuales y medias solo para el profesor. Se exige asignar autores antes de publicar.
- Tres tablas con RLS y sin acceso directo de anon/authenticated; la función `rayuela-gallery` comprueba sesión, organización, pertenencia a clase y acceso al juego. El recorrido completo se valida antes de habilitar el voto.
- Publicación coordinada pendiente: aplicar la migración propia, desplegar la función y actualizar el Apps Script estable tras fusionar y publicar Pages. No se modifican datos de producción durante la implementación.

## 2026-10-22 — Apariciones del Devorapalabras, podios y XP extra

- Los nuevos eventos permiten sesiones de 10–60 minutos, 2–6 apariciones, combates de 30–180 s (se ajustan si es necesario para dejar descansos) y un combate final del doble de duración y mayor resistencia. El ajuste inicial de 25 minutos incluye apariciones en 3:00, 9:00, 15:00 y 21:00. El reloj sigue avanzando al pausar ataques y el evento caduca a medianoche en Madrid.
- Cada aparición solo acepta progresos confirmados de los tres juegos durante su ventana y con el enfriamiento de 30 s por alumno. Los combos se atribuyen al alumno que los activa. Se deja de contar daño al derrotarlo; los empates se resuelven por primera aportación y después por identificador estable.
- Podios individuales por victoria (150/100/75 XP y 25 XP para el resto que causó daño), y podio final por daño acumulado (300/200/150 XP si cae el jefe final). Premios configurables, aportación y puesto propios, botón para volver a ver el podio y cierre automático del podio intermedio a los 12 s.
- Cada resultado se congela y concede sus recompensas en una transacción con bloqueo por evento e identificadores únicos. Recargas, sondeos simultáneos y reintentos no vuelven a conceder XP. No se permite fabricar recompensas desde save-progress.
- La XP extra se suma a los totales/niveles y ranking general, separada de los juegos y de los ajustes del profesor. No causa ataques, no cuenta como sesión y no completa misiones ni objetivos de Flotas.
- El taller cooperativo nuevo se prepara con objetivo de 400 XP (editable); un taller puntuable ya abierto conserva su propio objetivo. Se reutilizan agrupación y claves de concesión de Flotas: una puntuación por alumno/taller, sin una misión por aparición.
- Los eventos históricos mantienen sus reglas originales. Aplicar únicamente a una nueva edición del taller para comenzar un evento nuevo.
- Validado: npm run check; simulación con 25 alumnos y varias configuraciones; transacción SQL en PostgreSQL embebido (repetición, concurrencia, reversión y permisos); panel, proyección y podio alumno a 1366×768, 1440×900 y 1920×1080.
- Publicación pendiente: tras fusionar, aplicar migración class_boss_encounters, desplegar juntas class-boss, save-progress, student-dashboard, teacher-dashboard y teacher-student-detail con sus dependencias, y publicar el Apps Script estable. Verificar en /exec con cuentas de prueba antes del siguiente taller. No se ha modificado la base de datos de producción.

## 2026-10-18 — Resistencia y tamaño del Devorapalabras

- Las nuevas batallas tienen mínimo 1.000 puntos de vida y 40 por alumno (28 alumnos: 1.120; 30: 1.200), con el máximo existente de 5.000. Evita el anterior jefe de 8 puntos al probar con una cuenta.
- Conserva un daño por progreso confirmado, enfriamiento de 30 segundos por alumno, combos, reloj de 25 minutos y las batallas históricas. Una batalla terminada no cambia su vida; abrir Nueva edición para aplicar el ajuste.
- Dragón más grande en la proyección: cabecera compacta, más altura para la escena y zoom de la imagen individual completa sobre sus márgenes transparentes. Mantiene los 48 sprites separados.
- Desplegar class-boss tras fusionar; después publicar Apps Script para el nuevo tamaño. No requiere migraciones ni ajustes de datos.

## 2026-10-18 — Fotogramas aislados del Devorapalabras

- Corrige fragmentos del dragón vecino: se sustituyen los recortes por celdas por 48 archivos independientes, extraídos de los contornos completos y con margen transparente.
- Cada imagen es de 512×512, con los pies alineados; el portal dibuja el archivo completo, sin rectángulos de origen ni posibilidad de tomar la celda contigua.
- Conserva los 12 fotogramas por fase, umbrales de vida, impactos, finales y lógica del evento. Precarga con cuatro peticiones simultáneas como máximo.

## 2026-10-18 — Devorapalabras pixel art animado

- Sustituye el SVG por cuatro atlas originales de 12 fotogramas, ligados a los umbrales de vida del 70 %, 35 % y 10 %. Respiración, alas, cabeza, cola y parpadeo se reproducen en canvas sin suavizar los píxeles.
- Conserva golpes, combos, victoria y derrota, y toda la lógica del evento. Alinea cada fotograma por su apoyo inferior y centro visible.
- Carga los recursos de `lenguarcade-assets/assets/events/devorapalabras/`, con alternativa jsDelivr y versión de recursos fijada al commit verificado para evitar cachés antiguas. Solo carga al abrir la proyección; detiene el dibujo al cerrar u ocultar la pestaña y respeta movimiento reducido.
- Publicar primero los cuatro atlas en el repositorio de recursos, después publicar el HTML actualizado de Apps Script. No requiere cambios en Supabase.

## 2026-10-15 — Continuidad e historial de talleres

- Reabrir y continuar reúne las aperturas del mismo taller y conserva sus ganadores. Nueva edición crea un reto independiente. Los intervalos cerrados no cuentan.
- Eliminar del historial oculta el taller sin borrar partidas ni descontar premios concedidos. No se reconstruye automáticamente el historial eliminado.
- Cerrado indica disponibilidad, no éxito; el objetivo pertenece al taller. Las misiones independientes se presentan como Retos extra.
- Los premios conservan el identificador de la apertura original para evitar duplicados. Nueva columna workshop_key, sin cambiar los identificadores existentes.
- Publicar los HTML en Apps Script para disponer de los botones nuevos.

## 2026-10-12 — Talleres preconfigurados sin numeración

- Solo título y datos útiles; pendientes antes de realizados según la clase. Conserva títulos almacenados, route_01…route_08, planId y todo el historial; no migra ni reescribe registros.

## 2026-10-12 — Misiones desde Hoy en clase

- Panel de misión activa con selector, juego, objetivo y recuentos sin empezar/en progreso/completados. Conserva la selección en refrescos.
- Ver pendientes abre Misiones enfocada en el objetivo seleccionado y con filtro aplicado. Ver todas las misiones recupera la vista completa. Respeta el ámbito actual y excluye borradores/fechas fuera de vigencia.

## 2026-10-12 — Seguimiento individual de misiones del profesor

- El seguimiento muestra todos los alumnos elegibles con Sin empezar / En progreso / Completada, progreso y última actividad en LenguArcade.
- Ordena primero los pendientes sin empezar y después por avance; botón Ver pendientes / Mostrar todos que conserva su estado al refrescar. No añade consultas ni modifica datos.

## 2026-10-12 — Resumen al volver del juego

- Aviso no modal durante 15 segundos al volver al panel, con XP confirmada, misiones completadas y nivel alcanzado en la sesión.
- Reutiliza el refresco de salida para recoger objetivos finales; no cuenta recompensas antiguas ni misiones duplicadas. Indica progreso pendiente si falló el guardado.

## 2026-10-12 — Misión visible mientras se juega

- Cabecera común con título y progreso confirmado de la misión vinculada al juego. Selección priorizada por pendientes/plazo/destacado/prioridad; botón para recorrer las demás.
- Conserva la selección al refrescar, muestra completada y se oculta cuando no hay misiones. Reutiliza la consulta de celebraciones sin añadir peticiones.

## 2026-10-12 — Celebración de misiones y niveles

- Avisos comunes de subida de nivel y misión completada, confirmados por datos del servidor, en cola durante 4,5 segundos y sin interacción obligatoria.
- No anuncia objetivos anteriores ni repite confirmaciones. Cancela avisos al cerrar el juego.
- Checkpoints consultan el resumen en segundo plano como máximo cada 30 segundos; un fallo en esa consulta no afecta al guardado.

## 2026-10-12 — Giro fluido y reverso sin scroll

- Giro en dos mitades continuas con cambio de cara de canto, también al regresar. Bloquea giros simultáneos y respeta movimiento reducido.
- Reverso sin scroll interno, texto de 13–14 px y valores de 20 px. Ajusta la altura al contenido con ResizeObserver, sin recortar objetivos o estadísticas.

## 2026-10-12 — Reverso de las tarjetas de juegos

- Pulsar la portada o «Tu progreso» muestra un reverso animado con objetivo, XP, partidas, aciertos, precisión, logros y última actividad.
- Añade datos específicos cuando existen en el guardado: expediciones, fases de escritura, monstruos y ronda/puntuación de FORJA. No inventa métricas ausentes.
- El botón de entrada permanece disponible; vuelta mediante «Portada» o Escape, con foco e inert para teclado y movimiento reducido. Respeta los cierres en vivo.

## 2026-10-12 — Guardado y XP en la cabecera común

- La cabecera de los juegos integrados muestra guardando, último guardado confirmado con hora y error con reintento existente.
- XP ganada desde la apertura del juego basada en registros confirmados del alumno; no suma duplicados ni recompensas del contrincante. Reinicia el contador al abrir otro juego.
- No cambia reglas de XP, almacenamiento ni permisos. La XP aumenta al confirmar los guardados que envía cada juego.

## 2026-10-12 — Inicio del alumno orientado a su próxima misión

- «¿Qué toca hacer hoy?» destaca la primera misión pendiente por plazo, destacado y prioridad, con objetivo, descripción, progreso y acceso directo al juego.
- Mantiene los últimos juegos y el resumen personal. Los accesos se actualizan con los permisos en vivo y respetan los bloqueos.
- Estados específicos para misiones generales, ausencia de misiones y objetivos completados. Diseño ajustado a la altura disponible y sin desbordamiento horizontal móvil.

## 2026-10-12 — Botones de acceso del alumno

- Los juegos disponibles muestran «Entrar en [nombre del juego]» tanto en el renderizado inicial como al refrescar el acceso de misiones. Se conservan los textos de bloqueo.

## 2026-10-07 · Modo jugador del profesor en el panel común

- «Modo jugador» abre el panel de alumno existente, con el catálogo habitual y la identidad de profesor verificada por Google/Supabase. Está disponible en la barra lateral y en Alumnos.
- La ruta `?page=jugador-profesor` solicita la entrada del profesor, sin incluir credenciales ni conceder permisos por URL. Evita restaurar una sesión de alumno guardada y verifica el rol devuelto por el servidor.
- «Panel profesor» permite volver desde el modo jugador. Se conservan los accesos anteriores de alumno, profesor y profe-jugador.
- Conjuga y apuesta usa el runner común; el profesor elige una de sus clases al crear la sala o se une al código del alumno. Se retira la ventana específica del duelo del panel profesor.
- El backend publicado mantiene el progreso del alumno y excluye las recompensas online del profesor. No requiere cambios en Supabase.
- Pruebas de rutas, autenticación y dos navegadores con el panel jugador real, catálogo, clase, duelo, recarga y vuelta al profesor. Requiere publicar Apps Script desde el ordenador autenticado.

## 2026-10-07 · Profesor jugador en Conjuga y apuesta

- Panel profesor: «Jugar con un alumno», selector de sus clases y runner específico del duelo online.
- El profesor puede crear una sala o unirse a la de un alumno de su clase. Se admiten alumno–alumno y profesor–alumno; no profesor–profesor.
- El servidor consulta el rol y la asignación de clase reales. Respeta clases activas, organización, sesiones y apertura del juego para el alumno.
- La participación del profesor es de práctica: el cierre guarda únicamente progreso, XP y logros del alumno. No modifica el guardado previo del profesor.
- Comprobaciones de permisos, transacción y panel real con dos navegadores. Estudio de siguientes modos en `docs/COOPERATIVO_ONLINE.md`.
- Publicación: GitHub Pages y Supabase; el panel requiere actualizar el despliegue estable de Apps Script mediante el comando habitual.

## 2026-10-07 — Conjuga y apuesta: duelo online por salas

- Dos perfiles de la misma clase crean/se unen a una sala de ocho caracteres desde dispositivos distintos y confirman «Estoy listo».
- Servidor autoritativo para reto, turno, reloj, apuesta, ayudas, acierto, fichas y final. El cliente solo muestra el estado y envía acciones.
- Guardado transaccional de ambos alumnos, logros y eventos idempotentes. XP de plataforma: seis por acierto verificado, con los límites comunes de recompensas.
- Sondeo de 1,5 segundos con retroceso ante fallos; reconexión al recargar y margen de 90 segundos. Selección inactiva: reto básico automático tras 60 segundos. Salas caducan a las dos horas.
- Puente limitado a `conjuga-online`: credenciales conservadas en el host. Tablas y RPC sin permisos de alumno; soluciones omitidas del estado público hasta resolver el reto.
- Modo local y rediseño de batalla conservados. Sobre de salas reutilizable para posteriores juegos; cooperativo aún no implementado.
- Despliegue coordinado necesario: migración, Edge Function con `verify_jwt=true` y actualización del Apps Script estable. No crear otro despliegue.

## 2026-10-05 · Panel del profesor · Fase 1

- La pantalla inicial pasa a ser «Hoy»: selector de clase, KPIs de clase, taller activo, control rápido de juegos y monitor de actividad reciente.
- El control rápido reutiliza el sistema existente de accesos por clase («solo este», abrir todos, cerrar todos); no crea una capa paralela ni modifica progreso.
- El monitor se refresca automáticamente cada 12 s solo mientras el profesor está en «Hoy» y la pestaña está visible. «Activo ahora» significa actividad registrada en los últimos 5 minutos; no es un rastreo de presencia exacta.
- teacher-dashboard expone último juego/actividad del alumno y los juegos de cada taller publicado para poder presentar el estado de clase sin consultas adicionales desde el navegador.
- Se conservan autenticación, Classroom, misiones, gestión de alumnado, Talleres, guardado, catálogo y juegos existentes.

## 2026-10-05 · FORJA: diccionario y catálogo

- Banco propio `games/forja/dictionary-es-extra.txt` (54.492 entradas RLA-ES) y análisis de talar, sin modificar Word Play. Diccionario combinado: 90.903 palabras, carga independiente de las dos fuentes y alias de tildes conservando Ñ/Ü.
- FORJA incorporada como juego oficial 15, gameId lexoma, desde su manifest. Portada aportada en `games/forja/assets/forja-cover-v1.webp`, catálogo generado sincronizado y caché del menú versionada.
- Mecánicas, economía, bridge y esquema de guardado conservados.

## 2026-10-05 · Integración de Lexitrama

- PR #83: primera versión fusionada; rediseño recuperado del commit 5dd906f, contrastado con Lexitrama_prueba.html (scripts y escenario coincidentes; CSS usa los assets extraídos).
- Manifest procesado desde integration/*: juego oficial 14, portada ilustrada versionada en lenguarcade-assets y catálogo generado.
- Perfil y partidas mediante el runner existente. Avance del Atlas en métricas; XP autoritativo sin recompensas por repetir guardados y 39 logros reportados al portal.
- Salida voluntaria del juego comunica la intención al runner, incluida la gracia docente. Se conservan motor, contenidos, progresión y guardados v1.
- No se requieren cambios de esquema, migraciones ni despliegues nuevos. Apps Script debe actualizarse con el flujo habitual y verificarse en /exec; esta máquina carece de credenciales clasp.

# Registro de cambios

## 2026-09-30 · Conexión, guardado y Tierras de Tinta nativa

- READY repetido ya no devuelve el runner al estado de carga. Los bridges de rescate se detienen al recibir INIT.
- Checkpoints en cola, confirmación antes de salir y botón de reintento tras fallos; se mantiene el minuto de gracia.
- Guardianes: menú principal ocultable, parámetros de conexión preservados al elegir mapa, salida con confirmación e INIT idempotente.
- Tierras: migración exacta de fuente 30 a Pages, siete héroes y ocho criaturas con arte nuevo, refugio y menús renovados. Guardado central de campaña/expedición y caché local por perfil.
- Catálogo canónico embebido y comprobaciones actualizadas.
- Apps Script requiere publicar el despliegue estable desde el equipo autorizado después de sincronizar main.

## 2026-09-28 · Versópolis V0.5 en LenguArcade

- Cuatro expediciones enfocadas en rima asonante, rima consonante, estrofas y métrica; contratos, eventos, 32 logros y Códice.
- Los escenarios, 16 rivales de estilo animado, siete Musas y recursos del HUD usan ilustraciones WebP. Los retratos tienen una versión de URL nueva para evitar caché antigua.
- El guardado conserva partidas V0.2, V0.3 y V0.4 y el puente incrustado sigue enviando checkpoints y resultados al runner.
- El catálogo ya incluía Versópolis como juego incrustado; la fusión de la rama de juego publicó V0.5 en la misma URL de GitHub Pages sin cambiar el núcleo de Apps Script ni Supabase.
- `npm run check`, el control de ámbito de la PR y el despliegue de GitHub Pages terminaron correctamente. Se verificó en navegador el atlas, las Musas y un duelo con el nuevo arte.

## 2026-09-27 · Cierre de juegos con minuto de gracia

- El acceso del alumno se sincroniza cada 3 s mientras la pestaña está visible y el preflight CORS se cachea durante 10 minutos.
- student-access-state devuelve el instante exacto en que cada juego queda cerrado por profesor/taller.
- Si el profesor cierra un juego que ya está abierto, comienza una cuenta atrás de 60 s y el progreso sigue guardándose durante todo ese minuto.
- El alumno puede salir antes; al salir o llegar a 0:00 se pide un último checkpoint, se congela el guardado y el runner vuelve al portal con un cierre de seguridad si el juego no responde.
- Si el profesor reabre el juego durante el minuto, se cancela la cuenta atrás y se reanuda el guardado.
- save-progress acepta guardados de gracia solo si corresponden al updated_at real del cierre; tras el minuto solo admite el checkpoint final y un pequeño margen de entrega de red.
- Se corrige el bloqueo de salida cuando un guardado/checkpoint falla: existe un cierre de seguridad que nunca deja al alumno atrapado dentro del juego.
- Se añade scripts/check-game-close-grace.mjs a npm run check.


## 2026-09-26 · Disponibilidad de juegos en vivo

- La nueva Edge Function `student-access-state` devuelve solo el acceso efectivo de los juegos y la sesión publicada de la clase, con un fingerprint estable. Comparte el cálculo de bloqueos con `student-dashboard`.
- La función exige JWT validado por el gateway y una `app_sessions` activa mediante `requireProfileSession`. Esta ruta evita una petición a `/auth/v1/user` cada cinco segundos por alumno; las demás funciones conservan su validación anterior.
- El portal del alumno consulta esta función cada cinco segundos mientras la pestaña está visible. Aplica únicamente los cambios de acceso a tarjetas, misión, cabecera y «Seguir jugando»; al volver a la pestaña comprueba inmediatamente. Los errores temporales conservan el último estado y activan espera progresiva.
- Antes de abrir un juego, si el acceso lleva más de dos segundos sin comprobarse, se consulta de nuevo y se muestra el modal de cierre si procede. Una partida que ya está abierta no se interrumpe.
- `npm run check` incluye una prueba de acceso en vivo con reglas por alumno y clase, horarios del taller, treinta consultas ligeras y sincronización simulada del navegador.
- Trabajo aislado en `integration/2026-09-26-live-access`; el despliegue de Apps Script y la prueba con cuentas reales quedan para la publicación del núcleo tras integrar.

## 2026-09-26 · Identidad anónima reutilizable en el acceso del alumno

- `LenguArcade_Alumno.html` conserva en el navegador la identidad técnica de Supabase después de cerrar la sesión de LenguArcade. Los accesos con PIN, profesor jugador y Google reutilizan esa identidad; se renueva con el refresh token cuando corresponde.
- El PIN incorrecto y la sesión de alumno caducada no eliminan la identidad. Un refresh token realmente inválido permite crear otra identidad; un error temporal o un 429 no provoca nuevos intentos automáticos.
- El rival local mantiene su identidad independiente. El cierre espera a que `student-profile` revoque `app_sessions` antes de ocultar el panel; si falla la revocación, se informa del problema y se mantiene la sesión para reintentar.
- Se añade `scripts/check-student-auth-session.mjs` al chequeo general con respuestas simuladas de Auth y Edge Functions, sin afectar datos reales.

## 2026-09-03 - Sesiones del taller y acceso supervisado en casa

- Se añadió una capa de `Sesión del taller` por clase sobre el control de acceso existente.
- Cada sesión puede tener título, mensaje para los alumnos, objetivo de XP y una selección concreta de juegos.
- En clase, el profesor abre y cierra manualmente la sesión con `Abrir en clase` y `Cerrar en clase`, pensado para la sesión semanal de 30 minutos.
- Fuera del aula, el profesor puede activar `Acceso supervisado en casa` e indicar una fecha y hora de inicio y de fin. La ventana se activa y caduca automáticamente.
- Una sesión publicada pero cerrada bloquea sus juegos hasta que el profesor la abra en clase o llegue una ventana doméstica autorizada.
- Los alumnos ven una tarjeta `MISIÓN ACTUAL` con el título, instrucciones, objetivo de XP, número de juegos y, si existe, la ventana de casa.
- La disponibilidad de la sesión se vuelve a consultar automáticamente cada 30 segundos.
- La configuración se guarda en la nueva hoja `TallerSesiones` con una fila por clase.
- La selección de la sesión no elimina el control manual `AccesosJuegos`: un juego cerrado manualmente sigue cerrado aunque forme parte de la misión.
- El catálogo del editor es dinámico. Cualquier juego nuevo que se incorpore y se marque como activo en `Juegos` aparecerá automáticamente en las sesiones sin tener que modificar esta capa.
- Si una clase todavía no tiene una sesión publicada, se mantiene el comportamiento anterior del launcher para no romper el curso ya existente.

Archivos:

- `apps-script/zzzzz_LenguArcade_workshop_sessions.gs`
- `apps-script/zzzzzz_LenguArcade_workshop_session_guard.gs`
- `docs/CAMBIOS.md`
- `docs/PRUEBAS.md`

Riesgos a comprobar al publicar:

- `zzzzz_...` y `zzzzzz_...` deben cargarse después de `zzzz_LenguArcade_workshop_access.gs`; sus nombres mantienen ese orden alfabético en el flujo actual de `clasp`.
- La primera consulta crea la hoja `TallerSesiones` si todavía no existe.
- La ventana de casa se interpreta con la zona horaria del proyecto de Apps Script; debe mantenerse configurada para Madrid/España.
- El guard final conserva como autoritativo cualquier cierre manual de `AccesosJuegos` dentro de una sesión.

## 2026-09-03 - Control de acceso del taller

- Se añadió al panel del profesor una sección `Control del taller` para decidir qué aplicaciones están abiertas o cerradas.
- El profesor puede aplicar una regla general a todas las clases o seleccionar una clase concreta.
- Se añadieron acciones rápidas `Abrir todos` y `Cerrar todos` para preparar una sesión semanal en pocos segundos.
- Los estados se guardan de forma persistente en la hoja `AccesosJuegos`, con clase, juego, estado, fecha y profesor que realizó el cambio.
- Si una clase no tiene una regla propia, hereda la regla general; si tampoco existe una regla general, el juego permanece disponible para conservar el comportamiento anterior.
- La vista del alumno mantiene visibles todas las tarjetas y marca cada aplicación como `Disponible hoy` o `Cerrado hoy`.
- Los juegos cerrados quedan desactivados desde el launcher y muestran un mensaje explicativo si se intenta abrirlos.
- La disponibilidad se vuelve a consultar automáticamente cada 30 segundos para que los cambios del profesor lleguen a una sesión ya abierta.
- La lógica se implementó como una capa común de LenguArcade y no modifica las mecánicas ni el guardado interno de Battlegrafía, Maniacgrafía, Narratoria, Rimópolis, Scrabble ni otros juegos.
- El control de acceso gobierna el launcher de LenguArcade; no pretende convertir las URLs públicas de los juegos en recursos privados.

Archivos:

- `apps-script/zzzz_LenguArcade_workshop_access.gs`
- `docs/CAMBIOS.md`
- `docs/PRUEBAS.md`

Riesgos a comprobar al publicar:

- El nuevo adaptador debe cargarse después de `zz_LenguArcade_entry_and_patches.gs`; el nombre `zzzz_...` lo sitúa al final del orden alfabético usado por `clasp` para los archivos no incluidos en `filePushOrder`.
- La primera consulta crea la hoja `AccesosJuegos` si todavía no existe.
- Si la consulta de disponibilidad falla, la interfaz conserva el comportamiento previo para no bloquear LenguArcade por un fallo de red.

## 2026-06-15 - Supabase activo y puente de Classroom

- Se migro la base inicial a Supabase: perfiles, progreso, partidas, eventos,
  logros, misiones y clases.
- El acceso de alumnos usa correo institucional y PIN cifrado.
- El panel del profesor usa una sesion segura y carga resumen y fichas completas
  directamente desde Supabase.
- Se anadio renovacion automatica de sesiones para partidas largas.
- Se mantiene una copia secundaria en Sheets durante la transicion.
- Se incorporo la sincronizacion de cursos y alumnos desde Google Classroom.
- Se incorporo el envio explicito de calificaciones como borrador a una tarea
  propia de LenguArcade.
- Se anadieron scripts de migracion y pruebas reales de los flujos de alumno y
  profesor.

## 2026-06-12 - Base de migracion a Supabase y Classroom

- Se anadio el esquema inicial de Supabase para perfiles, clases, matriculas,
  juegos, progreso, eventos, logros, partidas, errores y cola de notas.
- Todas las tablas de datos tienen RLS y el PIN queda en un esquema privado.
- Los checkpoints del alumno se separan del progreso evaluable para evitar que
  una manipulacion del navegador termine convertida en nota.
- Se preparo la vinculacion entre juegos, tareas de Classroom y entregas.
- Se anadio el servicio avanzado de Classroom y dos diagnosticos privados que
  solo leen cursos y alumnos.
- Se preparo una Edge Function para conservar el acceso por correo y PIN sin
  exponer hashes ni claves privadas al navegador.
- La version publica sigue usando Sheets y no se han migrado datos reales.
- No se ha activado todavia ningun envio de notas.

## 2026-06-11 - Selector modal de avatar y paisaje

- Las galerías completas del perfil se sustituyeron por un selector compacto con flechas.
- La personalización se abre en una ventana modal y muestra una única vista previa grande.
- El personaje y el paisaje se recorren por separado, con nombre y contador de opción.
- Se mantienen las 16 opciones de personaje, los 12 paisajes, la combinación aleatoria y el guardado existente.
- Cancelar o cerrar la ventana descarta la vista previa y conserva el avatar guardado.
- No se modificaron los datos, el acceso, el progreso, los juegos ni el panel del profesor.

## 2026-06-10 - Galería de 16 avatares y 12 escenarios

- El constructor por colores se sustituyó por 16 personajes masculinos completos con estética pixel art uniforme.
- Se añadieron 12 fondos independientes: montañas, castillo, volcán, bosque mágico, nieve, costa, ruinas, ciudad nocturna, arcade, biblioteca, islas flotantes y pueblo otoñal.
- Cualquier personaje se puede combinar con cualquier escenario desde dos galerías visuales.
- La cabecera y la vista previa componen el fondo y el personaje en capas.
- Los recursos están optimizados en WebP y se sirven desde `lenguarcade-assets`.
- La configuración se guarda como `{version:2, character, background}` en la misma columna `avatar`.
- Los identificadores antiguos y las configuraciones del constructor anterior se convierten automáticamente.
- No se modificaron el acceso, el progreso, las notas, los juegos ni el panel del profesor.

## 2026-06-10 - Acceso institucional y sprite refinado

- La página del alumno se oculta hasta validar una sesión.
- La pantalla inicial solicita el correo completo `@alumno.fomento.edu` y el PIN personal.
- Se eliminaron de la experiencia pública los selectores de clases y alumnos.
- Las antiguas funciones públicas de listado de alumnos quedan desactivadas para impedir enumeraciones.
- Los errores de acceso son genéricos, se limitan los intentos fallidos y, cuando Apps Script identifica una cuenta escolar de Google, se exige que coincida con el correo introducido.
- El avatar se redibujó con una cuadrícula de mayor resolución, rostro y cuerpo más proporcionados, pelo por mechones, chaqueta abierta, pantalones y botas detallados.
- El personaje predeterminado usa pelo castaño despeinado, piel clara, chaqueta roja y ropa azul para aproximarse a la referencia visual.
- Se mantienen la personalización de colores, peinado y fondo, así como la compatibilidad con configuraciones guardadas.
- No se modificaron el progreso, las notas, los juegos ni el panel del profesor.

## 2026-06-10 - Constructor de avatares pixel art

- Se añadió al perfil del alumno un constructor de personajes de cuerpo entero con estética de videojuego de 16 bits.
- Se pueden combinar tono de piel, peinado, color de pelo, color de ojos, chaqueta, camiseta, pantalón y escenario.
- La vista previa se dibuja por capas en un `canvas` de baja resolución para conservar píxeles nítidos al ampliarlo.
- Se añadió un botón para generar combinaciones aleatorias.
- La configuración se guarda como JSON en la columna `avatar` de la hoja `Alumnos` y reaparece en la cabecera y entre sesiones.
- Los antiguos identificadores `avatar_01` a `avatar_12` se convierten automáticamente a una combinación compatible.
- El servidor exige una sesión de alumno y valida cada opción contra una lista cerrada.
- No se modificaron el PIN, el progreso, las notas ni la evaluación.

## 2026-06-09 - Nueva identidad visual y portadas

- Se sustituyeron los siete banners provisionales por portadas JPG 16:9 con estética de biblioteca de videojuegos.
- Se añadió un nuevo emblema de LenguArcade y un banner general del universo de juegos.
- El banner general se refinó con una composición pixel art centrada en una plaza arcade, sin escenas ni personajes repetidos.
- La vista del alumno muestra la nueva marca en el lateral y en la cabecera.
- La vista del profesor muestra la nueva marca en el lateral y el banner general en la cabecera.
- Se añadió favicon PNG en ambas vistas.
- No se modificó la lógica de datos, autenticación, progreso ni evaluación.

## 2026-06-09 - Verificación y protección del despliegue

- Las rutas públicas de alumno y profesor responden con HTTP 200.
- Las funciones de instalación y reparación ya no son invocables desde el navegador.
- El panel público deja de mostrar la contraseña inicial.
- La lectura del panel del alumno exige sesión.
- El guardado de progreso exige siempre una sesión de alumno válida.
- El selector público de alumnos ya no devuelve correos.
- La comprobación automática valida sintaxis, IDs HTML, contratos cliente-servidor y funciones sensibles.
- El publicador valida el proyecto y fuerza de forma explícita la actualización del manifiesto para evitar versiones vacías.
- Las instalaciones nuevas generan una clave de profesor aleatoria en lugar de usar una contraseña conocida en el código.

## 2026-06-09 - Sincronización con Codex y Apps Script

- Se conectó el repositorio con el proyecto real mediante `clasp`.
- Se añadió el manifiesto `apps-script/appsscript.json`.
- Se restauró desde la versión 7 publicada el parche completo `zz_LenguArcade_v0_3_patch.gs`.
- Se eliminaron dos fragmentos v0.4.1 truncados que no eran código ejecutable completo.
- Se añadió un comando de publicación que actualiza el despliegue estable.
- Se añadieron reglas limitadas de Codex para evitar permisos repetidos en los comandos de instalación, comprobación y publicación.
- No se modificó la lógica funcional publicada ni el repositorio de Battlegrafía.

Prueba:

```powershell
npm.cmd install
npm.cmd run apps:status
```

## v0.1 - Núcleo inicial

Pendiente de subir al repositorio como versión base.

Objetivos:

- estructura central de Apps Script
- panel de alumno
- panel de profesor
- Sheets central
- alumnos demo
- catálogo de juegos
- funciones base de progreso

## Criterio de cambios

Cada cambio debe indicar:

- versión
- archivos modificados
- qué se ha tocado
- qué no se ha tocado
- cómo probarlo
- posibles riesgos

## 2026-09-04 · Rayuela, aventura narrativa ramificada

- Nuevo juego `games/rayuela/index.html`: editor visual de aventuras con mapa inicial 9×9 ampliable, escenas conectadas, decisiones y múltiples finales.
- Dos experiencias separadas: modo creador y modo jugador, con inventario, variables, condiciones, capítulos y finales secretos.
- Brújula del autor, inspector estructural, métricas de complejidad, más de 30 logros, easter eggs, XP interno, tutorial, plantillas, pruebas desde cualquier escena y colección de finales.
- Autoguardado local, importar/exportar JSON, deshacer/rehacer y entrega con copia congelada.
- Integración con el bridge de LenguArcade: INIT/READY, checkpoints, resultados, logros y cierre seguro sin compartir el token con el juego.
- Integración nativa en los hosts de alumno y profesor para XP/guardado, catálogo legacy y ficha/rúbrica específica, sin adaptadores `zz`.
- Migración Supabase preparada para registrar `rayuela` en el catálogo y `student-dashboard` preparado para abrirlo embebido.
- Rúbrica docente configurable (criterios, pesos, notas y comentarios), con comentarios por escena que vuelven al editor del alumno como feedback revisable.
- La nota final continúa siendo decisión del profesor; las métricas automáticas se usan como evidencias estructurales, no como calificación definitiva.
- Evaluación específica de Rayuela mediante una rúbrica configurable guardada en `evaluations` con `scope=game`.
- El panel docente puede abrir el mapa narrativo completo, leer escenas y dejar comentarios generales o asociados a nodos concretos.
- Los comentarios del profesor vuelven al juego a través del dashboard del alumno; el alumno puede marcarlos como revisados sin modificar la evaluación docente.


## 2026-09-04 · Entre Líneas
- Nuevo juego de comprensión lectora: **Entre Líneas · Agencia de Investigación Lectora**.
- Se integra como juego embebido de LenguArcade con sesión del alumno, autoguardado, recuperación de partida y resultados centrales.
- El Expediente 001, «El aula vacía», registra pistas, conexiones, pruebas de comprensión, ayudas, intentos finales, notas, perfil lector y logros.
- El resultado envía XP al progreso central con protección frente a repetir el mismo expediente para acumular experiencia.
- El catálogo del alumno y el control de acceso del taller pueden habilitar/bloquear Entre Líneas igual que el resto de juegos.
- El panel del profesor incorpora un diagnóstico específico con métricas de investigación y las seis habilidades lectoras.
- Supabase incorpora el juego al catálogo y el dashboard lo publica con integración embebida.


## 2026-09-04 · Simplificación de la pantalla de acceso
- Eliminados de la portada los textos explicativos sobre el uso de la cuenta institucional y los dominios de alumno/profesor.
- Eliminado del desplegable «Soy profesor» el texto descriptivo sobre panel docente y modo profe-jugador.
- Se mantienen intactos el acceso con Google, la validación de sesión, «Entrar como profe-jugador» y «Abrir panel del profesor».
- La simplificación queda integrada directamente en `apps-script/LenguArcade_Alumno.html`.
- Riesgo esperado: mínimo; cambio exclusivamente de contenido visual, sin tocar la lógica de autenticación.


## 2026-09-04 · Corrección de publicación bloqueada por Entre Líneas
- Se corrigió el antiguo adaptador docente de Entre Líneas que bloqueaba la publicación. Ese adaptador ha sido eliminado posteriormente al consolidar la arquitectura.
- El cambio no modifica la mecánica ni los datos de Entre Líneas; solo la generación del HTML del bloque de diagnóstico docente.
- Verificados todos los bloques JavaScript de `apps-script/`: sin errores de sintaxis.


## 2026-09-04 · Gestión de clases y alumnado
- Nueva sección «Gestión» en el panel del profesor para limpiar cursos antiguos sin tocar el seguimiento académico.
- Las clases y alumnos pueden archivarse y restaurarse. Archivar oculta el elemento del uso activo y conserva progreso, partidas, logros y evaluaciones.
- Se añade eliminación definitiva con confirmación escrita `ELIMINAR`.
- Al eliminar un alumno se borra su perfil de Supabase y, por cascada, su progreso, eventos, logros, guardados, errores y evaluaciones.
- Al eliminar una clase se conservan los alumnos que también pertenecen a otra clase; solo se eliminan por completo los perfiles que quedan sin ninguna otra clase.
- Las sesiones de alumnos archivados o eliminados se revocan inmediatamente.
- Las operaciones quedan limitadas a profesores autenticados y a la organización activa.
- Se añade respaldo equivalente en Sheets cuando existe una fila legacy relacionada, para evitar que el acceso de respaldo reactive datos antiguos.
- Nueva Edge Function `teacher-roster-management`, desplegada con JWT obligatorio.
- Nueva comprobación `scripts/check-roster-management.mjs`, incluida en `npm run check`.


## 2026-09-04 · Consolidación completa de Apps Script
- Eliminada la arquitectura acumulativa basada en archivos `zz_...`, `zzzz_...` y envoltorios sucesivos de `buildLenguArcadeHtmlOutput_`.
- Las interfaces finales del alumno y del profesor viven directamente en `LenguArcade_Alumno.html` y `LenguArcade_Profesor.html`.
- La lógica de servidor queda separada por responsabilidad:
  - `LenguArcade_Code.gs`: núcleo, catálogo, progreso y entrada web.
  - `LenguArcade_Auth.gs`: autenticación Google, compatibilidad V03 y utilidades de sesión.
  - `LenguArcade_Workshop.gs`: control del taller, sesiones y permisos temporales.
  - `LenguArcade_Roster.gs`: respaldo legacy de gestión de clases y alumnado.
  - `LenguArcade_Classroom.gs`: integración con Google Classroom.
- Rayuela y Entre Líneas forman parte del catálogo consolidado y ya no sobrescriben dinámicamente `getActiveGames_` ni `findGame_`.
- La entrada `doGet` utiliza un único constructor de HTML y no inyecta código en tiempo de ejecución.
- Eliminados nueve archivos legacy `zz...` del proyecto Apps Script.
- Añadida `scripts/check-consolidated-architecture.mjs` para impedir que vuelva a aparecer una cadena de inyección dinámica o archivos `zz`.
- `check-syntax.mjs` distingue ahora los IDs del HTML estático de los IDs creados dinámicamente por la interfaz.
- Se conserva el comportamiento funcional existente: login Google, profe-jugador, navegación por pantallas, taller, sesiones, acceso desde casa, Rayuela, Entre Líneas y Gestión.
- Riesgo principal: al tratarse de una consolidación amplia, la aceptación final debe comprobar tanto alumno como profesor antes de seguir añadiendo funciones.


## 2026-09-05 · Catálogo oficial de 10 juegos
- LenguArcade fija como catálogo oficial: Battlegrafía, Maniacgrafía, Narratoria, Versópolis, Scrabble, Conjuga y apuesta, Batalla verbal, Rayuela, Entre Líneas y Tower Defense.
- Rimópolis deja de existir como identidad jugable dentro de la plataforma; Versópolis es el nombre canónico del proyecto poético.
- Estados actuales:
  - `listo`: Maniacgrafía, Narratoria y Scrabble.
  - `en pruebas`: Battlegrafía, Rayuela y Entre Líneas.
  - `en revisión`: Versópolis, Conjuga y apuesta, Batalla verbal y Tower Defense.
- Los juegos `en revisión` se muestran en el catálogo pero permanecen bloqueados hasta que recuperemos o terminemos su versión funcional.
- Tower Defense se incorpora ya como décima entrada oficial, aunque todavía sin URL de lanzamiento.
- Supabase y el catálogo legacy de Apps Script comparten el mismo orden, nombre y estado.
- La integración antigua que hacía que `versopolis` abriera `games/rimopolis/` se retira del dashboard.
- Nueva migración `202609050001_official_game_catalog.sql` aplicada en Supabase.
- `student-dashboard` actualizado y desplegado para respetar el estado «en revisión».
- Nueva comprobación `scripts/check-game-catalog.mjs`, incluida en `npm run check`.


## 2026-09-05 · Retirada completa de Rimópolis
- Eliminado el override residual del alumno que convertía la tarjeta oficial `versopolis` en «Rimópolis».
- Eliminada la ruta heredada `?page=rimopolis` y la vista `Rimopolis_Alumno.html`.
- Eliminada la carpeta `games/rimopolis/`, incluido su prototipo; el historial de Git conserva versiones anteriores si alguna vez hiciera falta consultar algo.
- Versópolis queda como única identidad poética oficial y permanece bloqueado en estado «en revisión» hasta rehacer su versión funcional.
- Invalidada la caché local del dashboard y la caché pública de Apps Script para impedir que navegadores ya usados sigan mostrando la tarjeta antigua.
- `check-game-catalog.mjs` falla si reaparece cualquier archivo, carpeta o referencia activa a Rimópolis.


## 2026-09-05 · Portadas oficiales de Rayuela y Entre Líneas
- Creadas dos portadas específicas con una línea visual común de LenguArcade.
- Assets publicados en `lenguarcade-assets`:
  - `assets/games/rayuela-banner.webp`
  - `assets/games/entre-lineas-banner.webp`
- `LenguArcade_Alumno.html` asigna ya ambas imágenes en el mapa `BANNERS`.
- Se mantiene el sistema de fallback GitHub Raw → jsDelivr para estas imágenes.
- `check-game-catalog.mjs` falla si Rayuela o Entre Líneas vuelven a utilizar el banner genérico.


## 2026-09-05 · Conjuga y apuesta v2
- Se parte del HTML original «Concurso de verbos» y se conserva su núcleo: dos jugadores, turnos, fichas, apuesta y conjugación escrita.
- El banco original de 106 retos se conserva y se amplía a **154 retos**, incorporando condicionales, pluscuamperfectos, futuros perfectos, subjuntivo avanzado, imperativo negativo y formas no personales.
- Nueva dificultad táctica en cuatro niveles con multiplicadores: Básico, Intermedio, Avanzado y Experto.
- Las preguntas no se repiten dentro del mismo nivel hasta agotar su banco disponible.
- Rondas especiales de bote cada cuatro rondas con multiplicador adicional.
- Se añaden tres recursos de juego:
  - Seguro: reduce a la mitad una pérdida.
  - Cambio: sustituye el reto manteniendo riesgo y apuesta.
  - Pista: cuesta fichas y reduce el premio potencial.
- Se conserva el rescate del juego original, ahora limitado a uno por jugador y automático al llegar a cero.
- Sistema propio de experiencia y niveles: 250 XP por nivel.
- **24 logros** persistentes, con retos de rachas, apuestas, subjuntivo, imperativo, irregulares, precisión, victorias y progresión.
- Se distingue un error de forma verbal de un error únicamente de tilde para dar feedback más útil.
- Se aceptan pronombres equivalentes de la misma persona y la respuesta sin pronombre; se mantienen las tildes como parte de la corrección.
- Se aceptan variantes normativas dobles relevantes como `frito/freído`, `impreso/imprimido` y las variantes en `-ra/-se` del imperfecto de subjuntivo incluidas en el banco avanzado.
- Diseño completamente renovado, responsive y orientado a una experiencia de concurso/duelo.
- Integración nativa con LenguArcade mediante el bridge `lenguarcade-game`.
- En modo LenguArcade, el jugador principal carga y guarda su XP/logros. El rival puede autenticarse con un código de seis cifras y guardar también su progreso.
- El antiguo «Código para Scrabble» se generaliza a **Código para partidas 1 contra 1**, válido para Scrabble y Conjuga y apuesta.
- Apps Script y Supabase marcan el juego como **en pruebas**, con URL embebida desde `games/conjuga_apuesta/`.
- Supabase actualizado mediante `202609050002_conjuga_apuesta_v2.sql` y `student-dashboard` desplegado con la nueva integración.
- Nueva comprobación automática `scripts/check-conjuga-apuesta.mjs`.


## 2026-09-05 · Conjuga y apuesta v3: banco masivo, final correcto y código general
- Se amplía el banco desde 154 retos curados hasta **4.288 retos posibles**.
- La ampliación añade 53 verbos regulares seguros y genera paradigmas de:
  - presente, imperfecto y futuro;
  - perfecto compuesto, pluscuamperfecto y condicional;
  - subjuntivo presente, imperfecto, perfecto y pluscuamperfecto;
  - futuro perfecto y condicional compuesto;
  - imperativos afirmativos y negativos;
  - gerundio y participio.
- Reparto de la expansión generada: 954 retos básicos, 954 intermedios, 530 avanzados y 1.696 expertos.
- La selección ya no evita solo repetir la misma pregunta: también evita repetir la **misma respuesta** durante la partida y procura no repetir un verbo entre los seis retos más recientes.
- Se corrige el cierre del juego: al terminar una partida normal, el guardado en LenguArcade ya no provoca `CLOSE_READY`.
- Tras guardar una partida normal, Conjuga y apuesta permanece dentro del juego y vuelve a su propia pantalla inicial; solo una salida voluntaria/abandono cierra el juego y regresa a LenguArcade.
- Se conserva el estado de XP y logros actualizado entre revancha/nueva partida dentro de la misma sesión, evitando volver a cargar una copia anterior del progreso.
- El sistema de códigos deja de presentarse como «código de Scrabble».
- La interfaz usa ahora **Código para jugar con otra persona** y explica que es un código general de LenguArcade para cualquier juego compatible.
- El backend formaliza `LA_PAIRABLE_GAME_IDS_` para los juegos que actualmente consumen ese código: Scrabble y Conjuga y apuesta.


## 2026-09-05 · Blindaje del cierre de Conjuga y apuesta
- Se detecta una segunda vía potencial de cierre en el host de LenguArcade: el runner aceptaba cualquier mensaje `CLOSE_READY` y también podía cerrar tras guardar si `closeRequested` quedaba activo.
- El runner distingue ahora una **salida explícita del usuario** mediante `explicitExitRequested`.
- Para **Conjuga y apuesta**, un resultado normal limpia cualquier cierre pendiente accidental.
- LenguArcade ignora `CLOSE_READY` de Conjuga y apuesta cuando no existe una salida explícita ni un abandono real.
- El comportamiento del resto de juegos no cambia: el blindaje especial se limita a `conjuga_apuesta`.
- El cierre automático posterior a guardado exige ahora que la salida haya sido solicitada explícitamente.


## 2026-09-05 · Batalla verbal v1 — Arena táctica de los verbos
- Se recupera el HTML original «Jeopardy de verbos» y se conserva su núcleo: tablero 5×5, juego por equipos, selección de objetivo, ataque por respuesta correcta y defensa verbal del equipo atacado.
- El juego deja de presentarse como «Battlegrafía: Jeopardy RPG» para convertirse en **Batalla verbal**, identidad propia dentro de LenguArcade.
- Rediseño completo de interfaz con estética de arena táctica, HUD de turno, paneles de equipo, tablero responsive, registro de combate, animaciones y pantalla final.
- Configuración de 2 a 4 equipos, nombres personalizados, tres duraciones de batalla:
  - Relámpago: 90 PV.
  - Clásica: 120 PV.
  - Épica: 160 PV.
- Temporizador opcional de 20, 30 o 45 segundos, o juego sin límite.
- Cuatro clases jugables:
  - **Guerrero**: +10% daño; Furia verbal (+60% en el siguiente ataque).
  - **Mago**: energía adicional; Eco arcano (40% de daño a otro rival).
  - **Arquero**: +10% puntuación; Flecha rúnica (ignora defensa y escudo).
  - **Clérigo**: cura al defender; Concordancia vital (+30 PV y +15 escudo).
- Sistema de energía 0–100 para cargar habilidades especiales.
- Escudos que absorben daño antes de los PV.
- Combos de respuestas correctas que aumentan la puntuación.
- El tablero se regenera en cada partida: las 25 casillas se extraen de bancos dinámicos y no son siempre las mismas.
- Cinco familias de retos: Indicativo, Tiempos compuestos, Subjuntivo, Imperativo y Maestría irregular.
- El generador reúne cerca de **5.000 retos posibles**, con al menos 20 alternativas incluso en los niveles más escasos de Maestría.
- Se evita repetir la misma pregunta, respuesta y, cuando es posible, los verbos usados recientemente dentro de una misma partida.
- Cuatro casillas por tablero contienen runas ocultas: curación, escudo, energía o crítico.
- Cada cinco casillas resueltas se activa un evento de arena: tormenta rúnica, fuente vital, muralla gramatical, frenesí verbal o bote de puntuación.
- La defensa ya no es un banco fijo de cinco preguntas: se genera desde los propios bancos del juego.
- Sistema persistente de XP, niveles de arena y **24 logros**.
- Integración nativa con el bridge de LenguArcade: carga de progreso, guardado de resultados y salida segura.
- Batalla verbal queda marcada como **en pruebas** en Apps Script y Supabase y se abre embebida desde `games/verb_battle/`.
- Supabase actualizado mediante `202609050003_verb_battle_v1.sql` y `student-dashboard` desplegado con la nueva integración.
- Nueva comprobación automática `scripts/check-verb-battle.mjs`.


## 2026-09-05 · Batalla verbal v2 y práctica individual multijuego
- Rediseño completo de **Batalla verbal** para que la experiencia principal quepa en una sola pantalla, sin scroll vertical ni paneles internos desplazables.
- Nueva identidad visual clara, luminosa y más próxima al lenguaje general de LenguArcade: tablero central dominante, jugadores compactos arriba y panel táctico lateral.
- El concepto de «equipos» se sustituye por **jugadores identificados**:
  - el jugador principal llega desde su sesión de LenguArcade;
  - los jugadores 2, 3 y 4 se incorporan con el código general de jugador;
  - cada perfil conserva su propio XP, estadísticas y logros;
  - la partida se juega por turnos en el dispositivo que abre el juego.
- El host central de LenguArcade deja de limitarse a un único `opponent` y admite participantes secundarios por rol mediante `opponents`, manteniendo compatibilidad con Scrabble y Conjuga y apuesta.
- El código general de jugador funciona ya en **Scrabble, Conjuga y apuesta y Batalla verbal**.
- Batalla verbal incorpora **Práctica individual**: un único perfil completa el tablero y progresa sin rival, daño ni defensa.
- Scrabble incorpora también **Práctica individual**:
  - no exige conectar contrincante;
  - guarda progreso y logros del jugador principal;
  - no contabiliza la práctica como victoria;
  - usa por defecto el objetivo de 100 puntos para que la sesión tenga un final razonable.
- Se elimina por completo la validación manual «ha acertado / ha fallado» de Batalla verbal.
- Tanto el **ataque como la defensa exigen escribir la respuesta**.
- La corrección distingue:
  - respuesta correcta;
  - forma verbal correcta con error de tilde;
  - respuesta incorrecta.
- Se mantienen botones rápidos para `á é í ó ú ü ñ`.
- Las **runas** muestran ahora una ventana emergente que indica qué jugador la consiguió, nombre de la runa y efecto concreto.
- Los **eventos de arena** interrumpen brevemente la acción con una ventana emergente que explica el evento y sus consecuencias.
- La curva de dificultad se reconstruye para que el valor del tablero represente dificultad real:
  - 100: formas regulares, frecuentes y mecánicas;
  - 200: ampliación de personas/tiempos regulares;
  - 300: tiempos menos inmediatos y negativos;
  - 400: irregularidades frecuentes;
  - 500: formas compuestas complejas, irregularidad avanzada y reconocimiento de paradigmas raros.
- Banco actual verificado de aproximadamente **5.347 retos**, con un mínimo de 20 alternativas incluso en los niveles más pequeños.
- La defensa adopta una **dificultad inversa al ataque** para equilibrar riesgo y recompensa:
  - ataque 100 → defensa nivel 5 → bloquea 65 % si acierta;
  - ataque 200 → defensa nivel 4 → bloquea 60 %;
  - ataque 300 → defensa nivel 3 → bloquea 55 %;
  - ataque 400 → defensa nivel 2 → bloquea 50 %;
  - ataque 500 → defensa nivel 1 → bloquea 45 %.
- De este modo, un ataque fácil concede al rival una defensa difícil pero muy valiosa; un ataque difícil ofrece una defensa más accesible, aunque reduce una proporción menor del daño.
- Se corrigen detalles del banco verbal detectados durante la revisión: `traído`, imperativos sin pronombre sujeto artificial y separación real entre imperativos irregulares afirmativos (nivel 4) y negativos (nivel 5).
- Caché de alumno actualizada a `20260905-verb-battle-v2`.


## 2026-09-05 · Battlegrafía 2.0 — Fantasy Arcade
- Se crea una **segunda versión paralela** en `games/battlegrafia_v2/`; la Battlegrafía clásica de `games/battlegrafia/` no se sobrescribe.
- La nueva edición reutiliza el motor completo de la versión estable: Aventura, Supervivencia, Práctica, Dominio, Estrategia, héroes, combate, tienda, objetos, reliquias, bancos de preguntas y progresión.
- La aventura respeta la estructura real de **5 escenarios × 6 enemigos = 30 monstruos**, con cinco guardianes y un jefe por mundo.
- Se reutilizan todos los sprites originales ya diseñados para los 30 enemigos.
- Nueva capa visual **Fantasy Arcade**: hub principal, selector de modos, creación de héroe, combate, campamento, mapa, inventario, diario e historia.
- El combate muestra un riel de progreso con los seis enemigos del mundo actual y una presentación especial al llegar al jefe.
- El mapa incorpora una alineación visual de los cinco guardianes y el jefe de la zona seleccionada.
- La interfaz se adapta a 1366×768 como objetivo principal y evita scroll en las pantallas de juego de escritorio.
- La v2 usa `gameId='battlegrafia_v2'` y claves de localStorage independientes para que sus partidas no colisionen con la Battlegrafía clásica.
- Se registra `battlegrafia_v2` como juego independiente «en pruebas» en Apps Script y en el catálogo Supabase.
- `student-dashboard` reconoce la nueva URL como integración embebida.
- Se añade `scripts/check-battlegrafia-v2.mjs` y se incorpora a `npm run check`.


## 2026-09-06 · Limpieza y consolidación del repositorio

- Se retiran diagnósticos temporales, banners locales duplicados, placeholders vacíos y redirects duplicados de Narratoria.
- Se eliminan los publicadores independientes de Maniacgrafía, Scrabble y Battlegrafía y sus `.clasp.json` locales.
- `apps:publish` queda como único camino de publicación del núcleo; los juegos se sirven desde GitHub Pages.
- Las migraciones históricas de Python se mueven a `scripts/archive/legacy-migrations/`.
- Se actualizan README, instalación, bridge y reglas de trabajo concurrente a la arquitectura real.
- Se añade una migración que registra las URL de GitHub Pages sin reescribir migraciones históricas.
- Se refuerza `check-consolidated-architecture.mjs` para impedir que vuelvan Githack, publicadores independientes o carpetas obsoletas.
- No se modifica ningún `games/*/index.html` ni mecánica de juego.



## 2026-09-06 · Catálogo canónico único

- Se crea `config/game-catalog.json` como única fuente editable del catálogo.
- `scripts/sync-game-catalog.mjs` genera Apps Script y el snapshot SQL de Supabase.
- Se añade `catalog:sync` y `catalog:check`; `npm run check` empieza por comprobar deriva.
- `LenguArcade_Code.gs` deja de contener `LA_OFFICIAL_GAMES` y `LA_GAME_INTEGRATIONS` manuales.
- El HTML del alumno deja de contener `LA_EMBEDDED_GAME_OVERRIDES` y normalizaciones de URL de Narratoria.
- `student-dashboard` deja de mantener su propio mapa de integraciones y lee todo de `public.games`.
- Supabase añade `description`, `competencies`, `integration` y `official` a `public.games`.
- Battlegrafía 2.0 queda dentro de la fuente canónica como laboratorio no oficial e inactivo.



## 2026-09-09 · Taller: clases reales en el selector

- Corregido el selector de clase del menú **Taller** del panel del profesor.
- El selector deja de leer la hoja legacy `Clases`, que podía conservar las clases de demostración `1º ESO A/B` a `4º ESO A/B`.
- La fuente de verdad pasa a ser `teacher-dashboard` / Supabase mediante `currentTeacher.classes`.
- Si no hay clases activas importadas, Taller muestra un estado vacío y no crea ni muestra cursos ficticios.
- El selector se vuelve a sincronizar cuando el panel recibe una lista actualizada de clases.


## 2026-09-09 · Taller: planificador de sesiones

- Se rediseña por completo la sección **Taller** del panel del profesor para que su finalidad principal sea preparar sesiones con antelación.
- Desaparece del flujo principal el antiguo concepto ambiguo de «control del taller» y la regla general de todas las clases.
- Cada clase dispone de una **biblioteca independiente de sesiones preparadas** almacenada en `TallerPlanes`.
- Una preparación puede incluir:
  - título;
  - fecha prevista de uso;
  - instrucciones para los alumnos;
  - objetivo opcional de XP;
  - selección de juegos;
  - horario opcional de acceso en casa.
- **Guardar preparación no publica ni abre nada**. Las sesiones pueden dejarse listas durante semanas sin modificar el acceso del alumnado.
- Desde la biblioteca se puede:
  - editar una preparación;
  - duplicarla;
  - eliminarla;
  - abrirla directamente en clase.
- Al abrir una sesión, LenguArcade:
  - la convierte en la sesión publicada de la clase;
  - deja disponibles únicamente los juegos seleccionados;
  - bloquea los demás;
  - muestra al profesor un resumen claro de la sesión visible para el alumno.
- Una preparación con horario de casa puede publicarse cerrada en clase; el acceso doméstico se activa y caduca automáticamente durante la ventana indicada.
- La sesión activa puede cerrarse solo en clase, conservando su posible horario doméstico, o retirarse por completo.
- Al retirar la sesión se cierran los juegos de esa clase hasta que se abra otra sesión o el profesor use los controles avanzados.
- El antiguo control manual de disponibilidad se conserva dentro de **Ajustes avanzados**, fuera del flujo normal de preparación.
- El selector de clases continúa usando exclusivamente las clases activas devueltas por Supabase.
- Se elimina de `normalizeWorkshopScope_` la validación contra la hoja legacy `Clases`.
- Se añade `scripts/check-workshop-planner.mjs` a `npm run check`.

## 2026-09-30 · Segunda revisión de experiencia de alumno

- Versópolis conserva la expedición pendiente de Continuar en su snapshot y sus métricas; guardado local aislado por perfil y firma de toda la partida. La salida espera confirmación y conserva el juego ante un fallo. Tres talleres ABAB entre distritos permiten escribir versos de ocho sílabas y rima consonante, obtener inspiración/prestigio y guardar los borradores. El análisis métrico indica expresamente que es orientativo y admite `|` para evitar una sinalefa.
- Scrabble valida automáticamente con el banco español y las reglas Hunspell ya distribuidas por Word Play. Conserva Ñ como ficha distinta y omite las tildes según la escritura del tablero; solo las palabras desconocidas requieren revisión. No depende de consultas externas por palabra.
- El runner conserva la posición de la biblioteca durante el juego, el cierre y el refresco del dashboard.
- Batalla verbal recibe un tema de arena oscuro, fichas de jugador de altura natural y texto legible en vida, energía y habilidad. Rayuela aumenta contraste y tamaño de los logros. Word Play organiza modificadores/mejoras sin superposición, con desplazamiento vertical dentro de sus listas y sin desbordar horizontalmente.
- Guardianes cambia el halo circular del escudo por una cobertura dorada que sigue la silueta del sprite, también en el render de respaldo.
- Tierras de Tinta usa nuevos atlas de héroes, monstruos y entorno de estética caricaturizada y un refugio que coincide con el banner canónico del alumno. Códice unifica su nombre y muestra dominio por páginas de cuatro áreas, con pestaña separada de repaso y sin scroll. El terreno varía posiciones, tamaños, tonos y decoración. Aparecen ayudas temporales cada 22 segundos: vida (25 % máximo) o ralentización durante 8 segundos. WASD mueve y las flechas apuntan; los controles no interceptan la escritura en campos.
- Lexaria anima los 50 Lexarios existentes mediante respiración, anticipación, ataque y reacción al impacto sobre el atlas actual; refleja el recorte del rival sin invertir el atlas completo. Aumenta los textos y conecta formaciones de compañeros, ranking de clase, totales de victorias/derrotas e historial reciente (100 duelos almacenados, diez visibles). Son enfrentamientos asíncronos contra formaciones publicadas. Los rivales de laboratorio quedan fuera del ranking. Guardar y salir conserva la sesión de LenguArcade y vuelve al título de Lexaria.
- El coste del nivel general empieza en 1.000 XP y crece un 30 % por nivel, redondeado a múltiplos de 50. Conserva la XP previa. Los hitos de nivel, XP y nota se guardan permanentemente en una tabla accesible únicamente por funciones autenticadas; una bajada de nota no revoca el logro.
- La nota automática ya no aumenta por acumular XP o abrir sesiones. Con misiones activas: 40 % cumplimiento de objetivos, 40 % aciertos y 20 % avance, incluyendo los juegos asignados aún no practicados. Sin misiones: 65 % aciertos y 35 % avance. Los juegos evaluados pesan igual para que practicar reiteradamente uno fácil no oculte los otros. Alumno y profesor comparten curva y rúbrica; el detalle docente conserva las evaluaciones manuales existentes.
- El servidor evalúa Versópolis, Lexaria y Tierras desde la diferencia entre snapshots. Reenviar el mismo checkpoint no entrega XP, plumas ni intentos otra vez. Los eventos de progreso alimentan las misiones de XP sin contar cada autoguardado como una nueva sesión.

Arte: herramientas integradas de generación de imágenes; atlas con alfa y WebP en `games/tierras_de_tinta/assets/{heroes,enemies,environment,refuge}-cartoon-v3.webp`. Prompts y especificaciones en `docs/game-notes/tierras-de-tinta-art-v3.md`. Se conserva el arte anterior para reversión.

Publicación del núcleo: código preparado para el despliegue estable de Apps Script. Este entorno no tiene credenciales de clasp; los cambios del runner, las tarjetas y el perfil necesitan `apps:publish` desde una sesión autenticada. La comprobación visual en alumno/profesor reales queda pendiente y no se sustituye por las pruebas de VM.


## 2026-10-01 · Integridad de XP y plumas

- Corregido un fallo de Battlegrafía que podía volver a premiar todos los logros ya desbloqueados en cada checkpoint y generar saltos repetidos de hasta +450 XP sin avance real.
- La economía de LenguArcade pasa a ser autoritativa en servidor: save-progress ignora XP/plumas enviados por el navegador y calcula recompensas a partir de la diferencia entre el snapshot persistido anterior y el nuevo.
- Battlegrafía, Rayuela y Entre Líneas tienen cálculo específico por avance real; Versópolis, Lexaria y Tierras conservan sus snapshots específicos; el resto de juegos usa métricas normalizadas de aciertos/intentos.
- Un checkpoint idéntico otorga 0 XP y 0 plumas. Los logros reportados por cliente se conservan como metadatos, pero no acuñan XP de plataforma.
- Añadidos límites de integridad globales de 180 XP/minuto y 900 XP/10 minutos, además de 15/60 plumas, para bloquear ráfagas manipuladas o bucles de guardado. Los eventos guardan si la protección ha limitado una recompensa.
- Añadida la comprobación automática scripts/check-xp-integrity.mjs al conjunto de CI.


## 2026-10-01 · Seguimiento de misiones, ranking y ordenación

- El panel del profesor muestra cuántos alumnos han completado cada misión y quiénes son, con progreso individual y porcentaje de cumplimiento.
- Los talleres publicados muestran el cumplimiento del objetivo de XP por alumno y quiénes ya lo han alcanzado.
- La tabla de Alumnos puede ordenarse por nombre, clase, XP, nivel, sesiones, juegos, precisión o nota, en ambos sentidos.
- La web del alumno carga el ranking real de su clase y destaca su posición.
- El alumno dispone de historial de resultados de misiones y de los logros generales de LenguArcade con fecha de desbloqueo.
- Ranking y misiones se refrescan al volver a sus pantallas sin exigir una recarga manual completa.

## 2026-10-05 · Panel profesor: Juegos unificados
- Una fila por juego combina portada, acceso, sesiones registradas y acciones existentes.
- Usa el banner recibido del catálogo y muestra un fondo con icono si falta o falla.
- Selectores de clase y juego en Hoy, filtros y Juegos con menú propio y navegación por teclado.
- Lexitrama utiliza una brújula en el panel docente, diferenciándose de Lexaria.
- Sin cambios de backend, permisos, catálogo, autenticación ni juegos.

## 2026-10-05 · Colección unificada de portadas
- Dieciséis ilustraciones horizontales nuevas: fantasía pintada, luz cinematográfica y color propio por juego.
- Portadas versionadas en lenguarcade-assets, conservando todas las rutas antiguas.
- Catálogo canónico y paneles alumno/profesor apuntan a la misma colección; las vistas con caché antigua también usan las nuevas portadas.
- Títulos en HTML para conservar legibilidad y accesibilidad; sin cambios de mecánicas, permisos ni guardados.

## 2026-10-05 · Portadas diversas y sello LenguArcade
- Mezcla de atmósfera y títulos legibles, con escenarios, paletas y composiciones diferentes para los dieciséis juegos.
- Colección v3 versionada; v1 y v2 se conservan.
- Distintivo común en tarjetas alumno/profesor usando el logo real, separado de la ilustración para mantenerlo idéntico y legible.
- Sin cambios de partidas, permisos, progreso ni mecánicas.

## 2026-10-08 · Salir vuelve al inicio de cada juego
- Los botones internos de salida vuelven al menú propio en FORJA, Versópolis, Lexitrama, Sopa de Tinta, Play the Word, Batalla verbal y Conjuga y apuesta.
- Guardianes de la Biblioteca: el botón de salida de pausa vuelve al inicio en lugar de mostrar un aviso de integración futura.
- Conservados los guardados, checkpoints y resultados. Las solicitudes explícitas de cierre de LenguArcade mantienen su protocolo independiente.
- Lexitrama pausa reloj y ataques de jefe cuando la expedición está en el menú.
- Revisados los juegos restantes: sus botones ya vuelven al menú propio o no exponen salida interna al catálogo.

## 2026-10-08 · Botones de menú sin duplicados
- FORJA conserva Menú y elimina los dos botones de salida redundantes, incluido el oculto del título.
- Lexitrama conserva Menú en cada pantalla y elimina la salida adicional de cabecera; centraliza persistencia y checkpoint en la navegación al menú.
- Sopa de Tinta conserva Pausa / Café y las vueltas de cada pantalla; elimina la salida de cabecera.
- Batalla verbal elimina Salir de su propia pantalla inicial, donde no tenía destino distinto.
- Se mantienen las vueltas al menú en ventanas de pausa y pantallas finales: corresponden a contextos diferentes.

## 2026-10-08 · Carpeta de FORJA
- Código, pruebas, documentación y manifest trasladados a `games/forja/`; notas propias en `docs/game-notes/forja/`.
- Se conserva el gameId `lexoma` y las claves de almacenamiento para mantener todos los progresos existentes.
- `games/lexoma/` queda como alias de compatibilidad para el catálogo ya desplegado; redirige al juego actual conservando query, hash y bootstrap. La portada antigua mantiene su URL.
- Sin cambios del catálogo desplegado, backend ni Apps Script: los enlaces existentes funcionan mediante la redirección.

## 2026-10-08 · Entrar en los juegos del tablón
- Todos los botones de juegos abiertos muestran «Entrar», con o sin partidas previas, también al restaurar la caché, guardar progreso y actualizar disponibilidad.
- Apps Script y Supabase entregan la misma etiqueta; se conservan los avisos de juegos cerrados.

## XP transparente y recompensas aplazadas · 2026-10-10
- El panel del alumno explica las reglas de XP de los 16 juegos oficiales.
- El backend registra en cada evento la regla aplicada, la XP solicitada, otorgada y pendiente.
- El límite antispam conserva el excedente en el progreso del juego y lo entrega en un guardado posterior de ese mismo juego; ningún límite lo elimina silenciosamente.
- Los eventos que otorgan XP o plumas se registran incluso si el cliente solicitó un guardado silencioso.
- El seguimiento de objetivos de taller muestra el progreso de todo el alumnado de la clase.

## +5 automático por reto completado · 2026-10-10
- Cada guardado consulta los talleres activos del alumno y suma el XP de los juegos seleccionados desde el inicio de la sesión, igual que el panel docente.
- Al alcanzar `target_xp`, LenguArcade envía al receptor del Marcador la identidad vinculada del perfil y un ID de operación estable; el marcador registra `CAT1` (+5) y deduplica los reintentos.
- El envío queda inactivo si faltan `FLEET_MARKER_WEBHOOK_URL` o `FLEET_MARKER_WEBHOOK_SECRET` en Supabase. El receptor exige la misma clave en `LENGUARCADE_FLEET_WEBHOOK_SECRET` de Apps Script.
- La activación requiere desplegar una versión del receptor accesible desde Supabase; todavía no se han aplicado puntos reales.
## 2026-10-10 · Navegación del taller y progreso de Maniacgrafía

- Los accesos cruzados «Planificar taller» y «Abrir retos y misiones» cambian de pantalla mediante la navegación del panel, que mantiene ambas secciones ocultas hasta activarlas.
- Maniacgrafía no envía `metrics.percentage`; el cálculo compartido deriva el avance de palabras acertadas y mundos de aventura (`1.000` aciertos equivalen al 100 %), manteniendo el progreso previo.
- Cada activación del taller se conserva en `workshop_runs`, con fecha de cierre, juegos y objetivo propios; retirarla ya no borra su resultado.
- Al abrir el planificador, las activaciones previas de la hoja de talleres se reconstruyen hasta la siguiente activación de esa clase. Se marcan provisionales y no generan +5 retroactivo.
- Los talleres nuevos pueden conceder +5 al completar el objetivo; los reintentos conservan el ID estable y el receptor puede deduplicarlos.
- Verificación: planificador, misiones, seguimiento, sintaxis del panel y progreso de Maniacgrafía (avance por palabras, aventura y monotonicidad).

## 2026-10-10 · Corrección del historial de retos de taller
- El panel docente pagina todos los eventos de actividad con orden estable; deja de truncar el seguimiento al límite de filas de Supabase.
- Las sesiones de disponibilidad sin objetivo de XP dejan de aparecer como retos completables.
- En reconstrucciones históricas, los cambios de plan de menos de un minuto se excluyen de los resultados; objetivos idénticos reactivados en ese mismo cambio se muestran como una sola ejecución provisional.
- Cada resultado indica su objetivo de XP para distinguir ejecuciones con el mismo título.
- Las reconstrucciones históricas siguen marcadas como provisionales; no se alteran ni se premian hasta revisar qué activación representa cada registro.

## 2026-10-10 · Premios de taller en la asignatura LenguArcade

- El cálculo del objetivo XP pagina todos los eventos con orden estable, también en talleres largos que superen el límite de filas de una consulta.
- Los talleres con el reto cumplido envían +5 (`CAT1`, «Deberes hechos») al marcador con la asignatura `LenguArcade`; todos los juegos elegidos comparten el mismo cálculo.
- Se conserva el identificador de operación estable para que reintentar un guardado no duplique el premio.

## 2026-10-10 · Revisión histórica y lista de resultados de taller

- El seguimiento muestra una sola fila por alumno en cada taller, con el XP obtenido y el estado del reto.
- `reviewed_at` permite retirar la advertencia de revisión sin convertir una reconstrucción histórica en una sesión premiable automáticamente.
- Se marcaron como revisados los registros que representan las cuatro sesiones de 2º ESO C y D verificadas y puntuadas manualmente; dos tramos contiguos de la misma sesión de 2º C comparten la revisión.


## 2026-10-14 · Conjuga y apuesta: reto inicial online y revancha

- Las nuevas salas online comienzan con un mismo ejercicio simultáneo que decide el primer jugador. La solución se muestra tras recibir ambas respuestas o agotar el tiempo.
- Empieza quien acierta primero según la recepción en el servidor; sin aciertos o con un empate exacto se sortea. El ejercicio inicial no modifica XP, fichas, estadísticas ni logros.
- Después se conserva el combate por turnos: dificultad y apuesta individuales, ayudas, rescate, guardado y recompensas existentes. Las salas antiguas y el modo local siguen funcionando.
- «Crear revancha» prepara una sala nueva con código para compartir y vuelve a exigir que ambos estén listos.
- Publicación pendiente: actualizar juntos el juego en Pages y la función `conjuga-online`. No hay cambios de esquema ni de Apps Script.

## 2026-10-15 · Lexitrama compartida (preparado, sin publicar)

- Cooperativo para dos alumnos o profesor y alumno de la misma clase: código de sala, preparación de ambos y recuperación tras recargar.
- Tablero fijo 7×7 y un objetivo elegido del banco pedagógico actual. Seis palabras compartidas en tres o cinco minutos; mínimo dos por jugador y máximo cuatro para que ambos aporten. Se admiten todas las palabras del banco que cumplan el objetivo, no solo las incrustadas.
- Rutas verificadas en servidor, autor visible en hallazgos y colores por jugador. Las palabras repetidas no suman ni penalizan.
- Salas con versión y reintento de conflictos; cierre y progreso individual en una transacción idempotente. Sin premios para la práctica docente.
- La expedición individual se guarda antes de conectar y queda pausada; el cooperativo no consume ni reemplaza sus letras, estrellas o estado.
- Integración acotada del runner para enrutar Lexitrama a su propia función, conservando Conjuga. Requiere migración, nueva Edge Function, Pages y actualización del despliegue estable de Apps Script.

## 2026-10-15 · Lexitrama sin diagonales

- Todas las palabras se trazan solo en horizontal y vertical en individual y cooperativo; se conservan los giros y se prohíben los saltos de fila.
- Selección, rutas, pistas y validaciones del servidor usan la misma regla. Las serpientes que generan tableros ya son ortogonales y siguen garantizando soluciones.
- Al recuperar una expedición individual, se comprueba que quede una solución ortogonal; solo si hace falta se reponen letras, manteniendo identidad, puntuación, progreso y carrera. Los hallazgos ya confirmados en salas compartidas se conservan.
- Actualizados ayuda, textos y versiones de caché del juego. Sin cambios de guardado, recompensas, Apps Script o esquema.

## 2026-10-15 · Misión de victoria en Forja

- Nuevo objetivo de taller `forja_easy_win`, disponible en «La primera gran forja» y en el editor: ganar las 7 rondas en Fácil. Los talleres existentes mantienen el objetivo por XP.
- Forja guarda la fecha y la identidad de la victoria; se conservan al continuar en infinito. Partidas antiguas sin evidencia fechada, derrotas y otras dificultades no cumplen el reto.
- Alumno, profesor y envío al marcador comparten el criterio temporal. Se reutilizan los 5 puntos de CAT1 y la clave idempotente del taller/alumno, incluso al reintentar.
- Requiere publicación coordinada: migración aditiva `20261015081030_workshop_forja_objective.sql`, funciones save-progress, teacher-dashboard, student-dashboard, student-access-state y núcleo Apps Script. No se ha aplicado a producción ni se ha abierto ninguna clase.

## 2026-10-15 · Forja lista y previsión de cada palabra

- El mensaje de la jugada anterior se retira cuando cambia el borrador, para mostrar el cálculo actual. Se conserva la animación del resultado y los errores hasta la siguiente edición.
- Forja pasa a `listo` por decisión del profesor. Catálogo canónico y manifiesto sincronizados, sin modificar progreso, puntuaciones ni guardados.

## 2026-10-22 — Un acierto, un ataque al Devorapalabras

- Nuevas sesiones de combate (configuración v2): cada acierto nuevo confirmado por el servidor causa un ataque, sin espera de 30 segundos. Un checkpoint con varios aciertos cuenta todos; comprar, desbloquear logros y recibir XP extra no causa daño.
- Vida de cada aparición multiplicada por tres respecto al equilibrio anterior. Clasificaciones de ronda y final ordenadas por ataques; conservan los premios extra de los tres primeros y la integración existente con Flotas.
- Los eventos guardan intervalos acumulados de aciertos calculados por el servidor. Los intervalos solapados, reintentos y eventos duplicados no añaden ataques repetidos; los aciertos cuentan aunque el límite de XP retrase su recompensa.
- Forja y Maniacgrafía envían checkpoints tras los cambios (500 ms de agrupación y una petición pendiente), sin esperar 12 segundos o al fin de partida. Maniacgrafía usa las palabras correctas acumuladas para no repetir aciertos al terminar o reiniciar una partida.
- Se mantienen las sesiones v1 y los resultados históricos. Las apariciones siguen ocultas hasta el combate. No se recalculan premios ni puntuaciones ya concedidas.


### 2026-10-28 · Galería anónima y valoración por exploración

Rayuela: alumno de prueba accede a las galerías publicadas de su organización con interfaz de alumno, sin autoría. Valorar exige descubrir al menos ceil(finales alcanzables/2), comprobado en el servidor. Los votos anteriores se conservan. Acceso de prueba limitado a Rayuela, sin cambiar matrículas.

## 2026-11-03 · Último Salto
- Alta oficial en pruebas. Veinte niveles, cuatro zonas y retos de acentuación y categorías gramaticales.
- XP central por nivel superado y mejora de estrellas. Las respuestas se registran en el progreso y los checkpoints no conceden XP.


### 2026-11-05 · Intercambio de Rayuela entre clases

Rayuela: 2.º ESO C y D pueden visitar y valorar el otro grupo cuando cada historia publicada de ambos tenga al menos 15 votos válidos. El acceso se verifica en el servidor; se conserva el requisito de descubrir la mitad de los finales alcanzables. La galería muestra el avance del desbloqueo.


### 2026-11-12 · Recuento de escenas de Rayuela

Rayuela: la galería diferencia las escenas escritas de las 81 casillas de la hoja original y señala las vacías. Los marcadores de caminos sin escribir no cuentan como escenas. Auditoría de las 13 hojas de 2.º D: 10 con 81; Detectives 72, Concesionario 75 y Golpe del millón 72, idénticos al contenido importado. Se preservan todos los proyectos y votos.


### 2026-11-12 · Media de la rayuela propia

Rayuela: los alumnos ven únicamente la valoración media global de las historias de las que son autores. El servidor omite esa media en las demás; no se exponen criterios desglosados ni votos individuales. El profesor mantiene su panel.
## 2026-11-25 · Retirada del Devorapalabras

- Se eliminan la plantilla, el panel y la proyección del profesor, y el aviso, el podio y el sondeo periódico del alumno.
- La función del evento responde 410 incluso a clientes antiguos; los servidores de talleres rechazan cualquier nueva configuración con `bossEnabled`.
- Una migración desactiva la marca del evento en talleres existentes y cierra batallas pendientes. No borra partidas, eventos de XP ni premios históricos. Retira las funciones SQL que liquidaban premios nuevos.
- Las simulaciones de 30 alumnos y la limitación de consultas del panel solo prueban el código con servicios simulados. La disponibilidad en la red escolar y EduSafe necesitan una prueba real con trazas de red y errores 504/546.
- En los registros de Supabase del 12 de noviembre (07:00–17:00 UTC) constan 5.895 respuestas 200 de `class-boss` y 51 errores 546; `save-progress` registró 176 errores 546 y `student-dashboard`, 219. Es evidencia de saturación o espera del backend durante aquel periodo, no una prueba sobre el filtro escolar.
## 2026-12-17 · Conexión intermitente y guardados confirmados

- La restauración del alumno reintenta una lectura temporalmente fallida y conserva la identidad Supabase si la red o el servicio no responde. Un error 503 no se presenta como sesión caducada.
- Las consultas de los juegos usan el token actualizado por otra pestaña cuando la identidad técnica rota. Si el guardado se confirma pero la recarga del panel falla, se confirma el guardado sin repetir el premio.
- La verificación común distingue ausencia real de sesión (401) de fallo de consulta a `app_sessions` o `profiles` (503). No se relajan la validación del JWT ni los permisos.
- Queda pendiente publicar el HTML de Apps Script y las funciones que importan `_shared/lenguarcade.ts`, además de una prueba de 30 alumnos en la red del colegio.
