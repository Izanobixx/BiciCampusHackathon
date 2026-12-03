# Historias CR1: Zonas y devolución libre

Dos changes: cr1-devolucion-libre (núcleo, E1 y E2) y cr1-recargo-libre (E3, depende del primero). Las historias NUEVA arrancan en US-119 porque US-100 a US-118 ya las usa CR2. Las MODIFICADA conservan su número y llevan solo los escenarios del delta, con CA a continuación de los existentes; el resto de sus escenarios queda como estaba, salvo los que el autor de tests retire por haber cambiado.

## [US-119] Consultar las zonas de devolución
Épica: CR1 | Cubre: CR1-C1 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-052
Como USUARIO, OPERARIO o GESTOR quiero ver las zonas para saber dónde se puede devolver un patinete sin estación.

Escenario: [US-119] CA1 [CR1-C1] u5 ve Z-01 Explanada del Ágora de tipo LIBRE
  Dado la semilla CR1 cargada
  Cuando u5 hace GET /api/zonas
  Entonces responde 200 y Z-01 nombre=Explanada del Ágora; Z-01 tipo=LIBRE
  Origen: B-01

Escenario: [US-119] CA2 [CR1-C1] u5 ve Z-02 Paseo peatonal del Rectorado de tipo PROHIBIDA
  Dado la semilla CR1 cargada
  Cuando u5 hace GET /api/zonas
  Entonces responde 200 y Z-02 nombre=Paseo peatonal del Rectorado; Z-02 tipo=PROHIBIDA
  Origen: B-02

Escenario: [US-119] CA3 [CR1-C1] u5 ve Z-03 Aparcamiento ETSID de tipo LIBRE
  Dado la semilla CR1 cargada
  Cuando u5 hace GET /api/zonas
  Entonces responde 200 y Z-03 nombre=Aparcamiento ETSID; Z-03 tipo=LIBRE
  Origen: B-03

Escenario: [US-119] CA4 [CR1-C1] u1 con rol USUARIO ve la lista Z-01, Z-02 y Z-03
  Dado u1 con rol USUARIO y la semilla CR1 cargada
  Cuando u1 hace GET /api/zonas
  Entonces responde 200 con lista con Z-01, Z-02 y Z-03
  Origen: B-64

Escenario: [US-119] CA5 [CR1-C1] u4 con rol OPERARIO ve la lista Z-01, Z-02 y Z-03
  Dado u4 con rol OPERARIO y la semilla CR1 cargada
  Cuando u4 hace GET /api/zonas
  Entonces responde 200 con lista con Z-01, Z-02 y Z-03
  Origen: B-65

## [US-120] Crear zonas solo siendo GESTOR
Épica: CR1 | Cubre: CR1-C1 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-052, D-055
Como GESTOR quiero crear zonas LIBRE o PROHIBIDA para delimitar dónde se puede dejar un patinete.

Escenario: [US-120] CA1 [CR1-C1] u5 crea Plaza Norte PROHIBIDA y se genera Z-04
  Dado u5 con rol GESTOR y existen Z-01, Z-02 y Z-03
  Cuando u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: PROHIBIDA}
  Entonces responde 201 y zona nueva Z-04 con tipo=PROHIBIDA
  Origen: B-04

Escenario: [US-120] CA2 [CR1-C1] u5 crea Plaza Sur LIBRE y se genera Z-04
  Dado u5 con rol GESTOR y existen Z-01, Z-02 y Z-03
  Cuando u5 hace POST /api/zonas {nombre: Plaza Sur, tipo: LIBRE}
  Entonces responde 201 y zona nueva Z-04 con tipo=LIBRE
  Origen: B-05

Escenario: [US-120] CA3 [CR1-C1] u1 con rol USUARIO no puede crear Plaza Norte
  Dado u1 con rol USUARIO
  Cuando u1 hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y no se crea ninguna zona
  Origen: B-06

Escenario: [US-120] CA4 [CR1-C1] u4 con rol OPERARIO no puede crear Plaza Norte
  Dado u4 con rol OPERARIO
  Cuando u4 hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y no se crea ninguna zona
  Origen: B-07

## [US-121] Validar el alta de zonas
Épica: CR1 | Cubre: CR1-C1 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-052, D-055
Como GESTOR quiero que el alta de zonas rechace datos inválidos y admita nombres repetidos para no crear zonas erróneas.

Escenario: [US-121] CA1 [CR1-C1] u5 usa tipo CERRADA y da PARAMETRO_INVALIDO
  Dado u5 con rol GESTOR y existen Z-01, Z-02 y Z-03
  Cuando u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: CERRADA}
  Entonces responde 422 con code PARAMETRO_INVALIDO y no se crea ninguna zona
  Origen: B-66

Escenario: [US-121] CA2 [CR1-C1] u5 usa nombre vacío y da PARAMETRO_INVALIDO
  Dado u5 con rol GESTOR y existen Z-01, Z-02 y Z-03
  Cuando u5 hace POST /api/zonas {nombre: , tipo: LIBRE}
  Entonces responde 422 con code PARAMETRO_INVALIDO y no se crea ninguna zona
  Origen: B-67

Escenario: [US-121] CA3 [CR1-C1] u5 repite el nombre Plaza Norte y se crea Z-05
  Dado u5 con rol GESTOR y existen Z-01, Z-02, Z-03 y Z-04 (Plaza Norte, LIBRE)
  Cuando u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
  Entonces responde 201 y zona nueva Z-05 con nombre=Plaza Norte (nombre repetido admitido)
  Origen: B-89

Escenario: [US-121] CA4 [CR1-C1] u5 omite el nombre y da PARAMETRO_INVALIDO
  Dado u5 con rol GESTOR y existen Z-01, Z-02 y Z-03
  Cuando u5 hace POST /api/zonas {tipo: LIBRE}
  Entonces responde 422 con code PARAMETRO_INVALIDO y no se crea ninguna zona
  Origen: B-90

Escenario: [US-121] CA5 [CR1-C1] u5 omite el tipo y da PARAMETRO_INVALIDO
  Dado u5 con rol GESTOR y existen Z-01, Z-02 y Z-03
  Cuando u5 hace POST /api/zonas {nombre: Plaza Norte}
  Entonces responde 422 con code PARAMETRO_INVALIDO y no se crea ninguna zona
  Origen: B-91

Escenario: [US-121] CA6 [CR1-C1] u1 con tipo CERRADA recibe ROL_NO_AUTORIZADO antes que la validación
  Dado u1 con rol USUARIO y existen Z-01, Z-02 y Z-03
  Cuando u1 hace POST /api/zonas {nombre: Plaza Norte, tipo: CERRADA}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y no se crea ninguna zona (el rol se comprueba antes que la validación)
  Origen: B-92

Escenario: [US-121] CA7 [CR1-C1] u4 con cuerpo vacío recibe ROL_NO_AUTORIZADO antes que la validación
  Dado u4 con rol OPERARIO y existen Z-01, Z-02 y Z-03
  Cuando u4 hace POST /api/zonas {}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y no se crea ninguna zona (el rol se comprueba antes que la validación)
  Origen: B-93

## [US-122] Devolver un patinete en una zona libre
Épica: CR1 | Cubre: CR1-C2, CR1-C4 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-051, D-060
Como USUARIO quiero devolver un patinete en una zona libre para no depender de que la estación tenga docks.

Escenario: [US-122] CA1 [CR1-C2] u1 devuelve P-017 en Z-01 y queda FUERA_DE_ESTACION
  Dado P-017 EN_USO desde 09:40 (origen ST-06), batería 20 y descarga_min_por_punto=3
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y el préstamo pasa a FINALIZADO; P-017 pasa a FUERA_DE_ESTACION
  Origen: B-08

Escenario: [US-122] CA2 [CR1-C4] u1 devuelve P-017 en Z-01 sin ocupar dock en ST-06
  Dado P-017 EN_USO desde 09:40 (origen ST-06); ST-06 docksLibres=4
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-017 pasa a FUERA_DE_ESTACION; zonaId=Z-01; estacionId=null; ST-06 docksLibres=4; préstamo estacionDestinoId=null; préstamo zonaId=Z-01
  Origen: B-16

## [US-123] Rechazar la devolución libre de bicis
Épica: CR1 | Cubre: CR1-C2 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-056
Como USUARIO quiero que solo los patinetes puedan devolverse en zona para que las bicis acaben siempre en una estación.

Escenario: [US-123] CA1 [CR1-C2] u1 no puede devolver B-001 en Z-01
  Dado B-001 EN_USO desde 09:40
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 409 con code DEVOLUCION_LIBRE_NO_PERMITIDA y B-001 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-09

Escenario: [US-123] CA2 [CR1-C2] u1 no puede devolver B-001 en Z-03
  Dado B-001 EN_USO desde 09:40
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03}
  Entonces responde 409 con code DEVOLUCION_LIBRE_NO_PERMITIDA y B-001 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-10

Escenario: [US-123] CA3 [CR1-C2] u1 con B-001 en Z-02 PROHIBIDA recibe DEVOLUCION_LIBRE_NO_PERMITIDA
  Dado B-001 EN_USO desde 09:40; Z-02 PROHIBIDA
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-02}
  Entonces responde 409 con code DEVOLUCION_LIBRE_NO_PERMITIDA y préstamo sigue EN_CURSO (DEVOLUCION_LIBRE_NO_PERMITIDA gana a ZONA_PROHIBIDA)
  Origen: B-12

Escenario: [US-123] CA4 [CR1-C2] u2 con 3 devoluciones libres y B-002 recibe DEVOLUCION_LIBRE_NO_PERMITIDA
  Dado B-002 EN_USO desde 09:40; u2 con 3 devoluciones libres en 7 días (2026-11-27, 2026-11-29, 2026-11-30) y devoluciones_libres_max=3
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03}
  Entonces responde 409 con code DEVOLUCION_LIBRE_NO_PERMITIDA y préstamo sigue EN_CURSO (DEVOLUCION_LIBRE_NO_PERMITIDA gana a DEVOLUCION_LIBRE_BLOQUEADA)
  Origen: B-13

Escenario: [US-123] CA5 [CR1-C2] u1 con B-001 y Z-99 inexistente recibe DEVOLUCION_LIBRE_NO_PERMITIDA
  Dado B-001 EN_USO desde 09:40; no existe Z-99
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-99}
  Entonces responde 409 con code DEVOLUCION_LIBRE_NO_PERMITIDA y B-001 sigue EN_USO; préstamo sigue EN_CURSO (DEVOLUCION_LIBRE_NO_PERMITIDA gana a NO_ENCONTRADO)
  Origen: B-96

## [US-124] Priorizar NO_ES_TITULAR en la devolución libre
Épica: CR1 | Cubre: CR1-C2 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-056
Como USUARIO quiero que solo el titular pueda devolver para que nadie cierre el préstamo de otro.

Escenario: [US-124] CA1 [CR1-C2] u2 no es titular del préstamo de u1 con B-001
  Dado préstamo de u1 con B-001 EN_USO
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 409 con code NO_ES_TITULAR y B-001 sigue EN_USO; préstamo sigue EN_CURSO (NO_ES_TITULAR gana a DEVOLUCION_LIBRE_NO_PERMITIDA)
  Origen: B-11

Escenario: [US-124] CA2 [CR1-C2] u2 con Z-99 inexistente recibe NO_ES_TITULAR
  Dado préstamo de u1 con P-017 EN_USO desde 09:40; no existe Z-99
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-99}
  Entonces responde 409 con code NO_ES_TITULAR y P-017 sigue EN_USO; préstamo sigue EN_CURSO (NO_ES_TITULAR gana a NO_ENCONTRADO)
  Origen: B-94

Escenario: [US-124] CA3 [CR1-C2] u2 con cuerpo vacío recibe NO_ES_TITULAR
  Dado préstamo de u1 con P-017 EN_USO desde 09:40
  Cuando u2 hace POST /api/prestamos/{id}/devolver {}
  Entonces responde 409 con code NO_ES_TITULAR y P-017 sigue EN_USO; préstamo sigue EN_CURSO (NO_ES_TITULAR gana a PARAMETRO_INVALIDO)
  Origen: B-95

## [US-125] Rechazar zona prohibida, zona inexistente y cuerpo inválido al devolver
Épica: CR1 | Cubre: CR1-C2, CR1-C3 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-052, D-062
Como USUARIO quiero que la devolución se rechace sin consecuencias cuando la zona no vale para que el préstamo siga en curso.

Escenario: [US-125] CA1 [CR1-C3] u1 no puede devolver P-017 en Z-02 PROHIBIDA
  Dado P-017 EN_USO desde 09:40; Z-02 PROHIBIDA
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-02}
  Entonces responde 409 con code ZONA_PROHIBIDA y préstamo sigue EN_CURSO; P-017 sigue EN_USO; sin cobro ni rastro del intento
  Origen: B-14

Escenario: [US-125] CA2 [CR1-C3] u1 repite la devolución en Z-02 y vuelve ZONA_PROHIBIDA
  Dado P-017 EN_USO desde 09:40; devolución en Z-02 rechazada a las 09:50 (ZONA_PROHIBIDA); reloj 09:55
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-02}
  Entonces responde 409 con code ZONA_PROHIBIDA y préstamo sigue EN_CURSO; P-017 sigue EN_USO; el primer rechazo no dejó cobro ni rastro
  Origen: B-97

Escenario: [US-125] CA3 [CR1-C2] u1 devuelve en Z-99 inexistente y da NO_ENCONTRADO
  Dado P-017 EN_USO desde 09:40; no existe Z-99
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-99}
  Entonces responde 404 con code NO_ENCONTRADO y P-017 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-68

Escenario: [US-125] CA4 [CR1-C2] u1 envía zonaId y estacionId a la vez y da PARAMETRO_INVALIDO
  Dado P-017 EN_USO desde 09:40
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01, estacionId: ST-05}
  Entonces responde 422 con code PARAMETRO_INVALIDO y P-017 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-69

Escenario: [US-125] CA5 [CR1-C2] u1 envía cuerpo vacío y da PARAMETRO_INVALIDO
  Dado P-017 EN_USO desde 09:40
  Cuando u1 hace POST /api/prestamos/{id}/devolver {}
  Entonces responde 422 con code PARAMETRO_INVALIDO y P-017 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-70

## [US-126] Limitar a 3 las devoluciones libres por usuario en 7 días
Épica: CR1 | Cubre: CR1-C6 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-054, D-057
Como GESTOR quiero que cada usuario tenga como máximo 3 devoluciones libres en 7 días para evitar abusos.

Escenario: [US-126] CA1 [CR1-C6] u2 con 3 devoluciones libres en 7 días recibe DEVOLUCION_LIBRE_BLOQUEADA
  Dado P-004 EN_USO desde 09:40; u2 con 3 devoluciones libres en 7 días (2026-11-27, 2026-11-29, 2026-11-30); devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 409 con code DEVOLUCION_LIBRE_BLOQUEADA y P-004 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-26

Escenario: [US-126] CA2 [CR1-C6] u2 con 2 devoluciones libres hace la tercera
  Dado P-004 EN_USO desde 09:40; u2 con 2 devoluciones libres en 7 días (2026-11-29, 2026-11-30); devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-004 pasa a FUERA_DE_ESTACION (tercera devolución libre permitida)
  Origen: B-27

Escenario: [US-126] CA3 [CR1-C6] u2 con 3 devoluciones libres fuera de 7 días devuelve en Z-01
  Dado P-004 EN_USO desde 09:40; u2 con 3 devoluciones libres fuera de 7 días (2026-11-20, 2026-11-22, 2026-11-23); devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-004 pasa a FUERA_DE_ESTACION
  Origen: B-28

Escenario: [US-126] CA4 [CR1-C6] u1 sin devoluciones libres devuelve aunque u2 tenga 3
  Dado P-017 EN_USO desde 09:40; u1 sin devoluciones libres; u2 con 3 devoluciones libres en 7 días; devoluciones_libres_max=3
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-017 pasa a FUERA_DE_ESTACION (el límite es por usuario)
  Origen: B-29

Escenario: [US-126] CA5 [CR1-C6] u2 con 2 devoluciones y 2 intentos rechazados devuelve en Z-01
  Dado P-004 EN_USO desde 09:40; u2 con 2 devoluciones libres hechas (2026-11-29, 2026-11-30) y 2 intentos rechazados el 2026-11-30 (uno en Z-02 con ZONA_PROHIBIDA y otro de B-001 en Z-01 con DEVOLUCION_LIBRE_NO_PERMITIDA); devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-004 pasa a FUERA_DE_ESTACION (los rechazados no cuentan)
  Origen: B-77

## [US-127] Contar la ventana móvil de 168 horas y no limitar en estación
Épica: CR1 | Cubre: CR1-C6 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-054, D-057
Como GESTOR quiero que el límite use una ventana móvil exacta y no afecte a las devoluciones en estación para que sea predecible.

Escenario: [US-127] CA1 [CR1-C6] u2 con la devolución del 24-nov 09:51 dentro de 168 h recibe DEVOLUCION_LIBRE_BLOQUEADA
  Dado P-004 EN_USO desde 09:40; u2 con 3 devoluciones libres hechas (2026-11-24 09:51, 2026-11-29, 2026-11-30); reloj 2026-12-01 09:50; devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 409 con code DEVOLUCION_LIBRE_BLOQUEADA y P-004 sigue EN_USO; préstamo sigue EN_CURSO (la del 24-nov 09:51 está dentro de las 168 h)
  Origen: B-75

Escenario: [US-127] CA2 [CR1-C6] u2 con la devolución del 24-nov 09:49 fuera de 168 h devuelve en Z-01
  Dado P-004 EN_USO desde 09:40; u2 con 3 devoluciones libres hechas (2026-11-24 09:49, 2026-11-29, 2026-11-30); reloj 2026-12-01 09:50; devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-004 pasa a FUERA_DE_ESTACION (la del 24-nov 09:49 queda fuera de las 168 h)
  Origen: B-76

Escenario: [US-127] CA3 [CR1-C6] u2 con la devolución del 24-nov 09:50 justo a 168 h devuelve en Z-01
  Dado P-004 EN_USO desde 09:40; u2 con 3 devoluciones libres hechas (2026-11-24 09:50, 2026-11-29, 2026-11-30); reloj 2026-12-01 09:50; devoluciones_libres_max=3; ventana_devoluciones_libres_dias=7
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-004 pasa a FUERA_DE_ESTACION (la del 24-nov 09:50, justo 168 h antes, no cuenta)
  Origen: B-108

Escenario: [US-127] CA4 [CR1-C6] u2 con 3 devoluciones libres devuelve P-004 en ST-02
  Dado P-004 EN_USO desde 09:40; u2 con 3 devoluciones libres en 7 días (2026-11-27, 2026-11-29, 2026-11-30); ST-02 activa con docks libres; devoluciones_libres_max=3
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-02}
  Entonces responde 200 y P-004 pasa a DISPONIBLE; estacionId=ST-02; recargoCent=0 (el límite no aplica a devoluciones en estación)
  Origen: B-109

Escenario: [US-127] CA5 [CR1-C6] u2 con 3 devoluciones libres devuelve B-002 en ST-05
  Dado B-002 EN_USO desde 09:40; u2 con 3 devoluciones libres en 7 días (2026-11-27, 2026-11-29, 2026-11-30); ST-05 activa con docks libres; devoluciones_libres_max=3
  Cuando u2 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200 y B-002 pasa a DISPONIBLE; estacionId=ST-05; recargoCent=0
  Origen: B-110

## [US-128] No reservar ni desbloquear un patinete fuera de estación
Épica: CR1 | Cubre: CR1-C4, CR1-C7 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-054, D-064
Como USUARIO quiero que un patinete FUERA_DE_ESTACION no se pueda reservar ni desbloquear para no ir a buscar algo que nadie ha recogido.

Escenario: [US-128] CA1 [CR1-C4] u1 no puede reservar P-017 FUERA_DE_ESTACION con batería 17
  Dado P-017 FUERA_DE_ESTACION en Z-01, batería 17; u1 sin préstamo; reloj 10:00; bateria_min=20
  Cuando u1 hace POST /api/vehiculos/P-017/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-017 sigue FUERA_DE_ESTACION (VEHICULO_NO_DISPONIBLE gana a BATERIA_INSUFICIENTE)
  Origen: B-17

Escenario: [US-128] CA2 [CR1-C4] u1 no puede desbloquear P-017 FUERA_DE_ESTACION con batería 17
  Dado P-017 FUERA_DE_ESTACION en Z-01, batería 17; u1 sin préstamo; reloj 10:00; bateria_min=20
  Cuando u1 hace POST /api/vehiculos/P-017/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-017 sigue FUERA_DE_ESTACION (VEHICULO_NO_DISPONIBLE gana a BATERIA_INSUFICIENTE)
  Origen: B-18

Escenario: [US-128] CA3 [CR1-C7] u1 no puede reservar P-017 recogido en ST-02 con batería 17
  Dado P-017 DISPONIBLE en ST-02 tras recoger, batería 17; u1 sin préstamo; reloj 10:00; bateria_min=20
  Cuando u1 hace POST /api/vehiculos/P-017/reservar
  Entonces responde 409 con code BATERIA_INSUFICIENTE y P-017 sigue DISPONIBLE
  Origen: B-31

## [US-129] Recoger un vehículo FUERA_DE_ESTACION en una estación
Épica: CR1 | Cubre: CR1-C4, CR1-C7 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-054, D-058, D-061
Como OPERARIO quiero recoger un patinete de una zona y llevarlo a una estación para que vuelva al servicio.

Escenario: [US-129] CA1 [CR1-C7] u4 recoge P-017 hacia ST-02
  Dado P-017 FUERA_DE_ESTACION en Z-01, batería 17; ST-02 docksLibres=3
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 200 y P-017 pasa a DISPONIBLE; estacionId=ST-02; bateria=17; ST-02 docksLibres=2
  Origen: B-30

Escenario: [US-129] CA2 [CR1-C4] u4 recoge P-017 tras resolver su incidencia GRAVE
  Dado P-017 FUERA_DE_ESTACION en Z-01 tras resolver su incidencia GRAVE; ST-02 docksLibres=3
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 200 y P-017 pasa a DISPONIBLE; estacionId=ST-02; ST-02 docksLibres=2
  Origen: B-101

Escenario: [US-129] CA3 [CR1-C7] u4 recoge P-017 a las 22:30 sin horario
  Dado P-017 FUERA_DE_ESTACION en Z-01; reloj 22:30; ST-02 con docks libres; hora_cierre=22:00
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 200 y P-017 pasa a DISPONIBLE; estacionId=ST-02 (recoger no tiene horario)
  Origen: B-115

Escenario: [US-129] CA4 [CR1-C7] u4 recoge P-017 a las 06:30 sin horario
  Dado P-017 FUERA_DE_ESTACION en Z-01; reloj 06:30; ST-02 con docks libres; hora_apertura=07:00
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 200 y P-017 pasa a DISPONIBLE; estacionId=ST-02 (recoger no tiene horario)
  Origen: B-116

## [US-130] Recoger solo el OPERARIO y con datos válidos
Épica: CR1 | Cubre: CR1-C7 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-058
Como OPERARIO quiero que recoger exija mi rol y datos existentes para que nadie mueva vehículos por error.

Escenario: [US-130] CA1 [CR1-C7] u1 con rol USUARIO no puede recoger P-017
  Dado u1 con rol USUARIO; P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y P-017 sigue FUERA_DE_ESTACION
  Origen: B-32

Escenario: [US-130] CA2 [CR1-C7] u5 con rol GESTOR no puede recoger P-017
  Dado u5 con rol GESTOR; P-017 FUERA_DE_ESTACION en Z-01
  Cuando u5 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y P-017 sigue FUERA_DE_ESTACION
  Origen: B-33

Escenario: [US-130] CA3 [CR1-C7] u1 con ST-09 inactiva recibe ROL_NO_AUTORIZADO
  Dado u1 con rol USUARIO; P-017 FUERA_DE_ESTACION en Z-01; ST-09 activa=false
  Cuando u1 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-09}
  Entonces responde 409 con code ROL_NO_AUTORIZADO y P-017 sigue FUERA_DE_ESTACION (ROL_NO_AUTORIZADO gana a ESTACION_NO_OPERATIVA)
  Origen: B-111

Escenario: [US-130] CA4 [CR1-C7] u4 recoge P-999 inexistente y da NO_ENCONTRADO
  Dado no existe P-999
  Cuando u4 hace POST /api/vehiculos/P-999/recoger {estacionId: ST-02}
  Entonces responde 404 con code NO_ENCONTRADO
  Origen: B-117

Escenario: [US-130] CA5 [CR1-C7] u4 recoge hacia ST-99 inexistente y da NO_ENCONTRADO
  Dado P-017 FUERA_DE_ESTACION en Z-01; no existe ST-99
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-99}
  Entonces responde 404 con code NO_ENCONTRADO y P-017 sigue FUERA_DE_ESTACION
  Origen: B-118

Escenario: [US-130] CA6 [CR1-C7] u4 recoge sin estacionId y da PARAMETRO_INVALIDO
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {}
  Entonces responde 422 con code PARAMETRO_INVALIDO y P-017 sigue FUERA_DE_ESTACION
  Origen: B-119

## [US-131] No recoger hacia estaciones llenas o no operativas
Épica: CR1 | Cubre: CR1-C7 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-058
Como OPERARIO quiero que recoger respete la estación destino para no sobrepasar su capacidad ni usar una estación inactiva.

Escenario: [US-131] CA1 [CR1-C7] u4 no puede recoger P-017 hacia ST-07 llena
  Dado P-017 FUERA_DE_ESTACION en Z-01; ST-07 con 12 vehículos (capacidad 12)
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-07}
  Entonces responde 409 con code ESTACION_LLENA y P-017 sigue FUERA_DE_ESTACION
  Origen: B-34

Escenario: [US-131] CA2 [CR1-C7] u4 no puede recoger P-017 hacia ST-09 inactiva
  Dado P-017 FUERA_DE_ESTACION en Z-01; ST-09 activa=false
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-09}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA y P-017 sigue FUERA_DE_ESTACION
  Origen: B-35

Escenario: [US-131] CA3 [CR1-C7] u4 con ST-09 inactiva y llena recibe ESTACION_NO_OPERATIVA
  Dado P-017 FUERA_DE_ESTACION en Z-01; ST-09 activa=false con 8 vehículos (capacidad 8)
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-09}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA y P-017 sigue FUERA_DE_ESTACION (ESTACION_NO_OPERATIVA gana a ESTACION_LLENA)
  Origen: B-114

## [US-132] No recoger vehículos que no están FUERA_DE_ESTACION
Épica: CR1 | Cubre: CR1-C7 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: NUEVA
Decisiones: D-054, D-058, D-061
Como OPERARIO quiero que recoger solo funcione sobre vehículos FUERA_DE_ESTACION para no tocar vehículos en uso, reservados o averiados.

Escenario: [US-132] CA1 [CR1-C7] u4 no puede recoger P-015 DISPONIBLE en ST-06
  Dado P-015 DISPONIBLE en ST-06
  Cuando u4 hace POST /api/vehiculos/P-015/recoger {estacionId: ST-02}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-015 sigue DISPONIBLE; estacionId=ST-06
  Origen: B-78

Escenario: [US-132] CA2 [CR1-C7] u4 no puede recoger B-001 EN_USO
  Dado B-001 EN_USO desde 09:10
  Cuando u4 hace POST /api/vehiculos/B-001/recoger {estacionId: ST-02}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-001 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-79

Escenario: [US-132] CA3 [CR1-C7] u4 no puede recoger B-060 AVERIADO
  Dado B-060 AVERIADO
  Cuando u4 hace POST /api/vehiculos/B-060/recoger {estacionId: ST-02}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-060 sigue AVERIADO
  Origen: B-80

Escenario: [US-132] CA4 [CR1-C7] u4 no puede recoger P-016 RESERVADO por u1
  Dado P-016 RESERVADO por u1 a las 09:45
  Cuando u4 hace POST /api/vehiculos/P-016/recoger {estacionId: ST-02}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-016 sigue RESERVADO
  Origen: B-81

Escenario: [US-132] CA5 [CR1-C7] u4 no puede recoger P-017 AVERIADO sin estación
  Dado P-017 AVERIADO con zonaId=Z-01 y estacionId=null
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-017 sigue AVERIADO
  Origen: B-103

Escenario: [US-132] CA6 [CR1-C7] u4 con P-015 DISPONIBLE y ST-07 llena recibe VEHICULO_NO_DISPONIBLE
  Dado P-015 DISPONIBLE en ST-06; ST-07 con 12 vehículos (capacidad 12)
  Cuando u4 hace POST /api/vehiculos/P-015/recoger {estacionId: ST-07}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-015 sigue DISPONIBLE (VEHICULO_NO_DISPONIBLE gana a ESTACION_LLENA)
  Origen: B-112

Escenario: [US-132] CA7 [CR1-C7] u4 con P-015 DISPONIBLE y ST-09 inactiva recibe VEHICULO_NO_DISPONIBLE
  Dado P-015 DISPONIBLE en ST-06; ST-09 activa=false
  Cuando u4 hace POST /api/vehiculos/P-015/recoger {estacionId: ST-09}
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-015 sigue DISPONIBLE (VEHICULO_NO_DISPONIBLE gana a ESTACION_NO_OPERATIVA)
  Origen: B-113

## [US-133] Ver los patinetes FUERA_DE_ESTACION en el catálogo
Épica: CR1 | Cubre: CR1-C4, CR1-C8 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-051, D-064
Como USUARIO quiero ver los patinetes dejados en una zona con su zona para ir a buscarlos si me sirven.

Escenario: [US-133] CA1 [CR1-C8] u1 ve P-017 con zonaId=Z-01 al filtrar FUERA_DE_ESTACION
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION
  Entonces responde 200 y lista con P-017; P-017 zonaId=Z-01
  Origen: B-36

Escenario: [US-133] CA2 [CR1-C8] u1 ve P-017 FUERA_DE_ESTACION en el catálogo sin filtro
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos
  Entonces responde 200 y la lista incluye P-017 con estado=FUERA_DE_ESTACION; zonaId=Z-01; estacionId=null
  Origen: B-37

Escenario: [US-133] CA3 [CR1-C8] u1 filtra FUERA_DE_ESTACION y BICI y la lista sale vacía
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION&tipo=BICI
  Entonces responde 200 y lista vacía
  Origen: B-38

Escenario: [US-133] CA4 [CR1-C8] u1 no ve B-001 EN_USO pero sí P-017 FUERA_DE_ESTACION
  Dado B-001 EN_USO desde 09:10; P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos
  Entonces responde 200 y la lista no incluye B-001; la lista incluye P-017
  Origen: B-86

Escenario: [US-133] CA5 [CR1-C4] u1 ve P-017 FUERA_DE_ESTACION no reservable y con batería baja
  Dado P-017 FUERA_DE_ESTACION en Z-01, batería 17; bateria_min=20
  Cuando u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION
  Entonces responde 200 y lista con P-017; P-017 reservable=false; P-017 bateriaBaja=true (no hay recarga: sigue FUERA_DE_ESTACION hasta que el OPERARIO lo recoja)
  Origen: B-106

## [US-134] Filtrar el catálogo por estado
Épica: CR1 | Cubre: CR1-C8 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: NUEVA
Decisiones: D-051, D-059
Como USUARIO quiero filtrar el catálogo por estado para ver solo los vehículos que me interesan.

Escenario: [US-134] CA1 [CR1-C8] u1 usa estado=XYZ y da PARAMETRO_INVALIDO
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=XYZ
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-82

Escenario: [US-134] CA2 [CR1-C8] u1 usa estado=EN_USO y da PARAMETRO_INVALIDO
  Dado B-001 EN_USO desde 09:10
  Cuando u1 hace GET /api/vehiculos?estado=EN_USO
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-83

Escenario: [US-134] CA3 [CR1-C8] u1 filtra RESERVADO y ve P-016 sin P-017
  Dado P-016 RESERVADO por u1 a las 09:45; P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=RESERVADO
  Entonces responde 200 y lista con P-016; la lista no incluye P-017
  Origen: B-84

Escenario: [US-134] CA4 [CR1-C8] u1 filtra AVERIADO y ve B-060 sin P-017
  Dado B-060 AVERIADO; P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=AVERIADO
  Entonces responde 200 y lista con B-060; la lista no incluye P-017
  Origen: B-85

Escenario: [US-134] CA5 [CR1-C8] u1 usa estado=fuera_de_estacion en minúsculas y da PARAMETRO_INVALIDO
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=fuera_de_estacion
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-120

Escenario: [US-134] CA6 [CR1-C8] u1 combina FUERA_DE_ESTACION con soloDisponibles=true y la lista sale vacía
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION&soloDisponibles=true
  Entonces responde 200 y lista vacía (FUERA_DE_ESTACION no cuenta como disponible)
  Origen: B-121

## [US-2] Ver los docks libres de una estación
Épica: E1 | Cubre: E1-R2 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: MODIFICADA
Decisiones: D-007, D-051
Como USUARIO quiero ver los docks libres de una estación para saber si puedo devolver allí, sin contar los vehículos fuera de estación.

Escenario: [US-2] CA8 [E1-R2] u1 devuelve P-017 en Z-01 y ST-06 queda con 4 docks libres
  Dado P-017 EN_USO desde 09:40 (origen ST-06); ST-06 capacidad 16 con 12 vehículos presentes
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y ST-06 docksLibres=4 (P-017 FUERA_DE_ESTACION no ocupa dock)
  Origen: B-39

Escenario: [US-2] CA9 [E1-R2] u1 devuelve P-017 en ST-06 y queda con 3 docks libres
  Dado P-017 EN_USO desde 09:40 (origen ST-06); ST-06 capacidad 16 con 12 vehículos presentes
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-06}
  Entonces responde 200 y ST-06 docksLibres=3
  Origen: B-40

Escenario: [US-2] CA10 [E1-R2] u4 recoge P-017 en ST-02 y queda con 2 docks libres
  Dado P-017 FUERA_DE_ESTACION en Z-01; ST-02 capacidad 14 con 11 vehículos presentes
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 200 y ST-02 docksLibres=2
  Origen: B-41

## [US-3] Ver vehículos disponibles por tipo en una estación
Épica: E1 | Cubre: E1-R3 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: MODIFICADA
Decisiones: D-008
Como USUARIO quiero ver los vehículos disponibles por tipo en una estación para elegir, sin contar los que están fuera de estación.

Escenario: [US-3] CA6 [E1-R3] u1 ve ST-06 con 2 patinetes disponibles tras la devolución libre de P-017
  Dado P-017 FUERA_DE_ESTACION en Z-01 tras venir de ST-06 (P-015 y P-016 DISPONIBLE)
  Cuando u1 hace GET /api/estaciones/ST-06
  Entonces responde 200 y patinetesDisponibles=2
  Origen: B-42

Escenario: [US-3] CA7 [E1-R3] u4 recoge P-017 y ST-02 cuenta 4 patinetes disponibles
  Dado P-017 FUERA_DE_ESTACION en Z-01; ST-02 con P-005, P-006 y P-007 DISPONIBLE; bateria_min=20
  Cuando u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
  Entonces responde 200 y ST-02 patinetesDisponibles=4 (P-017 DISPONIBLE con batería 17 cuenta)
  Origen: B-43

## [US-5] Buscar vehículos por tipo y estación
Épica: E1 | Cubre: E1-R5 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: MODIFICADA
Decisiones: D-051
Como USUARIO quiero buscar vehículos por tipo y estación sin que aparezcan los que están fuera de estación.

Escenario: [US-5] CA8 [E1-R5] u1 filtra PATINETE y FUERA_DE_ESTACION y ve P-017
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?tipo=PATINETE&estado=FUERA_DE_ESTACION
  Entonces responde 200 y lista con P-017
  Origen: B-45

Escenario: [US-5] CA9 [E1-R5] u1 filtra por estacionId=ST-06 y no ve P-017
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?estacionId=ST-06
  Entonces responde 200 y la lista no incluye P-017
  Origen: B-46

## [US-6] Buscar solo vehículos disponibles
Épica: E1 | Cubre: E1-R5 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: MODIFICADA
Decisiones: D-051
Como USUARIO quiero buscar solo disponibles sin que cuenten los vehículos fuera de estación.

Escenario: [US-6] CA9 [E1-R5] u1 filtra estado=DISPONIBLE y no ve P-017 FUERA_DE_ESTACION
  Dado P-017 FUERA_DE_ESTACION en Z-01; resto de la semilla E1
  Cuando u1 hace GET /api/vehiculos?estado=DISPONIBLE
  Entonces responde 200 y la lista no incluye P-017
  Origen: B-44

Escenario: [US-6] CA10 [E1-R5] u1 usa soloDisponibles=true y no ve P-017 FUERA_DE_ESTACION
  Dado P-017 FUERA_DE_ESTACION en Z-01
  Cuando u1 hace GET /api/vehiculos?soloDisponibles=true
  Entonces responde 200 y la lista no incluye P-017
  Origen: B-47

## [US-8] Rechazar parámetros de búsqueda inválidos
Épica: E1 | Cubre: E1-R5 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: estaciones | Estado-CR: MODIFICADA
Decisiones: D-051
Como USUARIO quiero que los parámetros inválidos se rechacen aunque haya vehículos fuera de estación.

Escenario: [US-8] CA8 [E1-R5] u1 usa estado=XYZ con ST-99 y gana PARAMETRO_INVALIDO
  Dado P-017 FUERA_DE_ESTACION en Z-01; ST-99 no existe
  Cuando u1 hace GET /api/vehiculos?estado=XYZ&estacionId=ST-99
  Entonces responde 422 con code PARAMETRO_INVALIDO
  Origen: B-87

## [US-23] Rechazar vehículos que no están disponibles
Épica: E2 | Cubre: E2-R2 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: MODIFICADA
Como USUARIO quiero que no se pueda reservar ni desbloquear un vehículo que no está disponible, incluido el FUERA_DE_ESTACION.

Escenario: [US-23] CA9 [E2-R2] u1 no puede desbloquear P-017 FUERA_DE_ESTACION
  Dado P-017 FUERA_DE_ESTACION en Z-01, batería 17; u1 sin préstamo; reloj 10:00
  Cuando u1 hace POST /api/vehiculos/P-017/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-017 sigue FUERA_DE_ESTACION
  Origen: B-48

Escenario: [US-23] CA10 [E2-R2] u1 no puede reservar P-017 FUERA_DE_ESTACION
  Dado P-017 FUERA_DE_ESTACION en Z-01, batería 17; u1 sin préstamo; reloj 10:00
  Cuando u1 hace POST /api/vehiculos/P-017/reservar
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y P-017 sigue FUERA_DE_ESTACION
  Origen: B-49

Escenario: [US-23] CA11 [E2-R2] u2 no puede desbloquear B-060 AVERIADO a las 09:10
  Dado B-060 AVERIADO; reloj 09:10
  Cuando u2 hace POST /api/vehiculos/B-060/desbloquear
  Entonces responde 409 con code VEHICULO_NO_DISPONIBLE y B-060 sigue AVERIADO
  Origen: B-50

## [US-34] Devolver solo en estaciones operativas
Épica: E2 | Cubre: E2-R8 | Estimación: S | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: MODIFICADA
Como USUARIO quiero que la validación de estación operativa solo aplique a devoluciones en estación.

Escenario: [US-34] CA8 [E2-R8] u1 no puede devolver B-001 en ST-09 inactiva
  Dado B-001 EN_USO desde 09:10; ST-09 activa=false
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-09}
  Entonces responde 409 con code ESTACION_NO_OPERATIVA y B-001 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-51

Escenario: [US-34] CA9 [E2-R8] u1 devuelve P-017 en Z-01 con ST-09 inactiva
  Dado P-017 EN_USO desde 09:40; ST-09 activa=false
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-017 pasa a FUERA_DE_ESTACION (la validación de estación no se aplica)
  Origen: B-52

## [US-35] Devolver según docks libres y calcular los minutos
Épica: E2 | Cubre: E2-R9, E2-R10 | Estimación: M | Depende de: nucleo | Change: cr1-devolucion-libre | Capacidad: prestamos | Estado-CR: MODIFICADA
Como USUARIO quiero que la comprobación de docks solo aplique a estaciones y que los minutos se calculen también en devolución libre.

Escenario: [US-35] CA9 [E2-R9] u1 no puede devolver P-017 en ST-07 con 12 vehículos de 12
  Dado P-017 EN_USO desde 09:40; ST-07 con 12 vehículos (capacidad 12)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-07}
  Entonces responde 409 con code ESTACION_LLENA y P-017 sigue EN_USO; préstamo sigue EN_CURSO
  Origen: B-53

Escenario: [US-35] CA10 [E2-R9] u1 devuelve P-017 en Z-01 aunque ST-07 esté llena
  Dado P-017 EN_USO desde 09:40; ST-07 con 12 vehículos (capacidad 12)
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-017 pasa a FUERA_DE_ESTACION (la comprobación de docks no se aplica)
  Origen: B-54

Escenario: [US-35] CA11 [E2-R10] u1 devuelve B-001 en ST-05 con 40 minutos
  Dado B-001 EN_USO desde 09:10; ST-05 activa con docks libres
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200 y minutos=40; préstamo pasa a FINALIZADO; B-001 pasa a DISPONIBLE; estacionId=ST-05; recargoCent=0
  Origen: B-55

Escenario: [US-35] CA12 [E2-R10] u1 devuelve P-017 en Z-01 con 10 minutos
  Dado P-017 EN_USO desde 09:40
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y minutos=10; préstamo pasa a FINALIZADO; P-017 pasa a FUERA_DE_ESTACION (no DISPONIBLE)
  Origen: B-56

Escenario: [US-35] CA13 [E2-R10] u1 devuelve P-017 en Z-01 tras un rechazo en Z-02 y paga 15 minutos
  Dado P-017 EN_USO desde 09:40; devolución en Z-02 rechazada a las 09:50; reloj 09:55; patinete_desbloqueo_cent=50; patinete_min_cent=15; recargo_libre_cent=100; descarga_min_por_punto=3
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y minutos=15; importeCent=275; recargoCent=100; bateria=15; préstamo pasa a FINALIZADO
  Origen: B-57

Escenario: [US-35] CA14 [E2-R10] u1 no puede devolver P-017 en Z-02 PROHIBIDA
  Dado P-017 EN_USO desde 09:40; Z-02 PROHIBIDA
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-02}
  Entonces responde 409 con code ZONA_PROHIBIDA y préstamo sigue EN_CURSO; P-017 sigue EN_USO; sin minutos ni importe
  Origen: B-58

## [US-135] Cobrar el recargo de 1,00 € en la devolución libre
Épica: CR1 | Cubre: CR1-C4, CR1-C5 | Estimación: M | Depende de: cr1-devolucion-libre | Change: cr1-recargo-libre | Capacidad: tarifas | Estado-CR: NUEVA
Decisiones: D-053, D-061
Como USUARIO quiero conocer el recargo de la devolución libre para saber cuánto pago al dejar el patinete en una zona.

Escenario: [US-135] CA1 [CR1-C5] u1 devuelve P-017 en Z-01 tras 10 min y paga 300
  Dado P-017 EN_USO desde 09:40, 10 min; u1 sin bono; sin otros cargos hoy; patinete_desbloqueo_cent=50; patinete_min_cent=15; recargo_libre_cent=100; descarga_min_por_punto=3
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y minutos=10; importeCent=200; recargoCent=100; totalCent=300; bateria=17
  Origen: B-20

Escenario: [US-135] CA2 [CR1-C5] u2 con BONO_PLUS devuelve P-004 en Z-03 y paga 200
  Dado P-004 EN_USO desde 09:40, 10 min; u2 BONO_PLUS (15-nov a 14-dic-2026); sin otros cargos hoy; plus_descuento_pct=50; recargo_libre_cent=100
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03}
  Entonces responde 200 y minutos=10; bonoAplicado=PLUS; importeCent=100; recargoCent=100; totalCent=200; bateria=85; P-004 pasa a FUERA_DE_ESTACION
  Origen: B-21

Escenario: [US-135] CA3 [CR1-C5] u1 con incidencia LEVE propia paga el recargo libre
  Dado P-017 EN_USO desde 09:40, 10 min; u1 reportó a las 09:45 una incidencia LEVE (POST /api/vehiculos/P-017/incidencias {tipo: LUCES, descripcion: Luz trasera no enciende}); u1 sin bono; sin otros cargos hoy; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=200; recargoCent=100; totalCent=300; P-017 pasa a FUERA_DE_ESTACION
  Origen: B-104

Escenario: [US-135] CA4 [CR1-C4] u1 con GRAVE de u2 sobre P-017 paga 300 y P-017 queda AVERIADO
  Dado P-017 EN_USO de u1 desde 09:40; u2 reportó a las 09:45 una incidencia GRAVE sobre P-017 (POST /api/vehiculos/P-017/incidencias {tipo: FRENOS, descripcion: Frenos sin respuesta}); u1 sin bono; sin otros cargos hoy; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y P-017 pasa a AVERIADO; zonaId=Z-01; estacionId=null; importeCent=200; recargoCent=100; totalCent=300 (E4-R7 solo aplica a la incidencia del titular)
  Origen: B-102

Escenario: [US-135] CA5 [CR1-C5] u1 con GRAVE propia no paga ni recargo libre
  Dado P-017 EN_USO desde 09:40; u1 reportó a las 09:45 una incidencia GRAVE (POST /api/vehiculos/P-017/incidencias {tipo: FRENOS, descripcion: Frenos sin respuesta}); reloj 09:50; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=0; recargoCent=0; totalCent=0 (E4-R7 gana: el recargo libre no se cobra); P-017 pasa a AVERIADO; zonaId=Z-01; estacionId=null
  Origen: B-73

Escenario: [US-135] CA6 [CR1-C5] u1 excedido en devolución libre paga recargo 600 y total 1200
  Dado P-017 EN_USO desde 09:10; reloj 13:30 (4 h 20 min); u1 sin bono; sin otros cargos hoy; exceso_min=240; recargo_cent=500; recargo_libre_cent=100; tope_diario_cent=600
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y excedido=true; recargoCent=600 (500 + 100); importeCent=600; totalCent=1200
  Origen: B-74

## [US-136] Aplicar el tope diario sin contar el recargo de devolución libre
Épica: CR1 | Cubre: CR1-C5 | Estimación: M | Depende de: cr1-devolucion-libre | Change: cr1-recargo-libre | Capacidad: tarifas | Estado-CR: NUEVA
Decisiones: D-053, D-065
Como USUARIO quiero que el tope diario de 6,00 € se aplique a la tarifa y no al recargo libre para saber cuánto pago como máximo.

Escenario: [US-136] CA1 [CR1-C5] u1 con 5,00 € pagados hoy paga 100 de tarifa y 100 de recargo
  Dado P-017 EN_USO desde 09:40, 10 min; u1 sin bono; u1 ya pagó 5,00 € de tarifa hoy; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=100; recargoCent=100; totalCent=200
  Origen: B-22

Escenario: [US-136] CA2 [CR1-C5] u1 con 5,00 € de tarifa y 1,00 € de recargo previo paga 100 y 100
  Dado P-017 EN_USO desde 09:40, 10 min; u1 sin bono; hoy ya pagó 5,00 € de tarifa y 1,00 € de recargo libre; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=100; recargoCent=100 (el recargo previo no cuenta para el tope)
  Origen: B-23

Escenario: [US-136] CA3 [CR1-C5] u1 con 4,00 € pagados hoy alcanza el tope justo
  Dado P-017 EN_USO desde 09:40, 10 min; u1 sin bono; u1 ya pagó 4,00 € de tarifa hoy (tope justo alcanzado); tope_diario_cent=600; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=200; recargoCent=100
  Origen: B-24

Escenario: [US-136] CA4 [CR1-C5] u1 con 6,00 € pagados hoy paga 0 de tarifa y 100 de recargo
  Dado P-017 EN_USO desde 09:40, 10 min; u1 sin bono; u1 ya pagó 6,00 € de tarifa hoy; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=0; recargoCent=100
  Origen: B-25

Escenario: [US-136] CA5 [CR1-C5] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo
  Dado P-004 EN_USO desde 09:40, 10 min; u2 BONO_PLUS (15-nov a 14-dic-2026); u2 ya pagó 5,50 € de tarifa hoy; plus_descuento_pct=50; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03}
  Entonces responde 200 y minutos=10; bonoAplicado=PLUS; importeCent=50 (200 con bono 100, tope deja 50); recargoCent=100; totalCent=150
  Origen: B-72

## [US-44] Limitar el importe diario de un usuario al tope de 600
Épica: E3 | Cubre: E3-R3 | Estimación: S | Depende de: cr1-devolucion-libre | Change: cr1-recargo-libre | Capacidad: tarifas | Estado-CR: MODIFICADA
Decisiones: D-053, D-065
Como USUARIO quiero que el tope diario afecte a la tarifa pero no al recargo de devolución libre.

Escenario: [US-44] CA6 [E3-R3] u1 con 5,00 € pagados hoy alcanza el tope y paga 100 más 100 de recargo
  Dado P-017 EN_USO desde 09:40, 10 min; u1 ya pagó 5,00 € de tarifa hoy; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=100 (tope alcanzado); recargoCent=100 (fuera del tope)
  Origen: B-59

Escenario: [US-44] CA7 [E3-R3] u1 con 6,00 € y recargo previo paga 0 de tarifa y 100 de recargo
  Dado P-017 EN_USO desde 09:40, 10 min; hoy ya pagó 6,00 € de tarifa y 1,00 € de recargo libre previo; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y importeCent=0; recargoCent=100
  Origen: B-60

## [US-45] Aplicar el tope diario después del bono
Épica: E3 | Cubre: E3-R3 | Estimación: S | Depende de: cr1-devolucion-libre | Change: cr1-recargo-libre | Capacidad: tarifas | Estado-CR: MODIFICADA
Decisiones: D-053, D-065
Como USUARIO con bono quiero que primero se aplique el bono, luego el tope y el recargo libre quede aparte.

Escenario: [US-45] CA8 [E3-R3] u2 con BONO_PLUS y 5,50 € pagados paga 50 de tarifa y 100 de recargo
  Dado P-004 EN_USO desde 09:40, 10 min; u2 BONO_PLUS (15-nov a 14-dic-2026); u2 ya pagó 5,50 € de tarifa hoy; plus_descuento_pct=50; tope_diario_cent=600; recargo_libre_cent=100
  Cuando u2 hace POST /api/prestamos/{id}/devolver {zonaId: Z-03}
  Entonces responde 200 y importeCent=50 (primero el bono: 200 pasa a 100; después el tope: faltan 50); recargoCent=100
  Origen: B-88

## [US-46] Cobrar un recargo por superar las 4 horas
Épica: E3 | Cubre: E3-R4 | Estimación: S | Depende de: cr1-devolucion-libre | Change: cr1-recargo-libre | Capacidad: tarifas | Estado-CR: MODIFICADA
Decisiones: D-053, D-065
Como USUARIO quiero conocer el recargo por exceso cuando coincide con la devolución libre o con la devolución en estación.

Escenario: [US-46] CA6 [E3-R4] u1 excedido devuelve P-017 en Z-01 y paga recargo 600
  Dado P-017 EN_USO desde 09:10; reloj 13:30 (4 h 20 min); u1 sin bono; sin otros cargos hoy; exceso_min=240; tope_diario_cent=600; recargo_cent=500; recargo_libre_cent=100
  Cuando u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
  Entonces responde 200 y excedido=true; importeCent=600; recargoCent=600; totalCent=1200
  Origen: B-61

Escenario: [US-46] CA7 [E3-R4] u1 excedido devuelve B-001 en ST-05 y paga recargo 500
  Dado B-001 EN_USO desde 09:10; reloj 13:30 (4 h 20 min); u1 sin bono; exceso_min=240; tope_diario_cent=600; recargo_cent=500
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05}
  Entonces responde 200 y excedido=true; importeCent=600; recargoCent=500; totalCent=1100
  Origen: B-62

Escenario: [US-46] CA8 [E3-R4] u1 excedido devuelve P-017 en ST-06 sin recargo libre
  Dado P-017 EN_USO desde 09:10; reloj 13:30 (4 h 20 min); u1 sin bono; exceso_min=240; recargo_cent=500
  Cuando u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-06}
  Entonces responde 200 y excedido=true; recargoCent=500 (devolución en estación: sin recargo libre)
  Origen: B-63

## Trasladados
- B-99 (CR1-C4, POST /api/vehiculos/P-017/incidencias): endpoint de E4, trasladado a E4 (D-014).
- B-100 (CR1-C4, PATCH /api/incidencias/{id}): endpoint de E4, trasladado a E4 (D-014).
- B-105 (CR1-C4, GET /api/usuarios/u1/viajes.csv): endpoint de E5, trasladado a E5 (D-014).

## Pendiente
- Web: impacto-CR1.json marca como afectados los tests de e1-web (E1-R2, E1-R3, E1-R5), pero la tabla aprobada no trae ningún caso de pantalla, así que no hay historias web en este CR (D-063: solo API). No se ha rellenado.
- D-067 (AVERIADO sin estación solo aparece con estado=AVERIADO explícito) no tiene fila en la tabla; no se ha creado escenario.
- Los dos changes superan las 3 historias por change por mandato expreso del encargo (máximo 2 changes); el primero mezcla capacidades estaciones y prestamos.
- Las historias nuevas empiezan en US-119 (US-100 a US-118 ya son de CR2).

## Cobertura
| fila de requisitos | historia, escenario |
|---|---|
| CR1-C1 / B-01 | US-119 CA1 |
| CR1-C1 / B-02 | US-119 CA2 |
| CR1-C1 / B-03 | US-119 CA3 |
| CR1-C1 / B-04 | US-120 CA1 |
| CR1-C1 / B-05 | US-120 CA2 |
| CR1-C1 / B-06 | US-120 CA3 |
| CR1-C1 / B-07 | US-120 CA4 |
| CR1-C1 / B-64 | US-119 CA4 |
| CR1-C1 / B-65 | US-119 CA5 |
| CR1-C1 / B-66 | US-121 CA1 |
| CR1-C1 / B-67 | US-121 CA2 |
| CR1-C1 / B-89 | US-121 CA3 |
| CR1-C1 / B-90 | US-121 CA4 |
| CR1-C1 / B-91 | US-121 CA5 |
| CR1-C1 / B-92 | US-121 CA6 |
| CR1-C1 / B-93 | US-121 CA7 |
| CR1-C2 / B-08 | US-122 CA1 |
| CR1-C2 / B-09 | US-123 CA1 |
| CR1-C2 / B-10 | US-123 CA2 |
| CR1-C2 / B-11 | US-124 CA1 |
| CR1-C2 / B-12 | US-123 CA3 |
| CR1-C2 / B-13 | US-123 CA4 |
| CR1-C2 / B-68 | US-125 CA3 |
| CR1-C2 / B-69 | US-125 CA4 |
| CR1-C2 / B-70 | US-125 CA5 |
| CR1-C2 / B-94 | US-124 CA2 |
| CR1-C2 / B-95 | US-124 CA3 |
| CR1-C2 / B-96 | US-123 CA5 |
| CR1-C3 / B-14 | US-125 CA1 |
| CR1-C3 / B-97 | US-125 CA2 |
| CR1-C4 / B-16 | US-122 CA2 |
| CR1-C4 / B-17 | US-128 CA1 |
| CR1-C4 / B-18 | US-128 CA2 |
| CR1-C4 / B-99 | trasladado a E4 (D-014) |
| CR1-C4 / B-100 | trasladado a E4 (D-014) |
| CR1-C4 / B-101 | US-129 CA2 |
| CR1-C4 / B-102 | US-135 CA4 |
| CR1-C4 / B-105 | trasladado a E5 (D-014) |
| CR1-C4 / B-106 | US-133 CA5 |
| CR1-C5 / B-20 | US-135 CA1 |
| CR1-C5 / B-21 | US-135 CA2 |
| CR1-C5 / B-22 | US-136 CA1 |
| CR1-C5 / B-23 | US-136 CA2 |
| CR1-C5 / B-24 | US-136 CA3 |
| CR1-C5 / B-25 | US-136 CA4 |
| CR1-C5 / B-72 | US-136 CA5 |
| CR1-C5 / B-73 | US-135 CA5 |
| CR1-C5 / B-74 | US-135 CA6 |
| CR1-C5 / B-104 | US-135 CA3 |
| CR1-C6 / B-26 | US-126 CA1 |
| CR1-C6 / B-27 | US-126 CA2 |
| CR1-C6 / B-28 | US-126 CA3 |
| CR1-C6 / B-29 | US-126 CA4 |
| CR1-C6 / B-75 | US-127 CA1 |
| CR1-C6 / B-76 | US-127 CA2 |
| CR1-C6 / B-77 | US-126 CA5 |
| CR1-C6 / B-108 | US-127 CA3 |
| CR1-C6 / B-109 | US-127 CA4 |
| CR1-C6 / B-110 | US-127 CA5 |
| CR1-C7 / B-30 | US-129 CA1 |
| CR1-C7 / B-31 | US-128 CA3 |
| CR1-C7 / B-32 | US-130 CA1 |
| CR1-C7 / B-33 | US-130 CA2 |
| CR1-C7 / B-34 | US-131 CA1 |
| CR1-C7 / B-35 | US-131 CA2 |
| CR1-C7 / B-78 | US-132 CA1 |
| CR1-C7 / B-79 | US-132 CA2 |
| CR1-C7 / B-80 | US-132 CA3 |
| CR1-C7 / B-81 | US-132 CA4 |
| CR1-C7 / B-103 | US-132 CA5 |
| CR1-C7 / B-111 | US-130 CA3 |
| CR1-C7 / B-112 | US-132 CA6 |
| CR1-C7 / B-113 | US-132 CA7 |
| CR1-C7 / B-114 | US-131 CA3 |
| CR1-C7 / B-115 | US-129 CA3 |
| CR1-C7 / B-116 | US-129 CA4 |
| CR1-C7 / B-117 | US-130 CA4 |
| CR1-C7 / B-118 | US-130 CA5 |
| CR1-C7 / B-119 | US-130 CA6 |
| CR1-C8 / B-36 | US-133 CA1 |
| CR1-C8 / B-37 | US-133 CA2 |
| CR1-C8 / B-38 | US-133 CA3 |
| CR1-C8 / B-82 | US-134 CA1 |
| CR1-C8 / B-83 | US-134 CA2 |
| CR1-C8 / B-84 | US-134 CA3 |
| CR1-C8 / B-85 | US-134 CA4 |
| CR1-C8 / B-86 | US-133 CA4 |
| CR1-C8 / B-120 | US-134 CA5 |
| CR1-C8 / B-121 | US-134 CA6 |
| E1-R2 / B-39 | US-2 CA8 |
| E1-R2 / B-40 | US-2 CA9 |
| E1-R2 / B-41 | US-2 CA10 |
| E1-R3 / B-42 | US-3 CA6 |
| E1-R3 / B-43 | US-3 CA7 |
| E1-R5 / B-44 | US-6 CA9 |
| E1-R5 / B-45 | US-5 CA8 |
| E1-R5 / B-46 | US-5 CA9 |
| E1-R5 / B-47 | US-6 CA10 |
| E1-R5 / B-87 | US-8 CA8 |
| E2-R10 / B-55 | US-35 CA11 |
| E2-R10 / B-56 | US-35 CA12 |
| E2-R10 / B-57 | US-35 CA13 |
| E2-R10 / B-58 | US-35 CA14 |
| E2-R2 / B-48 | US-23 CA9 |
| E2-R2 / B-49 | US-23 CA10 |
| E2-R2 / B-50 | US-23 CA11 |
| E2-R8 / B-51 | US-34 CA8 |
| E2-R8 / B-52 | US-34 CA9 |
| E2-R9 / B-53 | US-35 CA9 |
| E2-R9 / B-54 | US-35 CA10 |
| E3-R3 / B-59 | US-44 CA6 |
| E3-R3 / B-60 | US-44 CA7 |
| E3-R3 / B-88 | US-45 CA8 |
| E3-R4 / B-61 | US-46 CA6 |
| E3-R4 / B-62 | US-46 CA7 |
| E3-R4 / B-63 | US-46 CA8 |
