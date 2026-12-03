# prestamos Specification

## Purpose

TBD - created by archiving change e2-reservar. Update Purpose after archive.

## Requirements

### Requirement: [E2-R1] Horario de servicio al reservar y desbloquear
El sistema MUST rechazar con 409 `FUERA_DE_SERVICIO` reservar y desbloquear cuando la hora local (Europe/Madrid) es anterior a `horaApertura` o posterior a `horaCierre`, con precisión de segundo: 07:00:00 y 22:00:00 están dentro y 22:00:01 fuera (D-070). El día de la semana no importa. Esta regla MUST comprobarse la primera, también al desbloquear una reserva hecha dentro de horario. Un rechazo no cambia el estado del vehículo.

#### Scenario: [US-20] CA1 [E2-R1] u1 no puede desbloquear B-003 a las 22:05
- **WHEN** el reloj marca las 22:05, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-20] CA2 [E2-R1] u1 no puede reservar B-003 a las 22:05
- **WHEN** el reloj marca las 22:05, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-20] CA3 [E2-R1] u1 no puede desbloquear B-003 a las 06:59
- **WHEN** el reloj marca las 06:59, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-20] CA4 [E2-R1] u1 no puede reservar B-003 a las 06:59
- **WHEN** el reloj marca las 06:59, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-20] CA5 [E2-R1] u1 desbloquea B-003 a las 21:59
- **WHEN** el reloj marca las 21:59, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 201 y B-003 pasa a EN_USO

#### Scenario: [US-20] CA6 [E2-R1] u1 reserva B-003 a las 21:59
- **WHEN** el reloj marca las 21:59, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201 y B-003 pasa a RESERVADO

#### Scenario: [US-20] CA7 [E2-R1] u1 desbloquea B-003 en domingo 2026-12-06 a las 10:00
- **WHEN** el reloj marca 2026-12-06 (domingo) 10:00, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 201 y B-003 pasa a EN_USO

#### Scenario: [US-21] CA1 [E2-R1] u1 desbloquea B-003 a las 07:00:00
- **WHEN** el reloj marca 2026-12-01 07:00:00, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 201 y B-003 pasa a EN_USO

#### Scenario: [US-21] CA2 [E2-R1] u1 reserva B-003 a las 07:00:00
- **WHEN** el reloj marca 2026-12-01 07:00:00, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201 y B-003 pasa a RESERVADO

#### Scenario: [US-21] CA3 [E2-R1] u1 no puede desbloquear B-003 a las 06:59:59
- **WHEN** el reloj marca 2026-12-01 06:59:59, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-21] CA4 [E2-R1] u1 desbloquea B-003 a las 22:00:00
- **WHEN** el reloj marca 2026-12-01 22:00:00, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 201 y B-003 pasa a EN_USO

#### Scenario: [US-21] CA5 [E2-R1] u1 reserva B-003 a las 22:00:00 con expiraEn 22:10
- **WHEN** el reloj marca 2026-12-01 22:00:00, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00; reserva_min=10) y u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201, B-003 pasa a RESERVADO y reserva.expiraEn=22:10

#### Scenario: [US-21] CA6 [E2-R1] u1 no puede desbloquear B-003 a las 22:00:01
- **WHEN** el reloj marca 2026-12-01 22:00:01, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-21] CA7 [E2-R1] u1 no puede reservar B-003 a las 22:00:01
- **WHEN** el reloj marca 2026-12-01 22:00:01, B-003 está DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00) y u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-003 sigue DISPONIBLE

#### Scenario: [US-22] CA1 [E2-R1] u1 recibe FUERA_DE_SERVICIO y no BATERIA_INSUFICIENTE al desbloquear P-018 a las 22:05
- **WHEN** el reloj marca 2026-12-01 22:05, P-018 está DISPONIBLE con batería 19 (hora_cierre=22:00; bateria_min=20) y u1 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y P-018 sigue DISPONIBLE

#### Scenario: [US-22] CA2 [E2-R1] u1 recibe FUERA_DE_SERVICIO y no BATERIA_INSUFICIENTE al reservar P-018 a las 22:05
- **WHEN** el reloj marca 2026-12-01 22:05, P-018 está DISPONIBLE con batería 19 (hora_cierre=22:00; bateria_min=20) y u1 hace POST /api/vehiculos/P-018/reservar
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y P-018 sigue DISPONIBLE

#### Scenario: [US-22] CA3 [E2-R1] u1 no puede desbloquear P-002 reservado a las 21:55 cuando son las 22:03
- **WHEN** P-002 está RESERVADO por u1 desde 21:55 (expiraEn 22:05), el reloj marca 2026-12-01 22:03 (hora_cierre=22:00; reserva_min=10) y u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y P-002 sigue RESERVADO

#### Scenario: [US-22] CA4 [E2-R1] u2 recibe FUERA_DE_SERVICIO al desbloquear B-060 AVERIADO a las 22:05
- **WHEN** el reloj marca 2026-12-01 22:05, B-060 está AVERIADO (hora_cierre=22:00) y u2 hace POST /api/vehiculos/B-060/desbloquear
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-060 sigue AVERIADO

#### Scenario: [US-22] CA5 [E2-R1] u3 bloqueado recibe FUERA_DE_SERVICIO al reservar B-002 a las 22:05
- **WHEN** el reloj marca 2026-11-25 22:05, u3 está bloqueado hasta 27-nov 12:00, B-002 está DISPONIBLE (hora_cierre=22:00; bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 409 con code `FUERA_DE_SERVICIO` y B-002 sigue DISPONIBLE

### Requirement: [E2-R2] Disponibilidad del vehículo, sin restricción por rol
El sistema MUST rechazar con 409 `VEHICULO_NO_DISPONIBLE` reservar o desbloquear un vehículo no DISPONIBLE (AVERIADO, EN_USO o RESERVADO por otro), y reservar uno ya RESERVADO por el mismo usuario (D-071). Desbloquear MUST ser posible sobre un DISPONIBLE o sobre el reservado por el propio usuario. Reservar MUST responder 201 con reserva ACTIVA y `expiraEn = now + reservaMin`; desbloquear, 201 con préstamo EN_CURSO `BC-XXXX` y la reserva propia CONSUMIDA. Cualquier rol MUST poder (D-071).

#### Scenario: [US-23] CA1 [E2-R2] u2 no puede desbloquear B-060 AVERIADO
- **WHEN** B-060 está AVERIADO y u2 hace POST /api/vehiculos/B-060/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-060 sigue AVERIADO

#### Scenario: [US-23] CA2 [E2-R2] u2 no puede reservar B-060 AVERIADO
- **WHEN** B-060 está AVERIADO y u2 hace POST /api/vehiculos/B-060/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-060 sigue AVERIADO

#### Scenario: [US-23] CA3 [E2-R2] u2 no puede desbloquear P-003 RESERVADO por u1
- **WHEN** P-003 está RESERVADO por u1 y u2 hace POST /api/vehiculos/P-003/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y P-003 sigue RESERVADO

#### Scenario: [US-23] CA4 [E2-R2] u2 no puede reservar P-003 RESERVADO por u1
- **WHEN** P-003 está RESERVADO por u1 y u2 hace POST /api/vehiculos/P-003/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y P-003 sigue RESERVADO

#### Scenario: [US-23] CA5 [E2-R2] u2 no puede desbloquear B-001 EN_USO por u1
- **WHEN** B-001 está EN_USO por u1 y u2 hace POST /api/vehiculos/B-001/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-001 sigue EN_USO

#### Scenario: [US-23] CA6 [E2-R2] u2 no puede reservar B-001 EN_USO por u1
- **WHEN** B-001 está EN_USO por u1 y u2 hace POST /api/vehiculos/B-001/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-001 sigue EN_USO

#### Scenario: [US-23] CA7 [E2-R2] u1 no puede reservar P-003 que ya tiene reservado
- **WHEN** P-003 está RESERVADO por u1 y u1 hace POST /api/vehiculos/P-003/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y P-003 sigue RESERVADO

#### Scenario: [US-23] CA8 [E2-R2] u1 con préstamo EN_CURSO recibe VEHICULO_NO_DISPONIBLE al reservar B-060 AVERIADO
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, B-060 está AVERIADO y u1 hace POST /api/vehiculos/B-060/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-060 sigue AVERIADO

#### Scenario: [US-24] CA1 [E2-R2] u1 desbloquea B-001 DISPONIBLE y se crea el préstamo
- **WHEN** B-001 está DISPONIBLE y u1 hace POST /api/vehiculos/B-001/desbloquear
- **THEN** responde 201, B-001 pasa a EN_USO, prestamo.estado=EN_CURSO, prestamo.codigo=BC-XXXX y prestamo.estacionOrigenId=ST-01

#### Scenario: [US-24] CA2 [E2-R2] u1 desbloquea P-003 que tenía reservado y la reserva pasa a CONSUMIDA
- **WHEN** P-003 está RESERVADO por u1 a las 09:10, el reloj marca 09:15 (reserva_min=10) y u1 hace POST /api/vehiculos/P-003/desbloquear
- **THEN** responde 201, P-003 pasa a EN_USO, la reserva de P-003 pasa a CONSUMIDA y prestamo.estado=EN_CURSO

#### Scenario: [US-24] CA3 [E2-R2] u4 OPERARIO reserva B-002
- **WHEN** u4 es OPERARIO, B-002 está DISPONIBLE y u4 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

#### Scenario: [US-24] CA4 [E2-R2] u4 OPERARIO desbloquea B-002
- **WHEN** u4 es OPERARIO, B-002 está DISPONIBLE y u4 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 201, B-002 pasa a EN_USO y prestamo.estado=EN_CURSO

#### Scenario: [US-24] CA5 [E2-R2] u5 GESTOR reserva B-003
- **WHEN** u5 es GESTOR, B-003 está DISPONIBLE y u5 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201 y B-003 pasa a RESERVADO

#### Scenario: [US-24] CA6 [E2-R2] u5 GESTOR desbloquea B-003
- **WHEN** u5 es GESTOR, B-003 está DISPONIBLE y u5 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 201, B-003 pasa a EN_USO y prestamo.estado=EN_CURSO

#### Scenario: [US-25] CA1 [E2-R2] u3 bloqueado recibe VEHICULO_NO_DISPONIBLE al desbloquear B-060 AVERIADO
- **WHEN** el reloj marca 2026-11-25 10:00, u3 está bloqueado, B-060 está AVERIADO (bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-060/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-060 sigue AVERIADO

#### Scenario: [US-25] CA2 [E2-R2] u1 no puede reservar P-002 que ya tiene reservado desde las 09:10
- **WHEN** P-002 está RESERVADO por u1 desde 09:10, el reloj marca 09:12 (reserva_min=10) y u1 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE`, P-002 sigue RESERVADO y reserva.expiraEn=09:20

#### Scenario: [US-25] CA3 [E2-R2] u4 OPERARIO no puede desbloquear P-003 reservado por u1
- **WHEN** u4 es OPERARIO, P-003 está RESERVADO por u1 y u4 hace POST /api/vehiculos/P-003/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y P-003 sigue RESERVADO

#### Scenario: [US-25] CA4 [E2-R2] u1 no puede desbloquear B-001 que ya tiene EN_USO
- **WHEN** B-001 está EN_USO por u1 (préstamo EN_CURSO de u1) y u1 hace POST /api/vehiculos/B-001/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-001 sigue EN_USO

### Requirement: [E2-R3] Usuario bloqueado no reserva ni desbloquea
El sistema MUST rechazar con 409 `USUARIO_BLOQUEADO` reservar o desbloquear a un usuario bloqueado según `politicaBloqueo(excesos, now)`, con las fechas de fin de sus préstamos FINALIZADO excedidos. El usuario MUST estar bloqueado mientras `now < hasta`: a las 12:00:00 del 27-nov u3 ya no lo está (D-072). Un rechazo no cambia el estado del vehículo. Esta regla MUST comprobarse tras `FUERA_DE_SERVICIO` y `VEHICULO_NO_DISPONIBLE`.

#### Scenario: [US-28] CA1 [E2-R3] u3 bloqueado no puede desbloquear B-002
- **WHEN** el reloj marca 2026-11-25 10:00, u3 tiene 2 excedidos (2 y 20 nov) y está bloqueado hasta 27-nov 12:00, B-002 está DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-28] CA2 [E2-R3] u3 bloqueado no puede reservar B-002
- **WHEN** el reloj marca 2026-11-25 10:00, u3 está bloqueado hasta 27-nov 12:00, B-002 está DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-28] CA3 [E2-R3] u3 sigue bloqueado a las 11:59 del 27-nov
- **WHEN** el reloj marca 2026-11-27 11:59, u3 está bloqueado hasta 27-nov 12:00, B-002 está DISPONIBLE (bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-28] CA4 [E2-R3] u3 bloqueado no puede desbloquear P-018 con batería 19
- **WHEN** el reloj marca 2026-11-25 10:00, u3 está bloqueado, P-018 está DISPONIBLE con batería 19 (bateria_min=20; bloqueo_dias=7) y u3 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y P-018 sigue DISPONIBLE

#### Scenario: [US-28] CA5 [E2-R3] u3 sigue bloqueado a las 11:59:59 del 27-nov
- **WHEN** el reloj marca 2026-11-27 11:59:59, el bloqueo de u3 llega hasta 27-nov 12:00, B-002 está DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 409 con code `USUARIO_BLOQUEADO` y B-002 sigue DISPONIBLE

#### Scenario: [US-28] CA6 [E2-R3] u3 desbloquea B-002 a las 12:01 del 27-nov
- **WHEN** el reloj marca 2026-11-27 12:01, el bloqueo de u3 terminó a las 12:00, B-002 está DISPONIBLE (bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-28] CA7 [E2-R3] u3 desbloquea B-002 a las 12:00:00 del 27-nov
- **WHEN** el reloj marca 2026-11-27 12:00:00, el bloqueo de u3 llega hasta 27-nov 12:00, B-002 está DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 201 y B-002 pasa a EN_USO

#### Scenario: [US-28] CA8 [E2-R3] u3 reserva B-002 a las 12:00:00 del 27-nov
- **WHEN** el reloj marca 2026-11-27 12:00:00, el bloqueo de u3 llega hasta 27-nov 12:00, B-002 está DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

#### Scenario: [US-30] CA6 [E2-R3] u3 reserva B-002 el 2026-12-01 con el bloqueo terminado
- **WHEN** el reloj marca 2026-12-01 09:10, el bloqueo de u3 terminó el 27-nov, B-002 está DISPONIBLE (bloqueo_dias=7) y u3 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

### Requirement: [E2-R4] Un solo vehículo a la vez
El sistema MUST rechazar con 409 `PRESTAMO_ACTIVO` reservar o desbloquear a un usuario con un préstamo EN_CURSO o una reserva ACTIVA vigente (`now < expiraEn`) de otro vehículo. Una reserva con `now >= expiraEn` MUST NOT contar aunque no se haya ejecutado el mantenimiento (D-073). Un rechazo no cambia ningún vehículo ni reserva. Esta regla MUST comprobarse tras `USUARIO_BLOQUEADO`.

#### Scenario: [US-29] CA1 [E2-R4] u1 con préstamo EN_CURSO no puede reservar B-002
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, B-002 está DISPONIBLE y u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 409 con code `PRESTAMO_ACTIVO` y B-002 sigue DISPONIBLE

#### Scenario: [US-29] CA2 [E2-R4] u1 con préstamo EN_CURSO no puede desbloquear B-002
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, B-002 está DISPONIBLE y u1 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 409 con code `PRESTAMO_ACTIVO` y B-002 sigue DISPONIBLE

#### Scenario: [US-29] CA3 [E2-R4] u1 con reserva ACTIVA de P-002 no puede reservar P-003
- **WHEN** u1 tiene una reserva ACTIVA de P-002, P-003 está DISPONIBLE y u1 hace POST /api/vehiculos/P-003/reservar
- **THEN** responde 409 con code `PRESTAMO_ACTIVO`, P-003 sigue DISPONIBLE y P-002 sigue RESERVADO

#### Scenario: [US-29] CA4 [E2-R4] u1 con reserva ACTIVA de P-002 no puede desbloquear B-002
- **WHEN** u1 tiene una reserva ACTIVA de P-002, B-002 está DISPONIBLE y u1 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 409 con code `PRESTAMO_ACTIVO`, B-002 sigue DISPONIBLE y P-002 sigue RESERVADO

#### Scenario: [US-29] CA5 [E2-R4] u1 con préstamo EN_CURSO no puede desbloquear P-018 con batería 19
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, P-018 está DISPONIBLE con batería 19 (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** responde 409 con code `PRESTAMO_ACTIVO` y P-018 sigue DISPONIBLE

#### Scenario: [US-29] CA6 [E2-R4] u1 sigue con reserva activa a las 09:19:59
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:19:59, B-002 está DISPONIBLE (reserva_min=10) y u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 409 con code `PRESTAMO_ACTIVO`, B-002 sigue DISPONIBLE y P-002 sigue RESERVADO

#### Scenario: [US-30] CA1 [E2-R4] u2 sin préstamo reserva B-002 aunque u1 tenga préstamo
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, u2 no tiene reserva ni préstamo, B-002 está DISPONIBLE y u2 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

#### Scenario: [US-30] CA2 [E2-R4] u1 reserva B-002 tras devolver B-001
- **WHEN** u1 devolvió B-001 (préstamo FINALIZADO), B-002 está DISPONIBLE y u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

#### Scenario: [US-30] CA3 [E2-R4] u1 reserva B-002 a las 09:21 con la reserva de P-002 caducada sin mantenimiento
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:21, el mantenimiento no se ha ejecutado, B-002 está DISPONIBLE (reserva_min=10) y u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

#### Scenario: [US-30] CA4 [E2-R4] u1 desbloquea B-002 a las 09:21 con la reserva de P-002 caducada sin mantenimiento
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:21, el mantenimiento no se ha ejecutado, B-002 está DISPONIBLE (reserva_min=10) y u1 hace POST /api/vehiculos/B-002/desbloquear
- **THEN** responde 201, B-002 pasa a EN_USO y prestamo.estado=EN_CURSO

#### Scenario: [US-30] CA5 [E2-R4] u1 reserva B-002 a las 09:20:00 con la reserva de P-002 ya caducada
- **WHEN** P-002 está RESERVADO por u1 desde 09:10 (expiraEn 09:20), el reloj marca 09:20:00, el mantenimiento no se ha ejecutado, B-002 está DISPONIBLE (reserva_min=10) y u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 pasa a RESERVADO

### Requirement: [E2-R5] Batería mínima para reservar y desbloquear
El sistema MUST rechazar con 409 `BATERIA_INSUFICIENTE` reservar o desbloquear un patinete con batería menor que `bateriaMinimaPct`; con batería igual o mayor MUST permitirlo (D-005). Un rechazo no cambia el estado del vehículo. Esta regla MUST comprobarse la última. Las bicis, sin batería, MUST NOT estar sujetas a ella.

#### Scenario: [US-26] CA1 [E2-R5] u1 no puede desbloquear P-018 con batería 19
- **WHEN** P-018 está DISPONIBLE con batería 19 (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-018 sigue DISPONIBLE

#### Scenario: [US-26] CA2 [E2-R5] u1 no puede reservar P-018 con batería 19
- **WHEN** P-018 está DISPONIBLE con batería 19 (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/reservar
- **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-018 sigue DISPONIBLE

#### Scenario: [US-26] CA3 [E2-R5] u1 recibe BATERIA_INSUFICIENTE al desbloquear P-018 con 19 en el caso de borde
- **WHEN** P-018 está DISPONIBLE con batería 19 (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-018 sigue DISPONIBLE

#### Scenario: [US-26] CA4 [E2-R5] u1 recibe BATERIA_INSUFICIENTE al reservar P-018 con 19 en el caso de borde
- **WHEN** P-018 está DISPONIBLE con batería 19 (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/reservar
- **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-018 sigue DISPONIBLE

#### Scenario: [US-26] CA5 [E2-R5] u1 no puede desbloquear P-019 con batería 10
- **WHEN** P-019 está DISPONIBLE con batería 10 (bateria_min=20) y u1 hace POST /api/vehiculos/P-019/desbloquear
- **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-019 sigue DISPONIBLE

#### Scenario: [US-27] CA1 [E2-R5] u1 desbloquea P-017 con batería 20
- **WHEN** P-017 está DISPONIBLE con batería 20 (bateria_min=20) y u1 hace POST /api/vehiculos/P-017/desbloquear
- **THEN** responde 201 y P-017 pasa a EN_USO

#### Scenario: [US-27] CA2 [E2-R5] u1 reserva P-002 con batería 96 y expiraEn 09:20
- **WHEN** P-002 está DISPONIBLE con batería 96 (bateria_min=20; reserva_min=10) y u1 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 201, P-002 pasa a RESERVADO y expiraEn=09:20

#### Scenario: [US-27] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 en el límite
- **WHEN** P-017 está DISPONIBLE con batería 20 en el límite (bateria_min=20) y u1 hace POST /api/vehiculos/P-017/desbloquear
- **THEN** responde 201 y P-017 pasa a EN_USO

#### Scenario: [US-27] CA4 [E2-R5] u1 reserva P-017 con batería 20 en el límite
- **WHEN** P-017 está DISPONIBLE con batería 20 en el límite (bateria_min=20) y u1 hace POST /api/vehiculos/P-017/reservar
- **THEN** responde 201 y P-017 pasa a RESERVADO

#### Scenario: [US-27] CA5 [E2-R5] u1 desbloquea P-018 con batería ajustada a 21
- **WHEN** P-018 está DISPONIBLE con la batería ajustada a 21 (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** responde 201 y P-018 pasa a EN_USO
