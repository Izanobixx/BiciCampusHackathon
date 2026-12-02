# Requisitos E2

| regla | actor | dado | cuando | status | code | efectos | parametros | decision | origen |
|---|---|---|---|---|---|---|---|---|---|
| E2-R1 | u1 | reloj 22:05; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | - | B-01 |
| E2-R1 | u1 | reloj 22:05; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | - | B-02 |
| E2-R1 | u1 | reloj 06:59; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | - | B-03 |
| E2-R1 | u1 | reloj 06:59; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | - | B-04 |
| E2-R1 | u1 | reloj 21:59; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 201 | - | B-003 pasa a EN_USO | hora_apertura=07:00; hora_cierre=22:00 | - | B-05 |
| E2-R1 | u1 | reloj 21:59; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 201 | - | B-003 pasa a RESERVADO | hora_apertura=07:00; hora_cierre=22:00 | - | B-06 |
| E2-R1 | u1 | reloj 2026-12-06 (domingo) 10:00; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 201 | - | B-003 pasa a EN_USO | hora_apertura=07:00; hora_cierre=22:00 | - | B-07 |
| E2-R1 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 22:30 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | B-001 pasa a DISPONIBLE; minutos=800 | hora_cierre=22:00 | - | B-08 |
| E2-R1 | u1 | reloj 2026-12-01 07:00:00; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 201 | - | B-003 pasa a EN_USO | hora_apertura=07:00; hora_cierre=22:00 | D-070 | B-73 |
| E2-R1 | u1 | reloj 2026-12-01 07:00:00; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 201 | - | B-003 pasa a RESERVADO | hora_apertura=07:00; hora_cierre=22:00 | D-070 | B-74 |
| E2-R1 | u1 | reloj 2026-12-01 06:59:59; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | D-070 | B-75 |
| E2-R1 | u1 | reloj 2026-12-01 22:00:00; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 201 | - | B-003 pasa a EN_USO | hora_apertura=07:00; hora_cierre=22:00 | D-070 | B-76 |
| E2-R1 | u1 | reloj 2026-12-01 22:00:00; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 201 | - | B-003 pasa a RESERVADO; reserva.expiraEn=22:10 | hora_apertura=07:00; hora_cierre=22:00; reserva_min=10 | D-070 | B-77 |
| E2-R1 | u1 | reloj 2026-12-01 22:00:01; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | D-070 | B-78 |
| E2-R1 | u1 | reloj 2026-12-01 22:00:01; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 409 | FUERA_DE_SERVICIO | B-003 sigue DISPONIBLE | hora_apertura=07:00; hora_cierre=22:00 | D-070 | B-79 |
| E2-R1 | u1 | reloj 2026-12-01 22:05; P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/desbloquear | 409 | FUERA_DE_SERVICIO | P-018 sigue DISPONIBLE | hora_cierre=22:00; bateria_min=20 | D-070 | B-80 |
| E2-R1 | u1 | reloj 2026-12-01 22:05; P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/reservar | 409 | FUERA_DE_SERVICIO | P-018 sigue DISPONIBLE | hora_cierre=22:00; bateria_min=20 | D-070 | B-81 |
| E2-R1 | u1 | P-002 RESERVADO por u1 desde 21:55 (expiraEn 22:05); reloj 2026-12-01 22:03 | POST /api/vehiculos/P-002/desbloquear | 409 | FUERA_DE_SERVICIO | P-002 sigue RESERVADO | hora_cierre=22:00; reserva_min=10 | D-070 | B-82 |
| E2-R1 | u2 | reloj 2026-12-01 22:05; B-060 AVERIADO | POST /api/vehiculos/B-060/desbloquear | 409 | FUERA_DE_SERVICIO | B-060 sigue AVERIADO | hora_cierre=22:00 | D-070 | B-83 |
| E2-R1 | u3 | reloj 2026-11-25 22:05; u3 bloqueado hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 409 | FUERA_DE_SERVICIO | B-002 sigue DISPONIBLE | hora_cierre=22:00; bloqueo_dias=7 | D-070 | B-84 |
| E2-R10 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10:00; reloj 09:10:00 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=0; prestamo pasa a FINALIZADO; B-001 pasa a DISPONIBLE | - | D-075 | B-115 |
| E2-R10 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10:00; reloj 09:10:01 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=1; prestamo pasa a FINALIZADO | - | D-075 | B-116 |
| E2-R10 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10:00; reloj 09:11:00 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=1; prestamo pasa a FINALIZADO | - | D-075 | B-117 |
| E2-R10 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10:00; reloj 09:11:01 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=2; prestamo pasa a FINALIZADO | - | D-075 | B-118 |
| E2-R11 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; reloj 09:20 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=10; P-017 bateria=17 | descarga_min_por_punto=3 | - | B-59 |
| E2-R11 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; reloj 09:12 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=2; P-017 bateria=20 | descarga_min_por_punto=3 | - | B-60 |
| E2-R11 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; reloj 09:13 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=3; P-017 bateria=19 | descarga_min_por_punto=3 | - | B-61 |
| E2-R11 | u1 | u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10; reloj 09:18:01 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=9; P-002 bateria=93 | descarga_min_por_punto=3 | - | B-62 |
| E2-R11 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; reloj 10:10 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=60; P-017 bateria=0 | descarga_min_por_punto=3 | - | B-63 |
| E2-R11 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; reloj 10:20 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=70; P-017 bateria=0 | descarga_min_por_punto=3 | - | B-64 |
| E2-R11 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 09:50 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=40; B-001 sin cambio de batería | descarga_min_por_punto=3 | - | B-65 |
| E2-R11 | u1 | u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10; reloj 13:57 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=287; P-002 bateria=1 | descarga_min_por_punto=3 | D-076 | B-119 |
| E2-R11 | u1 | u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10; reloj 13:58 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=288; P-002 bateria=0 | descarga_min_por_punto=3 | D-076 | B-120 |
| E2-R11 | u1 | u1 con préstamo de P-002 (batería 96) EN_CURSO desde 09:10; reloj 14:01 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=291; P-002 bateria=0 | descarga_min_por_punto=3 | D-076 | B-121 |
| E2-R11 | u2 | P-017 devuelto por u1 en ST-05 tras 10 min con batería 17; P-017 DISPONIBLE; reloj 09:20 | POST /api/vehiculos/P-017/reservar | 409 | BATERIA_INSUFICIENTE | P-017 sigue DISPONIBLE | descarga_min_por_punto=3; bateria_min=20 | - | B-122 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:30 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=260; excedido=true | exceso_min=240 | - | B-66 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:10 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=240; excedido=false | exceso_min=240 | - | B-67 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:10:01 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=241; excedido=true | exceso_min=240 | - | B-68 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 09:50 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=40; excedido=false | exceso_min=240 | - | B-69 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:11 | ejecutar proceso de mantenimiento | 200 | - | prestamo.excedido=true; prestamo sigue EN_CURSO; B-001 sigue EN_USO | exceso_min=240 | - | B-70 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:10 | ejecutar proceso de mantenimiento | 200 | - | prestamo.excedido=false; prestamo sigue EN_CURSO | exceso_min=240 | - | B-71 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10 marcado excedido=true por el mantenimiento de las 13:11; reloj 13:30 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | minutos=260; excedido=true | exceso_min=240 | - | B-72 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:10:01 | POST /api/mantenimiento/ejecutar | 200 | - | prestamo.excedido=true; prestamo sigue EN_CURSO; B-001 sigue EN_USO | exceso_min=240 | D-077 | B-123 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10 marcado excedido=true por el mantenimiento de las 13:11; reloj 13:20 | POST /api/mantenimiento/ejecutar | 200 | - | prestamo.excedido=true; prestamo sigue EN_CURSO; B-001 sigue EN_USO | exceso_min=240 | D-077 | B-124 |
| E2-R12 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 13:10:00 | POST /api/mantenimiento/ejecutar | 200 | - | prestamo.excedido=false; prestamo sigue EN_CURSO | exceso_min=240 | D-077 | B-125 |
| E2-R2 | u1 | B-001 DISPONIBLE | POST /api/vehiculos/B-001/desbloquear | 201 | - | B-001 pasa a EN_USO; prestamo.estado=EN_CURSO; prestamo.codigo=BC-XXXX; prestamo.estacionOrigenId=ST-01 | - | - | B-09 |
| E2-R2 | u2 | B-060 AVERIADO | POST /api/vehiculos/B-060/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | B-060 sigue AVERIADO | - | - | B-10 |
| E2-R2 | u2 | B-060 AVERIADO | POST /api/vehiculos/B-060/reservar | 409 | VEHICULO_NO_DISPONIBLE | B-060 sigue AVERIADO | - | - | B-11 |
| E2-R2 | u2 | P-003 RESERVADO por u1 | POST /api/vehiculos/P-003/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | P-003 sigue RESERVADO | - | - | B-12 |
| E2-R2 | u2 | P-003 RESERVADO por u1 | POST /api/vehiculos/P-003/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-003 sigue RESERVADO | - | - | B-13 |
| E2-R2 | u1 | P-003 RESERVADO por u1 a las 09:10; reloj 09:15 | POST /api/vehiculos/P-003/desbloquear | 201 | - | P-003 pasa a EN_USO; reserva de P-003 pasa a CONSUMIDA; prestamo.estado=EN_CURSO | reserva_min=10 | - | B-14 |
| E2-R2 | u2 | B-001 EN_USO por u1 | POST /api/vehiculos/B-001/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | B-001 sigue EN_USO | - | - | B-15 |
| E2-R2 | u2 | B-001 EN_USO por u1 | POST /api/vehiculos/B-001/reservar | 409 | VEHICULO_NO_DISPONIBLE | B-001 sigue EN_USO | - | - | B-16 |
| E2-R2 | u1 | P-003 RESERVADO por u1 | POST /api/vehiculos/P-003/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-003 sigue RESERVADO | - | - | B-17 |
| E2-R2 | u1 | u1 con préstamo de B-001 EN_CURSO; B-060 AVERIADO | POST /api/vehiculos/B-060/reservar | 409 | VEHICULO_NO_DISPONIBLE | B-060 sigue AVERIADO | - | - | B-18 |
| E2-R2 | u3 | reloj 2026-11-25 10:00; u3 bloqueado; B-060 AVERIADO | POST /api/vehiculos/B-060/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | B-060 sigue AVERIADO | bloqueo_dias=7 | - | B-19 |
| E2-R2 | u1 | P-002 RESERVADO por u1 desde 09:10; reloj 09:12 | POST /api/vehiculos/P-002/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-002 sigue RESERVADO; reserva.expiraEn=09:20 | reserva_min=10 | D-071 | B-85 |
| E2-R2 | u4 | u4 es OPERARIO; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | - | D-071 | B-86 |
| E2-R2 | u4 | u4 es OPERARIO; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 201 | - | B-002 pasa a EN_USO; prestamo.estado=EN_CURSO | - | D-071 | B-87 |
| E2-R2 | u5 | u5 es GESTOR; B-003 DISPONIBLE | POST /api/vehiculos/B-003/reservar | 201 | - | B-003 pasa a RESERVADO | - | D-071 | B-88 |
| E2-R2 | u5 | u5 es GESTOR; B-003 DISPONIBLE | POST /api/vehiculos/B-003/desbloquear | 201 | - | B-003 pasa a EN_USO; prestamo.estado=EN_CURSO | - | D-071 | B-89 |
| E2-R2 | u4 | u4 es OPERARIO; P-003 RESERVADO por u1 | POST /api/vehiculos/P-003/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | P-003 sigue RESERVADO | - | D-071 | B-90 |
| E2-R2 | u1 | B-001 EN_USO por u1 (préstamo EN_CURSO de u1) | POST /api/vehiculos/B-001/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | B-001 sigue EN_USO | - | - | B-91 |
| E2-R3 | u3 | reloj 2026-11-25 10:00; u3 con 2 excedidos (2 y 20 nov), bloqueado hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 409 | USUARIO_BLOQUEADO | B-002 sigue DISPONIBLE | excesos_bloqueo=2; bloqueo_dias=7 | - | B-20 |
| E2-R3 | u3 | reloj 2026-11-25 10:00; u3 bloqueado hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 409 | USUARIO_BLOQUEADO | B-002 sigue DISPONIBLE | excesos_bloqueo=2; bloqueo_dias=7 | - | B-21 |
| E2-R3 | u3 | reloj 2026-11-27 11:59; u3 bloqueado hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 409 | USUARIO_BLOQUEADO | B-002 sigue DISPONIBLE | bloqueo_dias=7 | - | B-22 |
| E2-R3 | u3 | reloj 2026-11-27 12:01; bloqueo de u3 terminado a las 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 201 | - | B-002 pasa a EN_USO | bloqueo_dias=7 | - | B-23 |
| E2-R3 | u3 | reloj 2026-12-01 09:10; bloqueo de u3 terminado el 27-nov; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | bloqueo_dias=7 | - | B-24 |
| E2-R3 | u3 | reloj 2026-11-25 10:00; u3 bloqueado; P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/desbloquear | 409 | USUARIO_BLOQUEADO | P-018 sigue DISPONIBLE | bateria_min=20; bloqueo_dias=7 | - | B-25 |
| E2-R3 | u3 | reloj 2026-11-27 12:00:00; bloqueo de u3 hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 201 | - | B-002 pasa a EN_USO | excesos_bloqueo=2; bloqueo_dias=7 | D-072 | B-92 |
| E2-R3 | u3 | reloj 2026-11-27 12:00:00; bloqueo de u3 hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | excesos_bloqueo=2; bloqueo_dias=7 | D-072 | B-93 |
| E2-R3 | u3 | reloj 2026-11-27 11:59:59; bloqueo de u3 hasta 27-nov 12:00; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 409 | USUARIO_BLOQUEADO | B-002 sigue DISPONIBLE | excesos_bloqueo=2; bloqueo_dias=7 | D-072 | B-94 |
| E2-R4 | u1 | u1 con préstamo de B-001 EN_CURSO; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 409 | PRESTAMO_ACTIVO | B-002 sigue DISPONIBLE | - | - | B-26 |
| E2-R4 | u1 | u1 con préstamo de B-001 EN_CURSO; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 409 | PRESTAMO_ACTIVO | B-002 sigue DISPONIBLE | - | - | B-27 |
| E2-R4 | u1 | u1 con reserva ACTIVA de P-002; P-003 DISPONIBLE | POST /api/vehiculos/P-003/reservar | 409 | PRESTAMO_ACTIVO | P-003 sigue DISPONIBLE; P-002 sigue RESERVADO | - | - | B-28 |
| E2-R4 | u1 | u1 con reserva ACTIVA de P-002; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 409 | PRESTAMO_ACTIVO | B-002 sigue DISPONIBLE; P-002 sigue RESERVADO | - | - | B-29 |
| E2-R4 | u2 | u1 con préstamo de B-001 EN_CURSO; u2 sin reserva ni préstamo; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | - | - | B-30 |
| E2-R4 | u1 | u1 devolvió B-001 (préstamo FINALIZADO); B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | - | - | B-31 |
| E2-R4 | u1 | u1 con préstamo de B-001 EN_CURSO; P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/desbloquear | 409 | PRESTAMO_ACTIVO | P-018 sigue DISPONIBLE | bateria_min=20 | - | B-32 |
| E2-R4 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:21; el mantenimiento no se ha ejecutado; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | reserva_min=10 | D-073 | B-95 |
| E2-R4 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:21; el mantenimiento no se ha ejecutado; B-002 DISPONIBLE | POST /api/vehiculos/B-002/desbloquear | 201 | - | B-002 pasa a EN_USO; prestamo.estado=EN_CURSO | reserva_min=10 | D-073 | B-96 |
| E2-R4 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:19:59; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 409 | PRESTAMO_ACTIVO | B-002 sigue DISPONIBLE; P-002 sigue RESERVADO | reserva_min=10 | D-073 | B-97 |
| E2-R4 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:20:00; el mantenimiento no se ha ejecutado; B-002 DISPONIBLE | POST /api/vehiculos/B-002/reservar | 201 | - | B-002 pasa a RESERVADO | reserva_min=10 | D-073 | B-98 |
| E2-R5 | u1 | P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/desbloquear | 409 | BATERIA_INSUFICIENTE | P-018 sigue DISPONIBLE | bateria_min=20 | D-005 | A-13 |
| E2-R5 | u1 | P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/reservar | 409 | BATERIA_INSUFICIENTE | P-018 sigue DISPONIBLE | bateria_min=20 | D-005 | A-14 |
| E2-R5 | u1 | P-017 DISPONIBLE, batería 20 | POST /api/vehiculos/P-017/desbloquear | 201 | - | P-017 pasa a EN_USO | bateria_min=20 | D-005 | A-15 |
| E2-R5 | u1 | P-002 DISPONIBLE, batería 96 | POST /api/vehiculos/P-002/reservar | 201 | - | P-002 pasa a RESERVADO; expiraEn=09:20 | bateria_min=20; reserva_min=10 | D-005 | A-16 |
| E2-R5 | u1 | P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/desbloquear | 409 | BATERIA_INSUFICIENTE | P-018 sigue DISPONIBLE | bateria_min=20 | D-005 | B-33 |
| E2-R5 | u1 | P-017 DISPONIBLE, batería 20 (límite) | POST /api/vehiculos/P-017/desbloquear | 201 | - | P-017 pasa a EN_USO | bateria_min=20 | D-005 | B-34 |
| E2-R5 | u1 | P-018 DISPONIBLE, batería 19 | POST /api/vehiculos/P-018/reservar | 409 | BATERIA_INSUFICIENTE | P-018 sigue DISPONIBLE | bateria_min=20 | D-005 | B-35 |
| E2-R5 | u1 | P-017 DISPONIBLE, batería 20 (límite) | POST /api/vehiculos/P-017/reservar | 201 | - | P-017 pasa a RESERVADO | bateria_min=20 | D-005 | B-36 |
| E2-R5 | u1 | P-018 DISPONIBLE con batería ajustada a 21 | POST /api/vehiculos/P-018/desbloquear | 201 | - | P-018 pasa a EN_USO | bateria_min=20 | D-005 | B-37 |
| E2-R5 | u1 | P-019 DISPONIBLE, batería 10 | POST /api/vehiculos/P-019/desbloquear | 409 | BATERIA_INSUFICIENTE | P-019 sigue DISPONIBLE | bateria_min=20 | D-005 | B-38 |
| E2-R6 | u1 | P-002 DISPONIBLE, batería 96 | POST /api/vehiculos/P-002/reservar | 201 | - | P-002 pasa a RESERVADO; reserva.estado=ACTIVA; reserva.expiraEn=09:20 | reserva_min=10 | - | B-39 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10; reloj 09:19 | ejecutar proceso de mantenimiento | 200 | - | P-002 sigue RESERVADO; reserva.estado=ACTIVA | reserva_min=10 | - | B-40 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10; reloj 09:19 | POST /api/vehiculos/P-002/desbloquear | 201 | - | P-002 pasa a EN_USO; reserva.estado=CONSUMIDA | reserva_min=10 | - | B-41 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10; reloj 09:21 | ejecutar proceso de mantenimiento | 200 | - | P-002 pasa a DISPONIBLE; reserva.estado=CADUCADA | reserva_min=10 | - | B-42 |
| E2-R6 | u1 | reserva de P-002 CADUCADA tras el mantenimiento de las 09:21; P-002 DISPONIBLE; reloj 09:21 | POST /api/vehiculos/P-002/desbloquear | 409 | RESERVA_CADUCADA | P-002 sigue DISPONIBLE | reserva_min=10 | - | B-43 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10; reloj 09:21; el mantenimiento no se ha ejecutado | POST /api/vehiculos/P-002/desbloquear | 409 | RESERVA_CADUCADA | P-002 sigue RESERVADO | reserva_min=10 | D-073 | B-44 |
| E2-R6 | u2 | reserva de u1 sobre P-002 CADUCADA tras el mantenimiento de las 09:21; P-002 DISPONIBLE; reloj 09:22 | POST /api/vehiculos/P-002/reservar | 201 | - | P-002 pasa a RESERVADO | reserva_min=10 | - | B-45 |
| E2-R6 | u1 | P-003 RESERVADO por u1 y desbloqueado a las 09:15 (reserva CONSUMIDA, P-003 EN_USO); reloj 09:25 | ejecutar proceso de mantenimiento | 200 | - | P-003 sigue EN_USO; reserva.estado=CONSUMIDA | reserva_min=10 | - | B-46 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:20:00 | POST /api/vehiculos/P-002/desbloquear | 409 | RESERVA_CADUCADA | P-002 sigue RESERVADO | reserva_min=10 | D-073 | B-99 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:19:59 | POST /api/vehiculos/P-002/desbloquear | 201 | - | P-002 pasa a EN_USO; reserva.estado=CONSUMIDA | reserva_min=10 | D-073 | B-100 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:20:00 | POST /api/mantenimiento/ejecutar | 200 | - | P-002 pasa a DISPONIBLE; reserva.estado=CADUCADA | reserva_min=10 | D-073 | B-101 |
| E2-R6 | u1 | P-002 RESERVADO por u1 desde 09:10 (expiraEn 09:20); reloj 09:19:59 | POST /api/mantenimiento/ejecutar | 200 | - | P-002 sigue RESERVADO; reserva.estado=ACTIVA | reserva_min=10 | D-073 | B-102 |
| E2-R6 | u2 | reserva de u1 sobre P-002 desde 09:10 (expiraEn 09:20); reloj 09:21; el mantenimiento no se ha ejecutado | POST /api/vehiculos/P-002/reservar | 409 | VEHICULO_NO_DISPONIBLE | P-002 sigue RESERVADO | reserva_min=10 | D-073 | B-103 |
| E2-R6 | u2 | reserva de u1 sobre P-002 desde 09:10 (expiraEn 09:20); reloj 09:21; el mantenimiento no se ha ejecutado | POST /api/vehiculos/P-002/desbloquear | 409 | VEHICULO_NO_DISPONIBLE | P-002 sigue RESERVADO | reserva_min=10 | D-073 | B-104 |
| E2-R6 | u1 | u1 recibió RESERVA_CADUCADA sobre P-002 (reserva de 09:10) tras el mantenimiento de las 09:21; P-002 DISPONIBLE; reloj 09:21 | POST /api/vehiculos/P-002/desbloquear | 201 | - | P-002 pasa a EN_USO; prestamo.estado=EN_CURSO | reserva_min=10 | D-073 | B-105 |
| E2-R7 | u2 | u1 con préstamo de B-001 EN_CURSO | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 409 | NO_ES_TITULAR | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | B-47 |
| E2-R7 | u4 | u1 con préstamo de B-001 EN_CURSO; u4 es OPERARIO | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 409 | NO_ES_TITULAR | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | B-48 |
| E2-R7 | u1 | u1 con préstamo de B-001 EN_CURSO desde 09:10; reloj 09:50 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | prestamo pasa a FINALIZADO | - | - | B-49 |
| E2-R7 | u2 | u1 con préstamo de B-001 EN_CURSO; ST-09 activa=false | POST /api/prestamos/{id}/devolver {estacionId: ST-09} | 409 | NO_ES_TITULAR | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | D-074 | B-106 |
| E2-R7 | u2 | u1 con préstamo de B-001 EN_CURSO; ST-07 con 12 vehículos de 12 (docksLibres=0) | POST /api/prestamos/{id}/devolver {estacionId: ST-07} | 409 | NO_ES_TITULAR | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | D-074 | B-107 |
| E2-R7 | u1 | no existe ningún préstamo con id 99999 | POST /api/prestamos/99999/devolver {estacionId: ST-05} | 404 | NO_ENCONTRADO | - | - | D-074 | B-108 |
| E2-R7 | u1 | préstamo de B-001 de u1 FINALIZADO (devuelto en ST-05 a las 09:50); B-001 DISPONIBLE | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 404 | NO_ENCONTRADO | prestamo sigue FINALIZADO; B-001 sigue DISPONIBLE | - | D-074 | B-109 |
| E2-R7 | u1 | u1 con préstamo de B-001 EN_CURSO | POST /api/prestamos/{id}/devolver {} | 422 | PARAMETRO_INVALIDO | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | D-074 | B-110 |
| E2-R7 | u1 | no existe ningún préstamo con id 99999 | POST /api/prestamos/99999/devolver {} | 422 | PARAMETRO_INVALIDO | - | - | D-074 | B-111 |
| E2-R8 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-09 activa=false | POST /api/prestamos/{id}/devolver {estacionId: ST-09} | 409 | ESTACION_NO_OPERATIVA | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | B-50 |
| E2-R8 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-99 no existe | POST /api/prestamos/{id}/devolver {estacionId: ST-99} | 409 | ESTACION_NO_OPERATIVA | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | B-51 |
| E2-R8 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-05 activa con 8 vehículos de 12 | POST /api/prestamos/{id}/devolver {estacionId: ST-05} | 200 | - | B-001 pasa a DISPONIBLE; B-001 estacionId=ST-05 | - | - | B-52 |
| E2-R8 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; ST-99 no existe; reloj 09:20 | POST /api/prestamos/{id}/devolver {estacionId: ST-99} | 409 | ESTACION_NO_OPERATIVA | prestamo sigue EN_CURSO; P-017 sigue EN_USO; P-017 bateria=20 | - | D-074 | B-112 |
| E2-R8 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-09 activa=false y con docksLibres=0 (datos ajustados) | POST /api/prestamos/{id}/devolver {estacionId: ST-09} | 409 | ESTACION_NO_OPERATIVA | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | D-074 | B-113 |
| E2-R9 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-07 con 12 vehículos de 12 (docksLibres=0) | POST /api/prestamos/{id}/devolver {estacionId: ST-07} | 409 | ESTACION_LLENA | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | B-53 |
| E2-R9 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-07 con 11 vehículos de 12 (docksLibres=1, límite) | POST /api/prestamos/{id}/devolver {estacionId: ST-07} | 200 | - | B-001 pasa a DISPONIBLE; B-001 estacionId=ST-07 | - | - | B-54 |
| E2-R9 | u1 | u1 con préstamo de B-001 EN_CURSO; ST-07 con 12 vehículos: 9 DISPONIBLE, 2 RESERVADO, 1 AVERIADO | POST /api/prestamos/{id}/devolver {estacionId: ST-07} | 409 | ESTACION_LLENA | prestamo sigue EN_CURSO; B-001 sigue EN_USO | - | - | B-55 |
| E2-R9 | u1 | u1 con préstamo de P-017 (batería 20) EN_CURSO desde 09:10; ST-07 con 12 vehículos de 12 (docksLibres=0); reloj 09:20 | POST /api/prestamos/{id}/devolver {estacionId: ST-07} | 409 | ESTACION_LLENA | prestamo sigue EN_CURSO; P-017 sigue EN_USO; P-017 bateria=20 | - | D-074 | B-114 |

## Huecos señalados por los analistas (revisar antes de sellar)

- (A) E2-R6: ¿cuál es la ruta del endpoint del proceso de mantenimiento (reloj inyectable) y qué status y cuerpo devuelve? Las filas A-17 y A-30 asumen 200.
- (A) E2-R6: ¿qué ve u1 en pantalla cuando su reserva caduca: desaparece el aviso, aparece mensaje, o solo lo ve al pulsar Desbloquear?
- (A) E2-R6: si el proceso de mantenimiento no se ha ejecutado, ¿una reserva pasada de 09:20 ya se considera caducada al intentar desbloquear (RESERVA_CADUCADA) o solo tras el proceso? ¿Y puede otro usuario reservar ese vehículo?
- (A) E2-R1: ¿es inclusivo el límite de 22:00 (22:00:00 permitido) y el de 07:00? La épica dice "de 07:00 a 22:00" sin precisar.
- (A) E2-R1/E2-R5: D-004 (PROPUESTA) sobre P-018 con 19 % a las 22:05; la tabla de la épica ya da prioridad a R1, pero no hay fila hasta que sea decisión vigente.
- (A) E2-R2: ¿qué ocurre si u1 reserva un vehículo que ya tiene reservado ella misma (VEHICULO_NO_DISPONIBLE o PRESTAMO_ACTIVO)? El orden R2 antes de R4 sugiere el primero, pero no está dicho.
- (A) E2-R3: D-050 fija el bloqueo de u3 hasta el 27-nov 12:00; no está dicho si el instante exacto del fin es inclusivo ni cómo se ve el bloqueo en pantalla (la épica E3 es quien lo muestra).
- (A) E2-R7: ¿qué ocurre al devolver un préstamo ya FINALIZADO o con un id inexistente (404 o 409 y code)? La épica no lo dice.
- (A) E2-R7/E2-R8: si falla R7 y R8 a la vez, la tabla da el orden R7 primero; no hay ejemplo en la épica.
- (A) E2-R10: ¿cómo se calculan los minutos exactos con segundos (redondeo hacia arriba, A-24 es derivado) y qué pasa con una duración de 0 min?
- (A) E2-R11: ¿qué se muestra con una batería que llegaría a negativo (mínimo 0)? No hay patinete semilla en E2 con batería baja y viaje largo para ejercitar el mínimo 0.
- (A) E2-R12: ¿el proceso de mantenimiento marca excedido a los 240 min exactos o solo al superarlos? ¿Cuántas veces se marca un mismo préstamo (idempotencia)?
- (A) Flujo sin regla: wireframe con aviso "Este patinete no tiene batería suficiente" y cronómetro 00:23:41 en "Tu préstamo", y selector "Devolver en [ETSA]": no hay regla de qué estaciones lista el selector (activas, llenas) ni de cómo se ve la reserva ACTIVA con cuenta atrás; tampoco hay endpoint para consultar el préstamo en curso de u1.
- (B) E2-R6: sin mantenimiento previo, tras un primer desbloqueo con RESERVA_CADUCADA (P-002 sigue RESERVADO por D-073), ¿un segundo desbloqueo de u1 devuelve 201 o RESERVA_CADUCADA otra vez, y qué valor tiene reserva.estado hasta que se ejecuta el mantenimiento (CADUCADA o ACTIVA)?
- (B) E2-R6: ¿POST /mantenimiento/ejecutar exige algún rol (OPERARIO o GESTOR) o lo puede llamar cualquier usuario?
- (B) E2-R12: ¿qué devuelve el cuerpo de POST /mantenimiento/ejecutar (por ejemplo, un contador de préstamos marcados) para poder comprobar que cada préstamo se marca una sola vez (D-077)?
- (B) E2-R7: NO_ENCONTRADO y PARAMETRO_INVALIDO (D-074, D-001, D-003) no están en el _catalogo de contrato.json: ¿se añaden al catálogo?
- (B) E2-R10: ¿qué formato tiene el id de un Prestamo en la ruta (B-108 usa 99999 como id inexistente)?
