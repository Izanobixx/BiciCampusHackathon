## ADDED Requirements

### Requirement: [E4-PANEL] Indicadores del panel de flota en pantalla
La web MUST mostrar en `/panel`, cuando `GET /api/panel` responde 200, la sección `Panel de flota` con `Disponibilidad` (un decimal y coma, `98,7 %`), `Viajes hoy`, `Ingresos` (euros con dos decimales desde `ingresosHoy` en céntimos, `0,00 €`), `Incidencias` (`<total> (<grave> grave)`, `graves` salvo con 1) y `Top salidas (7 d)`, sin recalcular los valores de la API. Con `top3` vacío MUST mostrar 'Todavía no hay salidas en los últimos 7 días'.

#### Scenario: [US-79] CA1 [E4-PANEL] u5 ve los indicadores del panel con los datos semilla
- **WHEN** u5 (X-Usuario u5) abre `/panel`, `GET /api/salud` da ahora 2026-12-01 09:10, `GET /api/panel` devuelve disponibilidad 100, vehiculosDisponibles 79, vehiculosOperativos 79, viajesHoy 0, ingresosHoy 0, incidenciasAbiertas { total: 1, grave: 1, leve: 0 } y top3 vacío, y la pantalla termina de cargar
- **THEN** se ve Disponibilidad '100,0 %', Viajes hoy '0', Ingresos '0,00 €', Incidencias '1 (1 grave)' y el Top salidas sin ninguna estación, con el texto 'Todavía no hay salidas en los últimos 7 días'

#### Scenario: [US-79] CA2 [E4-PANEL] u5 ve 98,7 % y 1 viaje tras desbloquear B-001
- **WHEN** u1 desbloquea B-001 a las 09:10 (POST /api/vehiculos/B-001/desbloquear responde 201), u5 abre `/panel` y `GET /api/panel` devuelve disponibilidad 98.7, vehiculosDisponibles 78, vehiculosOperativos 79, viajesHoy 1 e ingresosHoy 0
- **THEN** se ve Disponibilidad '98,7 %' y Viajes hoy '1'

### Requirement: [E4-R8] La pantalla solo muestra lo que el rol autoriza
La web MUST NOT decidir el rol por su cuenta: `Panel de flota` solo se muestra si `GET /api/panel` responde 200 y `Cola del operario` solo si `GET /api/incidencias` responde 200. Si los dos responden 409 `ROL_NO_AUTORIZADO`, MUST mostrar un aviso `role="status"` con el `message` y ' (ROL_NO_AUTORIZADO)' (D-080), sin indicadores, cola ni `Tomar`. Si solo uno responde 409, MUST omitir esa sección sin aviso.

#### Scenario: [US-79] CA3 [E4-R8] u1 no ve el panel ni la cola
- **WHEN** u1 abre `/panel` y la API responde 409 con code `ROL_NO_AUTORIZADO` tanto a `GET /api/panel` como a `GET /api/incidencias`, y la pantalla termina de cargar
- **THEN** se ve un aviso `role="status"` con el message de la API seguido de ' (ROL_NO_AUTORIZADO)' y no aparece la sección 'Panel de flota', ni la sección 'Cola del operario', ni ningún botón 'Tomar'

### Requirement: [E4-R10] Cola del operario en el orden de la API
La web MUST mostrar en `/panel`, cuando `GET /api/incidencias` responde 200, la sección `Cola del operario` con una fila por incidencia no `RESUELTA`, en el mismo orden en que las devuelve la API (GRAVE primero y luego por antigüedad, D-043) y sin reordenarlas. Cada fila MUST mostrar la gravedad (`GRAVE` o `LEVE`), el id del vehículo, el tipo en palabra (`Frenos`, `Luces`), la descripción entre comillas, el estado tal cual lo da la API y, si el estado es `ABIERTA`, el botón `Tomar`.

#### Scenario: [US-79] CA4 [E4-R10] u4 ve B-060 GRAVE antes que B-004 LEVE en la cola
- **WHEN** u4 (X-Usuario u4) abre `/panel` con `GET /api/incidencias` devolviendo, en este orden, INC-001 (B-060, FRENOS, GRAVE, ABIERTA, 'Freno trasero sin respuesta') e INC-002 (B-004, LUCES, LEVE, ABIERTA, 'Luz trasera no enciende' de u1), `GET /api/panel` respondiendo 409 `ROL_NO_AUTORIZADO`, y la pantalla termina de cargar
- **THEN** la lista muestra primero la fila de B-060 con 'Frenos', 'GRAVE' y 'ABIERTA' y después la de B-004 con 'Luces', 'LEVE' y 'ABIERTA', cada una con el botón 'Tomar', y no se ve la sección 'Panel de flota' ni aviso de rol

### Requirement: [E4-R9] Tomar una incidencia desde la cola
Al pulsar `Tomar` en una fila `ABIERTA` la web MUST enviar `PATCH /api/incidencias/:id` con `{ estado: "EN_REPARACION" }` y el `id` público de la incidencia (D-066) y, con 200, reconsultar la cola y mostrar la fila con `EN_REPARACION` y sin `Tomar`. Con un error de la API MUST mostrar un aviso `role="status"` con `message` y `(code)` (D-080) y reconsultar la cola. La web MUST NOT ofrecer saltar de `ABIERTA` a `RESUELTA`.

#### Scenario: [US-79] CA5 [E4-R9] u4 pulsa Tomar en B-060 y pasa a EN_REPARACION
- **WHEN** u4 ve la cola con INC-001 (B-060, Frenos, GRAVE, ABIERTA) e INC-002 (B-004, Luces, LEVE, ABIERTA), pulsa 'Tomar' en la fila de B-060 y la API responde 200 a `PATCH /api/incidencias/INC-001` con incidencia.estado=EN_REPARACION
- **THEN** la petición lleva el cuerpo { estado: "EN_REPARACION" }, la fila de B-060 muestra 'EN_REPARACION' sin botón 'Tomar' y la fila de B-004 sigue mostrando 'ABIERTA' con su botón 'Tomar'
