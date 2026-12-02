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

## Pendientes

- D-002 (tipo de bono en E3): el tipo de bono se llama `BASICO` o `BONO_BASICO` (PROPUESTA). Decide: pendiente.
- D-004 (precedencia a las 22:05 en E2): al desbloquear P-018 con 19 % a las 22:05, gana `FUERA_DE_SERVICIO` sobre `BATERIA_INSUFICIENTE` (PROPUESTA). Decide: pendiente.

## Numeración

- P1: D-020 a D-029.
- P2: D-030 a D-049.
- P3: D-050 a D-069.
- P4: D-070 a D-089.
- P5: D-090 a D-109.
