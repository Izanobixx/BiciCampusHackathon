analista: A, ID: E2, reloj base: 2026-12-01 09:10 Europe/Madrid

| id | regla | actor | dado | cuando | status | code | efectos | parametros | decision |
|---|---|---|---|---|---|---|---|---|---|
| A-01 | E2-R1 | u1 | reloj 22:05, B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | - |
| A-02 | E2-R1 | u1 | reloj 06:59, B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | - |
| A-03 | E2-R1 | u1 | reloj 09:10, B-001 DISPONIBLE | POST /api/vehiculos/B-001/desbloquear | 201 | - | B-001 pasa a EN_USO; Prestamo EN_CURSO con codigo BC-XXXX | hora_apertura=07:00; hora_cierre=22:00 | - |
| A-04 | E2-R2 | u2 | B-060 AVERIADO | POST /api/vehiculos/B-060/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | B-060 sigue AVERIADO | - | - |
| A-05 | E2-R2 | u2 | P-003 RESERVADO por u1 | POST /api/vehiculos/P-003/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | P-003 sigue RESERVADO | - | - |
| A-06 | E2-R2 | u2 | P-003 RESERVADO por u1 | POST /api/vehiculos/P-003/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-003 sigue RESERVADO | - | - |
| A-07 | E2-R2 | u1 | P-002 RESERVADO por u1 a las 09:10, reloj 09:15 | POST /api/vehiculos/P-002/desbloquear | 201 | - | P-002 pasa a EN_USO; Reserva pasa a CONSUMIDA | reserva_min=10 | - |
| A-08 | E2-R3 | u3 | reloj 2026-11-25 10:00, bloqueo de u3 hasta 2026-11-27 12:00, B-001 DISPONIBLE | POST /api/vehiculos/B-001/reservar | 409 | USUARIO_BLOQUEADO | B-001 sigue DISPONIBLE | bloqueo_dias=7 | - |
| A-09 | E2-R3 | u3 | reloj 2026-11-25 10:00, bloqueo de u3 hasta 2026-11-27 12:00, B-001 DISPONIBLE | POST /api/vehiculos/B-001/desbloquear | 409 | USUARIO_BLOQUEADO | B-001 sigue DISPONIBLE | bloqueo_dias=7 | - |
| A-10 | E2-R3 | u3 | reloj 2026-12-01 09:10, bloqueo de u3 terminado el 2026-11-27 12:00, B-001 DISPONIBLE | POST /api/vehiculos/B-001/reservar | 201 | - | B-001 pasa a RESERVADO | bloqueo_dias=7 | - |
| A-11 | E2-R4 | u1 | u1 con B-001 EN_USO (préstamo EN_CURSO), B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 409 | PRESTAMO_ACTIVO | B-002 sigue DISPONIBLE | - | - |
| A-12 | E2-R4 | u1 | u1 con P-002 RESERVADO (reserva ACTIVA), B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 409 | PRESTAMO_ACTIVO | B-002 sigue DISPONIBLE; P-002 sigue RESERVADO | - | - |
| A-13 | E2-R5 | u1 | P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/desbloquear | 409 | BATERIA_INSUFICIENTE | P-018 sigue DISPONIBLE | bateria_min=20 | D-005 |
| A-14 | E2-R5 | u1 | P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/reservar | 409 | BATERIA_INSUFICIENTE | P-018 sigue DISPONIBLE | bateria_min=20 | D-005 |
| A-15 | E2-R5 | u1 | P-017 DISPONIBLE, batería 20 | POST /api/vehiculos/P-017/desbloquear | 201 | - | P-017 pasa a EN_USO | bateria_min=20 | D-005 |
| A-16 | E2-R5 | u1 | P-002 DISPONIBLE, batería 96 | POST /api/vehiculos/P-002/reservar | 201 | - | P-002 pasa a RESERVADO; expiraEn=09:20 | bateria_min=20; reserva_min=10 | D-005 |
| A-17 | E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10 (expira 09:20) | reloj 09:21, se ejecuta el proceso de mantenimiento | 200 | - | P-002 pasa a DISPONIBLE; Reserva pasa a CADUCADA | reserva_min=10 | - |
| A-18 | E2-R6 | u1 | P-002 con reserva de u1 caducada (09:20), reloj 09:21 | POST /api/vehiculos/P-002/desbloquear | 409 | RESERVA_CADUCADA | P-002 sigue DISPONIBLE | reserva_min=10 | - |
| A-19 | E2-R7 | u2 | préstamo de u1 sobre B-001 EN_CURSO | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 409 | NO_ES_TITULAR | préstamo sigue EN_CURSO; B-001 sigue EN_USO | - | - |
| A-20 | E2-R8 | u1 | préstamo de u1 sobre B-001 EN_CURSO, ST-09 en obras (inactiva) | POST /api/prestamos/{id}/devolver {estacionId: ST-09} | 409 | ESTACION_NO_OPERATIVA | préstamo sigue EN_CURSO; B-001 sigue EN_USO | - | - |
| A-21 | E2-R8 | u1 | préstamo de u1 sobre B-001 EN_CURSO, ST-99 no existe | POST /api/prestamos/{id}/devolver {estacionId: ST-99} | 409 | ESTACION_NO_OPERATIVA | préstamo sigue EN_CURSO; B-001 sigue EN_USO | - | - |
| A-22 | E2-R9 | u1 | préstamo de u1 sobre B-001 EN_CURSO, ST-07 con 12 vehículos (capacidad máxima) | POST /api/prestamos/{id}/devolver {estacionId: ST-07} | 409 | ESTACION_LLENA | préstamo sigue EN_CURSO; B-001 sigue EN_USO | - | - |
| A-23 | E2-R10 | u1 | B-001 EN_USO desde 09:10, reloj 09:50, ST-05 con dock libre | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | préstamo pasa a FINALIZADO; B-001 pasa a DISPONIBLE; minutos=40 | - | - |
| A-24 | E2-R10 | u1 | B-001 EN_USO desde 09:10, reloj 09:50:30 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=41 | - | - |
| A-25 | E2-R10 | u1 | B-003 EN_USO, reloj 22:30 (posterior al cierre) | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | préstamo pasa a FINALIZADO; B-003 pasa a DISPONIBLE | hora_cierre=22:00 | - |
| A-26 | E2-R11 | u1 | P-017 EN_USO con batería 20, 10 min de préstamo | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | P-017 pasa a DISPONIBLE; bateria=17 | descarga_min_por_punto=3 | - |
| A-27 | E2-R11 | u1 | B-001 EN_USO, 40 min de préstamo | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | B-001 pasa a DISPONIBLE | descarga_min_por_punto=3 | - |
| A-28 | E2-R12 | u1 | B-001 EN_USO desde 09:10, reloj 13:30 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | excedido=true; minutos=260 | exceso_min=240 | - |
| A-29 | E2-R12 | u1 | B-001 EN_USO desde 09:10, reloj 13:10 (exactamente 240 min) | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | excedido=false; minutos=240 | exceso_min=240 | - |
| A-30 | E2-R12 | u1 | B-001 EN_USO desde 09:10, reloj 13:30, sin devolver | se ejecuta el proceso de mantenimiento | 200 | - | excedido=true; préstamo sigue EN_CURSO | exceso_min=240 | - |

## Huecos
HUECOS: SÍ (13)
- E2-R6: ¿cuál es la ruta del endpoint del proceso de mantenimiento (reloj inyectable) y qué status y cuerpo devuelve? Las filas A-17 y A-30 asumen 200.
- E2-R6: ¿qué ve u1 en pantalla cuando su reserva caduca: desaparece el aviso, aparece mensaje, o solo lo ve al pulsar Desbloquear?
- E2-R6: si el proceso de mantenimiento no se ha ejecutado, ¿una reserva pasada de 09:20 ya se considera caducada al intentar desbloquear (RESERVA_CADUCADA) o solo tras el proceso? ¿Y puede otro usuario reservar ese vehículo?
- E2-R1: ¿es inclusivo el límite de 22:00 (22:00:00 permitido) y el de 07:00? La épica dice "de 07:00 a 22:00" sin precisar.
- E2-R1/E2-R5: D-004 (PROPUESTA) sobre P-018 con 19 % a las 22:05; la tabla de la épica ya da prioridad a R1, pero no hay fila hasta que sea decisión vigente.
- E2-R2: ¿qué ocurre si u1 reserva un vehículo que ya tiene reservado ella misma (VEHICULO_NO_DISPONIBLE o PRESTAMO_ACTIVO)? El orden R2 antes de R4 sugiere el primero, pero no está dicho.
- E2-R3: D-050 fija el bloqueo de u3 hasta el 27-nov 12:00; no está dicho si el instante exacto del fin es inclusivo ni cómo se ve el bloqueo en pantalla (la épica E3 es quien lo muestra).
- E2-R7: ¿qué ocurre al devolver un préstamo ya FINALIZADO o con un id inexistente (404 o 409 y code)? La épica no lo dice.
- E2-R7/E2-R8: si falla R7 y R8 a la vez, la tabla da el orden R7 primero; no hay ejemplo en la épica.
- E2-R10: ¿cómo se calculan los minutos exactos con segundos (redondeo hacia arriba, A-24 es derivado) y qué pasa con una duración de 0 min?
- E2-R11: ¿qué se muestra con una batería que llegaría a negativo (mínimo 0)? No hay patinete semilla en E2 con batería baja y viaje largo para ejercitar el mínimo 0.
- E2-R12: ¿el proceso de mantenimiento marca excedido a los 240 min exactos o solo al superarlos? ¿Cuántas veces se marca un mismo préstamo (idempotencia)?
- Flujo sin regla: wireframe con aviso "Este patinete no tiene batería suficiente" y cronómetro 00:23:41 en "Tu préstamo", y selector "Devolver en [ETSA]": no hay regla de qué estaciones lista el selector (activas, llenas) ni de cómo se ve la reserva ACTIVA con cuenta atrás; tampoco hay endpoint para consultar el préstamo en curso de u1.
