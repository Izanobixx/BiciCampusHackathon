# Historias E2

## [US-20] Bloquear reservar y desbloquear fuera del horario de servicio
Épica: E2 | Cubre: E2-R1 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-070
Como USUARIO quiero que solo se pueda reservar y desbloquear entre las 07:00 y las 22:00 para que el servicio respete su horario.

Escenario: [US-20] CA1 [E2-R1] u1 no puede desbloquear B-003 a las 22:05
  Dado reloj 22:05 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-01

Escenario: [US-20] CA2 [E2-R1] u1 no puede reservar B-003 a las 22:05
  Dado reloj 22:05 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-02

Escenario: [US-20] CA3 [E2-R1] u1 no puede desbloquear B-003 a las 06:59
  Dado reloj 06:59 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-03

Escenario: [US-20] CA4 [E2-R1] u1 no puede reservar B-003 a las 06:59
  Dado reloj 06:59 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-04

Escenario: [US-20] CA5 [E2-R1] u1 desbloquea B-003 a las 21:59
  Dado reloj 21:59 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 201 y B-003 pasa a EN_USO
  Origen: B-05

Escenario: [US-20] CA6 [E2-R1] u1 reserva B-003 a las 21:59
  Dado reloj 21:59 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 201 y B-003 pasa a RESERVADO
  Origen: B-06

Escenario: [US-20] CA7 [E2-R1] u1 desbloquea B-003 en domingo 2026-12-06 a las 10:00
  Dado reloj 2026-12-06 (domingo) 10:00 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 201 y B-003 pasa a EN_USO
  Origen: B-07

## [US-21] Aplicar los límites exactos del horario 07:00:00 y 22:00:00
Épica: E2 | Cubre: E2-R1 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-070
Como USUARIO quiero saber que 07:00:00 y 22:00:00 están dentro del servicio y 22:00:01 fuera para que no haya dudas en el límite.

Escenario: [US-21] CA1 [E2-R1] u1 desbloquea B-003 a las 07:00:00
  Dado reloj 2026-12-01 07:00:00 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 201 y B-003 pasa a EN_USO
  Origen: B-73

Escenario: [US-21] CA2 [E2-R1] u1 reserva B-003 a las 07:00:00
  Dado reloj 2026-12-01 07:00:00 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 201 y B-003 pasa a RESERVADO
  Origen: B-74

Escenario: [US-21] CA3 [E2-R1] u1 no puede desbloquear B-003 a las 06:59:59
  Dado reloj 2026-12-01 06:59:59 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-75

Escenario: [US-21] CA4 [E2-R1] u1 desbloquea B-003 a las 22:00:00
  Dado reloj 2026-12-01 22:00:00 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 201 y B-003 pasa a EN_USO
  Origen: B-76

Escenario: [US-21] CA5 [E2-R1] u1 reserva B-003 a las 22:00:00 con expiraEn 22:10
  Dado reloj 2026-12-01 22:00:00 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00; reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 201, B-003 pasa a RESERVADO y reserva.expiraEn=22:10
  Origen: B-77

Escenario: [US-21] CA6 [E2-R1] u1 no puede desbloquear B-003 a las 22:00:01
  Dado reloj 2026-12-01 22:00:01 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-78

Escenario: [US-21] CA7 [E2-R1] u1 no puede reservar B-003 a las 22:00:01
  Dado reloj 2026-12-01 22:00:01 y B-003 DISPONIBLE (hora_apertura=07:00; hora_cierre=22:00)
  Cuando u1 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-003 sigue DISPONIBLE
  Origen: B-79

## [US-22] Dar prioridad al horario sobre las demás reglas
Épica: E2 | Cubre: E2-R1 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-070
Como USUARIO quiero que el cierre del servicio gane a otros errores para saber con certeza por qué no puedo reservar ni desbloquear.

Escenario: [US-22] CA1 [E2-R1] u1 recibe FUERA_DE_SERVICIO y no BATERIA_INSUFICIENTE al desbloquear P-018 a las 22:05
  Dado reloj 2026-12-01 22:05 y P-018 DISPONIBLE con batería 19 (hora_cierre=22:00; bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y P-018 sigue DISPONIBLE
  Origen: B-80

Escenario: [US-22] CA2 [E2-R1] u1 recibe FUERA_DE_SERVICIO y no BATERIA_INSUFICIENTE al reservar P-018 a las 22:05
  Dado reloj 2026-12-01 22:05 y P-018 DISPONIBLE con batería 19 (hora_cierre=22:00; bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/reservar
  Entonces responde 409 con code FUERA_DE_SERVICIO y P-018 sigue DISPONIBLE
  Origen: B-81

Escenario: [US-22] CA3 [E2-R1] u1 no puede desbloquear P-002 reservado a las 21:55 cuando son las 22:03
  Dado P-002 RESERVADO por u1 desde 21:55 (expiraEn 22:05) y reloj 2026-12-01 22:03 (hora_cierre=22:00; reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y P-002 sigue RESERVADO
  Origen: B-82

Escenario: [US-22] CA4 [E2-R1] u2 recibe FUERA_DE_SERVICIO al desbloquear B-060 AVERIADO a las 22:05
  Dado reloj 2026-12-01 22:05 y B-060 AVERIADO (hora_cierre=22:00)
  Cuando u2 hace POST /api/vehiculos/B-060/desbloquear
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-060 sigue AVERIADO
  Origen: B-83

Escenario: [US-22] CA5 [E2-R1] u3 bloqueado recibe FUERA_DE_SERVICIO al reservar B-002 a las 22:05
  Dado reloj 2026-11-25 22:05, u3 bloqueado hasta 27-nov 12:00 y B-002 DISPONIBLE (hora_cierre=22:00; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 409 con code FUERA_DE_SERVICIO y B-002 sigue DISPONIBLE
  Origen: B-84

## [US-23] Rechazar vehículos que no están disponibles
Épica: E2 | Cubre: E2-R2 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: -
Como USUARIO quiero recibir un aviso claro si el vehículo no está disponible para no esperar un vehículo que no puedo usar.

Escenario: [US-23] CA1 [E2-R2] u2 no puede desbloquear B-060 AVERIADO
  Dado B-060 AVERIADO
  Cuando u2 hace POST /api/vehiculos/B-060/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-060 sigue AVERIADO
  Origen: B-10

Escenario: [US-23] CA2 [E2-R2] u2 no puede reservar B-060 AVERIADO
  Dado B-060 AVERIADO
  Cuando u2 hace POST /api/vehiculos/B-060/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-060 sigue AVERIADO
  Origen: B-11

Escenario: [US-23] CA3 [E2-R2] u2 no puede desbloquear P-003 RESERVADO por u1
  Dado P-003 RESERVADO por u1
  Cuando u2 hace POST /api/vehiculos/P-003/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-003 sigue RESERVADO
  Origen: B-12

Escenario: [US-23] CA4 [E2-R2] u2 no puede reservar P-003 RESERVADO por u1
  Dado P-003 RESERVADO por u1
  Cuando u2 hace POST /api/vehiculos/P-003/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-003 sigue RESERVADO
  Origen: B-13

Escenario: [US-23] CA5 [E2-R2] u2 no puede desbloquear B-001 EN_USO por u1
  Dado B-001 EN_USO por u1
  Cuando u2 hace POST /api/vehiculos/B-001/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-001 sigue EN_USO
  Origen: B-15

Escenario: [US-23] CA6 [E2-R2] u2 no puede reservar B-001 EN_USO por u1
  Dado B-001 EN_USO por u1
  Cuando u2 hace POST /api/vehiculos/B-001/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-001 sigue EN_USO
  Origen: B-16

Escenario: [US-23] CA7 [E2-R2] u1 no puede reservar P-003 que ya tiene reservado
  Dado P-003 RESERVADO por u1
  Cuando u1 hace POST /api/vehiculos/P-003/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-003 sigue RESERVADO
  Origen: B-17

Escenario: [US-23] CA8 [E2-R2] u1 con préstamo EN_CURSO recibe VEHICULO_NO_DISPONIBLE al reservar B-060 AVERIADO
  Dado u1 con préstamo de B-001 EN_CURSO y B-060 AVERIADO
  Cuando u1 hace POST /api/vehiculos/B-060/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-060 sigue AVERIADO
  Origen: B-18

## [US-24] Desbloquear y reservar con éxito sin restricción por rol
Épica: E2 | Cubre: E2-R2 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-071
Como USUARIO quiero desbloquear un vehículo disponible o el que reservé, sea cual sea mi rol, para empezar mi viaje.

Escenario: [US-24] CA1 [E2-R2] u1 desbloquea B-001 DISPONIBLE y se crea el préstamo
  Dado B-001 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-001/desbloquear
  Entonces responde 201, B-001 pasa a EN_USO, prestamo.estado=EN_CURSO, prestamo.codigo=BC-XXXX y prestamo.estacionOrigenId=ST-01
  Origen: B-09

Escenario: [US-24] CA2 [E2-R2] u1 desbloquea P-003 que tenía reservado y la reserva pasa a CONSUMIDA
  Dado P-003 RESERVADO por u1 a las 09:10 y reloj 09:15 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-003/desbloquear
  Entonces responde 201, P-003 pasa a EN_USO, la reserva de P-003 pasa a CONSUMIDA y prestamo.estado=EN_CURSO
  Origen: B-14

Escenario: [US-24] CA3 [E2-R2] u4 OPERARIO reserva B-002
  Dado u4 es OPERARIO y B-002 DISPONIBLE
  Cuando u4 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-86

Escenario: [US-24] CA4 [E2-R2] u4 OPERARIO desbloquea B-002
  Dado u4 es OPERARIO y B-002 DISPONIBLE
  Cuando u4 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 201, B-002 pasa a EN_USO y prestamo.estado=EN_CURSO
  Origen: B-87

Escenario: [US-24] CA5 [E2-R2] u5 GESTOR reserva B-003
  Dado u5 es GESTOR y B-003 DISPONIBLE
  Cuando u5 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 201 y B-003 pasa a RESERVADO
  Origen: B-88

Escenario: [US-24] CA6 [E2-R2] u5 GESTOR desbloquea B-003
  Dado u5 es GESTOR y B-003 DISPONIBLE
  Cuando u5 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 201, B-003 pasa a EN_USO y prestamo.estado=EN_CURSO
  Origen: B-89

## [US-25] Rechazar vehículos de otros usuarios y repetir la reserva propia
Épica: E2 | Cubre: E2-R2 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-071
Como USUARIO quiero que el sistema no me deje usar un vehículo reservado por otra persona o ya en mi poder para evitar conflictos.

Escenario: [US-25] CA1 [E2-R2] u3 bloqueado recibe VEHICULO_NO_DISPONIBLE al desbloquear B-060 AVERIADO
  Dado reloj 2026-11-25 10:00, u3 bloqueado y B-060 AVERIADO (bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-060/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-060 sigue AVERIADO
  Origen: B-19

Escenario: [US-25] CA2 [E2-R2] u1 no puede reservar P-002 que ya tiene reservado desde las 09:10
  Dado P-002 RESERVADO por u1 desde 09:10 y reloj 09:12 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE, P-002 sigue RESERVADO y reserva.expiraEn=09:20
  Origen: B-85

Escenario: [US-25] CA3 [E2-R2] u4 OPERARIO no puede desbloquear P-003 reservado por u1
  Dado u4 es OPERARIO y P-003 RESERVADO por u1
  Cuando u4 hace POST /api/vehiculos/P-003/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-003 sigue RESERVADO
  Origen: B-90

Escenario: [US-25] CA4 [E2-R2] u1 no puede desbloquear B-001 que ya tiene EN_USO
  Dado B-001 EN_USO por u1 (préstamo EN_CURSO de u1)
  Cuando u1 hace POST /api/vehiculos/B-001/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-001 sigue EN_USO
  Origen: B-91

## [US-26] Impedir vehículos con batería insuficiente
Épica: E2 | Cubre: E2-R5 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-005
Como USUARIO quiero que no me dejen reservar ni desbloquear un patinete con batería baja para no quedarme sin batería a mitad de viaje.

Escenario: [US-26] CA1 [E2-R5] u1 no puede desbloquear P-018 con batería 19
  Dado P-018 DISPONIBLE, batería 19 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-018 sigue DISPONIBLE
  Origen: A-13

Escenario: [US-26] CA2 [E2-R5] u1 no puede reservar P-018 con batería 19
  Dado P-018 DISPONIBLE, batería 19 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/reservar
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-018 sigue DISPONIBLE
  Origen: A-14

Escenario: [US-26] CA3 [E2-R5] u1 recibe BATERIA_INSUFICIENTE al desbloquear P-018 con 19 en el caso de borde
  Dado P-018 DISPONIBLE, batería 19 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-018 sigue DISPONIBLE
  Origen: B-33

Escenario: [US-26] CA4 [E2-R5] u1 recibe BATERIA_INSUFICIENTE al reservar P-018 con 19 en el caso de borde
  Dado P-018 DISPONIBLE, batería 19 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/reservar
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-018 sigue DISPONIBLE
  Origen: B-35

Escenario: [US-26] CA5 [E2-R5] u1 no puede desbloquear P-019 con batería 10
  Dado P-019 DISPONIBLE, batería 10 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-019/desbloquear
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-019 sigue DISPONIBLE
  Origen: B-38

## [US-27] Permitir vehículos con batería en el límite o superior
Épica: E2 | Cubre: E2-R5 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-005
Como USUARIO quiero poder usar un patinete con 20 % o más de batería para aprovechar los que tienen carga suficiente.

Escenario: [US-27] CA1 [E2-R5] u1 desbloquea P-017 con batería 20
  Dado P-017 DISPONIBLE, batería 20 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-017/desbloquear
  Entonces responde 201 y P-017 pasa a EN_USO
  Origen: A-15

Escenario: [US-27] CA2 [E2-R5] u1 reserva P-002 con batería 96 y expiraEn 09:20
  Dado P-002 DISPONIBLE, batería 96 (bateria_min=20; reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/reservar
  Entonces responde 201, P-002 pasa a RESERVADO y expiraEn=09:20
  Origen: A-16

Escenario: [US-27] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 en el límite
  Dado P-017 DISPONIBLE, batería 20 (límite) (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-017/desbloquear
  Entonces responde 201 y P-017 pasa a EN_USO
  Origen: B-34

Escenario: [US-27] CA4 [E2-R5] u1 reserva P-017 con batería 20 en el límite
  Dado P-017 DISPONIBLE, batería 20 (límite) (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-017/reservar
  Entonces responde 201 y P-017 pasa a RESERVADO
  Origen: B-36

Escenario: [US-27] CA5 [E2-R5] u1 desbloquea P-018 con batería ajustada a 21
  Dado P-018 DISPONIBLE con batería ajustada a 21 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
  Entonces responde 201 y P-018 pasa a EN_USO
  Origen: B-37

## [US-28] Impedir reservar y desbloquear a un usuario bloqueado
Épica: E2 | Cubre: E2-R3 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-050, D-072
Como USUARIO bloqueado por exceder el tiempo quiero saber cuándo termina mi bloqueo para volver a usar el servicio.

Escenario: [US-28] CA1 [E2-R3] u3 bloqueado no puede desbloquear B-002
  Dado reloj 2026-11-25 10:00, u3 con 2 excedidos (2 y 20 nov), bloqueado hasta 27-nov 12:00 y B-002 DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-20

Escenario: [US-28] CA2 [E2-R3] u3 bloqueado no puede reservar B-002
  Dado reloj 2026-11-25 10:00, u3 bloqueado hasta 27-nov 12:00 y B-002 DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-21

Escenario: [US-28] CA3 [E2-R3] u3 sigue bloqueado a las 11:59 del 27-nov
  Dado reloj 2026-11-27 11:59, u3 bloqueado hasta 27-nov 12:00 y B-002 DISPONIBLE (bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-22

Escenario: [US-28] CA4 [E2-R3] u3 bloqueado no puede desbloquear P-018 con batería 19
  Dado reloj 2026-11-25 10:00, u3 bloqueado y P-018 DISPONIBLE, batería 19 (bateria_min=20; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/P-018/desbloquear
  Entonces responde 409 con code USUARIO_BLOQUEADO y P-018 sigue DISPONIBLE
  Origen: B-25

Escenario: [US-28] CA5 [E2-R3] u3 sigue bloqueado a las 11:59:59 del 27-nov
  Dado reloj 2026-11-27 11:59:59, bloqueo de u3 hasta 27-nov 12:00 y B-002 DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 409 con code USUARIO_BLOQUEADO y B-002 sigue DISPONIBLE
  Origen: B-94

Escenario: [US-28] CA6 [E2-R3] u3 desbloquea B-002 a las 12:01 del 27-nov
  Dado reloj 2026-11-27 12:01, bloqueo de u3 terminado a las 12:00 y B-002 DISPONIBLE (bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 201 y B-002 pasa a EN_USO
  Origen: B-23

Escenario: [US-28] CA7 [E2-R3] u3 desbloquea B-002 a las 12:00:00 del 27-nov
  Dado reloj 2026-11-27 12:00:00, bloqueo de u3 hasta 27-nov 12:00 y B-002 DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 201 y B-002 pasa a EN_USO
  Origen: B-92

Escenario: [US-28] CA8 [E2-R3] u3 reserva B-002 a las 12:00:00 del 27-nov
  Dado reloj 2026-11-27 12:00:00, bloqueo de u3 hasta 27-nov 12:00 y B-002 DISPONIBLE (excesos_bloqueo=2; bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-93

## [US-29] Impedir un segundo vehículo mientras hay préstamo o reserva activa
Épica: E2 | Cubre: E2-R4 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-073
Como USUARIO quiero tener un solo vehículo a la vez para que el servicio llegue a todos.

Escenario: [US-29] CA1 [E2-R4] u1 con préstamo EN_CURSO no puede reservar B-002
  Dado u1 con préstamo de B-001 EN_CURSO y B-002 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 409 con code PRESTAMO_ACTIVO y B-002 sigue DISPONIBLE
  Origen: B-26

Escenario: [US-29] CA2 [E2-R4] u1 con préstamo EN_CURSO no puede desbloquear B-002
  Dado u1 con préstamo de B-001 EN_CURSO y B-002 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 409 con code PRESTAMO_ACTIVO y B-002 sigue DISPONIBLE
  Origen: B-27

Escenario: [US-29] CA3 [E2-R4] u1 con reserva ACTIVA de P-002 no puede reservar P-003
  Dado u1 con reserva ACTIVA de P-002 y P-003 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/P-003/reservar
  Entonces responde 409 con code PRESTAMO_ACTIVO, P-003 sigue DISPONIBLE y P-002 sigue RESERVADO
  Origen: B-28

Escenario: [US-29] CA4 [E2-R4] u1 con reserva ACTIVA de P-002 no puede desbloquear B-002
  Dado u1 con reserva ACTIVA de P-002 y B-002 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 409 con code PRESTAMO_ACTIVO, B-002 sigue DISPONIBLE y P-002 sigue RESERVADO
  Origen: B-29

Escenario: [US-29] CA5 [E2-R4] u1 con préstamo EN_CURSO no puede desbloquear P-018 con batería 19
  Dado u1 con préstamo de B-001 EN_CURSO y P-018 DISPONIBLE, batería 19 (bateria_min=20)
  Cuando u1 hace POST /api/vehiculos/P-018/desbloquear
  Entonces responde 409 con code PRESTAMO_ACTIVO y P-018 sigue DISPONIBLE
  Origen: B-32

Escenario: [US-29] CA6 [E2-R4] u1 sigue con reserva activa a las 09:19:59
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20), reloj 09:19:59 y B-002 DISPONIBLE (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 409 con code PRESTAMO_ACTIVO, B-002 sigue DISPONIBLE y P-002 sigue RESERVADO
  Origen: B-97

## [US-30] Permitir otro vehículo cuando ya no hay préstamo ni reserva activa
Épica: E2 | Cubre: E2-R3, E2-R4 | Estimación: M | Depende de: nucleo | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
Decisiones: D-072, D-073
Como USUARIO quiero poder reservar o desbloquear otro vehículo cuando ya devolví o mi reserva caducó para seguir usando el servicio.

Escenario: [US-30] CA1 [E2-R4] u2 sin préstamo reserva B-002 aunque u1 tenga préstamo
  Dado u1 con préstamo de B-001 EN_CURSO, u2 sin reserva ni préstamo y B-002 DISPONIBLE
  Cuando u2 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-30

Escenario: [US-30] CA2 [E2-R4] u1 reserva B-002 tras devolver B-001
  Dado u1 devolvió B-001 (préstamo FINALIZADO) y B-002 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-31

Escenario: [US-30] CA3 [E2-R4] u1 reserva B-002 a las 09:21 con la reserva de P-002 caducada sin mantenimiento
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20), reloj 09:21, el mantenimiento no se ha ejecutado y B-002 DISPONIBLE (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-95

Escenario: [US-30] CA4 [E2-R4] u1 desbloquea B-002 a las 09:21 con la reserva de P-002 caducada sin mantenimiento
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20), reloj 09:21, el mantenimiento no se ha ejecutado y B-002 DISPONIBLE (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/B-002/desbloquear
  Entonces responde 201, B-002 pasa a EN_USO y prestamo.estado=EN_CURSO
  Origen: B-96

Escenario: [US-30] CA5 [E2-R4] u1 reserva B-002 a las 09:20:00 con la reserva de P-002 ya caducada
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20), reloj 09:20:00, el mantenimiento no se ha ejecutado y B-002 DISPONIBLE (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-98

Escenario: [US-30] CA6 [E2-R3] u3 reserva B-002 el 2026-12-01 con el bloqueo terminado
  Dado reloj 2026-12-01 09:10, bloqueo de u3 terminado el 27-nov y B-002 DISPONIBLE (bloqueo_dias=7)
  Cuando u3 hace POST /api/vehiculos/B-002/reservar
  Entonces responde 201 y B-002 pasa a RESERVADO
  Origen: B-24

## [US-31] Reservar 10 minutos y caducar la reserva con el mantenimiento
Épica: E2 | Cubre: E2-R6 | Estimación: M | Depende de: e2-reservar | Change: e2-mantenimiento | Capacidad: prestamos | Estado-CR: -
Decisiones: D-068, D-073
Como USUARIO quiero que mi reserva dure 10 minutos y caduque después para que el vehículo vuelva a estar libre.

Escenario: [US-31] CA1 [E2-R6] u1 reserva P-002 con expiraEn 09:20
  Dado P-002 DISPONIBLE, batería 96 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/reservar
  Entonces responde 201, P-002 pasa a RESERVADO, reserva.estado=ACTIVA y reserva.expiraEn=09:20
  Origen: B-39

Escenario: [US-31] CA2 [E2-R6] el mantenimiento a las 09:19 no caduca la reserva de P-002
  Dado P-002 RESERVADO por u1 desde 09:10 y reloj 09:19 (reserva_min=10)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, P-002 sigue RESERVADO y reserva.estado=ACTIVA
  Origen: B-40

Escenario: [US-31] CA3 [E2-R6] u1 desbloquea P-002 a las 09:19 y la reserva pasa a CONSUMIDA
  Dado P-002 RESERVADO por u1 desde 09:10 y reloj 09:19 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 201, P-002 pasa a EN_USO y reserva.estado=CONSUMIDA
  Origen: B-41

Escenario: [US-31] CA4 [E2-R6] u1 desbloquea P-002 a las 09:19:59 y la reserva pasa a CONSUMIDA
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20) y reloj 09:19:59 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 201, P-002 pasa a EN_USO y reserva.estado=CONSUMIDA
  Origen: B-100

Escenario: [US-31] CA5 [E2-R6] el mantenimiento a las 09:19:59 no caduca la reserva de P-002
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20) y reloj 09:19:59 (reserva_min=10)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, P-002 sigue RESERVADO y reserva.estado=ACTIVA
  Origen: B-102

Escenario: [US-31] CA6 [E2-R6] el mantenimiento a las 09:21 caduca la reserva de P-002
  Dado P-002 RESERVADO por u1 desde 09:10 y reloj 09:21 (reserva_min=10)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, P-002 pasa a DISPONIBLE y reserva.estado=CADUCADA
  Origen: B-42

Escenario: [US-31] CA7 [E2-R6] el mantenimiento a las 09:20:00 caduca la reserva de P-002
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20) y reloj 09:20:00 (reserva_min=10)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, P-002 pasa a DISPONIBLE y reserva.estado=CADUCADA
  Origen: B-101

Escenario: [US-31] CA8 [E2-R6] el mantenimiento no toca P-003 EN_USO con reserva CONSUMIDA
  Dado P-003 RESERVADO por u1 y desbloqueado a las 09:15 (reserva CONSUMIDA, P-003 EN_USO) y reloj 09:25 (reserva_min=10)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, P-003 sigue EN_USO y reserva.estado=CONSUMIDA
  Origen: B-46

## [US-32] Tratar la reserva caducada al desbloquear o reservar
Épica: E2 | Cubre: E2-R6 | Estimación: M | Depende de: e2-reservar | Change: e2-mantenimiento | Capacidad: prestamos | Estado-CR: -
Decisiones: D-073
Como USUARIO quiero saber que mi reserva caducó y poder volver a usar el vehículo para no perder el viaje.

Escenario: [US-32] CA1 [E2-R6] u1 recibe RESERVA_CADUCADA al desbloquear P-002 tras el mantenimiento de las 09:21
  Dado reserva de P-002 CADUCADA tras el mantenimiento de las 09:21, P-002 DISPONIBLE y reloj 09:21 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 409 con code RESERVA_CADUCADA y P-002 sigue DISPONIBLE
  Origen: B-43

Escenario: [US-32] CA2 [E2-R6] u1 recibe RESERVA_CADUCADA a las 09:21 sin mantenimiento previo
  Dado P-002 RESERVADO por u1 desde 09:10, reloj 09:21 y el mantenimiento no se ha ejecutado (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 409 con code RESERVA_CADUCADA y P-002 sigue RESERVADO
  Origen: B-44

Escenario: [US-32] CA3 [E2-R6] u2 reserva P-002 a las 09:22 tras la caducidad por mantenimiento
  Dado reserva de u1 sobre P-002 CADUCADA tras el mantenimiento de las 09:21, P-002 DISPONIBLE y reloj 09:22 (reserva_min=10)
  Cuando u2 hace POST /api/vehiculos/P-002/reservar
  Entonces responde 201 y P-002 pasa a RESERVADO
  Origen: B-45

Escenario: [US-32] CA4 [E2-R6] u1 recibe RESERVA_CADUCADA a las 09:20:00 sin mantenimiento previo
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20) y reloj 09:20:00 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 409 con code RESERVA_CADUCADA y P-002 sigue RESERVADO
  Origen: B-99

Escenario: [US-32] CA5 [E2-R6] u2 no puede reservar P-002 a las 09:21 sin mantenimiento previo
  Dado reserva de u1 sobre P-002 desde 09:10 (expiraEn 09:20), reloj 09:21 y el mantenimiento no se ha ejecutado (reserva_min=10)
  Cuando u2 hace POST /api/vehiculos/P-002/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-002 sigue RESERVADO
  Origen: B-103

Escenario: [US-32] CA6 [E2-R6] u2 no puede desbloquear P-002 a las 09:21 sin mantenimiento previo
  Dado reserva de u1 sobre P-002 desde 09:10 (expiraEn 09:20), reloj 09:21 y el mantenimiento no se ha ejecutado (reserva_min=10)
  Cuando u2 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-002 sigue RESERVADO
  Origen: B-104

Escenario: [US-32] CA7 [E2-R6] u1 desbloquea P-002 tras recibir RESERVA_CADUCADA y ejecutarse el mantenimiento
  Dado u1 recibió RESERVA_CADUCADA sobre P-002 (reserva de 09:10) tras el mantenimiento de las 09:21, P-002 DISPONIBLE y reloj 09:21 (reserva_min=10)
  Cuando u1 hace POST /api/vehiculos/P-002/desbloquear
  Entonces responde 201, P-002 pasa a EN_USO y prestamo.estado=EN_CURSO
  Origen: B-105

## [US-33] Devolver solo el titular y con datos válidos
Épica: E2 | Cubre: E2-R7 | Estimación: M | Depende de: e2-reservar | Change: e2-devolver | Capacidad: prestamos | Estado-CR: -
Decisiones: D-074
Como USUARIO quiero que solo yo pueda devolver mi préstamo para que nadie cierre mi viaje.

Escenario: [US-33] CA1 [E2-R7] u2 no titular no puede devolver el préstamo de u1
  Dado u1 con préstamo de B-001 EN_CURSO
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 409 con code NO_ES_TITULAR, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-47

Escenario: [US-33] CA2 [E2-R7] u4 OPERARIO no puede devolver el préstamo de u1
  Dado u1 con préstamo de B-001 EN_CURSO y u4 es OPERARIO
  Cuando u4 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 409 con code NO_ES_TITULAR, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-48

Escenario: [US-33] CA3 [E2-R7] u1 titular devuelve B-001 en ST-05 y el préstamo pasa a FINALIZADO
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 09:50
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200 y el préstamo pasa a FINALIZADO
  Origen: B-49

Escenario: [US-33] CA4 [E2-R7] u2 no titular recibe NO_ES_TITULAR antes que ESTACION_NO_OPERATIVA con ST-09
  Dado u1 con préstamo de B-001 EN_CURSO y ST-09 activa=false
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
  Entonces responde 409 con code NO_ES_TITULAR, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-106

Escenario: [US-33] CA5 [E2-R7] u2 no titular recibe NO_ES_TITULAR antes que ESTACION_LLENA con ST-07
  Dado u1 con préstamo de B-001 EN_CURSO y ST-07 con 12 vehículos de 12 (docksLibres=0)
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
  Entonces responde 409 con code NO_ES_TITULAR, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-107

Escenario: [US-33] CA6 [E2-R7] u1 no puede devolver el préstamo 99999 inexistente
  Dado no existe ningún préstamo con id 99999
  Cuando u1 hace POST /api/prestamos/99999/devolver {estacionId: ST-05}
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-108

Escenario: [US-33] CA7 [E2-R7] u1 no puede devolver otra vez un préstamo FINALIZADO
  Dado préstamo de B-001 de u1 FINALIZADO (devuelto en ST-05 a las 09:50) y B-001 DISPONIBLE
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 404 con code NO_ENCONTRADO, el préstamo sigue FINALIZADO y B-001 sigue DISPONIBLE
  Origen: B-109

Escenario: [US-33] CA8 [E2-R7] u1 devuelve sin estacionId
  Dado u1 con préstamo de B-001 EN_CURSO
  Cuando u1 hace POST /api/prestamos/{id}/devolver {}
  Entonces responde 422 con code PARAMETRO_INVALIDO, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-110

## [US-34] Devolver solo en estaciones operativas
Épica: E2 | Cubre: E2-R1, E2-R7, E2-R8 | Estimación: M | Depende de: e2-reservar | Change: e2-devolver | Capacidad: prestamos | Estado-CR: -
Decisiones: D-074
Como USUARIO quiero devolver el vehículo en una estación activa para dejarlo donde otros puedan usarlo.

Escenario: [US-34] CA1 [E2-R7] u1 devuelve el préstamo 99999 inexistente sin estacionId
  Dado no existe ningún préstamo con id 99999
  Cuando u1 hace POST /api/prestamos/99999/devolver {}
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-111

Escenario: [US-34] CA2 [E2-R8] u1 no puede devolver en ST-09 inactiva
  Dado u1 con préstamo de B-001 EN_CURSO y ST-09 activa=false
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-50

Escenario: [US-34] CA3 [E2-R8] u1 no puede devolver en ST-99 inexistente
  Dado u1 con préstamo de B-001 EN_CURSO y ST-99 no existe
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-99}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-51

Escenario: [US-34] CA4 [E2-R8] u1 devuelve B-001 en ST-05 con 8 vehículos de 12
  Dado u1 con préstamo de B-001 EN_CURSO y ST-05 activa con 8 vehículos de 12
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, B-001 pasa a DISPONIBLE y B-001 estacionId=ST-05
  Origen: B-52

Escenario: [US-34] CA5 [E2-R8] u1 con P-017 no pierde batería al devolver en ST-99 inexistente
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10, ST-99 no existe y reloj 09:20
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-99}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA, el préstamo sigue EN_CURSO, P-017 sigue EN_USO y P-017 bateria=20
  Origen: B-112

Escenario: [US-34] CA6 [E2-R8] u1 recibe ESTACION_NO_OPERATIVA en ST-09 inactiva y sin docks
  Dado u1 con préstamo de B-001 EN_CURSO y ST-09 activa=false y con docksLibres=0 (datos ajustados)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-113

Escenario: [US-34] CA7 [E2-R1] u1 devuelve B-001 a las 22:30 con 800 minutos
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 22:30 (hora_cierre=22:00)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, B-001 pasa a DISPONIBLE y minutos=800
  Origen: B-08

## [US-35] Devolver según docks libres y calcular los minutos
Épica: E2 | Cubre: E2-R9, E2-R10 | Estimación: M | Depende de: e2-reservar | Change: e2-devolver | Capacidad: prestamos | Estado-CR: -
Decisiones: D-074, D-075
Como USUARIO quiero que se rechace una estación llena y que se registren mis minutos redondeados hacia arriba para devolver con certeza y que se cobre lo justo.

Escenario: [US-35] CA1 [E2-R9] u1 no puede devolver en ST-07 con 12 vehículos de 12
  Dado u1 con préstamo de B-001 EN_CURSO y ST-07 con 12 vehículos de 12 (docksLibres=0)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
  Entonces responde 409 con code ESTACION_LLENA, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-53

Escenario: [US-35] CA2 [E2-R9] u1 devuelve en ST-07 con 11 vehículos de 12 y docksLibres=1
  Dado u1 con préstamo de B-001 EN_CURSO y ST-07 con 11 vehículos de 12 (docksLibres=1, límite)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
  Entonces responde 200, B-001 pasa a DISPONIBLE y B-001 estacionId=ST-07
  Origen: B-54

Escenario: [US-35] CA3 [E2-R9] u1 no puede devolver en ST-07 llena con vehículos DISPONIBLE, RESERVADO y AVERIADO
  Dado u1 con préstamo de B-001 EN_CURSO y ST-07 con 12 vehículos: 9 DISPONIBLE, 2 RESERVADO, 1 AVERIADO
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
  Entonces responde 409 con code ESTACION_LLENA, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-55

Escenario: [US-35] CA4 [E2-R9] u1 con P-017 no pierde batería al devolver en ST-07 llena
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10, ST-07 con 12 vehículos de 12 (docksLibres=0) y reloj 09:20
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
  Entonces responde 409 con code ESTACION_LLENA, el préstamo sigue EN_CURSO, P-017 sigue EN_USO y P-017 bateria=20
  Origen: B-114

Escenario: [US-35] CA5 [E2-R10] u1 devuelve a los 0 segundos con minutos=0
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10:00 y reloj 09:10:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=0, el préstamo pasa a FINALIZADO y B-001 pasa a DISPONIBLE
  Origen: B-115

Escenario: [US-35] CA6 [E2-R10] u1 devuelve a 1 segundo con minutos=1
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10:00 y reloj 09:10:01
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=1 y el préstamo pasa a FINALIZADO
  Origen: B-116

Escenario: [US-35] CA7 [E2-R10] u1 devuelve a los 60 segundos con minutos=1
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10:00 y reloj 09:11:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=1 y el préstamo pasa a FINALIZADO
  Origen: B-117

Escenario: [US-35] CA8 [E2-R10] u1 devuelve a los 61 segundos con minutos=2
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10:00 y reloj 09:11:01
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=2 y el préstamo pasa a FINALIZADO
  Origen: B-118

## [US-36] Descargar la batería del patinete según los minutos del viaje
Épica: E2 | Cubre: E2-R11 | Estimación: M | Depende de: e2-reservar | Change: e2-devolver | Capacidad: prestamos | Estado-CR: -
Decisiones: D-076
Como USUARIO quiero que la batería refleje el uso del patinete para que el siguiente usuario vea su carga real.

Escenario: [US-36] CA1 [E2-R11] u1 devuelve P-017 tras 10 minutos y queda con batería 17
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10 y reloj 09:20 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=10 y P-017 bateria=17
  Origen: B-59

Escenario: [US-36] CA2 [E2-R11] u1 devuelve P-017 tras 2 minutos y conserva batería 20
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10 y reloj 09:12 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=2 y P-017 bateria=20
  Origen: B-60

Escenario: [US-36] CA3 [E2-R11] u1 devuelve P-017 tras 3 minutos y queda con batería 19
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10 y reloj 09:13 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=3 y P-017 bateria=19
  Origen: B-61

Escenario: [US-36] CA4 [E2-R11] u1 devuelve P-002 tras 9 minutos y queda con batería 93
  Dado u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10 y reloj 09:18:01 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=9 y P-002 bateria=93
  Origen: B-62

Escenario: [US-36] CA5 [E2-R11] u1 devuelve la bici B-001 tras 40 minutos sin cambio de batería
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 09:50 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=40 y B-001 sin cambio de batería
  Origen: B-65

Escenario: [US-36] CA6 [E2-R11] u2 no puede reservar P-017 devuelto con batería 17
  Dado P-017 devuelto por u1 en ST-05 tras 10 min con batería 17, P-017 DISPONIBLE y reloj 09:20 (descarga_min_por_punto=3; bateria_min=20)
  Cuando u2 hace POST /api/vehiculos/P-017/reservar
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-017 sigue DISPONIBLE
  Origen: B-122

## [US-37] No bajar la batería del patinete de 0
Épica: E2 | Cubre: E2-R11 | Estimación: M | Depende de: e2-reservar | Change: e2-devolver | Capacidad: prestamos | Estado-CR: -
Decisiones: D-076
Como USUARIO quiero que la batería de un viaje largo no sea negativa para que el dato del vehículo tenga sentido.

Escenario: [US-37] CA1 [E2-R11] u1 devuelve P-017 tras 60 minutos y queda con batería 0
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10 y reloj 10:10 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=60 y P-017 bateria=0
  Origen: B-63

Escenario: [US-37] CA2 [E2-R11] u1 devuelve P-017 tras 70 minutos y queda con batería 0
  Dado u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10 y reloj 10:20 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=70 y P-017 bateria=0
  Origen: B-64

Escenario: [US-37] CA3 [E2-R11] u1 devuelve P-002 tras 287 minutos y queda con batería 1
  Dado u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10 y reloj 13:57 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=287 y P-002 bateria=1
  Origen: B-119

Escenario: [US-37] CA4 [E2-R11] u1 devuelve P-002 tras 288 minutos y queda con batería 0
  Dado u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10 y reloj 13:58 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=288 y P-002 bateria=0
  Origen: B-120

Escenario: [US-37] CA5 [E2-R11] u1 devuelve P-002 tras 291 minutos y queda con batería 0
  Dado u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10 y reloj 14:01 (descarga_min_por_punto=3)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=291 y P-002 bateria=0
  Origen: B-121

## [US-38] Marcar como excedido al devolver pasadas 4 horas
Épica: E2 | Cubre: E2-R12 | Estimación: M | Depende de: e2-reservar | Change: e2-devolver | Capacidad: prestamos | Estado-CR: -
Decisiones: D-077
Como USUARIO quiero saber si mi viaje superó las 4 horas para conocer cuándo se me aplica el exceso.

Escenario: [US-38] CA1 [E2-R12] u1 devuelve B-001 tras 260 minutos y excedido=true
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:30 (exceso_min=240)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=260 y excedido=true
  Origen: B-66

Escenario: [US-38] CA2 [E2-R12] u1 devuelve B-001 tras 240 minutos y excedido=false
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:10 (exceso_min=240)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=240 y excedido=false
  Origen: B-67

Escenario: [US-38] CA3 [E2-R12] u1 devuelve B-001 tras 241 minutos y excedido=true
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:10:01 (exceso_min=240)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=241 y excedido=true
  Origen: B-68

Escenario: [US-38] CA4 [E2-R12] u1 devuelve B-001 tras 40 minutos y excedido=false
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 09:50 (exceso_min=240)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=40 y excedido=false
  Origen: B-69

Escenario: [US-38] CA5 [E2-R12] u1 devuelve B-001 ya marcado por el mantenimiento y sigue excedido=true
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 marcado excedido=true por el mantenimiento de las 13:11 y reloj 13:30 (exceso_min=240)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200, minutos=260 y excedido=true
  Origen: B-72

## [US-39] Marcar como excedido con el proceso de mantenimiento
Épica: E2 | Cubre: E2-R12 | Estimación: M | Depende de: e2-reservar | Change: e2-mantenimiento | Capacidad: prestamos | Estado-CR: -
Decisiones: D-068, D-077
Como USUARIO quiero que el sistema marque el exceso sin cerrar mi préstamo para que se aplique la penalización sin quitarme el vehículo.

Escenario: [US-39] CA1 [E2-R12] el mantenimiento a las 13:11 marca excedido el préstamo de B-001
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:11 (exceso_min=240)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, prestamo.excedido=true, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-70

Escenario: [US-39] CA2 [E2-R12] el mantenimiento a las 13:10 no marca excedido el préstamo de B-001
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:10 (exceso_min=240)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, prestamo.excedido=false y el préstamo sigue EN_CURSO
  Origen: B-71

Escenario: [US-39] CA3 [E2-R12] el mantenimiento a las 13:10:01 marca excedido el préstamo de B-001
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:10:01 (exceso_min=240)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, prestamo.excedido=true, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-123

Escenario: [US-39] CA4 [E2-R12] un segundo mantenimiento a las 13:20 mantiene excedido=true
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 marcado excedido=true por el mantenimiento de las 13:11 y reloj 13:20 (exceso_min=240)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, prestamo.excedido=true, el préstamo sigue EN_CURSO y B-001 sigue EN_USO
  Origen: B-124

Escenario: [US-39] CA5 [E2-R12] el mantenimiento a las 13:10:00 no marca excedido con exactamente 240 minutos
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 y reloj 13:10:00 (exceso_min=240)
  Cuando u1 hace POST /api/mantenimiento/ejecutar
  Entonces responde 200, prestamo.excedido=false y el préstamo sigue EN_CURSO
  Origen: B-125

## [US-137] Mostrar en la ficha del vehículo los botones según su estado
Épica: E2 | Cubre: E2-R2 | Estimación: M | Depende de: e2-reservar, e2-mantenimiento, e2-devolver | Change: e2-web | Capacidad: web | Estado-CR: -
Decisiones: D-023
Como USUARIO quiero ver en la ficha de un vehículo qué puedo hacer con él para no pulsar acciones que no me corresponden.

Escenario: [US-137] CA1 [E2-R2] u1 ve la ficha de P-004 DISPONIBLE con los dos botones habilitados
  Dado P-004 DISPONIBLE, batería 88, en ST-01 Ágora; u1 sin reserva ni préstamo; reloj 09:10 (reserva_min=10)
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de P-004
  Entonces se ve la cabecera 'P-004 · Patinete · Ágora · batería 88 %', el estado '● DISPONIBLE', el botón 'Reservar 10 min' habilitado y el botón 'Desbloquear' habilitado
  Origen: B-126

Escenario: [US-137] CA2 [E2-R2] u2 ve la ficha de B-060 AVERIADO con los dos botones deshabilitados
  Dado B-060 AVERIADO; u2 sin reserva ni préstamo; reloj 09:10
  Cuando u2 en PANTALLA ficha de vehículo abre la ficha de B-060
  Entonces se ve el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, B-060 sigue AVERIADO y no aparece el panel 'Tu préstamo'
  Origen: B-128

Escenario: [US-137] CA3 [E2-R2] u2 ve la ficha de P-003 RESERVADO por u1 con los dos botones deshabilitados
  Dado P-003 RESERVADO por u1; u2 sin reserva ni préstamo; reloj 09:10
  Cuando u2 en PANTALLA ficha de vehículo abre la ficha de P-003
  Entonces se ve el estado '● RESERVADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, P-003 sigue RESERVADO y no aparece el panel 'Tu préstamo'
  Origen: B-129

Escenario: [US-137] CA4 [E2-R2] u1 ve la ficha de P-003 reservado por él con solo Desbloquear habilitado
  Dado P-003 RESERVADO por u1 a las 09:10; reloj 09:15 (reserva_min=10)
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de P-003
  Entonces se ve el estado '● RESERVADO', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' habilitado, y P-003 sigue RESERVADO
  Origen: B-130

Escenario: [US-137] CA5 [E2-R2] u2 ve la ficha de B-001 EN_USO con los dos botones deshabilitados
  Dado B-001 EN_USO por u1; u2 sin reserva ni préstamo; reloj 09:50
  Cuando u2 en PANTALLA ficha de vehículo abre la ficha de B-001
  Entonces se ve el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y B-001 sigue EN_USO
  Origen: B-153

Escenario: [US-137] CA6 [E2-R2] u1 con préstamo en curso ve la ficha de B-002 con los dos botones deshabilitados
  Dado u1 con préstamo de B-001 EN_CURSO; B-002 DISPONIBLE; reloj 09:50
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de B-002
  Entonces se ve el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y B-002 sigue DISPONIBLE
  Origen: B-154

Escenario: [US-137] CA7 [E2-R2] u1 con reserva activa ve la ficha de P-003 con los dos botones deshabilitados
  Dado u1 con reserva ACTIVA de P-002; P-003 DISPONIBLE; reloj 09:15 (reserva_min=10)
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de P-003
  Entonces se ve el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y P-003 sigue DISPONIBLE
  Origen: B-155

## [US-138] Desbloquear y reservar desde la ficha del vehículo
Épica: E2 | Cubre: E2-R2, E2-R5 | Estimación: M | Depende de: e2-reservar, e2-mantenimiento, e2-devolver | Change: e2-web | Capacidad: web | Estado-CR: -
Decisiones: D-005, D-022, D-024, D-078
Como USUARIO quiero desbloquear o reservar desde la ficha y ver el resultado o el aviso para empezar mi viaje o saber por qué no puedo.

Escenario: [US-138] CA1 [E2-R2] u1 desbloquea B-001 desde la ficha y aparece Tu préstamo
  Dado B-001 DISPONIBLE en ST-01 Ágora; u1 sin reserva ni préstamo; reloj 09:10
  Cuando u1 en PANTALLA ficha de vehículo pulsa Desbloquear
  Entonces responde 201, B-001 pasa a EN_USO, prestamo.estado=EN_CURSO, aparece el panel 'Tu préstamo BC-XXXX' con 'B-001 · desde Ágora' y se ven el selector 'Devolver en' y el botón 'Devolver'
  Origen: B-127

Escenario: [US-138] CA2 [E2-R2] u2 ve el aviso VEHICULO_NO_DISPONIBLE al reservar P-003 que u1 acaba de reservar
  Dado u2 con la ficha de P-003 abierta cuando P-003 estaba DISPONIBLE; después u1 reserva P-003; reloj 09:10 (reserva_min=10)
  Cuando u2 en PANTALLA ficha de vehículo pulsa Reservar 10 min
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE, se ve el aviso con el texto de la API y el code entre paréntesis (VEHICULO_NO_DISPONIBLE) y P-003 sigue RESERVADO
  Origen: B-156

Escenario: [US-138] CA3 [E2-R5] u1 desbloquea P-017 con batería 20 desde la ficha
  Dado P-017 DISPONIBLE, batería 20 (límite), en ST-06 Área Deportiva; reloj 09:10 (bateria_min=20)
  Cuando u1 en PANTALLA ficha de vehículo pulsa Desbloquear
  Entonces responde 201, el botón 'Reservar 10 min' y el botón 'Desbloquear' estaban habilitados antes de pulsar, P-017 pasa a EN_USO, aparece el panel 'Tu préstamo BC-XXXX' y no se muestra el aviso BATERIA_INSUFICIENTE
  Origen: B-135

Escenario: [US-138] CA4 [E2-R5] u1 reserva P-017 con batería 20 desde la ficha
  Dado P-017 DISPONIBLE, batería 20 (límite), en ST-06 Área Deportiva; reloj 09:10 (bateria_min=20; reserva_min=10)
  Cuando u1 en PANTALLA ficha de vehículo pulsa Reservar 10 min
  Entonces responde 201, P-017 pasa a RESERVADO, reserva.expiraEn=09:20 y no se muestra el aviso BATERIA_INSUFICIENTE
  Origen: B-136

## [US-139] Avisar en la ficha de la batería insuficiente
Épica: E2 | Cubre: E2-R5 | Estimación: M | Depende de: e2-reservar, e2-mantenimiento, e2-devolver | Change: e2-web | Capacidad: web | Estado-CR: -
Decisiones: D-005, D-022
Como USUARIO quiero ver un aviso cuando un patinete tiene la batería baja para no intentar usarlo.

Escenario: [US-139] CA1 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-018 con batería 19
  Dado P-018 DISPONIBLE, batería 19, en ST-07 CPI; reloj 09:10 (bateria_min=20)
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de P-018
  Entonces se ve el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)', el estado '● DISPONIBLE', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y P-018 sigue DISPONIBLE
  Origen: B-131

Escenario: [US-139] CA2 [E2-R5] u1 pulsa Reservar 10 min deshabilitado en P-018 y no se envía nada
  Dado P-018 DISPONIBLE, batería 19, en ST-07 CPI; reloj 09:10 (bateria_min=20)
  Cuando u1 en PANTALLA ficha de vehículo pulsa el botón 'Reservar 10 min' deshabilitado
  Entonces no se envía ninguna petición, P-018 sigue DISPONIBLE, no aparece cuenta atrás de reserva y el aviso BATERIA_INSUFICIENTE sigue visible
  Origen: B-132

Escenario: [US-139] CA3 [E2-R5] u1 pulsa Desbloquear deshabilitado en P-018 y no se envía nada
  Dado P-018 DISPONIBLE, batería 19, en ST-07 CPI; reloj 09:10 (bateria_min=20)
  Cuando u1 en PANTALLA ficha de vehículo pulsa el botón 'Desbloquear' deshabilitado
  Entonces no se envía ninguna petición, P-018 sigue DISPONIBLE, no aparece el panel 'Tu préstamo' y el aviso BATERIA_INSUFICIENTE sigue visible
  Origen: B-133

Escenario: [US-139] CA4 [E2-R5] u1 ve el aviso BATERIA_INSUFICIENTE al abrir la ficha de P-019 con batería 10
  Dado P-019 DISPONIBLE, batería 10; reloj 09:10 (bateria_min=20)
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de P-019
  Entonces se ve el aviso 'Este patinete no tiene batería suficiente (BATERIA_INSUFICIENTE)', el botón 'Reservar 10 min' deshabilitado y el botón 'Desbloquear' deshabilitado, y P-019 sigue DISPONIBLE
  Origen: B-134

Escenario: [US-139] CA5 [E2-R5] u1 no ve aviso de batería al abrir la ficha de P-004 con batería 88
  Dado P-004 DISPONIBLE, batería 88, en ST-01 Ágora; reloj 09:10 (bateria_min=20)
  Cuando u1 en PANTALLA ficha de vehículo abre la ficha de P-004
  Entonces no se muestra el aviso BATERIA_INSUFICIENTE, el botón 'Reservar 10 min' está habilitado y el botón 'Desbloquear' está habilitado
  Origen: B-152

## [US-140] Mostrar la reserva activa con cuenta atrás y su caducidad
Épica: E2 | Cubre: E2-R6 | Estimación: M | Depende de: e2-reservar, e2-mantenimiento, e2-devolver | Change: e2-web | Capacidad: web | Estado-CR: -
Decisiones: D-020, D-021, D-078
Como USUARIO quiero ver cuánto me queda de reserva para llegar al vehículo antes de que caduque.

Escenario: [US-140] CA1 [E2-R6] u1 reserva P-002 desde la ficha y ve la cuenta atrás 10:00
  Dado P-002 DISPONIBLE, batería 96, en ST-01 Ágora; u1 sin reserva ni préstamo; reloj 09:10 (reserva_min=10)
  Cuando u1 en PANTALLA ficha de vehículo pulsa Reservar 10 min
  Entonces responde 201, P-002 pasa a RESERVADO, reserva.estado=ACTIVA, reserva.expiraEn=09:20, se ve el estado '● RESERVADO' y el panel de la reserva activa muestra la cuenta atrás 10:00 (mm:ss)
  Origen: B-137

Escenario: [US-140] CA2 [E2-R6] u1 ve la cuenta atrás 05:00 a las 09:15
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:15 (reserva_min=10)
  Cuando u1 en PANTALLA reserva activa ve la reserva de P-002
  Entonces se ve la cuenta atrás del panel de la reserva 05:00 (mm:ss, calculada desde expiraEn 09:20), P-002 sigue RESERVADO, reserva.estado=ACTIVA y el botón 'Desbloquear' habilitado
  Origen: B-138

Escenario: [US-140] CA3 [E2-R6] u1 ve la cuenta atrás 00:01 a las 09:19:59
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:19:59 (reserva_min=10)
  Cuando u1 en PANTALLA reserva activa ve la reserva de P-002
  Entonces se ve la cuenta atrás del panel de la reserva 00:01 (mm:ss), P-002 sigue RESERVADO, reserva.estado=ACTIVA y el botón 'Desbloquear' habilitado
  Origen: B-139

Escenario: [US-140] CA4 [E2-R6] u1 desbloquea P-002 desde el panel de la reserva a las 09:15
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:15 (reserva_min=10)
  Cuando u1 en PANTALLA reserva activa pulsa Desbloquear
  Entonces responde 201, P-002 pasa a EN_USO, reserva.estado=CONSUMIDA, prestamo.estado=EN_CURSO y aparece el panel 'Tu préstamo BC-XXXX'
  Origen: B-140

Escenario: [US-140] CA5 [E2-R6] u1 ve caducar la reserva de P-002 al llegar la cuenta atrás a 00:00
  Dado P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20) con el panel de la reserva abierto; reloj 09:20:00; el mantenimiento no se ha ejecutado (reserva_min=10)
  Cuando u1 en PANTALLA reserva activa ve que la cuenta atrás llega a 00:00
  Entonces desaparece el panel de la reserva, vuelve el botón 'Reservar 10 min', aparece el aviso RESERVA_CADUCADA y P-002 sigue RESERVADO
  Origen: B-141

Escenario: [US-140] CA6 [E2-R6] u1 ve caducar la reserva de P-002 tras el mantenimiento de las 09:21
  Dado P-002 RESERVADO por u1 desde 09:10 con el panel de la reserva abierto; reloj 09:21 (reserva_min=10)
  Cuando u1 en PANTALLA reserva activa ejecuta POST /api/mantenimiento/ejecutar a las 09:21
  Entonces responde 200, P-002 pasa a DISPONIBLE, reserva.estado=CADUCADA, desaparece el panel de la reserva, vuelve el botón 'Reservar 10 min' y aparece el aviso RESERVA_CADUCADA
  Origen: B-142

Escenario: [US-140] CA7 [E2-R6] u1 ve la pantalla sin reserva tras el mantenimiento de las 09:21
  Dado reserva de P-002 CADUCADA tras el mantenimiento de las 09:21; P-002 DISPONIBLE; reloj 09:21 (reserva_min=10)
  Cuando u1 en PANTALLA reserva activa ve la pantalla tras el mantenimiento
  Entonces no se muestra el panel de la reserva ni cuenta atrás, el botón 'Reservar 10 min' es visible, el aviso RESERVA_CADUCADA es visible, no aparece el panel 'Tu préstamo' y P-002 sigue DISPONIBLE
  Origen: B-143

## [US-141] Mostrar el préstamo en curso con su cronómetro
Épica: E2 | Cubre: E2-R7 | Estimación: M | Depende de: e2-reservar, e2-mantenimiento, e2-devolver | Change: e2-web | Capacidad: web | Estado-CR: -
Decisiones: D-025, D-028, D-078
Como USUARIO quiero ver mi préstamo en curso y el tiempo que llevo para saber cuánto llevo de viaje.

Escenario: [US-141] CA1 [E2-R7] u1 ve el panel Tu préstamo con cronómetro 00:40:00 y Devolver deshabilitado
  Dado u1 con préstamo BC-XXXX de B-001 EN_CURSO desde 09:10 en ST-01 Ágora; ninguna estación elegida en el selector; reloj 09:50
  Cuando u1 en PANTALLA préstamo en curso ve el panel 'Tu préstamo'
  Entonces se ve 'Tu préstamo BC-XXXX', 'B-001 · desde Ágora', el cronómetro 00:40:00 (hh:mm:ss), el selector 'Devolver en' visible y el botón 'Devolver' deshabilitado
  Origen: B-144

Escenario: [US-141] CA2 [E2-R7] u2 no ve el panel Tu préstamo de u1
  Dado u1 con préstamo de B-001 EN_CURSO; u2 sin reserva ni préstamo; reloj 09:50
  Cuando u2 en PANTALLA préstamo en curso abre la pantalla como u2
  Entonces no se muestra el panel 'Tu préstamo' de u1 y B-001 sigue EN_USO
  Origen: B-145

Escenario: [US-141] CA3 [E2-R7] u1 ve el cronómetro 00:00:00 al empezar el préstamo
  Dado u1 con préstamo BC-XXXX de B-001 EN_CURSO desde 09:10; reloj 09:10
  Cuando u1 en PANTALLA préstamo en curso ve el panel 'Tu préstamo'
  Entonces se ve el cronómetro 00:00:00 (hh:mm:ss, cuenta hacia arriba)
  Origen: B-157

Escenario: [US-141] CA4 [E2-R7] u1 ve el cronómetro 04:00:01 a las 13:10:01 sin cambio de aspecto
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:10:01 (supera 240 min) (exceso_min=240)
  Cuando u1 en PANTALLA préstamo en curso ve el panel 'Tu préstamo'
  Entonces se ve el cronómetro 04:00:01 (hh:mm:ss), sigue contando sin cambiar de aspecto y el panel 'Tu préstamo' sigue visible
  Origen: B-158

Escenario: [US-141] CA5 [E2-R7] u1 ve el cronómetro 04:20:00 a las 13:30 sin cambio de aspecto
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:30 (exceso_min=240)
  Cuando u1 en PANTALLA préstamo en curso ve el panel 'Tu préstamo'
  Entonces se ve el cronómetro 04:20:00 (hh:mm:ss) y sigue contando sin cambiar de aspecto
  Origen: B-159

## [US-142] Devolver el vehículo desde la pantalla eligiendo estación
Épica: E2 | Cubre: E2-R7, E2-R8, E2-R9, E2-R10 | Estimación: M | Depende de: e2-reservar, e2-mantenimiento, e2-devolver | Change: e2-web | Capacidad: web | Estado-CR: -
Decisiones: D-026, D-027, D-028, D-074, D-075, D-078
Como USUARIO quiero elegir una estación y devolver mi vehículo para terminar el viaje y ver su resumen.

Escenario: [US-142] CA1 [E2-R7] u1 no puede pulsar Devolver sin estación elegida y no se envía nada
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10; ninguna estación elegida en el selector 'Devolver en'; reloj 09:50
  Cuando u1 en PANTALLA devolver pulsa el botón 'Devolver' deshabilitado
  Entonces no se envía ninguna petición (nunca se envía {}), el préstamo sigue EN_CURSO, B-001 sigue EN_USO y no se muestra aviso PARAMETRO_INVALIDO
  Origen: B-160

Escenario: [US-142] CA2 [E2-R7] u1 elige ETSA en el selector y Devolver se habilita
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10; ninguna estación elegida en el selector; reloj 09:50
  Cuando u1 en PANTALLA selector de estación elige ETSA (ST-05) en 'Devolver en'
  Entonces el botón 'Devolver' queda habilitado y el préstamo sigue EN_CURSO
  Origen: B-161

Escenario: [US-142] CA3 [E2-R8] u1 ve en el selector las 8 estaciones activas incluida la llena ST-07
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 en ST-01; panel 'Tu préstamo' abierto; ETSA (ST-05) activa; ST-07 CPI con 12 vehículos de 12; ST-09 Cubos activa=false
  Cuando u1 en PANTALLA selector de estación abre 'Devolver en'
  Entonces la lista incluye las 8 estaciones activas ST-01 a ST-08, entre ellas 'ETSA' (ST-05) y la llena ST-07 CPI, y ninguna estación está preseleccionada
  Origen: B-146

Escenario: [US-142] CA4 [E2-R8] u1 no ve ST-09 Cubos inactiva en el selector
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10; ST-09 Cubos activa=false
  Cuando u1 en PANTALLA selector de estación abre 'Devolver en'
  Entonces la lista no incluye ST-09 Cubos, desde la pantalla no se puede enviar {estacionId: ST-09} y el panel 'Tu préstamo' sigue visible
  Origen: B-147

Escenario: [US-142] CA5 [E2-R9] u1 ve el aviso ESTACION_LLENA al devolver en ST-07 con 12 de 12
  Dado u1 con préstamo de B-001 EN_CURSO; ST-07 CPI con 12 vehículos de 12 (docksLibres=0) elegida en el selector
  Cuando u1 en PANTALLA devolver pulsa Devolver {estacionId: ST-07}
  Entonces responde 409 con code ESTACION_LLENA, el botón 'Devolver' estaba habilitado antes de pulsar, se ve el aviso con el code ESTACION_LLENA entre paréntesis, el préstamo sigue EN_CURSO, B-001 sigue EN_USO y el panel 'Tu préstamo' sigue visible
  Origen: B-148

Escenario: [US-142] CA6 [E2-R9] u1 devuelve en ST-07 con 11 de 12 desde la pantalla
  Dado u1 con préstamo de B-001 EN_CURSO; ST-07 CPI con 11 vehículos de 12 (docksLibres=1, límite) elegida en el selector
  Cuando u1 en PANTALLA devolver pulsa Devolver {estacionId: ST-07}
  Entonces responde 200, el préstamo pasa a FINALIZADO, B-001 pasa a DISPONIBLE, B-001 estacionId=ST-07 y no se muestra aviso ESTACION_LLENA
  Origen: B-149

Escenario: [US-142] CA7 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50 y ve el resumen de 40 minutos
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10 en ST-01 Ágora; ETSA (ST-05) elegida en el selector; reloj 09:50
  Cuando u1 en PANTALLA devolver pulsa Devolver {estacionId: ST-05}
  Entonces responde 200, minutos=40, el préstamo pasa a FINALIZADO, B-001 pasa a DISPONIBLE, B-001 estacionId=ST-05, prestamo.estacionDestinoId=ST-05, desaparece el panel 'Tu préstamo' y se muestra un resumen con 40 minutos y la estación ETSA
  Origen: B-150

Escenario: [US-142] CA8 [E2-R10] u1 devuelve B-001 en ETSA a las 09:50:01 y ve el resumen de 41 minutos
  Dado u1 con préstamo de B-001 EN_CURSO desde 09:10; ETSA (ST-05) elegida en el selector; reloj 09:50:01
  Cuando u1 en PANTALLA devolver pulsa Devolver {estacionId: ST-05}
  Entonces responde 200, minutos=41, el préstamo pasa a FINALIZADO, B-001 pasa a DISPONIBLE, desaparece el panel 'Tu préstamo' y se muestra un resumen con 41 minutos y la estación ETSA
  Origen: B-151

## Pendiente
- Pantallas: el change e2-web recoge las 36 filas de pantalla (B-126 a B-161). El selector "Devolver en", la cuenta atrás de la reserva y "Tu préstamo" ya tienen requisito (D-020 a D-029, D-078).
- Numeración de las historias web: el bloque E2 (US-20 a US-39) está agotado y US-40 a US-136 están ocupados por E3 y los CR; se usan US-137 a US-142. Una persona debe confirmar o reasignar el rango.
- e2-web agrupa 6 historias (36 escenarios), más de las 3 por change que marca la regla; se mantiene un solo change por indicación de la persona.
- Cobertura previa: las filas B-56, B-57 y B-58 (E2-R10) no figuraban en la tabla de cobertura anterior y siguen sin historia; no se tocan por indicación de la persona.
- Los escenarios de A-13/B-33 y A-14/B-35 son duplicados de contenido; se mantienen por trazabilidad con título distinto.
- Cerrados por D-068: el rol de POST /mantenimiento/ejecutar (cualquier usuario autenticado), el cuerpo de respuesta ({ reservasCaducadas, prestamosExcedidos }) y la ausencia de errores propios.
- Siguen abiertos (B): NO_ENCONTRADO y PARAMETRO_INVALIDO no están en el _catalogo de contrato.json; formato del id de Prestamo en la ruta (B-108 usa 99999); qué estado tiene reserva.estado tras un primer RESERVA_CADUCADA sin mantenimiento (B-105 solo cubre el reintento tras el mantenimiento).

## Cobertura
| fila de requisitos | historia, escenario |
|---|---|
| B-01 | US-20 CA1 |
| B-02 | US-20 CA2 |
| B-03 | US-20 CA3 |
| B-04 | US-20 CA4 |
| B-05 | US-20 CA5 |
| B-06 | US-20 CA6 |
| B-07 | US-20 CA7 |
| B-08 | US-34 CA7 |
| B-73 | US-21 CA1 |
| B-74 | US-21 CA2 |
| B-75 | US-21 CA3 |
| B-76 | US-21 CA4 |
| B-77 | US-21 CA5 |
| B-78 | US-21 CA6 |
| B-79 | US-21 CA7 |
| B-80 | US-22 CA1 |
| B-81 | US-22 CA2 |
| B-82 | US-22 CA3 |
| B-83 | US-22 CA4 |
| B-84 | US-22 CA5 |
| B-115 | US-35 CA5 |
| B-116 | US-35 CA6 |
| B-117 | US-35 CA7 |
| B-118 | US-35 CA8 |
| B-59 | US-36 CA1 |
| B-60 | US-36 CA2 |
| B-61 | US-36 CA3 |
| B-62 | US-36 CA4 |
| B-63 | US-37 CA1 |
| B-64 | US-37 CA2 |
| B-65 | US-36 CA5 |
| B-119 | US-37 CA3 |
| B-120 | US-37 CA4 |
| B-121 | US-37 CA5 |
| B-122 | US-36 CA6 |
| B-66 | US-38 CA1 |
| B-67 | US-38 CA2 |
| B-68 | US-38 CA3 |
| B-69 | US-38 CA4 |
| B-70 | US-39 CA1 |
| B-71 | US-39 CA2 |
| B-72 | US-38 CA5 |
| B-123 | US-39 CA3 |
| B-124 | US-39 CA4 |
| B-125 | US-39 CA5 |
| B-09 | US-24 CA1 |
| B-10 | US-23 CA1 |
| B-11 | US-23 CA2 |
| B-12 | US-23 CA3 |
| B-13 | US-23 CA4 |
| B-14 | US-24 CA2 |
| B-15 | US-23 CA5 |
| B-16 | US-23 CA6 |
| B-17 | US-23 CA7 |
| B-18 | US-23 CA8 |
| B-19 | US-25 CA1 |
| B-85 | US-25 CA2 |
| B-86 | US-24 CA3 |
| B-87 | US-24 CA4 |
| B-88 | US-24 CA5 |
| B-89 | US-24 CA6 |
| B-90 | US-25 CA3 |
| B-91 | US-25 CA4 |
| B-20 | US-28 CA1 |
| B-21 | US-28 CA2 |
| B-22 | US-28 CA3 |
| B-23 | US-28 CA6 |
| B-24 | US-30 CA6 |
| B-25 | US-28 CA4 |
| B-92 | US-28 CA7 |
| B-93 | US-28 CA8 |
| B-94 | US-28 CA5 |
| B-26 | US-29 CA1 |
| B-27 | US-29 CA2 |
| B-28 | US-29 CA3 |
| B-29 | US-29 CA4 |
| B-30 | US-30 CA1 |
| B-31 | US-30 CA2 |
| B-32 | US-29 CA5 |
| B-95 | US-30 CA3 |
| B-96 | US-30 CA4 |
| B-97 | US-29 CA6 |
| B-98 | US-30 CA5 |
| A-13 | US-26 CA1 |
| A-14 | US-26 CA2 |
| A-15 | US-27 CA1 |
| A-16 | US-27 CA2 |
| B-33 | US-26 CA3 |
| B-34 | US-27 CA3 |
| B-35 | US-26 CA4 |
| B-36 | US-27 CA4 |
| B-37 | US-27 CA5 |
| B-38 | US-26 CA5 |
| B-39 | US-31 CA1 |
| B-40 | US-31 CA2 |
| B-41 | US-31 CA3 |
| B-42 | US-31 CA6 |
| B-43 | US-32 CA1 |
| B-44 | US-32 CA2 |
| B-45 | US-32 CA3 |
| B-46 | US-31 CA8 |
| B-99 | US-32 CA4 |
| B-100 | US-31 CA4 |
| B-101 | US-31 CA7 |
| B-102 | US-31 CA5 |
| B-103 | US-32 CA5 |
| B-104 | US-32 CA6 |
| B-105 | US-32 CA7 |
| B-47 | US-33 CA1 |
| B-48 | US-33 CA2 |
| B-49 | US-33 CA3 |
| B-106 | US-33 CA4 |
| B-107 | US-33 CA5 |
| B-108 | US-33 CA6 |
| B-109 | US-33 CA7 |
| B-110 | US-33 CA8 |
| B-111 | US-34 CA1 |
| B-50 | US-34 CA2 |
| B-51 | US-34 CA3 |
| B-52 | US-34 CA4 |
| B-112 | US-34 CA5 |
| B-113 | US-34 CA6 |
| B-53 | US-35 CA1 |
| B-54 | US-35 CA2 |
| B-55 | US-35 CA3 |
| B-114 | US-35 CA4 |
| B-126 | US-137 CA1 |
| B-128 | US-137 CA2 |
| B-129 | US-137 CA3 |
| B-130 | US-137 CA4 |
| B-153 | US-137 CA5 |
| B-154 | US-137 CA6 |
| B-155 | US-137 CA7 |
| B-127 | US-138 CA1 |
| B-156 | US-138 CA2 |
| B-135 | US-138 CA3 |
| B-136 | US-138 CA4 |
| B-131 | US-139 CA1 |
| B-132 | US-139 CA2 |
| B-133 | US-139 CA3 |
| B-134 | US-139 CA4 |
| B-152 | US-139 CA5 |
| B-137 | US-140 CA1 |
| B-138 | US-140 CA2 |
| B-139 | US-140 CA3 |
| B-140 | US-140 CA4 |
| B-141 | US-140 CA5 |
| B-142 | US-140 CA6 |
| B-143 | US-140 CA7 |
| B-144 | US-141 CA1 |
| B-145 | US-141 CA2 |
| B-157 | US-141 CA3 |
| B-158 | US-141 CA4 |
| B-159 | US-141 CA5 |
| B-160 | US-142 CA1 |
| B-161 | US-142 CA2 |
| B-146 | US-142 CA3 |
| B-147 | US-142 CA4 |
| B-148 | US-142 CA5 |
| B-149 | US-142 CA6 |
| B-150 | US-142 CA7 |
| B-151 | US-142 CA8 |
