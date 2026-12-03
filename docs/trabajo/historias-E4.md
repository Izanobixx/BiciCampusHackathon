# Historias E4

## [US-60] Ver la disponibilidad de la flota en el panel y restringirlo al gestor
Épica: E4 | Cubre: E4-PANEL | Estimación: M | Depende de: e4-cola, e2-reservar, e2-devolver | Change: e4-panel | Capacidad: incidencias | Estado-CR: -
Decisiones: D-036, D-045, D-049
Como GESTOR quiero ver cuántos vehículos están disponibles y cuántas incidencias hay abiertas para saber cómo está la flota de un vistazo.

Escenario: [US-60] CA1 [E4-PANEL] u5 ve el panel con el estado semilla
  Dado estado semilla y el reloj a 2026-12-01 09:10
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=100,0 % (79 de 79); viajesHoy=0; ingresosHoy=0; incidenciasAbiertas=1 (GRAVE=1; LEVE=0); top3=[]
  Origen: B-124

Escenario: [US-60] CA2 [E4-PANEL] u1 recibe ROL_NO_AUTORIZADO en el panel
  Dado estado semilla
  Cuando u1 hace GET /api/panel
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-126

Escenario: [US-60] CA3 [E4-PANEL] u4 recibe ROL_NO_AUTORIZADO en el panel
  Dado estado semilla
  Cuando u4 hace GET /api/panel
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-127

Escenario: [US-60] CA4 [E4-PANEL] disponibilidad 98,7 % tras desbloquear B-001
  Dado u1 desbloquea B-001 a las 09:10 y B-001 EN_USO
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=98,7 % (78 de 79); viajesHoy=1
  Origen: B-125

Escenario: [US-60] CA5 [E4-PANEL] disponibilidad 97,5 % con B-001 y B-002 EN_USO
  Dado u1 y u2 desbloquean B-001 y B-002 (EN_USO)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=97,5 % (77 de 79); viajesHoy=2
  Origen: B-128

Escenario: [US-60] CA6 [E4-PANEL] una reserva sin desbloquear no cuenta como viaje
  Dado u1 reserva B-001 (RESERVADO, sin desbloquear)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=98,7 % (78 de 79); viajesHoy=0
  Origen: B-129

Escenario: [US-60] CA7 [E4-PANEL] disponibilidad 0,0 % con los 80 vehículos AVERIADO
  Dado los 80 vehículos AVERIADO (0 DISPONIBLE y denominador 0)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=0,0 % (0 de 0)
  Origen: B-143

Escenario: [US-60] CA8 [E4-PANEL] disponibilidad 98,8 % redondeada half-up con 79 de 80
  Dado incidencia de B-060 RESUELTA y B-060 DISPONIBLE en ST-08 (80 vehículos); u1 desbloquea B-001 (EN_USO)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=98,8 % (79 de 80; 98,75 redondeado half-up); viajesHoy=1
  Origen: B-150

## [US-61] Ver los viajes y los ingresos de hoy en el panel
Épica: E4 | Cubre: E4-PANEL | Estimación: M | Depende de: e4-cola, e2-reservar, e2-devolver | Change: e4-panel | Capacidad: incidencias | Estado-CR: -
Decisiones: D-036, D-045
Como GESTOR quiero ver los viajes de hoy y lo ingresado en céntimos para conocer la actividad del día.

Escenario: [US-61] CA1 [E4-PANEL] ingresosHoy=200 con un viaje de 10 min finalizado
  Dado u1 desbloqueó P-001 a las 09:00 y lo devolvió a las 09:10 en ST-01 (10 min, importeCent=200)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con ingresosHoy=200; viajesHoy=1
  Origen: B-134

Escenario: [US-61] CA2 [E4-PANEL] ingresosHoy=1100 con un viaje excedido de 250 min
  Dado u1 desbloqueó P-001 a las 07:10 y lo devolvió a las 11:20 en ST-01 (250 min, excedido; importeCent=600; recargoCent=500); reloj 11:25 y parámetros tope_diario_cent=600; recargo_cent=500
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con ingresosHoy=1100; viajesHoy=1
  Origen: B-135

Escenario: [US-61] CA3 [E4-PANEL] un préstamo EN_CURSO cuenta como viaje y no como ingreso
  Dado u1 con préstamo EN_CURSO de P-001 desde 09:00 (sin finalizar)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con ingresosHoy=0; viajesHoy=1
  Origen: B-136

Escenario: [US-61] CA4 [E4-PANEL] un préstamo del 30-nov no cuenta hoy
  Dado préstamo de u1 con B-001 iniciado el 30-nov-2026 21:50 y finalizado el 30-nov-2026 21:59
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con viajesHoy=0; ingresosHoy=0
  Origen: B-137

Escenario: [US-61] CA5 [E4-PANEL] el ingreso cuenta el día del fin y el viaje el día del inicio
  Dado préstamo de u1 con B-001 iniciado el 30-nov-2026 21:30 y finalizado el 1-dic-2026 09:00 (690 min, excedido; importeCent=600; recargoCent=500) y parámetros tope_diario_cent=600; recargo_cent=500
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con viajesHoy=0; ingresosHoy=1100
  Origen: B-138

Escenario: [US-61] CA6 [E4-PANEL] un préstamo iniciado a las 00:00:00 cuenta como viaje de hoy
  Dado préstamo FINALIZADO de P-001 de u1 iniciado el 1-dic-2026 00:00:00 y finalizado a las 00:10:00 (importeCent=200); reloj 09:10
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con viajesHoy=1; ingresosHoy=200
  Origen: B-147

Escenario: [US-61] CA7 [E4-PANEL] un préstamo iniciado a las 23:59:59 del día anterior no cuenta como viaje
  Dado préstamo FINALIZADO de P-001 de u1 iniciado el 30-nov-2026 23:59:59 y finalizado el 1-dic-2026 00:09:59 (importeCent=200); reloj 09:10
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con viajesHoy=0; ingresosHoy=200
  Origen: B-148

Escenario: [US-61] CA8 [E4-PANEL] un viaje con GRAVE del titular suma viaje y 0 de ingresos
  Dado u1 sin bono desbloqueó P-002 a las 09:00, reportó PINCHAZO (GRAVE) a las 09:05 y lo devolvió a las 09:10 en ST-01 (importeCent=0; recargoCent=0)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con viajesHoy=1; ingresosHoy=0
  Origen: B-149

## [US-62] Ver las 3 estaciones con más salidas de los últimos 7 días
Épica: E4 | Cubre: E4-PANEL | Estimación: M | Depende de: e4-cola, e2-reservar, e2-devolver | Change: e4-panel | Capacidad: incidencias | Estado-CR: -
Decisiones: D-045
Como GESTOR quiero ver las estaciones con más salidas para saber dónde se concentra la demanda.

Escenario: [US-62] CA1 [E4-PANEL] top3=ST-01,ST-06,ST-03 con 3, 2 y 1 salidas
  Dado préstamos de los últimos 7 días con salida en ST-01 (3), ST-06 (2) y ST-03 (1)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=ST-01,ST-06,ST-03
  Origen: B-139

Escenario: [US-62] CA2 [E4-PANEL] ST-05 con 1 salida queda fuera del top3
  Dado préstamos de los últimos 7 días con salida en ST-01 (4), ST-06 (3), ST-03 (2) y ST-05 (1)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=ST-01,ST-06,ST-03; ST-05 queda fuera
  Origen: B-140

Escenario: [US-62] CA3 [E4-PANEL] las salidas de hace 8 días no cuentan
  Dado 5 préstamos con salida en ST-02 el 23-nov-2026 09:10 (8 días antes); 1 salida en ST-01 el 1-dic
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=ST-01
  Origen: B-141

Escenario: [US-62] CA4 [E4-PANEL] un préstamo EN_CURSO cuenta para el top3
  Dado u1 desbloquea B-001 de ST-01 a las 09:10 (EN_USO)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=ST-01
  Origen: B-142

Escenario: [US-62] CA5 [E4-PANEL] el empate se desempata por id de estación
  Dado préstamos de los últimos 7 días con 2 salidas cada una en ST-05, ST-03, ST-08 y ST-01 (empate)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=ST-01,ST-03,ST-05 (desempate por id de estación); ST-08 queda fuera
  Origen: B-144

Escenario: [US-62] CA6 [E4-PANEL] una salida hace exactamente 168 h no cuenta
  Dado 1 préstamo con salida en ST-02 el 24-nov-2026 09:10:00 (exactamente 168 h antes del reloj 09:10)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=[]
  Origen: B-145

Escenario: [US-62] CA7 [E4-PANEL] una salida hace 167 h 59 min 59 s sí cuenta
  Dado 1 préstamo con salida en ST-04 el 24-nov-2026 09:10:01 (167 h 59 min 59 s antes del reloj 09:10)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con top3=ST-04
  Origen: B-146

## [US-63] Validar la longitud de la descripción de una incidencia
Épica: E4 | Cubre: E4-R1 | Estimación: M | Depende de: e2-reservar | Change: e4-reportar | Capacidad: incidencias | Estado-CR: -
Decisiones: D-038, D-046
Como USUARIO quiero que se me avise si la descripción es demasiado corta o larga para reportar una incidencia útil.

Escenario: [US-63] CA1 [E4-R1] u1 no puede reportar con descripción de 3 caracteres
  Dado B-005 DISPONIBLE, estado semilla
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "mal"} (3 caracteres)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-01

Escenario: [US-63] CA2 [E4-R1] u1 no puede reportar con descripción de 4 caracteres
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "malo"} (4 caracteres, uno por debajo)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-02

Escenario: [US-63] CA3 [E4-R1] u1 reporta con descripción de 5 caracteres
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "falla"} (5 caracteres, límite)
  Entonces responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA
  Origen: B-03

Escenario: [US-63] CA4 [E4-R1] u1 reporta con descripción de 200 caracteres
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "a" repetida 200 veces} (200 caracteres, límite)
  Entonces responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA
  Origen: B-04

Escenario: [US-63] CA5 [E4-R1] u1 no puede reportar con descripción de 201 caracteres
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "a" repetida 201 veces} (201 caracteres)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-05

Escenario: [US-63] CA6 [E4-R1] u1 no puede reportar con descripción vacía
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: ""}
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-06

Escenario: [US-63] CA7 [E4-R1] u1 no puede reportar sin descripción
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO} (sin descripcion, es obligatoria)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-07

Escenario: [US-63] CA8 [E4-R1] u1 no puede reportar con 5 espacios
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "     "} (5 espacios)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-08

## [US-64] Recortar espacios y contar caracteres en la descripción de una incidencia
Épica: E4 | Cubre: E4-R1 | Estimación: M | Depende de: e2-reservar | Change: e4-reportar | Capacidad: incidencias | Estado-CR: -
Decisiones: D-038, D-046
Como USUARIO quiero que la descripción se valide sin contar espacios sobrantes y con caracteres reales, no bytes.

Escenario: [US-64] CA1 [E4-R1] u1 no puede reportar con ab y 3 espacios
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ab   "} (2 letras y 3 espacios: 5 caracteres sin recortar, 2 tras el recorte)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-09

Escenario: [US-64] CA2 [E4-R1] u1 reporta con falla rodeada de espacios
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "  falla  "} (9 caracteres sin recortar, 5 tras el recorte)
  Entonces responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA
  Origen: B-10

Escenario: [US-64] CA3 [E4-R1] u1 reporta con 200 caracteres y 3 espacios finales
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "a" repetida 200 veces seguida de 3 espacios} (203 caracteres sin recortar, 200 tras el recorte)
  Entonces responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA
  Origen: B-11

Escenario: [US-64] CA4 [E4-R1] u1 no puede reportar con una descripción numérica
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: 12345} (un número, no es texto)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-12

Escenario: [US-64] CA5 [E4-R1] u1 reporta con 5 eñes (10 bytes)
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ñññññ"} (5 caracteres, 10 bytes en UTF-8)
  Entonces responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA
  Origen: B-13

Escenario: [US-64] CA6 [E4-R1] u1 reporta con 200 eñes (400 bytes)
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ñ" repetida 200 veces} (200 caracteres, 400 bytes)
  Entonces responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA
  Origen: B-14

Escenario: [US-64] CA7 [E4-R1] u1 no puede reportar con 201 eñes
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ñ" repetida 201 veces} (201 caracteres)
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-15

Escenario: [US-64] CA8 [E4-R1] descripción corta gana sobre TIPO_NO_APLICABLE en una bici
  Dado B-005 es BICI DISPONIBLE (fallan a la vez R1 y R2)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: BATERIA, descripcion: "mal"}
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-005 sigue DISPONIBLE
  Origen: B-16

## [US-65] Validar tipo, vehículo y cabecera al reportar y permitir reportar a cualquier rol
Épica: E4 | Cubre: E4-R1 | Estimación: M | Depende de: e2-reservar | Change: e4-reportar | Capacidad: incidencias | Estado-CR: -
Decisiones: D-038, D-039
Como USUARIO quiero que se rechacen las peticiones mal formadas y que cualquier rol pueda reportar una incidencia.

Escenario: [US-65] CA1 [E4-R1] entrada inválida gana sobre descripción corta
  Dado B-005 DISPONIBLE (falla a la vez la entrada y la descripción)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: RUEDA, descripcion: "mal"}
  Entonces responde 422 con code PARAMETRO_INVALIDO y B-005 sigue DISPONIBLE
  Origen: B-18

Escenario: [US-65] CA2 [E4-R1] u1 no puede reportar sin tipo
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {descripcion: "Sillín flojo"} (sin tipo)
  Entonces responde 422 con code PARAMETRO_INVALIDO y B-005 sigue DISPONIBLE
  Origen: B-19

Escenario: [US-65] CA3 [E4-R1] u1 no puede reportar con tipo desconocido
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: RUEDA, descripcion: "Sillín flojo"} (tipo desconocido)
  Entonces responde 422 con code PARAMETRO_INVALIDO y B-005 sigue DISPONIBLE
  Origen: B-20

Escenario: [US-65] CA4 [E4-R1] u1 no puede reportar sobre B-999 inexistente
  Dado el vehículo B-999 no existe
  Cuando u1 hace POST /api/vehiculos/B-999/incidencias {tipo: OTRO, descripcion: "Sillín flojo"}
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-21

Escenario: [US-65] CA5 [E4-R1] 422 de entrada gana sobre 404 en B-999 sin tipo
  Dado el vehículo B-999 no existe (falla a la vez 422 y 404)
  Cuando u1 hace POST /api/vehiculos/B-999/incidencias {descripcion: "Sillín flojo"} (sin tipo)
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-22

Escenario: [US-65] CA6 [E4-R1] no se puede reportar sin cabecera X-Usuario
  Dado B-005 DISPONIBLE
  Cuando se hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Sillín flojo"} (sin cabecera X-Usuario)
  Entonces responde 422 con code PARAMETRO_INVALIDO y B-005 sigue DISPONIBLE
  Origen: B-23

Escenario: [US-65] CA7 [E4-R1] u4 operario reporta LUCES en B-004
  Dado B-004 DISPONIBLE, u4 es OPERARIO
  Cuando u4 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
  Entonces responde 201 y incidencia de u4 ABIERTA; B-004 sigue DISPONIBLE
  Origen: B-24

Escenario: [US-65] CA8 [E4-R1] u5 gestor reporta LUCES en B-004
  Dado B-004 DISPONIBLE, u5 es GESTOR
  Cuando u5 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
  Entonces responde 201 y incidencia de u5 ABIERTA; B-004 sigue DISPONIBLE
  Origen: B-25

## [US-66] Rechazar la incidencia duplicada del mismo usuario
Épica: E4 | Cubre: E4-R1, E4-R3 | Estimación: M | Depende de: e2-reservar | Change: e4-reportar | Capacidad: incidencias | Estado-CR: -
Decisiones: D-038
Como USUARIO quiero que no se acumulen avisos repetidos míos sin resolver sobre el mismo problema.

Escenario: [US-66] CA1 [E4-R3] u1 no puede repetir LUCES en B-004 ABIERTA
  Dado u1 ya reportó LUCES en B-004 (ABIERTA)
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
  Entonces responde 409 con code INCIDENCIA_DUPLICADA y B-004 sigue DISPONIBLE
  Origen: B-30

Escenario: [US-66] CA2 [E4-R3] u1 no puede repetir LUCES en B-004 EN_REPARACION
  Dado u1 reportó LUCES en B-004 y u4 la pasó a EN_REPARACION (sin resolver)
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera sigue sin encender"}
  Entonces responde 409 con code INCIDENCIA_DUPLICADA y B-004 sigue DISPONIBLE
  Origen: B-31

Escenario: [US-66] CA3 [E4-R3] u1 repite LUCES en B-004 tras resolverse
  Dado u1 reportó LUCES en B-004 y u4 la dejó RESUELTA
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera vuelve a fallar"}
  Entonces responde 201 y incidencia nueva ABIERTA; B-004 sigue DISPONIBLE
  Origen: B-32

Escenario: [US-66] CA4 [E4-R3] u2 reporta LUCES en B-004 aunque u1 ya lo hizo
  Dado u1 reportó LUCES en B-004 (ABIERTA)
  Cuando u2 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"} (otro usuario, la duplicada es solo la suya)
  Entonces responde 201 y incidencia de u2 ABIERTA; B-004 sigue DISPONIBLE
  Origen: B-33

Escenario: [US-66] CA5 [E4-R3] u1 reporta CADENA en B-004 con LUCES abierta
  Dado u1 reportó LUCES en B-004 (ABIERTA)
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: CADENA, descripcion: "Cadena suelta"} (mismo vehículo, otro tipo)
  Entonces responde 201 y incidencia CADENA ABIERTA; B-004 sigue DISPONIBLE
  Origen: B-34

Escenario: [US-66] CA6 [E4-R3] u1 reporta LUCES en B-005 con LUCES abierta en B-004
  Dado u1 reportó LUCES en B-004 (ABIERTA)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"} (mismo tipo, otro vehículo)
  Entonces responde 201 y incidencia LUCES en B-005 ABIERTA
  Origen: B-35

Escenario: [US-66] CA7 [E4-R3] u1 no puede repetir FRENOS en B-006 AVERIADO
  Dado u1 reportó FRENOS en B-006 (ABIERTA); B-006 AVERIADO
  Cuando u1 hace POST /api/vehiculos/B-006/incidencias {tipo: FRENOS, descripcion: "Frenos sin respuesta"} (duplicada GRAVE)
  Entonces responde 409 con code INCIDENCIA_DUPLICADA y B-006 sigue AVERIADO
  Origen: B-36

Escenario: [US-66] CA8 [E4-R1] descripción corta gana sobre INCIDENCIA_DUPLICADA
  Dado u1 ya reportó LUCES en B-004 (ABIERTA) (fallan a la vez R1 y R3)
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "mal"}
  Entonces responde 422 con code DESCRIPCION_INVALIDA y B-004 sigue DISPONIBLE
  Origen: B-17

## [US-67] Reportar BATERIA solo en patinete y clasificar la gravedad LEVE sin cambiar el estado
Épica: E4 | Cubre: E4-R2, E4-R6 | Estimación: M | Depende de: e4-reportar, e2-reservar | Change: e4-cola | Capacidad: incidencias | Estado-CR: -
Decisiones: -
Como USUARIO quiero reportar fallos leves sin que el vehículo deje de estar disponible y no reportar baterías en bicis.

Escenario: [US-67] CA1 [E4-R2] u1 no puede reportar BATERIA en la bici B-005
  Dado B-005 es BICI DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: BATERIA, descripcion: "Sin batería"}
  Entonces responde 422 con code TIPO_NO_APLICABLE y B-005 sigue DISPONIBLE
  Origen: B-26

Escenario: [US-67] CA2 [E4-R2] u1 reporta BATERIA en el patinete P-001
  Dado P-001 es PATINETE DISPONIBLE, batería 100
  Cuando u1 hace POST /api/vehiculos/P-001/incidencias {tipo: BATERIA, descripcion: "Batería se agota rápido"}
  Entonces responde 201 y P-001 sigue DISPONIBLE; gravedad=LEVE
  Origen: B-27

Escenario: [US-67] CA3 [E4-R2] u1 reporta LUCES en el patinete P-002
  Dado P-002 es PATINETE DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/P-002/incidencias {tipo: LUCES, descripcion: "Luz delantera apagada"} (tipo distinto de BATERIA aplicable a patinete)
  Entonces responde 201 y P-002 sigue DISPONIBLE; gravedad=LEVE
  Origen: B-28

Escenario: [US-67] CA4 [E4-R6] LUCES en B-004 es LEVE y no cambia el estado
  Dado B-004 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
  Entonces responde 201 y B-004 sigue DISPONIBLE; gravedad=LEVE
  Origen: B-60

Escenario: [US-67] CA5 [E4-R6] CADENA en B-002 es LEVE y no cambia el estado
  Dado B-002 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-002/incidencias {tipo: CADENA, descripcion: "Cadena suelta"}
  Entonces responde 201 y B-002 sigue DISPONIBLE; gravedad=LEVE
  Origen: B-61

Escenario: [US-67] CA6 [E4-R6] OTRO en B-005 es LEVE y no cambia el estado
  Dado B-005 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Sillín flojo"}
  Entonces responde 201 y B-005 sigue DISPONIBLE; gravedad=LEVE
  Origen: B-62

Escenario: [US-67] CA7 [E4-R6] LEVE de u2 sobre B-007 RESERVADO no anula la reserva
  Dado B-007 RESERVADO por u1
  Cuando u2 hace POST /api/vehiculos/B-007/incidencias {tipo: LUCES, descripcion: "Luz trasera apagada"}
  Entonces responde 201 y B-007 sigue RESERVADO; reserva de u1 sigue ACTIVA
  Origen: B-63

Escenario: [US-67] CA8 [E4-R6] LEVE sobre B-006 EN_USO no cambia el estado
  Dado u1 con préstamo EN_CURSO de B-006 (EN_USO)
  Cuando u1 hace POST /api/vehiculos/B-006/incidencias {tipo: LUCES, descripcion: "Luz trasera apagada"}
  Entonces responde 201 y B-006 sigue EN_USO
  Origen: B-64

## [US-68] Limitar a 5 las incidencias por usuario y día natural
Épica: E4 | Cubre: E4-R2, E4-R3, E4-R4 | Estimación: M | Depende de: e2-reservar | Change: e4-reportar | Capacidad: incidencias | Estado-CR: -
Decisiones: D-037, D-038
Como USUARIO quiero un límite diario de reportes para que nadie sature la cola del operario.

Escenario: [US-68] CA1 [E4-R4] u1 reporta su 5.ª incidencia del día
  Dado u1 tiene 4 incidencias hoy (LUCES B-004, CADENA B-004, OTRO B-004, LUCES B-005)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"} (la 5.ª del día)
  Entonces responde 201 y u1 pasa a 5 incidencias hoy
  Origen: B-38

Escenario: [US-68] CA2 [E4-R4] u1 no puede reportar la 6.ª del día
  Dado u1 tiene 5 incidencias hoy (LUCES B-004, CADENA B-004, OTRO B-004, LUCES B-005, CADENA B-005)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Ruido al frenar"} (la 6.ª del día)
  Entonces responde 409 con code LIMITE_INCIDENCIAS y u1 sigue con 5 incidencias hoy; la 6.ª rechazada no se guarda
  Origen: B-39

Escenario: [US-68] CA3 [E4-R4] u2 reporta aunque u1 haya llegado al límite
  Dado u1 tiene 5 incidencias hoy; u2 solo la semilla del 29-nov
  Cuando u2 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Ruido al frenar"} (el límite es por usuario)
  Entonces responde 201 y incidencia de u2 ABIERTA
  Origen: B-40

Escenario: [US-68] CA4 [E4-R4] u1 reporta tras el cambio de día natural
  Dado u1 tiene 5 incidencias creadas el 1-dic-2026 entre las 23:10 y las 23:50; reloj 2026-12-02 00:00:00 (cambio de día natural, dentro de 24 h)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"}
  Entonces responde 201 y u1 pasa a 1 incidencia hoy (2-dic)
  Origen: B-41

Escenario: [US-68] CA5 [E4-R4] u1 no puede reportar a las 23:59:59 del mismo día
  Dado u1 tiene 5 incidencias creadas el 1-dic-2026 a las 00:05; reloj 2026-12-01 23:59:59
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"}
  Entonces responde 409 con code LIMITE_INCIDENCIAS y u1 sigue con 5 incidencias hoy
  Origen: B-42

Escenario: [US-68] CA6 [E4-R4] el día se cuenta en Europe/Madrid
  Dado u1 tiene 5 incidencias creadas el 1-dic-2026 a las 00:30 Europe/Madrid (23:30 UTC del 30-nov); reloj 2026-12-01 09:10
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"}
  Entonces responde 409 con code LIMITE_INCIDENCIAS y u1 sigue con 5 incidencias hoy
  Origen: B-43

Escenario: [US-68] CA7 [E4-R2] TIPO_NO_APLICABLE gana sobre el límite diario
  Dado B-005 es BICI DISPONIBLE; u1 tiene 5 incidencias hoy (fallan a la vez R2 y R4)
  Cuando u1 hace POST /api/vehiculos/B-005/incidencias {tipo: BATERIA, descripcion: "Sin batería"} (sería la 6.ª del día)
  Entonces responde 422 con code TIPO_NO_APLICABLE y B-005 sigue DISPONIBLE; u1 sigue con 5 incidencias hoy
  Origen: B-29

Escenario: [US-68] CA8 [E4-R3] INCIDENCIA_DUPLICADA gana sobre el límite diario
  Dado u1 tiene 5 incidencias hoy, una de ellas LUCES en B-004 ABIERTA (falla a la vez R3 y R4)
  Cuando u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"} (duplicada y 6.ª del día)
  Entonces responde 409 con code INCIDENCIA_DUPLICADA y u1 sigue con 5 incidencias hoy
  Origen: B-37

## [US-69] Dejar AVERIADO el vehículo con una incidencia GRAVE y anular la reserva
Épica: E4 | Cubre: E4-R5, E4-R7 | Estimación: M | Depende de: e4-cola, e2-reservar, e2-devolver | Change: e4-panel | Capacidad: incidencias | Estado-CR: -
Decisiones: D-040
Como USUARIO quiero que un vehículo con frenos o pinchazo deje de aparecer como disponible.

Escenario: [US-69] CA1 [E4-R5] PINCHAZO en B-003 lo deja AVERIADO
  Dado B-003 DISPONIBLE en ST-01
  Cuando u1 hace POST /api/vehiculos/B-003/incidencias {tipo: PINCHAZO, descripcion: "Rueda delantera pinchada"}
  Entonces responde 201 y B-003 pasa a AVERIADO; gravedad=GRAVE
  Origen: B-44

Escenario: [US-69] CA2 [E4-R5] FRENOS en B-001 lo deja AVERIADO
  Dado B-001 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-001/incidencias {tipo: FRENOS, descripcion: "Freno delantero flojo"}
  Entonces responde 201 y B-001 pasa a AVERIADO; gravedad=GRAVE
  Origen: B-45

Escenario: [US-69] CA3 [E4-R5] FRENOS en el patinete P-002 lo deja AVERIADO
  Dado P-002 PATINETE DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/P-002/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"}
  Entonces responde 201 y P-002 pasa a AVERIADO; gravedad=GRAVE
  Origen: B-46

Escenario: [US-69] CA4 [E4-R5] GRAVE de u2 sobre B-007 RESERVADO anula la reserva de u1
  Dado B-007 RESERVADO por u1 (reserva ACTIVA, 09:10)
  Cuando u2 hace POST /api/vehiculos/B-007/incidencias {tipo: FRENOS, descripcion: "Frenos rotos"}
  Entonces responde 201 y B-007 pasa a AVERIADO; reserva de u1 anulada
  Origen: B-47

Escenario: [US-69] CA5 [E4-R5] u1 reserva B-008 tras anularse su reserva de B-007
  Dado B-007 AVERIADO tras la grave de u2; reserva de u1 anulada; u1 sin reserva ni préstamo
  Cuando u1 hace POST /api/vehiculos/B-008/reservar
  Entonces responde 201 y B-008 pasa a RESERVADO
  Origen: B-48

Escenario: [US-69] CA6 [E4-R5] u1 no puede desbloquear B-007 anulada
  Dado B-007 RESERVADO por u1, GRAVE de u2 lo deja AVERIADO y anula la reserva
  Cuando u1 hace POST /api/vehiculos/B-007/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-007 sigue AVERIADO
  Origen: B-58

Escenario: [US-69] CA7 [E4-R7] u2 no puede reservar B-003 AVERIADO
  Dado B-003 AVERIADO por PINCHAZO de u1; u2 sin reserva ni préstamo
  Cuando u2 hace POST /api/vehiculos/B-003/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-003 sigue AVERIADO
  Origen: B-71

Escenario: [US-69] CA8 [E4-R7] u1 no puede desbloquear B-003 AVERIADO
  Dado B-003 AVERIADO por PINCHAZO de u2; u1 sin reserva
  Cuando u1 hace POST /api/vehiculos/B-003/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-003 sigue AVERIADO
  Origen: B-72

## [US-70] Mantener el préstamo en curso y dejar AVERIADO el vehículo al devolverlo
Épica: E4 | Cubre: E4-R5 | Estimación: M | Depende de: e4-panel, e2-devolver | Change: e4-efectos | Capacidad: incidencias | Estado-CR: -
Decisiones: D-040, D-047
Como USUARIO con un préstamo en curso quiero poder reportar una avería sin perder mi viaje y que el vehículo no quede disponible al devolverlo.

Escenario: [US-70] CA1 [E4-R5] GRAVE del titular sobre B-006 EN_USO no cambia el estado
  Dado u1 desbloqueó B-006 a las 09:00, EN_USO, préstamo EN_CURSO
  Cuando u1 hace POST /api/vehiculos/B-006/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"} (09:05)
  Entonces responde 201 y B-006 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-50

Escenario: [US-70] CA2 [E4-R5] devolver B-006 con GRAVE abierta lo deja AVERIADO en ST-05
  Dado B-006 EN_USO con GRAVE FRENOS de u1 abierta, préstamo desde 09:00
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} (09:12, a los 12 min)
  Entonces responde 200 y B-006 pasa a AVERIADO en ST-05; préstamo FINALIZADO
  Origen: B-51

Escenario: [US-70] CA3 [E4-R5] GRAVE de u2 sobre P-002 EN_USO no cambia el estado
  Dado P-002 EN_USO por u1; préstamo EN_CURSO
  Cuando u2 hace POST /api/vehiculos/P-002/incidencias {tipo: PINCHAZO, descripcion: "Rueda trasera pinchada"} (reporta otro usuario)
  Entonces responde 201 y P-002 sigue EN_USO; préstamo de u1 sigue EN_CURSO
  Origen: B-52

Escenario: [US-70] CA4 [E4-R5] devolver P-002 con GRAVE de u2 abierta lo deja AVERIADO en ST-01
  Dado P-002 EN_USO por u1 desde 09:00; GRAVE PINCHAZO de u2 abierta
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10)
  Entonces responde 200 y P-002 pasa a AVERIADO en ST-01
  Origen: B-53

Escenario: [US-70] CA5 [E4-R5] LEVE de u2 sobre P-002 EN_USO no cambia el estado
  Dado P-002 EN_USO por u1; préstamo EN_CURSO
  Cuando u2 hace POST /api/vehiculos/P-002/incidencias {tipo: LUCES, descripcion: "Luz trasera apagada"} (LEVE de otro usuario sobre un EN_USO)
  Entonces responde 201 y P-002 sigue EN_USO; préstamo de u1 sigue EN_CURSO
  Origen: B-55

Escenario: [US-70] CA6 [E4-R5] devolver P-002 con la GRAVE resuelta lo deja DISPONIBLE
  Dado P-002 EN_USO por u1 desde 09:00; u1 reportó PINCHAZO (GRAVE) a las 09:03 y u4 la pasó a EN_REPARACION y a RESUELTA a las 09:05; sin otras GRAVE
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10)
  Entonces responde 200 y P-002 pasa a DISPONIBLE en ST-01; préstamo FINALIZADO
  Origen: B-56

Escenario: [US-70] CA7 [E4-R5] devolver P-002 con otra GRAVE abierta lo deja AVERIADO
  Dado P-002 EN_USO por u1 desde 09:00; u1 reportó PINCHAZO a las 09:03 y u4 la dejó RESUELTA; GRAVE FRENOS de u2 ABIERTA desde las 09:04
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10)
  Entonces responde 200 y P-002 pasa a AVERIADO en ST-01; préstamo FINALIZADO
  Origen: B-57

Escenario: [US-70] CA8 [E4-R5] GRAVE del titular sobre B-008 no afecta a su préstamo de P-002
  Dado u1 con préstamo EN_CURSO de P-002 (EN_USO) desde 09:00; B-008 DISPONIBLE
  Cuando u1 hace POST /api/vehiculos/B-008/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"} (09:05, GRAVE del titular sobre otro vehículo)
  Entonces responde 201 y B-008 pasa a AVERIADO; P-002 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-59

## [US-71] No cobrar el viaje cuando el titular reporta una GRAVE en curso
Épica: E4 | Cubre: E4-R7 | Estimación: M | Depende de: e4-panel, e2-devolver | Change: e4-efectos | Capacidad: incidencias | Estado-CR: -
Decisiones: D-040, D-041, D-047
Como USUARIO quiero no pagar un viaje en el que el vehículo se estropeó de forma grave.

Escenario: [US-71] CA1 [E4-R7] B-006 con GRAVE del titular a los 12 min se devuelve sin cobro
  Dado u1 tiene B-006 EN_USO desde 09:00 y reporta FRENOS (GRAVE) a las 09:05
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} (09:12, a los 12 min)
  Entonces responde 200 con importeCent=0; recargoCent=0; B-006 pasa a AVERIADO en ST-05
  Origen: B-66

Escenario: [US-71] CA2 [E4-R7] P-002 con GRAVE del titular a los 10 min se devuelve sin cobro
  Dado u1 sin bono, P-002 EN_USO desde 09:00; u1 reporta PINCHAZO (GRAVE) a las 09:05
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10, 10 min; sin la incidencia serían 200 cent)
  Entonces responde 200 con importeCent=0; recargoCent=0
  Origen: B-67

Escenario: [US-71] CA3 [E4-R7] una LEVE del titular no impide el cobro
  Dado u1 sin bono, P-002 EN_USO desde 09:00; u1 reporta LUCES (LEVE) a las 09:05
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10, 10 min)
  Entonces responde 200 con importeCent=200; recargoCent=0
  Origen: B-68

Escenario: [US-71] CA4 [E4-R7] una GRAVE de otro usuario no impide el cobro
  Dado u1 sin bono, P-002 EN_USO desde 09:00; u2 (no titular) reporta PINCHAZO (GRAVE)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10, 10 min)
  Entonces responde 200 con importeCent=200; recargoCent=0; P-002 pasa a AVERIADO en ST-01
  Origen: B-69

Escenario: [US-71] CA5 [E4-R7] un viaje excedido con GRAVE del titular sigue marcado excedido
  Dado u1 sin bono, P-001 EN_USO desde 07:10 (250 min al devolver); u1 reporta FRENOS (GRAVE) a las 09:00 y parámetro exceso_min=240
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (11:20)
  Entonces responde 200 con importeCent=0; recargoCent=0; excedido=true
  Origen: B-70

Escenario: [US-71] CA6 [E4-R7] un segundo exceso en 30 días bloquea a u1 aunque no se cobre
  Dado u1 sin bono, con un préstamo excedido FINALIZADO el 20-nov-2026 12:00; P-001 EN_USO desde 07:10; u1 reporta FRENOS (GRAVE) a las 09:00 y parámetros exceso_min=240; excesos_bloqueo=2; ventana_excesos_dias=30; bloqueo_dias=7
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (11:20, 250 min)
  Entonces responde 200 con importeCent=0; recargoCent=0; excedido=true; u1 pasa a bloqueada (2 excedidos en 30 días)
  Origen: B-73

Escenario: [US-71] CA7 [E4-R7] la GRAVE resuelta antes de devolver no restituye el cobro
  Dado u1 sin bono, P-002 EN_USO desde 09:00; u1 reportó PINCHAZO (GRAVE) a las 09:03 y u4 la pasó a EN_REPARACION y a RESUELTA a las 09:05; sin otras GRAVE
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10, 10 min; sin la incidencia serían 200 cent)
  Entonces responde 200 con importeCent=0; recargoCent=0; P-002 pasa a DISPONIBLE en ST-01
  Origen: B-75

Escenario: [US-71] CA8 [E4-R7] una GRAVE del titular sobre otro vehículo no anula el cobro
  Dado u1 sin bono, P-002 EN_USO desde 09:00; u1 reporta FRENOS (GRAVE) sobre B-008 DISPONIBLE a las 09:05
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} (09:10, 10 min)
  Entonces responde 200 con importeCent=200; recargoCent=0; B-008 pasa a AVERIADO
  Origen: B-76

## [US-72] Reflejar las incidencias en el panel y cubrir los casos límite de GRAVE y LEVE
Épica: E4 | Cubre: E4-R5, E4-R6, E4-R7, E4-PANEL | Estimación: M | Depende de: e4-panel, e4-cola, e2-devolver, e2-mantenimiento | Change: e4-efectos | Capacidad: incidencias | Estado-CR: -
Decisiones: D-040, D-047
Como GESTOR quiero que el panel cuente las incidencias abiertas de cada gravedad y que los casos límite de una avería no dejen datos incoherentes.

Escenario: [US-72] CA1 [E4-R5] el mantenimiento no toca la reserva anulada por una GRAVE
  Dado B-007 RESERVADO por u1 (reserva ACTIVA, 09:10) y B-007 pasa a AVERIADO por una GRAVE de u2 con la reserva anulada; reloj 09:25 (pasados 10 min de la reserva) y parámetro reserva_min=10
  Cuando se hace POST /api/mantenimiento/ejecutar
  Entonces responde 200 y B-007 sigue AVERIADO; la reserva anulada no se toca ni pasa a CADUCADA
  Origen: B-49

Escenario: [US-72] CA2 [E4-R5] GRAVE sobre B-060 ya AVERIADO deja la incidencia de u1 ABIERTA
  Dado B-060 AVERIADO en ST-08 con la GRAVE FRENOS de u2 ABIERTA (semilla); u1 sin incidencias
  Cuando u1 hace POST /api/vehiculos/B-060/incidencias {tipo: FRENOS, descripcion: "Freno delantero flojo"} (GRAVE sobre un vehículo ya AVERIADO)
  Entonces responde 201 y B-060 sigue AVERIADO; incidencia de u1 ABIERTA
  Origen: B-54

Escenario: [US-72] CA3 [E4-R6] devolver B-006 con LEVE abierta lo deja DISPONIBLE en ST-05
  Dado u1 con préstamo EN_CURSO de B-006, LEVE LUCES abierta
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} (a los 12 min)
  Entonces responde 200 y B-006 pasa a DISPONIBLE en ST-05
  Origen: B-65

Escenario: [US-72] CA4 [E4-R7] una GRAVE tras devolver no cambia el importe del préstamo finalizado
  Dado u1 sin bono; devolvió P-002 a las 09:10 en ST-01 (préstamo FINALIZADO, importeCent=200)
  Cuando u1 hace POST /api/vehiculos/P-002/incidencias {tipo: PINCHAZO, descripcion: "Rueda trasera pinchada"} (09:11, ya sin préstamo EN_CURSO)
  Entonces responde 201 y P-002 pasa a AVERIADO; importeCent=200 del préstamo FINALIZADO sin cambio
  Origen: B-74

Escenario: [US-72] CA5 [E4-PANEL] el panel cuenta 2 GRAVE y 78 de 78 disponibles tras PINCHAZO de u1
  Dado u1 reportó PINCHAZO en B-003 (AVERIADO); B-060 AVERIADO; 80 vehículos totales
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con disponibilidad=100,0 % (78 de 78); incidenciasAbiertas=2 (GRAVE=2; LEVE=0)
  Origen: B-130

Escenario: [US-72] CA6 [E4-PANEL] el panel cuenta 1 GRAVE y 1 LEVE tras LUCES de u1
  Dado u1 reportó LUCES en B-004 (LEVE, ABIERTA)
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con incidenciasAbiertas=2 (GRAVE=1; LEVE=1); disponibilidad=100,0 % (79 de 79)
  Origen: B-131

Escenario: [US-72] CA7 [E4-PANEL] una incidencia EN_REPARACION sigue contando como abierta
  Dado incidencia de B-060 EN_REPARACION
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con incidenciasAbiertas=1 (GRAVE=1; LEVE=0)
  Origen: B-132

Escenario: [US-72] CA8 [E4-PANEL] una incidencia RESUELTA deja 0 abiertas y 80 de 80 disponibles
  Dado incidencia de B-060 RESUELTA, B-060 DISPONIBLE en ST-08
  Cuando u5 hace GET /api/panel
  Entonces responde 200 con incidenciasAbiertas=0 (GRAVE=0; LEVE=0); disponibilidad=100,0 % (80 de 80)
  Origen: B-133

## [US-73] Restringir la cola de incidencias al operario y filtrar por estado
Épica: E4 | Cubre: E4-R8 | Estimación: M | Depende de: e4-reportar | Change: e4-cola | Capacidad: incidencias | Estado-CR: -
Decisiones: D-042, D-048
Como OPERARIO quiero ver la cola filtrada por estado y que solo yo pueda consultarla.

Escenario: [US-73] CA1 [E4-R8] u1 no puede consultar la cola
  Dado estado semilla (incidencia de B-060 ABIERTA)
  Cuando u1 hace GET /api/incidencias
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-77

Escenario: [US-73] CA2 [E4-R8] u5 no puede consultar la cola
  Dado estado semilla
  Cuando u5 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-78

Escenario: [US-73] CA3 [E4-R8] u2 no puede consultar la cola aunque reportó la incidencia
  Dado estado semilla; u2 reportó la incidencia de B-060
  Cuando u2 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-79

Escenario: [US-73] CA4 [E4-R8] u1 no puede consultar la cola con su incidencia EN_REPARACION
  Dado u1 reportó LUCES en B-004 (ABIERTA); u4 la pasó a EN_REPARACION
  Cuando u1 hace GET /api/incidencias
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-85

Escenario: [US-73] CA5 [E4-R8] el rol gana sobre el estado en minúsculas
  Dado estado semilla (rol incorrecto y estado inválido a la vez)
  Cuando u1 hace GET /api/incidencias?estado=abierta (minúsculas)
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-90

Escenario: [US-73] CA6 [E4-R8] el rol gana sobre el estado CERRADA
  Dado estado semilla (rol incorrecto y estado inválido a la vez)
  Cuando u5 hace GET /api/incidencias?estado=CERRADA
  Entonces responde 409 con code ROL_NO_AUTORIZADO
  Origen: B-91

Escenario: [US-73] CA7 [E4-R8] u4 ve las 2 incidencias ABIERTA
  Dado estado semilla; u1 reportó LUCES en B-004 (ABIERTA)
  Cuando u4 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 200 con lista B-060 y B-004 (2 incidencias ABIERTA)
  Origen: B-80

Escenario: [US-73] CA8 [E4-R8] u4 filtra por EN_REPARACION y ve solo B-060
  Dado semilla; incidencia de B-060 EN_REPARACION; incidencia LUCES de B-004 ABIERTA
  Cuando u4 hace GET /api/incidencias?estado=EN_REPARACION
  Entonces responde 200 con lista solo B-060
  Origen: B-81

## [US-74] Ordenar la cola por gravedad y antigüedad y listarla sin filtro
Épica: E4 | Cubre: E4-R8, E4-R10 | Estimación: M | Depende de: e4-reportar | Change: e4-cola | Capacidad: incidencias | Estado-CR: -
Decisiones: D-042, D-043
Como OPERARIO quiero ver primero lo grave y lo más antiguo para arreglar antes lo importante.

Escenario: [US-74] CA1 [E4-R10] la GRAVE del 29-nov va antes que la LEVE de hoy
  Dado semilla (B-060 GRAVE ABIERTA, creada el 29-nov-2026); u1 reportó LUCES en B-004 a las 09:10
  Cuando u4 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 200 con orden=B-060,B-004
  Origen: B-105

Escenario: [US-74] CA2 [E4-R10] las GRAVE van antes que la LEVE
  Dado semilla; u1 reportó LUCES en B-004 a las 09:10 (LEVE); u2 reportó PINCHAZO en B-003 a las 09:30 (GRAVE); reloj 09:40
  Cuando u4 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 200 con orden=B-060,B-003,B-004
  Origen: B-106

Escenario: [US-74] CA3 [E4-R10] entre GRAVE va primero la más antigua
  Dado semilla (B-060 GRAVE del 29-nov); u2 reportó PINCHAZO en B-003 a las 09:30 (GRAVE); reloj 09:40
  Cuando u4 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 200 con orden=B-060,B-003 (entre GRAVE, la más antigua primero)
  Origen: B-107

Escenario: [US-74] CA4 [E4-R10] entre LEVE va primero la más antigua
  Dado semilla; u1 reportó LUCES en B-004 a las 09:10 y u2 reportó CADENA en B-005 a las 09:20 (ambas LEVE); reloj 09:30
  Cuando u4 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 200 con orden=B-060,B-004,B-005 (entre LEVE, la más antigua primero)
  Origen: B-108

Escenario: [US-74] CA5 [E4-R10] el empate de creadaEn se desempata por id de incidencia
  Dado semilla; u1 reportó LUCES en B-004 y u2 reportó CADENA en B-005 con el mismo creadaEn 2026-12-01 09:10:00, en ese orden
  Cuando u4 hace GET /api/incidencias?estado=ABIERTA
  Entonces responde 200 con orden=B-060,B-004,B-005 (empate de creadaEn, desempate por id de incidencia ascendente)
  Origen: B-109

Escenario: [US-74] CA6 [E4-R10] sin estado la RESUELTA entra en la cola
  Dado semilla; u1 reportó LUCES en B-004 y u4 la dejó RESUELTA
  Cuando u4 hace GET /api/incidencias (sin estado)
  Entonces responde 200 con lista B-060 y B-004 (la RESUELTA entra); orden=B-060,B-004
  Origen: B-110

Escenario: [US-74] CA7 [E4-R8] sin estado u4 ve las 3 incidencias
  Dado semilla; u1 reportó LUCES en B-004 (EN_REPARACION); u2 reportó CADENA en B-005 (RESUELTA)
  Cuando u4 hace GET /api/incidencias (sin estado)
  Entonces responde 200 con lista B-060 ABIERTA, B-004 EN_REPARACION y B-005 RESUELTA (3 incidencias)
  Origen: B-86

Escenario: [US-74] CA8 [E4-R8] u4 no puede filtrar por CERRADA
  Dado estado semilla
  Cuando u4 hace GET /api/incidencias?estado=CERRADA
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-87

## [US-75] Respetar el ciclo ABIERTA, EN_REPARACION, RESUELTA sin saltos ni vuelta atrás
Épica: E4 | Cubre: E4-R8, E4-R9 | Estimación: M | Depende de: e4-reportar | Change: e4-cola | Capacidad: incidencias | Estado-CR: -
Decisiones: D-042
Como OPERARIO quiero que el ciclo de vida de una incidencia sea claro y no se pueda saltar ni deshacer.

Escenario: [US-75] CA1 [E4-R9] u4 no puede saltar de ABIERTA a RESUELTA
  Dado incidencia de B-060 ABIERTA
  Cuando u4 cambia el estado de la incidencia de B-060 a RESUELTA (salto)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue ABIERTA; B-060 sigue AVERIADO
  Origen: B-92

Escenario: [US-75] CA2 [E4-R9] u4 no puede volver de EN_REPARACION a ABIERTA
  Dado incidencia de B-060 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia de B-060 a ABIERTA (vuelta atrás)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue EN_REPARACION
  Origen: B-95

Escenario: [US-75] CA3 [E4-R9] u4 no puede volver de RESUELTA a EN_REPARACION
  Dado incidencia de B-060 RESUELTA
  Cuando u4 cambia el estado de la incidencia de B-060 a EN_REPARACION (vuelta atrás)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue RESUELTA
  Origen: B-96

Escenario: [US-75] CA4 [E4-R9] u4 no puede volver de RESUELTA a ABIERTA
  Dado incidencia de B-060 RESUELTA
  Cuando u4 cambia el estado de la incidencia de B-060 a ABIERTA (vuelta atrás)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue RESUELTA
  Origen: B-97

Escenario: [US-75] CA5 [E4-R9] u4 no puede pasar EN_REPARACION al mismo estado
  Dado incidencia de B-060 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia de B-060 a EN_REPARACION (mismo estado)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue EN_REPARACION
  Origen: B-98

Escenario: [US-75] CA6 [E4-R9] u4 no puede pasar ABIERTA al mismo estado
  Dado incidencia de B-060 ABIERTA
  Cuando u4 cambia el estado de la incidencia de B-060 a ABIERTA (mismo estado)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue ABIERTA
  Origen: B-99

Escenario: [US-75] CA7 [E4-R9] u4 no puede pasar RESUELTA al mismo estado
  Dado incidencia de B-060 RESUELTA
  Cuando u4 cambia el estado de la incidencia de B-060 a RESUELTA (mismo estado)
  Entonces responde 409 con code TRANSICION_INVALIDA y incidencia de B-060 sigue RESUELTA
  Origen: B-100

Escenario: [US-75] CA8 [E4-R8] el rol gana sobre la transición inválida
  Dado incidencia de B-060 ABIERTA (falla a la vez el rol y la transición)
  Cuando u1 cambia el estado de la incidencia de B-060 a RESUELTA (salto)
  Entonces responde 409 con code ROL_NO_AUTORIZADO y incidencia de B-060 sigue ABIERTA
  Origen: B-89

## [US-76] Validar el rol y la entrada al cambiar el estado de una incidencia
Épica: E4 | Cubre: E4-R8, E4-R9 | Estimación: M | Depende de: e4-reportar | Change: e4-cola | Capacidad: incidencias | Estado-CR: -
Decisiones: D-042, D-048
Como OPERARIO quiero que solo yo cambie estados y que las peticiones mal formadas se rechacen.

Escenario: [US-76] CA1 [E4-R8] u1 no puede cambiar el estado de la incidencia
  Dado incidencia de B-060 ABIERTA
  Cuando u1 cambia el estado de la incidencia de B-060 a EN_REPARACION
  Entonces responde 409 con code ROL_NO_AUTORIZADO y incidencia de B-060 sigue ABIERTA
  Origen: B-82

Escenario: [US-76] CA2 [E4-R8] u5 no puede cambiar el estado de la incidencia
  Dado incidencia de B-060 ABIERTA
  Cuando u5 cambia el estado de la incidencia de B-060 a EN_REPARACION
  Entonces responde 409 con code ROL_NO_AUTORIZADO y incidencia de B-060 sigue ABIERTA
  Origen: B-83

Escenario: [US-76] CA3 [E4-R8] u2 no puede cambiar el estado de la incidencia que reportó
  Dado incidencia de B-060 ABIERTA, reportada por u2
  Cuando u2 cambia el estado de la incidencia de B-060 a EN_REPARACION
  Entonces responde 409 con code ROL_NO_AUTORIZADO y incidencia de B-060 sigue ABIERTA
  Origen: B-84

Escenario: [US-76] CA4 [E4-R9] u4 no puede cambiar a CERRADA
  Dado incidencia de B-060 ABIERTA
  Cuando u4 cambia el estado de la incidencia de B-060 a CERRADA (fuera del enum)
  Entonces responde 422 con code PARAMETRO_INVALIDO y incidencia de B-060 sigue ABIERTA
  Origen: B-101

Escenario: [US-76] CA5 [E4-R9] u4 no encuentra la incidencia INC-999
  Dado la incidencia INC-999 no existe
  Cuando u4 cambia el estado de la incidencia INC-999 a EN_REPARACION
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-102

Escenario: [US-76] CA6 [E4-R9] u4 no puede cambiar a en_reparacion en minúsculas
  Dado incidencia de B-060 ABIERTA
  Cuando u4 cambia el estado de la incidencia de B-060 a "en_reparacion" (minúsculas en el cuerpo)
  Entonces responde 422 con code PARAMETRO_INVALIDO y incidencia de B-060 sigue ABIERTA
  Origen: B-103

Escenario: [US-76] CA7 [E4-R9] el rol gana sobre el estado fuera del enum
  Dado incidencia de B-060 ABIERTA (rol incorrecto y estado fuera del enum a la vez)
  Cuando u1 cambia el estado de la incidencia de B-060 a CERRADA
  Entonces responde 409 con code ROL_NO_AUTORIZADO y incidencia de B-060 sigue ABIERTA
  Origen: B-104

Escenario: [US-76] CA8 [E4-R8] u4 no puede filtrar la cola por abierta en minúsculas
  Dado estado semilla
  Cuando u4 hace GET /api/incidencias?estado=abierta (minúsculas)
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-88

## [US-77] Atender una incidencia y devolver el vehículo a DISPONIBLE al resolver la última GRAVE
Épica: E4 | Cubre: E4-R9, E4-R11 | Estimación: M | Depende de: e4-panel, e4-cola | Change: e4-efectos | Capacidad: incidencias | Estado-CR: -
Decisiones: -
Como OPERARIO quiero que al resolver la última avería grave el vehículo vuelva a estar disponible en su estación.

Escenario: [US-77] CA1 [E4-R9] u4 pasa la incidencia de B-060 a EN_REPARACION
  Dado incidencia de B-060 ABIERTA
  Cuando u4 cambia el estado de la incidencia de B-060 a EN_REPARACION
  Entonces incidencia de B-060 pasa a EN_REPARACION; B-060 sigue AVERIADO
  Origen: B-93

Escenario: [US-77] CA2 [E4-R9] u4 pasa la incidencia de B-060 a RESUELTA
  Dado incidencia de B-060 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia de B-060 a RESUELTA
  Entonces incidencia de B-060 pasa a RESUELTA
  Origen: B-94

Escenario: [US-77] CA3 [E4-R11] resolver la única GRAVE deja B-060 DISPONIBLE en ST-08
  Dado semilla: B-060 AVERIADO en ST-08, su única incidencia GRAVE EN_REPARACION
  Cuando u4 cambia el estado de la incidencia de B-060 a RESUELTA
  Entonces B-060 pasa a DISPONIBLE en ST-08
  Origen: B-111

Escenario: [US-77] CA4 [E4-R11] pasar a EN_REPARACION no libera el vehículo
  Dado semilla: incidencia de B-060 ABIERTA
  Cuando u4 cambia el estado de la incidencia de B-060 a EN_REPARACION
  Entonces B-060 sigue AVERIADO
  Origen: B-112

Escenario: [US-77] CA5 [E4-R11] con dos GRAVE, resolver FRENOS deja B-003 AVERIADO
  Dado B-003 AVERIADO con dos GRAVE EN_REPARACION (FRENOS de u1, PINCHAZO de u2)
  Cuando u4 cambia el estado de la incidencia FRENOS de B-003 a RESUELTA
  Entonces B-003 sigue AVERIADO (queda la PINCHAZO GRAVE sin resolver)
  Origen: B-113

Escenario: [US-77] CA6 [E4-R11] resolver la última GRAVE deja B-003 DISPONIBLE en ST-01
  Dado B-003 AVERIADO; la FRENOS ya RESUELTA; la PINCHAZO GRAVE EN_REPARACION; B-003 de ST-01
  Cuando u4 cambia el estado de la incidencia PINCHAZO de B-003 a RESUELTA
  Entonces B-003 pasa a DISPONIBLE en ST-01
  Origen: B-114

Escenario: [US-77] CA7 [E4-R11] una LEVE abierta no bloquea la vuelta a DISPONIBLE
  Dado B-003 AVERIADO con GRAVE PINCHAZO EN_REPARACION y LEVE LUCES ABIERTA
  Cuando u4 cambia el estado de la incidencia PINCHAZO de B-003 a RESUELTA
  Entonces B-003 pasa a DISPONIBLE en ST-01 (la LEVE no bloquea)
  Origen: B-115

Escenario: [US-77] CA8 [E4-R11] resolver la LEVE no libera B-003 con una GRAVE abierta
  Dado B-003 AVERIADO con GRAVE PINCHAZO ABIERTA y LEVE LUCES EN_REPARACION
  Cuando u4 cambia el estado de la incidencia LUCES de B-003 a RESUELTA
  Entonces B-003 sigue AVERIADO
  Origen: B-116

## [US-78] Recargar la batería del patinete al resolver una incidencia de BATERIA
Épica: E4 | Cubre: E4-R11 | Estimación: M | Depende de: e4-panel, e4-cola, e2-reservar | Change: e4-efectos | Capacidad: incidencias | Estado-CR: -
Decisiones: D-044
Como OPERARIO quiero que al resolver una incidencia de batería el patinete quede al 100 % y pueda reservarse.

Escenario: [US-78] CA1 [E4-R11] resolver una LEVE en B-004 DISPONIBLE no cambia el estado
  Dado B-004 DISPONIBLE con LEVE LUCES EN_REPARACION
  Cuando u4 cambia el estado de la incidencia LUCES de B-004 a RESUELTA
  Entonces B-004 sigue DISPONIBLE
  Origen: B-117

Escenario: [US-78] CA2 [E4-R11] resolver BATERIA deja P-018 con batería 100
  Dado P-018 DISPONIBLE en ST-07, batería 19; incidencia BATERIA de u1 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia BATERIA de P-018 a RESUELTA
  Entonces P-018 batería=100; P-018 sigue DISPONIBLE
  Origen: B-118

Escenario: [US-78] CA3 [E4-R11] pasar BATERIA a EN_REPARACION no cambia la batería
  Dado P-018 batería 19; incidencia BATERIA de u1 ABIERTA
  Cuando u4 cambia el estado de la incidencia BATERIA de P-018 a EN_REPARACION
  Entonces P-018 batería=19
  Origen: B-119

Escenario: [US-78] CA4 [E4-R11] u1 reserva P-018 tras resolver la BATERIA
  Dado P-018 batería 100 tras resolver la BATERIA (antes 19); u1 sin reserva y parámetro bateria_min=20
  Cuando u1 hace POST /api/vehiculos/P-018/reservar
  Entonces responde 201 y P-018 pasa a RESERVADO
  Origen: B-120

Escenario: [US-78] CA5 [E4-R11] resolver BATERIA con P-002 EN_USO sube la batería a 100
  Dado P-002 EN_USO por u1, préstamo EN_CURSO; incidencia BATERIA de u2 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia BATERIA de P-002 a RESUELTA
  Entonces P-002 batería=100; P-002 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-121

Escenario: [US-78] CA6 [E4-R11] resolver BATERIA con una GRAVE abierta sube la batería y deja AVERIADO
  Dado P-018 AVERIADO en ST-07, batería 19, con GRAVE FRENOS de u2 ABIERTA y BATERIA de u1 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia BATERIA de P-018 a RESUELTA
  Entonces P-018 batería=100; P-018 sigue AVERIADO
  Origen: B-122

Escenario: [US-78] CA7 [E4-R11] resolver LUCES no recarga la batería de P-018
  Dado P-018 DISPONIBLE en ST-07, batería 19; incidencia LUCES de u1 EN_REPARACION
  Cuando u4 cambia el estado de la incidencia LUCES de P-018 a RESUELTA
  Entonces P-018 batería=19; P-018 sigue DISPONIBLE
  Origen: B-123

## [US-79] Ver el panel de flota y la cola del operario en pantalla
Épica: E4 | Cubre: E4-PANEL, E4-R8, E4-R9, E4-R10 | Estimación: M | Depende de: e4-efectos, e4-panel, e4-cola | Change: e4-web | Capacidad: web | Estado-CR: -
Decisiones: D-015
Como GESTOR y como OPERARIO quiero ver en una pantalla los indicadores de la flota y la cola de incidencias para actuar sin llamar a la API a mano.

Escenario: [US-79] CA1 [E4-PANEL] u5 ve los indicadores del panel con los datos semilla
  Dado u5 abre el panel de flota con el estado semilla y el reloj a 2026-12-01 09:10
  Cuando la pantalla termina de cargar
  Entonces se ve Disponibilidad 100,0 %, Viajes hoy 0, Ingresos 0,00 €, Incidencias 1 (1 grave) y el Top salidas vacío
  Origen: wireframe E4

Escenario: [US-79] CA2 [E4-PANEL] u5 ve 98,7 % y 1 viaje tras desbloquear B-001
  Dado u1 desbloquea B-001 a las 09:10 y u5 abre el panel de flota
  Cuando la pantalla termina de cargar
  Entonces se ve Disponibilidad 98,7 % y Viajes hoy 1
  Origen: wireframe E4

Escenario: [US-79] CA3 [E4-R8] u1 no ve el panel ni la cola
  Dado u1 abre la pantalla del panel de flota
  Cuando la pantalla termina de cargar
  Entonces se ve un aviso de rol no autorizado y no se muestran indicadores ni cola
  Origen: wireframe E4

Escenario: [US-79] CA4 [E4-R10] u4 ve B-060 GRAVE antes que B-004 LEVE en la cola
  Dado u4 abre la cola del operario con la semilla y LUCES de u1 en B-004
  Cuando la pantalla termina de cargar
  Entonces la lista muestra primero B-060 Frenos GRAVE ABIERTA y después B-004 Luces LEVE ABIERTA, cada una con el botón Tomar
  Origen: wireframe E4

Escenario: [US-79] CA5 [E4-R9] u4 pulsa Tomar en B-060 y pasa a EN_REPARACION
  Dado u4 ve la cola con B-060 Frenos GRAVE ABIERTA
  Cuando u4 pulsa Tomar en la fila de B-060
  Entonces la fila de B-060 muestra EN_REPARACION
  Origen: wireframe E4

## Pendiente

- E4-R8 y R9: la ruta y el status de éxito del cambio de estado de una incidencia no están fijados (D-066 los deja al arquitecto), por eso los escenarios de éxito no llevan status y la ruta se describe sin método. Lo mismo vale para el formato del id de incidencia (INC-999 es un ejemplo) y para el nombre del estado de la reserva anulada por E4-R5 (D-040). Lo decide el arquitecto.
- US-79 (web): los escenarios salen del wireframe de la épica, no de filas de la tabla, y reutilizan valores de filas ya asignadas a otras historias. No restan filas a la cobertura. El rol del botón Tomar y el aviso de rol no autorizado dependen del diseño de la pantalla.
- Cobro y E3: US-61 (ingresosHoy) y US-71 (importeCent, recargoCent, excedido) leen importes de E3; E3 aún no tiene historias, por lo que no se declara dependencia de un change de E3. Está anotado en docs/trabajo/dependencias.md.
- E4-R5, R7 y R11 frente a CR1: D-053, D-061 y D-066 afectan a E4 pero pertenecen al delta de CR1. No se usan en estas historias.
- Agrupación por orden de olas (corrección de la persona que aprueba): 4 changes de API con 5, 5, 4 y 5 historias, más e4-web.
  - Ola 1 e4-reportar (R1 a R4): US-63, US-64, US-65, US-66, US-68.
  - Ola 2 e4-cola (R8 a R10): US-73, US-74, US-75, US-76, más US-67 (R2 y R6), que no cabía en e4-reportar con el límite de 5 y solo depende de él.
  - Ola 3 e4-panel (E4-PANEL): US-60, US-61, US-62, más US-69 (R5 y R7: GRAVE deja AVERIADO y anula la reserva), que no cabía en e4-efectos con el límite de 5. Es el mecanismo de avería del que dependen las historias de e4-efectos.
  - Ola 4 e4-efectos (R5 a R7 y R11): US-70, US-71, US-72, US-77, US-78. US-72 queda en el último change de API por e2-mantenimiento.
  - Ola 5 e4-web: US-79.
- Dependencias con E2: e2-reservar y e2-devolver están archivadas en openspec/specs y se consideran satisfechas. e2-mantenimiento aún no está en main; solo bloquea a e4-efectos (US-72 CA1).
- e4-panel depende de e4-cola solo por orden de olas. US-60 CA8 (B-150) parte de una incidencia RESUELTA con B-060 DISPONIBLE: en e4-panel ese estado hay que prepararlo directamente, porque la liberación por R11 se construye en e4-efectos.

## Cobertura

| fila de requisitos | historia, escenario |
|---|---|
| B-124 | US-60 CA1 |
| B-125 | US-60 CA4 |
| B-126 | US-60 CA2 |
| B-127 | US-60 CA3 |
| B-128 | US-60 CA5 |
| B-129 | US-60 CA6 |
| B-130 | US-72 CA5 |
| B-131 | US-72 CA6 |
| B-132 | US-72 CA7 |
| B-133 | US-72 CA8 |
| B-134 | US-61 CA1 |
| B-135 | US-61 CA2 |
| B-136 | US-61 CA3 |
| B-137 | US-61 CA4 |
| B-138 | US-61 CA5 |
| B-139 | US-62 CA1 |
| B-140 | US-62 CA2 |
| B-141 | US-62 CA3 |
| B-142 | US-62 CA4 |
| B-143 | US-60 CA7 |
| B-144 | US-62 CA5 |
| B-145 | US-62 CA6 |
| B-146 | US-62 CA7 |
| B-147 | US-61 CA6 |
| B-148 | US-61 CA7 |
| B-149 | US-61 CA8 |
| B-150 | US-60 CA8 |
| B-01 | US-63 CA1 |
| B-02 | US-63 CA2 |
| B-03 | US-63 CA3 |
| B-04 | US-63 CA4 |
| B-05 | US-63 CA5 |
| B-06 | US-63 CA6 |
| B-07 | US-63 CA7 |
| B-08 | US-63 CA8 |
| B-09 | US-64 CA1 |
| B-10 | US-64 CA2 |
| B-11 | US-64 CA3 |
| B-12 | US-64 CA4 |
| B-13 | US-64 CA5 |
| B-14 | US-64 CA6 |
| B-15 | US-64 CA7 |
| B-16 | US-64 CA8 |
| B-17 | US-66 CA8 |
| B-18 | US-65 CA1 |
| B-19 | US-65 CA2 |
| B-20 | US-65 CA3 |
| B-21 | US-65 CA4 |
| B-22 | US-65 CA5 |
| B-23 | US-65 CA6 |
| B-24 | US-65 CA7 |
| B-25 | US-65 CA8 |
| B-105 | US-74 CA1 |
| B-106 | US-74 CA2 |
| B-107 | US-74 CA3 |
| B-108 | US-74 CA4 |
| B-109 | US-74 CA5 |
| B-110 | US-74 CA6 |
| B-111 | US-77 CA3 |
| B-112 | US-77 CA4 |
| B-113 | US-77 CA5 |
| B-114 | US-77 CA6 |
| B-115 | US-77 CA7 |
| B-116 | US-77 CA8 |
| B-117 | US-78 CA1 |
| B-118 | US-78 CA2 |
| B-119 | US-78 CA3 |
| B-120 | US-78 CA4 |
| B-121 | US-78 CA5 |
| B-122 | US-78 CA6 |
| B-123 | US-78 CA7 |
| B-26 | US-67 CA1 |
| B-27 | US-67 CA2 |
| B-28 | US-67 CA3 |
| B-29 | US-68 CA7 |
| B-30 | US-66 CA1 |
| B-31 | US-66 CA2 |
| B-32 | US-66 CA3 |
| B-33 | US-66 CA4 |
| B-34 | US-66 CA5 |
| B-35 | US-66 CA6 |
| B-36 | US-66 CA7 |
| B-37 | US-68 CA8 |
| B-38 | US-68 CA1 |
| B-39 | US-68 CA2 |
| B-40 | US-68 CA3 |
| B-41 | US-68 CA4 |
| B-42 | US-68 CA5 |
| B-43 | US-68 CA6 |
| B-44 | US-69 CA1 |
| B-45 | US-69 CA2 |
| B-46 | US-69 CA3 |
| B-47 | US-69 CA4 |
| B-48 | US-69 CA5 |
| B-49 | US-72 CA1 |
| B-50 | US-70 CA1 |
| B-51 | US-70 CA2 |
| B-52 | US-70 CA3 |
| B-53 | US-70 CA4 |
| B-54 | US-72 CA2 |
| B-55 | US-70 CA5 |
| B-56 | US-70 CA6 |
| B-57 | US-70 CA7 |
| B-58 | US-69 CA6 |
| B-59 | US-70 CA8 |
| B-60 | US-67 CA4 |
| B-61 | US-67 CA5 |
| B-62 | US-67 CA6 |
| B-63 | US-67 CA7 |
| B-64 | US-67 CA8 |
| B-65 | US-72 CA3 |
| B-66 | US-71 CA1 |
| B-67 | US-71 CA2 |
| B-68 | US-71 CA3 |
| B-69 | US-71 CA4 |
| B-70 | US-71 CA5 |
| B-71 | US-69 CA7 |
| B-72 | US-69 CA8 |
| B-73 | US-71 CA6 |
| B-74 | US-72 CA4 |
| B-75 | US-71 CA7 |
| B-76 | US-71 CA8 |
| B-77 | US-73 CA1 |
| B-78 | US-73 CA2 |
| B-79 | US-73 CA3 |
| B-80 | US-73 CA7 |
| B-81 | US-73 CA8 |
| B-82 | US-76 CA1 |
| B-83 | US-76 CA2 |
| B-84 | US-76 CA3 |
| B-85 | US-73 CA4 |
| B-86 | US-74 CA7 |
| B-87 | US-74 CA8 |
| B-88 | US-76 CA8 |
| B-89 | US-75 CA8 |
| B-90 | US-73 CA5 |
| B-91 | US-73 CA6 |
| B-92 | US-75 CA1 |
| B-93 | US-77 CA1 |
| B-94 | US-77 CA2 |
| B-95 | US-75 CA2 |
| B-96 | US-75 CA3 |
| B-97 | US-75 CA4 |
| B-98 | US-75 CA5 |
| B-99 | US-75 CA6 |
| B-100 | US-75 CA7 |
| B-101 | US-76 CA4 |
| B-102 | US-76 CA5 |
| B-103 | US-76 CA6 |
| B-104 | US-76 CA7 |
