## ADDED Requirements

### Requirement: [E4-PANEL] Solo el GESTOR consulta el panel
El sistema MUST responder 409 `ROL_NO_AUTORIZADO` a `GET /api/panel` si el usuario de `X-Usuario` no es GESTOR (u1 a u4 en la semilla). Sin `X-Usuario` responde 422 `PARAMETRO_INVALIDO` (D-097). El rol se comprueba contra la columna `usuarios.rol` (D-036).

#### Scenario: [US-60] CA2 [E4-PANEL] u1 recibe ROL_NO_AUTORIZADO en el panel
- **WHEN** el estado es el semilla y u1 hace GET /api/panel
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-60] CA3 [E4-PANEL] u4 recibe ROL_NO_AUTORIZADO en el panel
- **WHEN** el estado es el semilla y u4 hace GET /api/panel
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

### Requirement: [E4-PANEL] El panel muestra los indicadores de la flota
El sistema MUST responder 200 a `GET /api/panel` del GESTOR con `disponibilidad`, `vehiculosDisponibles`, `vehiculosOperativos`, `viajesHoy`, `ingresosHoy` (en céntimos, D-000), `incidenciasAbiertas` (`{ total, grave, leve }`, con las ABIERTA y EN_REPARACION) y `top3` (D-045, D-036). Con el estado semilla y el reloj a 2026-12-01 09:10 la respuesta MUST ser la de un día sin actividad.

#### Scenario: [US-60] CA1 [E4-PANEL] u5 ve el panel con el estado semilla
- **WHEN** el estado es el semilla, el reloj marca 2026-12-01 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=100,0 % (79 de 79); viajesHoy=0; ingresosHoy=0; incidenciasAbiertas=1 (GRAVE=1; LEVE=0); top3=[]

### Requirement: [E4-PANEL] Disponibilidad de la flota con un decimal half-up
El sistema MUST calcular `disponibilidad` como los vehículos DISPONIBLE entre (vehículos totales menos AVERIADO), por 100, redondeada a 1 decimal con half-up (D-049). Un vehículo RESERVADO o EN_USO cuenta en el denominador y no en el numerador. Si el denominador es 0, `disponibilidad` MUST ser 0,0 (D-045).

#### Scenario: [US-60] CA4 [E4-PANEL] disponibilidad 98,7 % tras desbloquear B-001
- **WHEN** u1 desbloquea B-001 a las 09:10 y B-001 está EN_USO y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=98,7 % (78 de 79); viajesHoy=1

#### Scenario: [US-60] CA5 [E4-PANEL] disponibilidad 97,5 % con B-001 y B-002 EN_USO
- **WHEN** u1 y u2 desbloquean B-001 y B-002 (EN_USO) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=97,5 % (77 de 79); viajesHoy=2

#### Scenario: [US-60] CA6 [E4-PANEL] una reserva sin desbloquear no cuenta como viaje
- **WHEN** u1 reserva B-001 (RESERVADO, sin desbloquear) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=98,7 % (78 de 79); viajesHoy=0

#### Scenario: [US-60] CA7 [E4-PANEL] disponibilidad 0,0 % con los 80 vehículos AVERIADO
- **WHEN** los 80 vehículos están AVERIADO (0 DISPONIBLE y denominador 0) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=0,0 % (0 de 0)

#### Scenario: [US-60] CA8 [E4-PANEL] disponibilidad 98,8 % redondeada half-up con 79 de 80
- **WHEN** la incidencia de B-060 está RESUELTA y B-060 DISPONIBLE en ST-08 (80 vehículos), u1 desbloquea B-001 (EN_USO) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=98,8 % (79 de 80; 98,75 redondeado half-up); viajesHoy=1

### Requirement: [E4-PANEL] Viajes e ingresos del día natural
El sistema MUST contar en `viajesHoy` los préstamos, EN_CURSO o FINALIZADO, cuyo `inicio` cae en el día natural en Europe/Madrid del reloj (de 00:00:00 inclusive a 24:00:00 exclusive). El sistema MUST sumar en `ingresosHoy`, en céntimos, `importeCent` más `recargoCent` de los préstamos FINALIZADO cuyo `fin` cae en ese día; un préstamo EN_CURSO no ingresa. Viaje e ingreso se cuentan cada uno por su propia fecha (D-045, D-036).

#### Scenario: [US-61] CA1 [E4-PANEL] ingresosHoy=200 con un viaje de 10 min finalizado
- **WHEN** u1 desbloqueó P-001 a las 09:00 y lo devolvió a las 09:10 en ST-01 (10 min, importeCent=200) y u5 hace GET /api/panel
- **THEN** responde 200 con ingresosHoy=200; viajesHoy=1

#### Scenario: [US-61] CA2 [E4-PANEL] ingresosHoy=1100 con un viaje excedido de 250 min
- **WHEN** u1 desbloqueó P-001 a las 07:10 y lo devolvió a las 11:20 en ST-01 (250 min, excedido; importeCent=600; recargoCent=500), el reloj marca 11:25, con tope_diario_cent=600 y recargo_cent=500, y u5 hace GET /api/panel
- **THEN** responde 200 con ingresosHoy=1100; viajesHoy=1

#### Scenario: [US-61] CA3 [E4-PANEL] un préstamo EN_CURSO cuenta como viaje y no como ingreso
- **WHEN** u1 tiene un préstamo EN_CURSO de P-001 desde las 09:00 (sin finalizar) y u5 hace GET /api/panel
- **THEN** responde 200 con ingresosHoy=0; viajesHoy=1

#### Scenario: [US-61] CA4 [E4-PANEL] un préstamo del 30-nov no cuenta hoy
- **WHEN** el préstamo de u1 con B-001 se inició el 30-nov-2026 21:50 y se finalizó el 30-nov-2026 21:59 y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=0; ingresosHoy=0

#### Scenario: [US-61] CA5 [E4-PANEL] el ingreso cuenta el día del fin y el viaje el día del inicio
- **WHEN** el préstamo de u1 con B-001 se inició el 30-nov-2026 21:30 y se finalizó el 1-dic-2026 09:00 (690 min, excedido; importeCent=600; recargoCent=500), con tope_diario_cent=600 y recargo_cent=500, y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=0; ingresosHoy=1100

#### Scenario: [US-61] CA6 [E4-PANEL] un préstamo iniciado a las 00:00:00 cuenta como viaje de hoy
- **WHEN** el préstamo FINALIZADO de P-001 de u1 se inició el 1-dic-2026 00:00:00 y se finalizó a las 00:10:00 (importeCent=200), el reloj marca 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=1; ingresosHoy=200

#### Scenario: [US-61] CA7 [E4-PANEL] un préstamo iniciado a las 23:59:59 del día anterior no cuenta como viaje
- **WHEN** el préstamo FINALIZADO de P-001 de u1 se inició el 30-nov-2026 23:59:59 y se finalizó el 1-dic-2026 00:09:59 (importeCent=200), el reloj marca 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=0; ingresosHoy=200

#### Scenario: [US-61] CA8 [E4-PANEL] un viaje con GRAVE del titular suma viaje y 0 de ingresos
- **WHEN** u1 sin bono desbloqueó P-002 a las 09:00, reportó PINCHAZO (GRAVE) a las 09:05 y lo devolvió a las 09:10 en ST-01 (importeCent=0; recargoCent=0) y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=1; ingresosHoy=0

### Requirement: [E4-PANEL] Top 3 de estaciones con más salidas en 168 horas
El sistema MUST devolver en `top3` hasta 3 estaciones, ordenadas por salidas descendente y, en empate, por id de estación ascendente. Una salida es un préstamo, EN_CURSO o FINALIZADO, con `estacionOrigenId` en esa estación. Solo cuentan las salidas con `inicio` posterior al reloj menos 168 horas: una salida hace exactamente 168 h no cuenta (D-045, D-054, D-057). Cada elemento lleva `estacionId`, `nombre` y `salidas`; sin salidas, `top3` es `[]`.

#### Scenario: [US-62] CA1 [E4-PANEL] top3=ST-01,ST-06,ST-03 con 3, 2 y 1 salidas
- **WHEN** hay préstamos de los últimos 7 días con salida en ST-01 (3), ST-06 (2) y ST-03 (1) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01,ST-06,ST-03

#### Scenario: [US-62] CA2 [E4-PANEL] ST-05 con 1 salida queda fuera del top3
- **WHEN** hay préstamos de los últimos 7 días con salida en ST-01 (4), ST-06 (3), ST-03 (2) y ST-05 (1) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01,ST-06,ST-03; ST-05 queda fuera

#### Scenario: [US-62] CA3 [E4-PANEL] las salidas de hace 8 días no cuentan
- **WHEN** hay 5 préstamos con salida en ST-02 el 23-nov-2026 09:10 (8 días antes) y 1 salida en ST-01 el 1-dic y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01

#### Scenario: [US-62] CA4 [E4-PANEL] un préstamo EN_CURSO cuenta para el top3
- **WHEN** u1 desbloquea B-001 de ST-01 a las 09:10 (EN_USO) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01

#### Scenario: [US-62] CA5 [E4-PANEL] el empate se desempata por id de estación
- **WHEN** hay préstamos de los últimos 7 días con 2 salidas cada una en ST-05, ST-03, ST-08 y ST-01 (empate) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01,ST-03,ST-05 (desempate por id de estación); ST-08 queda fuera

#### Scenario: [US-62] CA6 [E4-PANEL] una salida hace exactamente 168 h no cuenta
- **WHEN** hay 1 préstamo con salida en ST-02 el 24-nov-2026 09:10:00 (exactamente 168 h antes del reloj 09:10) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=[]

#### Scenario: [US-62] CA7 [E4-PANEL] una salida hace 167 h 59 min 59 s sí cuenta
- **WHEN** hay 1 préstamo con salida en ST-04 el 24-nov-2026 09:10:01 (167 h 59 min 59 s antes del reloj 09:10) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-04

### Requirement: [E4-R5] Una incidencia GRAVE deja AVERIADO el vehículo y anula la reserva
El sistema MUST dejar AVERIADO un vehículo DISPONIBLE o RESERVADO al admitir (201) una incidencia GRAVE, y el 201 MUST devolver `vehiculo.estado` ya actualizado. Si estaba RESERVADO, la reserva ACTIVA MUST pasar a `ANULADA` (D-040). Sobre un AVERIADO o un EN_USO la GRAVE se admite sin cambiar el estado (el efecto al devolver es de e4-efectos). Un reporte rechazado no cambia nada (D-038).

#### Scenario: [US-69] CA1 [E4-R5] PINCHAZO en B-003 lo deja AVERIADO
- **WHEN** B-003 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-003/incidencias {tipo: PINCHAZO, descripcion: "Rueda delantera pinchada"}
- **THEN** responde 201 y B-003 pasa a AVERIADO; gravedad=GRAVE

#### Scenario: [US-69] CA2 [E4-R5] FRENOS en B-001 lo deja AVERIADO
- **WHEN** B-001 está DISPONIBLE y u1 hace POST /api/vehiculos/B-001/incidencias {tipo: FRENOS, descripcion: "Freno delantero flojo"}
- **THEN** responde 201 y B-001 pasa a AVERIADO; gravedad=GRAVE

#### Scenario: [US-69] CA3 [E4-R5] FRENOS en el patinete P-002 lo deja AVERIADO
- **WHEN** P-002 es un PATINETE DISPONIBLE y u1 hace POST /api/vehiculos/P-002/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"}
- **THEN** responde 201 y P-002 pasa a AVERIADO; gravedad=GRAVE

#### Scenario: [US-69] CA4 [E4-R5] GRAVE de u2 sobre B-007 RESERVADO anula la reserva de u1
- **WHEN** B-007 está RESERVADO por u1 (reserva ACTIVA, 09:10) y u2 hace POST /api/vehiculos/B-007/incidencias {tipo: FRENOS, descripcion: "Frenos rotos"}
- **THEN** responde 201 y B-007 pasa a AVERIADO; la reserva de u1 queda ANULADA

#### Scenario: [US-69] CA5 [E4-R5] u1 reserva B-008 tras anularse su reserva de B-007
- **WHEN** B-007 está AVERIADO tras la GRAVE de u2, la reserva de u1 está anulada, u1 no tiene reserva ni préstamo y u1 hace POST /api/vehiculos/B-008/reservar
- **THEN** responde 201 y B-008 pasa a RESERVADO

#### Scenario: [US-69] CA6 [E4-R5] u1 no puede desbloquear B-007 anulada
- **WHEN** B-007 está RESERVADO por u1, una GRAVE de u2 lo deja AVERIADO y anula la reserva y u1 hace POST /api/vehiculos/B-007/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-007 sigue AVERIADO

### Requirement: [E4-R7] Un vehículo AVERIADO no se puede reservar ni desbloquear
El sistema MUST responder 409 `VEHICULO_NO_DISPONIBLE` a reservar o desbloquear un vehículo AVERIADO por una incidencia GRAVE, sea quien sea el reportero, y el vehículo MUST seguir AVERIADO (E2-R2). El cobro a cero del viaje del titular con una GRAVE en curso es de e4-efectos (US-71).

#### Scenario: [US-69] CA7 [E4-R7] u2 no puede reservar B-003 AVERIADO
- **WHEN** B-003 está AVERIADO por el PINCHAZO de u1, u2 no tiene reserva ni préstamo y u2 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-003 sigue AVERIADO

#### Scenario: [US-69] CA8 [E4-R7] u1 no puede desbloquear B-003 AVERIADO
- **WHEN** B-003 está AVERIADO por el PINCHAZO de u2, u1 no tiene reserva y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-003 sigue AVERIADO
