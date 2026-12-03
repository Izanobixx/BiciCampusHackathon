## ADDED Requirements

### Requirement: [E2-R6] Reserva de reservaMin minutos
El sistema MUST dejar una reserva ACTIVA durante `reservaMin` minutos (`expiraEn = now + reservaMin`). Desbloquear con `now < expiraEn` MUST pasar la reserva a CONSUMIDA y el vehículo a EN_USO.

#### Scenario: [US-31] CA1 [E2-R6] u1 reserva P-002 con expiraEn 09:20
- **WHEN** P-002 está DISPONIBLE con batería 96 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 201, P-002 pasa a RESERVADO, reserva.estado=ACTIVA y reserva.expiraEn=09:20

#### Scenario: [US-31] CA3 [E2-R6] u1 desbloquea P-002 a las 09:19 y la reserva pasa a CONSUMIDA
- **WHEN** P-002 está RESERVADO por u1 desde 09:10, el reloj marca 09:19 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 201, P-002 pasa a EN_USO y reserva.estado=CONSUMIDA

#### Scenario: [US-31] CA4 [E2-R6] u1 desbloquea P-002 a las 09:19:59 y la reserva pasa a CONSUMIDA
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:19:59 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 201, P-002 pasa a EN_USO y reserva.estado=CONSUMIDA

### Requirement: [E2-R6] Caducar la reserva con el proceso de mantenimiento
El sistema MUST caducar las reservas solo con `POST /api/mantenimiento/ejecutar`, sin cuerpo, con el reloj de `X-Reloj` y para cualquier usuario autenticado (D-068). Una reserva ACTIVA con `now >= expiraEn` MUST pasar a CADUCADA y su vehículo RESERVADO a DISPONIBLE (D-073). Una reserva con `now < expiraEn` o CONSUMIDA MUST NOT cambiar. Responde 200 con `{ reservasCaducadas, prestamosExcedidos }`, solo lo cambiado en esa ejecución.

#### Scenario: [US-31] CA2 [E2-R6] el mantenimiento a las 09:19 no caduca la reserva de P-002
- **WHEN** P-002 está RESERVADO por u1 desde 09:10, el reloj marca 09:19 (reserva_min=10) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con reservasCaducadas=0, P-002 sigue RESERVADO y reserva.estado=ACTIVA

#### Scenario: [US-31] CA5 [E2-R6] el mantenimiento a las 09:19:59 no caduca la reserva de P-002
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:19:59 (reserva_min=10) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con reservasCaducadas=0, P-002 sigue RESERVADO y reserva.estado=ACTIVA

#### Scenario: [US-31] CA6 [E2-R6] el mantenimiento a las 09:21 caduca la reserva de P-002
- **WHEN** P-002 está RESERVADO por u1 desde 09:10, el reloj marca 09:21 (reserva_min=10) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con reservasCaducadas=1 y prestamosExcedidos=0, P-002 pasa a DISPONIBLE y reserva.estado=CADUCADA

#### Scenario: [US-31] CA7 [E2-R6] el mantenimiento a las 09:20:00 caduca la reserva de P-002
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:20:00 (reserva_min=10) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con reservasCaducadas=1, P-002 pasa a DISPONIBLE y reserva.estado=CADUCADA

#### Scenario: [US-31] CA8 [E2-R6] el mantenimiento no toca P-003 EN_USO con reserva CONSUMIDA
- **WHEN** P-003 fue RESERVADO por u1 y desbloqueado a las 09:15 (reserva CONSUMIDA, P-003 EN_USO), el reloj marca 09:25 (reserva_min=10) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con reservasCaducadas=0, P-003 sigue EN_USO y reserva.estado=CONSUMIDA

### Requirement: [E2-R6] RESERVA_CADUCADA al desbloquear la reserva propia
El sistema MUST rechazar con 409 `RESERVA_CADUCADA` desbloquear un vehículo con reserva propia caducada: ACTIVA con `now >= expiraEn` sin mantenimiento (el vehículo sigue RESERVADO y se repite cada vez, D-073), o CADUCADA y aún no avisada. Tras avisar una CADUCADA, el siguiente desbloqueo MUST seguir el flujo normal. Esta regla MUST comprobarse tras `FUERA_DE_SERVICIO` y `VEHICULO_NO_DISPONIBLE`, y antes que `USUARIO_BLOQUEADO`.

#### Scenario: [US-32] CA1 [E2-R6] u1 recibe RESERVA_CADUCADA al desbloquear P-002 tras el mantenimiento de las 09:21
- **WHEN** la reserva de P-002 está CADUCADA tras el mantenimiento de las 09:21, P-002 está DISPONIBLE, el reloj marca 09:21 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 409 con code `RESERVA_CADUCADA` y P-002 sigue DISPONIBLE

#### Scenario: [US-32] CA2 [E2-R6] u1 recibe RESERVA_CADUCADA a las 09:21 sin mantenimiento previo
- **WHEN** P-002 está RESERVADO por u1 desde 09:10, el reloj marca 09:21, el mantenimiento no se ha ejecutado (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 409 con code `RESERVA_CADUCADA` y P-002 sigue RESERVADO

#### Scenario: [US-32] CA4 [E2-R6] u1 recibe RESERVA_CADUCADA a las 09:20:00 sin mantenimiento previo
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:20:00 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 409 con code `RESERVA_CADUCADA` y P-002 sigue RESERVADO

#### Scenario: [US-32] CA7 [E2-R6] u1 desbloquea P-002 tras recibir RESERVA_CADUCADA y ejecutarse el mantenimiento
- **WHEN** u1 recibió RESERVA_CADUCADA sobre P-002 (reserva de 09:10) tras el mantenimiento de las 09:21, P-002 está DISPONIBLE, el reloj marca 09:21 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 201, P-002 pasa a EN_USO y prestamo.estado=EN_CURSO

### Requirement: [E2-R6] Otros usuarios ante la reserva vencida
El sistema MUST dar 409 `VEHICULO_NO_DISPONIBLE` a otro usuario que reserve o desbloquee un vehículo RESERVADO con reserva vencida mientras el mantenimiento no se ejecute (D-073). Tras el mantenimiento, el vehículo DISPONIBLE MUST poder reservarse. Un rechazo no cambia el estado del vehículo.

#### Scenario: [US-32] CA3 [E2-R6] u2 reserva P-002 a las 09:22 tras la caducidad por mantenimiento
- **WHEN** la reserva de u1 sobre P-002 está CADUCADA tras el mantenimiento de las 09:21, P-002 está DISPONIBLE, el reloj marca 09:22 (reserva_min=10) y u2 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 201 y P-002 pasa a RESERVADO

#### Scenario: [US-32] CA5 [E2-R6] u2 no puede reservar P-002 a las 09:21 sin mantenimiento previo
- **WHEN** la reserva de u1 sobre P-002 es desde 09:10 (expiraEn 09:20), el reloj marca 09:21, el mantenimiento no se ha ejecutado (reserva_min=10) y u2 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y P-002 sigue RESERVADO

#### Scenario: [US-32] CA6 [E2-R6] u2 no puede desbloquear P-002 a las 09:21 sin mantenimiento previo
- **WHEN** la reserva de u1 sobre P-002 es desde 09:10 (expiraEn 09:20), el reloj marca 09:21, el mantenimiento no se ha ejecutado (reserva_min=10) y u2 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y P-002 sigue RESERVADO

### Requirement: [E2-R12] Marcar como excedido con el proceso de mantenimiento
El sistema MUST marcar `excedido = true` con `POST /api/mantenimiento/ejecutar` un préstamo EN_CURSO cuya duración supera `excesoMin` minutos (13:10:01 sí, 13:10:00 no, D-077), sin cerrarlo: el préstamo sigue EN_CURSO y el vehículo EN_USO. Cada préstamo MUST marcarse una sola vez: uno ya `excedido = true` no cuenta en `prestamosExcedidos` de esa ejecución (D-068).

#### Scenario: [US-39] CA1 [E2-R12] el mantenimiento a las 13:11 marca excedido el préstamo de B-001
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:11 (exceso_min=240) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con prestamosExcedidos=1, prestamo.excedido=true, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-39] CA2 [E2-R12] el mantenimiento a las 13:10 no marca excedido el préstamo de B-001
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:10 (exceso_min=240) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con prestamosExcedidos=0, prestamo.excedido=false y el préstamo sigue EN_CURSO

#### Scenario: [US-39] CA3 [E2-R12] el mantenimiento a las 13:10:01 marca excedido el préstamo de B-001
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:10:01 (exceso_min=240) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con prestamosExcedidos=1, prestamo.excedido=true, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-39] CA4 [E2-R12] un segundo mantenimiento a las 13:20 mantiene excedido=true
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10 marcado excedido=true por el mantenimiento de las 13:11, el reloj marca 13:20 (exceso_min=240) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con prestamosExcedidos=0, prestamo.excedido=true, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-39] CA5 [E2-R12] el mantenimiento a las 13:10:00 no marca excedido con exactamente 240 minutos
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:10:00 (exceso_min=240) y u1 hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 con prestamosExcedidos=0, prestamo.excedido=false y el préstamo sigue EN_CURSO
