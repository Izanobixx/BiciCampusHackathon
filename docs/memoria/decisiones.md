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

## Pendientes

- D-002 (tipo de bono en E3): el tipo de bono se llama `BASICO` o `BONO_BASICO` (PROPUESTA). Decide: pendiente.

## Numeración

- P1: D-020 a D-029.
- P2: D-030 a D-049.
- P3: D-050 a D-069.
- P4: D-070 a D-089.
- P5: D-090 a D-109.
