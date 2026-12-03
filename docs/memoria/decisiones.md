# Decisiones del proyecto

Este documento lo leen todos los agentes. Solo lo escribe el orquestador, después de que responda una persona. Formato C5: `- D-xxx (tema): decisión. Decide: quién, fecha.` Si la línea lleva "(PROPUESTA)", no está decidida.

## Glosario

- **Estación**: punto fijo de recogida y devolución, con un número limitado de **docks** (plazas de aparcamiento).
- **Dock**: plaza de una estación. Un dock libre es una plaza sin vehículo.
- **Vehículo**: una `BICI` (id `B-001`, `B-002` y siguientes) o un `PATINETE` eléctrico (id `P-001`, `P-002` y siguientes, con batería).
- **Reserva**: bloqueo de un vehículo durante **10 minutos** antes de desbloquearlo.
- **Préstamo (viaje)**: uso de un vehículo desde el desbloqueo hasta la devolución. Código legible `BC-7K3Q`.
- **Bono**: suscripción con ventajas de tarifa (E3).
- **Incidencia**: avería o problema reportado sobre un vehículo (E4).

## Decisiones

- D-000 (todas): reloj inyectable con la cabecera `X-Reloj`, usuario demo por `X-Usuario`, importes en céntimos, valores de negocio en `negocio.ts` y reglas como lista ordenada de validadores. Decide: equipo, 2026-12-01.
- D-001 (status HTTP): 422 para entrada inválida (`DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE`, `FECHA_NO_PERMITIDA`, `PARAMETRO_INVALIDO`) y 409 para conflictos de estado (el resto). Excepciones: D-003 (404) y D-006 (500). Decide: equipo, 2026-12-02.
- D-003 (recurso inexistente): `GET /estaciones/:id` y `GET /vehiculos?estacionId=` con una estación inexistente o inactiva devuelven 404 con `NO_ENCONTRADO`. Decide: equipo, 2026-12-02.
- D-005 (E1-R6 y E2-R5): un único parámetro `bateriaMinimaPct = 20` en `negocio.ts` para las dos reglas. Decide: equipo, 2026-12-02.
- D-006 (errores no previstos): 500 con `ERROR_INTERNO` y un mensaje genérico, sin detalles internos. Decide: equipo, 2026-12-02.
- D-007 (E1-R2): `docksLibres = max(0, capacidad - vehículos en la estación)`. Un vehículo EN_USO siempre tiene `estacionId = null`. Decide: equipo, 2026-12-02.
- D-008 (E1-R3): un patinete DISPONIBLE con batería menor que `bateriaMinimaPct` cuenta en `patinetesDisponibles`, porque R3 solo mira el estado. Decide: equipo, 2026-12-02.
- D-009 (E1-R5): `bateriaMin` no entero o fuera de 0 a 100, `tipo` desconocido o `soloDisponibles` distinto de true o false devuelven 422 con `PARAMETRO_INVALIDO`. Si se omite, `soloDisponibles` vale false. La búsqueda solo devuelve vehículos que están en una estación. Decide: equipo, 2026-12-02.
- D-010 (E1-R6): `reservable` es true si el vehículo está DISPONIBLE y es una bici o tiene batería igual o mayor que `bateriaMinimaPct`. La marca se llama `bateriaBaja` y es boolean. Decide: equipo, 2026-12-02.
- D-011 (E1-R7): los nombres se ordenan con `localeCompare(nombre, 'es', { sensitivity: 'base' })`. Manda la regla, no el wireframe: "Acceso Camino de Vera" va antes que "Ágora". Decide: equipo, 2026-12-02.
- D-012 (orden de ids): orden natural, primero el prefijo y después la parte numérica (B-001 a B-060 y luego P-001 a P-020). Los nombres empatados se desempatan por id. Decide: equipo, 2026-12-02.
- D-013 (validación): si fallan a la vez, primero 422 (parámetros) y después 404 (recurso). `bateriaBaja` es true en un patinete con batería menor que `bateriaMinimaPct`, en cualquier estado. Decide: equipo, 2026-12-02.
- D-014 (planificación): un escenario que necesita un endpoint de otra épica se traslada a esa épica y se anota en `docs/trabajo/dependencias.md`. Decide: equipo, 2026-12-02.
- D-015 (pantallas): cada épica con wireframes tiene su change `<épica>-web` en la última ola. Decide: equipo, 2026-12-02.
- D-016 (X-Reloj en producción): la cabecera `X-Reloj` solo se acepta fuera de producción (NODE_ENV distinto de production). Decide: Izan, 2026-12-02.
- D-070 (E2-R1, horario): los límites 07:00:00 y 22:00:00 están permitidos y 22:00:01 es `FUERA_DE_SERVICIO`. A las 22:05 con P-018 al 19 % gana `FUERA_DE_SERVICIO` sobre `BATERIA_INSUFICIENTE` (cierra D-004). Desbloquear a las 22:03 una reserva hecha a las 21:55 devuelve `FUERA_DE_SERVICIO`. Decide: Mario, 2026-12-02.
- D-071 (E2-R2, disponibilidad y roles): reservar un vehículo ya reservado por el mismo usuario devuelve `VEHICULO_NO_DISPONIBLE`. u4 (OPERARIO) y u5 (GESTOR) pueden reservar y desbloquear: E2 no restringe por rol. Decide: Mario, 2026-12-02.
- D-072 (E2-R3, fin del bloqueo): a las 12:00:00 del 27-nov u3 ya no está bloqueada. Cómo se muestra el bloqueo en pantalla lo decide E3. Decide: Mario, 2026-12-02.
- D-073 (E2-R6, caducidad): una reserva con `ahora >= expiraEn` está caducada (a las 09:20:00 ya lo está). Desbloquearla devuelve `RESERVA_CADUCADA` y no cuenta para `PRESTAMO_ACTIVO`. El estado del vehículo solo vuelve a `DISPONIBLE` cuando se ejecuta el proceso de mantenimiento; hasta entonces otro usuario recibe `VEHICULO_NO_DISPONIBLE`. El proceso es `POST /mantenimiento/ejecutar` con `X-Reloj` y devuelve 200. Antes del mantenimiento, u1 recibe `RESERVA_CADUCADA` cada vez que intenta desbloquear. El reintento después del mantenimiento queda como hueco. En pantalla, el aviso de reserva desaparece y al pulsar Desbloquear sale `RESERVA_CADUCADA`. Decide: Mario, 2026-12-02.
- D-074 (E2-R7 a R9, devolver): un préstamo inexistente o ya `FINALIZADO` devuelve 404 `NO_ENCONTRADO` (como D-003). Sin `estacionId` en el cuerpo, 422 `PARAMETRO_INVALIDO` (D-001). Una estación inexistente (ST-99) devuelve 409 `ESTACION_NO_OPERATIVA`. Si fallan varias, el orden es R7, R8, R9. Decide: Mario, 2026-12-02.
- D-075 (E2-R10, minutos): `minutos` es el redondeo hacia arriba de la duración real; con duración 0, `minutos = 0` y con 1 segundo, `minutos = 1`. Decide: Mario, 2026-12-02.
- D-076 (E2-R11, mínimo 0): la batería final es `max(0, batería - ⌊minutos/3⌋)`. Decide: Mario, 2026-12-02.
- D-077 (E2-R12, exceso): `excedido = true` solo si la duración supera 240 min; con exactamente 240 min no se marca. El proceso de mantenimiento marca cada préstamo una sola vez (idempotente). Decide: Mario, 2026-12-02.
- D-078 (E2, flujo sin regla): el selector de estaciones al devolver, la cuenta atrás de la reserva y la consulta del préstamo en curso no entran en los requisitos de E2 y se anotan en `docs/trabajo/dependencias.md` (D-014). El selector lista las estaciones activas; una llena da `ESTACION_LLENA` al devolver. Decide: Mario, 2026-12-02.
- D-050 (préstamos excedidos de u3 en el seed): los dos préstamos excedidos de u3 (2 y 20 de noviembre de 2026) son con B-001, desde y hacia ST-01, devueltos a las 12:00 Europe/Madrid; el bloqueo termina el 27-nov a las 12:00. Decide: Izan, 2026-12-02.
- D-051 (CR1 frente a D-009 y D-007): CR1 manda y sustituye a D-009 y D-007 en lo que choque. El catálogo lista los vehículos en estación y también los FUERA_DE_ESTACION (CR1-C8); los EN_USO no se listan. D-007 se amplía: `estacionId` es null en EN_USO y en FUERA_DE_ESTACION, y FUERA_DE_ESTACION lleva `zonaId`. El campo de zona se llama `zonaId`. El filtro `estado` admite DISPONIBLE, RESERVADO, AVERIADO y FUERA_DE_ESTACION; cualquier otro valor da 422 PARAMETRO_INVALIDO. Sin filtros, el listado devuelve todos los listables. Decide: Izan, 2026-12-02.
- D-052 (API de zonas): POST /api/zonas solo GESTOR, cuerpo { nombre, tipo }, responde 201; GET /api/zonas para cualquier rol, responde 200. `tipo` distinto de LIBRE o PROHIBIDA, o `nombre` vacío: 422 PARAMETRO_INVALIDO. Rol distinto de GESTOR al crear: 409 ROL_NO_AUTORIZADO (D-001). Al devolver: `zonaId` inexistente, 404 NO_ENCONTRADO; `zonaId` y `estacionId` a la vez, o ninguno de los dos, 422 PARAMETRO_INVALIDO. Decide: Izan, 2026-12-02.
- D-053 (recargo de devolución libre): 100 céntimos que se suman a `recargoCent` (si además hay exceso, 500 + 100 = 600). No se descuenta con bono ni cuenta para el tope diario (CR1-C5). Orden: importe con bono, después tope diario sobre el importe, y los recargos aparte. E4-R7 gana a esta decisión: una incidencia GRAVE del titular en su préstamo EN_CURSO pone a cero el importe y tampoco cobra el recargo de devolución libre. Decide: Izan, 2026-12-02.
- D-054 (ventana de devoluciones libres y recoger): la ventana de 7 días es móvil, las últimas 168 horas desde la devolución actual según el reloj inyectado; solo cuentan las devoluciones libres hechas, no las rechazadas. El OPERARIO solo puede recoger vehículos FUERA_DE_ESTACION; cualquier otro estado da 409 VEHICULO_NO_DISPONIBLE. Recoger responde 200. Precedencia: VEHICULO_NO_DISPONIBLE antes que BATERIA_INSUFICIENTE (primero el estado, luego la batería). Decide: Izan, 2026-12-02.
- D-055 (alta de zonas, CR1-C1): el id lo genera el servidor, siguiente libre con formato `Z-nn` (la primera nueva es `Z-04`). `nombre` o `tipo` ausentes: 422 PARAMETRO_INVALIDO. `nombre` repetido: se admite (201). Se comprueba primero el rol (409 ROL_NO_AUTORIZADO) y después la validación (422). Decide: Izan, 2026-12-02.
- D-056 (devolver, precedencia y zona inexistente, CR1-C2): gana NO_ES_TITULAR frente a `zonaId` inexistente o cuerpo vacío. Una bici con `zonaId` inexistente da DEVOLUCION_LIBRE_NO_PERMITIDA antes que NO_ENCONTRADO. Decide: Izan, 2026-12-02.
- D-057 (ventana de devoluciones libres, CR1-C6): una devolución libre hecha exactamente hace 168 h no cuenta; cuentan solo las posteriores a reloj menos 168 h. El límite de 3 no aplica a quien devuelve en estación: solo cuentan las devoluciones libres. Decide: Izan, 2026-12-02.
- D-058 (recoger, CR1-C7): orden ROL_NO_AUTORIZADO, VEHICULO_NO_DISPONIBLE, ESTACION_NO_OPERATIVA, ESTACION_LLENA. Sin horario (E2-R1 solo cubre reservar y desbloquear). Vehículo o estación inexistentes: 404 NO_ENCONTRADO; sin `estacionId`: 422 PARAMETRO_INVALIDO. Decide: Izan, 2026-12-02.
- D-059 (filtro estado del catálogo, CR1-C8): `estado` en minúsculas da 422 PARAMETRO_INVALIDO. `estado=FUERA_DE_ESTACION&soloDisponibles=true` da 200 con lista vacía, porque FUERA_DE_ESTACION no cuenta como disponible (CR1-C4). Decide: Izan, 2026-12-02.
- D-060 (destino de una devolución libre, CR1-C4): el Prestamo lleva `estacionDestinoId` null y `zonaId` informado; la columna `destino` del CSV de E5 muestra el `zonaId`. Decide: Izan, 2026-12-02.
- D-061 (incidencia GRAVE y FUERA_DE_ESTACION, CR1-C4): una GRAVE sobre un FUERA_DE_ESTACION, o en un EN_USO que se devuelve en zona libre, deja el vehículo AVERIADO conservando `zonaId` y con `estacionId` null. Al resolverla (E4-R11) vuelve a FUERA_DE_ESTACION con su `zonaId`, no a DISPONIBLE, porque no tiene estación; después el OPERARIO lo recoge como cualquier FUERA_DE_ESTACION. Decide: Izan, 2026-12-02.
- D-062 (devolución rechazada por zona prohibida, CR1-C3): no deja rastro; el préstamo sigue EN_CURSO sin cambios ni cobro. Decide: Izan, 2026-12-02.
- D-063 (pantalla de zonas): fuera de alcance de este CR; solo API (sin wireframe, y E0 limita GESTOR al panel de flota). Decide: Izan, 2026-12-02.
- D-064 (batería baja tras devolución libre, CR1-C4): el patinete sigue FUERA_DE_ESTACION y no reservable; lo resuelve el OPERARIO al recoger. No hay regla de recarga. Decide: Izan, 2026-12-02.
- D-065 (tope diario en viajes libres, E3-R3): el tope de 6,00 € se aplica al importe igual que en estación; el recargo queda fuera (CR1-C5). Decide: Izan, 2026-12-02.
- D-066 (cambio de estado de una incidencia, CR1-C4): la ruta y el status del cambio de estado de una incidencia los fija el arquitecto en la spec; el CR no los fija. Decide: Izan, 2026-12-02.
- D-067 (catálogo y AVERIADO sin estación, CR1-C8): un AVERIADO sin estación (`estacionId` null, con `zonaId`) solo aparece en el catálogo con `estado=AVERIADO` explícito, no sin filtro. Decide: Izan, 2026-12-02.
- D-068 (POST /mantenimiento/ejecutar, E2-R6 y E2-R12): lo puede llamar cualquier usuario autenticado, sin restricción por rol (coherente con D-071; no se usa ROL_NO_AUTORIZADO). La petición no lleva cuerpo y el reloj sale de X-Reloj (D-016). Responde 200 con { reservasCaducadas, prestamosExcedidos }, que cuentan solo lo que esa ejecución cambia: una segunda ejecución seguida devuelve 0 en ambos (idempotente, D-077). El endpoint no tiene errores propios ni codes nuevos. Decide: Izan, 2026-12-03.
- D-069 (CR2-W1, horario del proceso): los límites 07:00:00 y 22:00:00 están dentro del horario (D-070). Fuera de horario el proceso entero (crear tareas y cancelar de W10) devuelve 409 `FUERA_DE_SERVICIO`. La ruta y el status de éxito los fija el arquitecto en la spec (como D-066). Decide: Izan, 2026-12-03.
- D-090 (CR2-W2 y W3, cantidades): `reservable` sigue D-010 y `docksLibres` sigue D-007. Si `cantidad` sale 0 o negativa no se crea tarea. Si una estación cumple REPONER y RETIRAR a la vez se crean las dos. El ejemplo 5 (ST-07) es ilustrativo y no cuadra con la semilla: los tests usan un estado propio. Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).
- D-091 (CR2-W4, RECOGER y RECARGAR): RECARGAR lleva el `estacionId` de la estación del patinete; RECOGER lleva `null` si el vehículo está en una zona. Un AVERIADO sin estación (D-061) no genera RECOGER (D-054 lo limita a FUERA_DE_ESTACION). D-064 sigue vigente: RECARGAR solo aplica a patinetes DISPONIBLE en estación con batería menor que `bateriaMinimaPct` (D-005). Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).
- D-092 (CR2-W5, idempotencia): una tarea HECHA o CANCELADA permite crear otra del mismo tipo. Una tarea abierta no se actualiza aunque cambien `cantidad` o `prioridad`. Pueden coexistir una REPONER y una RETIRAR abiertas en la misma estación. Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).
- D-093 (CR2-W6 y W7, cola y tomar): solo el OPERARIO ve la cola (como E4-R8). Antigüedad: la más antigua primero, con desempate por `id`. El cupo de 3 cuenta solo las tareas ASIGNADA actuales, así que una HECHA libera cupo. Tomar una tarea que no está PENDIENTE devuelve 409 `TRANSICION_INVALIDA`. Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).
- D-094 (CR2-W8, completar): solo el OPERARIO que la tiene ASIGNADA puede completarla; en otro caso (otro operario o rol distinto) 409 `ROL_NO_AUTORIZADO` (D-001, como D-052). Si la tarea no está ASIGNADA, 409 `TRANSICION_INVALIDA`. Orden de errores: `ROL_NO_AUTORIZADO`, `VEHICULOS_INSUFICIENTES`, `VEHICULO_NO_DISPONIBLE`, `ESTACION_LLENA`. `vehiculoIds` vacío da `VEHICULOS_INSUFICIENTES`. Un vehículo que no está en el origen o no está DISPONIBLE da `VEHICULO_NO_DISPONIBLE` (también en RETIRAR). RECOGER sigue D-058 y D-054, sin horario. Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).
- D-095 (CR2-W9, cantidad con menos vehículos): con cantidad 4 y 1 vehículo la tarea se completa (200, pasa a HECHA); no se exige la cantidad completa, solo al menos 1 vehículo. `VEHICULOS_INSUFICIENTES` queda para 0 vehículos. Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).
- D-096 (CR2-W10 y W11, cancelación y panel): una tarea RECOGER o RECARGAR PENDIENTE pasa a CANCELADA cuando su condición ya no se cumple. Los KPI miden de `creadaEn` a `hechaEn`, en minutos redondeados hacia arriba (D-075); sin tareas HECHA el tiempo medio es 0. La ventana de 7 días es móvil, de 168 h (D-054). Los nombres de los campos los fija el arquitecto. W11 marca como MODIFICADA la historia del panel de E4. Decide: Izan, 2026-12-03 (bloque de Enric, usado por ausencia de Enric).

- D-030 (E1-R4, semáforo): el campo de la respuesta se llama `semaforo`, sin tilde, con valores `VACIA`, `NORMAL` y `LLENA`. Decide: Sergio, 2026-12-03.
- D-031 (E1-R5, parámetros inválidos): `tipo=bici` en minúsculas da 422 `PARAMETRO_INVALIDO`, igual que un tipo desconocido (D-009) y que `estado` en minúsculas (D-059). Un parámetro presente pero vacío (`bateriaMin=` o `estacionId=`) da 422 `PARAMETRO_INVALIDO`. Decide: Sergio, 2026-12-03.
- D-032 (E1-R2, sobrecapacidad): más vehículos que capacidad no es un estado válido. El `max(0, ...)` de D-007 es solo defensivo y no lleva escenario. Las estaciones llenas se preparan dentro del test con la db del arnés. Decide: Sergio, 2026-12-03.
- D-033 (E1-R1, estación inactiva): una estación inactiva no se lista, sus vehículos no aparecen en la búsqueda y `GET /estaciones/ST-09` da 404 `NO_ENCONTRADO` (D-003). Decide: Sergio, 2026-12-03.
- D-034 (E1 frente a CR1): E1 se construye como base, con D-007 y D-009 tal como están. D-051, D-059 y D-067 entran después como delta de CR1 (MODIFIED en el change cr1), no en E1. Decide: Sergio, 2026-12-03.
- D-035 (forma de las listas, E1): GET /api/estaciones devuelve { total, estaciones: [...] } y GET /api/vehiculos devuelve { total, vehiculos: [...] }. e1-estaciones crea la consulta base de vehículos y e1-busqueda la amplía con los filtros. Decide: Sergas, 2026-12-03.

## Pendientes

- D-002 (tipo de bono en E3): el tipo de bono se llama `BASICO` o `BONO_BASICO` (PROPUESTA). Decide: pendiente.

## Numeración

- P1: D-020 a D-029.
- P2: D-030 a D-049.
- P3: D-050 a D-069.
- P4: D-070 a D-089.
- P5: D-090 a D-109.
