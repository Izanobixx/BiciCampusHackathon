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

### Requirement: [E2-R7] Devolver solo el titular, con préstamo EN_CURSO y estacionId
El sistema MUST permitir devolver con POST /api/prestamos/:id/devolver y `{ estacionId }` solo al titular del préstamo EN_CURSO. Un préstamo existente de otro usuario (también un OPERARIO) MUST dar 409 `NO_ES_TITULAR` en cualquier estado, antes que las reglas de estación. Un id inexistente o un préstamo FINALIZADO del titular MUST dar 404 `NO_ENCONTRADO` (D-074). Sin `estacionId`, 422 `PARAMETRO_INVALIDO` antes que el 404 (D-013). El éxito responde 200.

#### Scenario: [US-33] CA1 [E2-R7] u2 no titular no puede devolver el préstamo de u1
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 409 con code `NO_ES_TITULAR`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-33] CA2 [E2-R7] u4 OPERARIO no puede devolver el préstamo de u1
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, u4 es OPERARIO y u4 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 409 con code `NO_ES_TITULAR`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-33] CA3 [E2-R7] u1 titular devuelve B-001 en ST-05 y el préstamo pasa a FINALIZADO
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 09:50 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200 y el préstamo pasa a FINALIZADO

#### Scenario: [US-33] CA4 [E2-R7] u2 no titular recibe NO_ES_TITULAR antes que ESTACION_NO_OPERATIVA con ST-09
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-09 está activa=false y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
- **THEN** responde 409 con code `NO_ES_TITULAR`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-33] CA5 [E2-R7] u2 no titular recibe NO_ES_TITULAR antes que ESTACION_LLENA con ST-07
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-07 tiene 12 vehículos de 12 (docksLibres=0) y u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
- **THEN** responde 409 con code `NO_ES_TITULAR`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-33] CA6 [E2-R7] u1 no puede devolver el préstamo 99999 inexistente
- **WHEN** no existe ningún préstamo con id 99999 y u1 hace POST /api/prestamos/99999/devolver {estacionId: ST-05}
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-33] CA7 [E2-R7] u1 no puede devolver otra vez un préstamo FINALIZADO
- **WHEN** el préstamo de B-001 de u1 está FINALIZADO (devuelto en ST-05 a las 09:50), B-001 está DISPONIBLE y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 404 con code `NO_ENCONTRADO`, el préstamo sigue FINALIZADO y B-001 sigue DISPONIBLE

#### Scenario: [US-33] CA8 [E2-R7] u1 devuelve sin estacionId
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO y u1 hace POST /api/prestamos/{id}/devolver {}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-34] CA1 [E2-R7] u1 devuelve el préstamo 99999 inexistente sin estacionId
- **WHEN** no existe ningún préstamo con id 99999 y u1 hace POST /api/prestamos/99999/devolver {}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

### Requirement: [E2-R1] Devolver no depende del horario de servicio
El sistema MUST permitir devolver un préstamo EN_CURSO a cualquier hora, también fuera del horario entre `horaApertura` y `horaCierre`: devolver MUST NOT dar `FUERA_DE_SERVICIO`. Los minutos se cuentan hasta el instante real de la devolución.

#### Scenario: [US-34] CA7 [E2-R1] u1 devuelve B-001 a las 22:30 con 800 minutos
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 22:30 (hora_cierre=22:00) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, B-001 pasa a DISPONIBLE y minutos=800

### Requirement: [E2-R8] Devolver solo en una estación activa
El sistema MUST rechazar con 409 `ESTACION_NO_OPERATIVA` devolver en una estación inexistente (ST-99) o con `activa=false`, aunque además esté llena (D-074). Un rechazo no cambia el préstamo, el vehículo ni su batería. Esta regla MUST comprobarse tras `NO_ES_TITULAR` y antes que `ESTACION_LLENA`. En una estación activa con docks libres, la devolución responde 200, el vehículo pasa a DISPONIBLE y su `estacionId` es la estación indicada.

#### Scenario: [US-34] CA2 [E2-R8] u1 no puede devolver en ST-09 inactiva
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-09 está activa=false y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
- **THEN** responde 409 con code `ESTACION_NO_OPERATIVA`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-34] CA3 [E2-R8] u1 no puede devolver en ST-99 inexistente
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-99 no existe y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-99}
- **THEN** responde 409 con code `ESTACION_NO_OPERATIVA`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-34] CA4 [E2-R8] u1 devuelve B-001 en ST-05 con 8 vehículos de 12
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-05 está activa con 8 vehículos de 12 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, B-001 pasa a DISPONIBLE y B-001 estacionId=ST-05

#### Scenario: [US-34] CA5 [E2-R8] u1 con P-017 no pierde batería al devolver en ST-99 inexistente
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, ST-99 no existe, el reloj marca 09:20 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-99}
- **THEN** responde 409 con code `ESTACION_NO_OPERATIVA`, el préstamo sigue EN_CURSO, P-017 sigue EN_USO y P-017 bateria=20

#### Scenario: [US-34] CA6 [E2-R8] u1 recibe ESTACION_NO_OPERATIVA en ST-09 inactiva y sin docks
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-09 está activa=false y con docksLibres=0 (datos ajustados) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
- **THEN** responde 409 con code `ESTACION_NO_OPERATIVA`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

### Requirement: [E2-R9] Devolver solo con docks libres
El sistema MUST rechazar con 409 `ESTACION_LLENA` devolver en una estación activa con `docksLibres = 0`, con la misma cuenta de E1-R2: los vehículos DISPONIBLE, RESERVADO y AVERIADO presentes en la estación ocupan dock, y el vehículo que se devuelve (EN_USO, sin estación) no. Con `docksLibres = 1` MUST permitirlo. Un rechazo no cambia el préstamo, el vehículo ni su batería. Esta regla MUST comprobarse la última de las de la estación.

#### Scenario: [US-35] CA1 [E2-R9] u1 no puede devolver en ST-07 con 12 vehículos de 12
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-07 tiene 12 vehículos de 12 (docksLibres=0) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
- **THEN** responde 409 con code `ESTACION_LLENA`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-35] CA2 [E2-R9] u1 devuelve en ST-07 con 11 vehículos de 12 y docksLibres=1
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-07 tiene 11 vehículos de 12 (docksLibres=1, límite) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
- **THEN** responde 200, B-001 pasa a DISPONIBLE y B-001 estacionId=ST-07

#### Scenario: [US-35] CA3 [E2-R9] u1 no puede devolver en ST-07 llena con vehículos DISPONIBLE, RESERVADO y AVERIADO
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO, ST-07 tiene 12 vehículos: 9 DISPONIBLE, 2 RESERVADO, 1 AVERIADO y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
- **THEN** responde 409 con code `ESTACION_LLENA`, el préstamo sigue EN_CURSO y B-001 sigue EN_USO

#### Scenario: [US-35] CA4 [E2-R9] u1 con P-017 no pierde batería al devolver en ST-07 llena
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, ST-07 tiene 12 vehículos de 12 (docksLibres=0), el reloj marca 09:20 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
- **THEN** responde 409 con code `ESTACION_LLENA`, el préstamo sigue EN_CURSO, P-017 sigue EN_USO y P-017 bateria=20

### Requirement: [E2-R10] Minutos redondeados hacia arriba
El sistema MUST registrar en la devolución `minutos` como el redondeo hacia arriba de la duración real entre `inicio` y el instante de devolución (D-075): 0 segundos da `minutos = 0`, de 1 a 60 segundos da 1 y 61 segundos da 2. `minutos` MUST ir en la respuesta del préstamo FINALIZADO.

#### Scenario: [US-35] CA5 [E2-R10] u1 devuelve a los 0 segundos con minutos=0
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10:00, el reloj marca 09:10:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=0, el préstamo pasa a FINALIZADO y B-001 pasa a DISPONIBLE

#### Scenario: [US-35] CA6 [E2-R10] u1 devuelve a 1 segundo con minutos=1
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10:00, el reloj marca 09:10:01 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=1 y el préstamo pasa a FINALIZADO

#### Scenario: [US-35] CA7 [E2-R10] u1 devuelve a los 60 segundos con minutos=1
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10:00, el reloj marca 09:11:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=1 y el préstamo pasa a FINALIZADO

#### Scenario: [US-35] CA8 [E2-R10] u1 devuelve a los 61 segundos con minutos=2
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10:00, el reloj marca 09:11:01 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=2 y el préstamo pasa a FINALIZADO

### Requirement: [E2-R11] Descarga de batería del patinete al devolver
El sistema MUST fijar al devolver un patinete la batería en `max(0, batería - ⌊minutos / descargaMinPorPunto⌋)` (D-076), con `minutos` de [E2-R10]. Una bici, sin batería, MUST NOT cambiar. Un patinete devuelto con batería menor que `bateriaMinimaPct` MUST seguir DISPONIBLE y dar `BATERIA_INSUFICIENTE` al reservarlo.

#### Scenario: [US-36] CA1 [E2-R11] u1 devuelve P-017 tras 10 minutos y queda con batería 17
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, el reloj marca 09:20 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=10 y P-017 bateria=17

#### Scenario: [US-36] CA2 [E2-R11] u1 devuelve P-017 tras 2 minutos y conserva batería 20
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, el reloj marca 09:12 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=2 y P-017 bateria=20

#### Scenario: [US-36] CA3 [E2-R11] u1 devuelve P-017 tras 3 minutos y queda con batería 19
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, el reloj marca 09:13 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=3 y P-017 bateria=19

#### Scenario: [US-36] CA4 [E2-R11] u1 devuelve P-002 tras 9 minutos y queda con batería 93
- **WHEN** u1 tiene un préstamo de P-002 (batería 96) EN_CURSO desde 09:10, el reloj marca 09:18:01 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=9 y P-002 bateria=93

#### Scenario: [US-36] CA5 [E2-R11] u1 devuelve la bici B-001 tras 40 minutos sin cambio de batería
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 09:50 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=40 y B-001 sin cambio de batería

#### Scenario: [US-36] CA6 [E2-R11] u2 no puede reservar P-017 devuelto con batería 17
- **WHEN** P-017 fue devuelto por u1 en ST-05 tras 10 min con batería 17, P-017 está DISPONIBLE, el reloj marca 09:20 (descarga_min_por_punto=3; bateria_min=20) y u2 hace POST /api/vehiculos/P-017/reservar
- **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-017 sigue DISPONIBLE

#### Scenario: [US-37] CA1 [E2-R11] u1 devuelve P-017 tras 60 minutos y queda con batería 0
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, el reloj marca 10:10 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=60 y P-017 bateria=0

#### Scenario: [US-37] CA2 [E2-R11] u1 devuelve P-017 tras 70 minutos y queda con batería 0
- **WHEN** u1 tiene un préstamo de P-017 (batería 20) EN_CURSO desde 09:10, el reloj marca 10:20 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=70 y P-017 bateria=0

#### Scenario: [US-37] CA3 [E2-R11] u1 devuelve P-002 tras 287 minutos y queda con batería 1
- **WHEN** u1 tiene un préstamo de P-002 (batería 96) EN_CURSO desde 09:10, el reloj marca 13:57 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=287 y P-002 bateria=1

#### Scenario: [US-37] CA4 [E2-R11] u1 devuelve P-002 tras 288 minutos y queda con batería 0
- **WHEN** u1 tiene un préstamo de P-002 (batería 96) EN_CURSO desde 09:10, el reloj marca 13:58 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=288 y P-002 bateria=0

#### Scenario: [US-37] CA5 [E2-R11] u1 devuelve P-002 tras 291 minutos y queda con batería 0
- **WHEN** u1 tiene un préstamo de P-002 (batería 96) EN_CURSO desde 09:10, el reloj marca 14:01 (descarga_min_por_punto=3) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=291 y P-002 bateria=0

### Requirement: [E2-R12] Marcar como excedido al devolver pasadas 4 horas
El sistema MUST marcar `excedido = true` al devolver cuando `minutos` supera `excesoMin`; con exactamente `excesoMin` minutos MUST dejar `excedido = false` (D-077). Un préstamo ya marcado `excedido = true` MUST seguir con `excedido = true` al devolverlo. Devolver con `excedido = true` MUST responder 200 y cerrar el préstamo igual que cualquier devolución.

#### Scenario: [US-38] CA1 [E2-R12] u1 devuelve B-001 tras 260 minutos y excedido=true
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:30 (exceso_min=240) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=260 y excedido=true

#### Scenario: [US-38] CA2 [E2-R12] u1 devuelve B-001 tras 240 minutos y excedido=false
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:10 (exceso_min=240) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=240 y excedido=false

#### Scenario: [US-38] CA3 [E2-R12] u1 devuelve B-001 tras 241 minutos y excedido=true
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 13:10:01 (exceso_min=240) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=241 y excedido=true

#### Scenario: [US-38] CA4 [E2-R12] u1 devuelve B-001 tras 40 minutos y excedido=false
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10, el reloj marca 09:50 (exceso_min=240) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=40 y excedido=false

#### Scenario: [US-38] CA5 [E2-R12] u1 devuelve B-001 ya marcado por el mantenimiento y sigue excedido=true
- **WHEN** u1 tiene un préstamo de B-001 EN_CURSO desde 09:10 marcado excedido=true por el mantenimiento de las 13:11, el reloj marca 13:30 (exceso_min=240) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
- **THEN** responde 200, minutos=260 y excedido=true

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
