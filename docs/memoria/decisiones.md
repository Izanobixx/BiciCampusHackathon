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

## Pendientes

- D-002 (tipo de bono en E3): el tipo de bono se llama `BASICO` o `BONO_BASICO` (PROPUESTA). Decide: pendiente.
- D-004 (precedencia a las 22:05 en E2): al desbloquear P-018 con 19 % a las 22:05, gana `FUERA_DE_SERVICIO` sobre `BATERIA_INSUFICIENTE` (PROPUESTA). Decide: pendiente.

## Numeración

- P1: D-020 a D-029.
- P2: D-030 a D-049.
- P3: D-050 a D-069.
- P4: D-070 a D-089.
- P5: D-090 a D-109.
