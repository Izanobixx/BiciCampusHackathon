## ADDED Requirements

### Requirement: [E4-R5] Una incidencia no cambia el préstamo ni el estado de un vehículo EN_USO
El sistema MUST admitir (201) una incidencia, GRAVE o LEVE, sobre un vehículo EN_USO, sea del titular o de otro usuario, sin cambiar su estado EN_USO ni el préstamo EN_CURSO (D-040). Una GRAVE del titular sobre otro vehículo MUST dejar AVERIADO a ese otro vehículo sin afectar al préstamo ni a su vehículo EN_USO (D-047).

#### Scenario: [US-70] CA1 [E4-R5] GRAVE del titular sobre B-006 EN_USO no cambia el estado
- **WHEN** u1 desbloqueó B-006 a las 09:00 (EN_USO, préstamo EN_CURSO) y u1 hace POST /api/vehiculos/B-006/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"} a las 09:05
- **THEN** responde 201 y B-006 sigue EN_USO; el préstamo sigue EN_CURSO

#### Scenario: [US-70] CA3 [E4-R5] GRAVE de u2 sobre P-002 EN_USO no cambia el estado
- **WHEN** P-002 está EN_USO por u1 (préstamo EN_CURSO) y u2 hace POST /api/vehiculos/P-002/incidencias {tipo: PINCHAZO, descripcion: "Rueda trasera pinchada"} (reporta otro usuario)
- **THEN** responde 201 y P-002 sigue EN_USO; el préstamo de u1 sigue EN_CURSO

#### Scenario: [US-70] CA5 [E4-R5] LEVE de u2 sobre P-002 EN_USO no cambia el estado
- **WHEN** P-002 está EN_USO por u1 (préstamo EN_CURSO) y u2 hace POST /api/vehiculos/P-002/incidencias {tipo: LUCES, descripcion: "Luz trasera apagada"} (LEVE de otro usuario sobre un EN_USO)
- **THEN** responde 201 y P-002 sigue EN_USO; el préstamo de u1 sigue EN_CURSO

#### Scenario: [US-70] CA8 [E4-R5] GRAVE del titular sobre B-008 no afecta a su préstamo de P-002
- **WHEN** u1 tiene un préstamo EN_CURSO de P-002 (EN_USO) desde las 09:00, B-008 está DISPONIBLE y u1 hace POST /api/vehiculos/B-008/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"} a las 09:05 (GRAVE del titular sobre otro vehículo)
- **THEN** responde 201 y B-008 pasa a AVERIADO; P-002 sigue EN_USO; el préstamo sigue EN_CURSO

### Requirement: [E4-R5] Al devolver, el vehículo queda AVERIADO si hay una GRAVE sin resolver
El sistema MUST, al devolver un préstamo válido, dejar el vehículo AVERIADO en la estación de destino si tiene alguna incidencia GRAVE sin resolver (ABIERTA o EN_REPARACION), sea de quien sea, y DISPONIBLE si no le queda ninguna. Las GRAVE RESUELTA no cuentan. La respuesta 200 MUST llevar `vehiculo.estado` ya actualizado y el préstamo MUST quedar FINALIZADO en ambos casos (D-040).

#### Scenario: [US-70] CA2 [E4-R5] devolver B-006 con GRAVE abierta lo deja AVERIADO en ST-05
- **WHEN** B-006 está EN_USO con una GRAVE FRENOS de u1 abierta, el préstamo es desde las 09:00 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} a las 09:12 (a los 12 min)
- **THEN** responde 200 y B-006 pasa a AVERIADO en ST-05; el préstamo queda FINALIZADO

#### Scenario: [US-70] CA4 [E4-R5] devolver P-002 con GRAVE de u2 abierta lo deja AVERIADO en ST-01
- **WHEN** P-002 está EN_USO por u1 desde las 09:00, hay una GRAVE PINCHAZO de u2 abierta y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10
- **THEN** responde 200 y P-002 pasa a AVERIADO en ST-01

#### Scenario: [US-70] CA6 [E4-R5] devolver P-002 con la GRAVE resuelta lo deja DISPONIBLE
- **WHEN** P-002 está EN_USO por u1 desde las 09:00, u1 reportó PINCHAZO (GRAVE) a las 09:03 y u4 la pasó a EN_REPARACION y a RESUELTA a las 09:05 (sin otras GRAVE) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10
- **THEN** responde 200 y P-002 pasa a DISPONIBLE en ST-01; el préstamo queda FINALIZADO

#### Scenario: [US-70] CA7 [E4-R5] devolver P-002 con otra GRAVE abierta lo deja AVERIADO
- **WHEN** P-002 está EN_USO por u1 desde las 09:00, u1 reportó PINCHAZO a las 09:03 y u4 la dejó RESUELTA, hay una GRAVE FRENOS de u2 ABIERTA desde las 09:04 y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10
- **THEN** responde 200 y P-002 pasa a AVERIADO en ST-01; el préstamo queda FINALIZADO

### Requirement: [E4-R5] Casos límite de una GRAVE: reserva anulada y vehículo ya AVERIADO
El sistema MUST dejar la reserva anulada por una GRAVE (`ANULADA`) fuera del proceso de mantenimiento: `POST /api/mantenimiento/ejecutar` no la cambia ni la pasa a CADUCADA y el vehículo sigue AVERIADO (D-047). Una GRAVE sobre un vehículo ya AVERIADO MUST admitirse (201), dejar el vehículo AVERIADO y la incidencia nueva ABIERTA (D-040).

#### Scenario: [US-72] CA1 [E4-R5] el mantenimiento no toca la reserva anulada por una GRAVE
- **WHEN** B-007 estaba RESERVADO por u1 (reserva ACTIVA, 09:10) y pasó a AVERIADO por una GRAVE de u2 con la reserva anulada, el reloj marca 09:25 (pasados 10 min de la reserva; reserva_min=10) y se hace POST /api/mantenimiento/ejecutar
- **THEN** responde 200 y B-007 sigue AVERIADO; la reserva anulada no se toca ni pasa a CADUCADA

#### Scenario: [US-72] CA2 [E4-R5] GRAVE sobre B-060 ya AVERIADO deja la incidencia de u1 ABIERTA
- **WHEN** B-060 está AVERIADO en ST-08 con la GRAVE FRENOS de u2 ABIERTA (semilla), u1 no tiene incidencias y u1 hace POST /api/vehiculos/B-060/incidencias {tipo: FRENOS, descripcion: "Freno delantero flojo"} (GRAVE sobre un vehículo ya AVERIADO)
- **THEN** responde 201 y B-060 sigue AVERIADO; la incidencia de u1 queda ABIERTA

### Requirement: [E4-R6] Una LEVE abierta no impide que el vehículo quede DISPONIBLE al devolver
El sistema MUST dejar DISPONIBLE al devolver un vehículo cuyas únicas incidencias sin resolver son LEVE, en la estación de destino. Solo las GRAVE sin resolver lo dejan AVERIADO.

#### Scenario: [US-72] CA3 [E4-R6] devolver B-006 con LEVE abierta lo deja DISPONIBLE en ST-05
- **WHEN** u1 tiene un préstamo EN_CURSO de B-006 con una LEVE LUCES abierta y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} a los 12 min
- **THEN** responde 200 y B-006 pasa a DISPONIBLE en ST-05

### Requirement: [E4-R7] El viaje con una GRAVE del titular no se cobra
El sistema MUST devolver `importeCent = 0` y `recargoCent = 0` (`totalCent = 0`, sin bono) al devolver un préstamo cuyo titular reportó una GRAVE sobre el vehículo de ese préstamo mientras estaba EN_CURSO (`creadaEn` igual o posterior a `inicio`), aunque ya esté RESUELTA (D-047), y MUST guardar esos ceros. El préstamo MUST seguir `excedido` y contar para el bloqueo de E3-R5 (D-041).

#### Scenario: [US-71] CA1 [E4-R7] B-006 con GRAVE del titular a los 12 min se devuelve sin cobro
- **WHEN** u1 tiene B-006 EN_USO desde las 09:00, reporta FRENOS (GRAVE) a las 09:05 y hace POST /api/prestamos/{id}/devolver {estacionId: ST-05} a las 09:12 (a los 12 min)
- **THEN** responde 200 con importeCent=0 y recargoCent=0; B-006 pasa a AVERIADO en ST-05

#### Scenario: [US-71] CA2 [E4-R7] P-002 con GRAVE del titular a los 10 min se devuelve sin cobro
- **WHEN** u1 sin bono tiene P-002 EN_USO desde las 09:00, reporta PINCHAZO (GRAVE) a las 09:05 y hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10 (10 min; sin la incidencia serían 200 cent)
- **THEN** responde 200 con importeCent=0 y recargoCent=0

#### Scenario: [US-71] CA5 [E4-R7] un viaje excedido con GRAVE del titular sigue marcado excedido
- **WHEN** u1 sin bono tiene P-001 EN_USO desde las 07:10 (250 min al devolver), reporta FRENOS (GRAVE) a las 09:00 (exceso_min=240) y hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 11:20
- **THEN** responde 200 con importeCent=0, recargoCent=0 y excedido=true

#### Scenario: [US-71] CA6 [E4-R7] un segundo exceso en 30 días bloquea a u1 aunque no se cobre
- **WHEN** u1 sin bono tiene un préstamo excedido FINALIZADO el 20-nov-2026 12:00 y P-001 EN_USO desde las 07:10, reporta FRENOS (GRAVE) a las 09:00 (exceso_min=240; excesos_bloqueo=2; ventana_excesos_dias=30; bloqueo_dias=7) y hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 11:20 (250 min)
- **THEN** responde 200 con importeCent=0, recargoCent=0 y excedido=true; u1 pasa a bloqueada (2 excedidos en 30 días): POST /api/vehiculos/B-001/reservar de u1 responde 409 con code `USUARIO_BLOQUEADO`

#### Scenario: [US-71] CA7 [E4-R7] la GRAVE resuelta antes de devolver no restituye el cobro
- **WHEN** u1 sin bono tiene P-002 EN_USO desde las 09:00, reportó PINCHAZO (GRAVE) a las 09:03 y u4 la pasó a EN_REPARACION y a RESUELTA a las 09:05 (sin otras GRAVE) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10 (10 min; sin la incidencia serían 200 cent)
- **THEN** responde 200 con importeCent=0 y recargoCent=0; P-002 pasa a DISPONIBLE en ST-01

### Requirement: [E4-R7] Solo la GRAVE del titular sobre su vehículo en curso anula el cobro
El sistema MUST cobrar el viaje con normalidad si no existe una GRAVE del titular sobre el vehículo de su préstamo creada durante el préstamo: una LEVE del titular, una GRAVE de otro usuario y una GRAVE del titular sobre otro vehículo no anulan el cobro (D-047). Una GRAVE reportada después de devolver MUST NOT cambiar el `importeCent` del préstamo FINALIZADO.

#### Scenario: [US-71] CA3 [E4-R7] una LEVE del titular no impide el cobro
- **WHEN** u1 sin bono tiene P-002 EN_USO desde las 09:00, reporta LUCES (LEVE) a las 09:05 y hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10 (10 min)
- **THEN** responde 200 con importeCent=200 y recargoCent=0

#### Scenario: [US-71] CA4 [E4-R7] una GRAVE de otro usuario no impide el cobro
- **WHEN** u1 sin bono tiene P-002 EN_USO desde las 09:00, u2 (no titular) reporta PINCHAZO (GRAVE) y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10 (10 min)
- **THEN** responde 200 con importeCent=200 y recargoCent=0; P-002 pasa a AVERIADO en ST-01

#### Scenario: [US-71] CA8 [E4-R7] una GRAVE del titular sobre otro vehículo no anula el cobro
- **WHEN** u1 sin bono tiene P-002 EN_USO desde las 09:00, reporta FRENOS (GRAVE) sobre B-008 DISPONIBLE a las 09:05 y hace POST /api/prestamos/{id}/devolver {estacionId: ST-01} a las 09:10 (10 min)
- **THEN** responde 200 con importeCent=200 y recargoCent=0; B-008 pasa a AVERIADO

#### Scenario: [US-72] CA4 [E4-R7] una GRAVE tras devolver no cambia el importe del préstamo finalizado
- **WHEN** u1 sin bono devolvió P-002 a las 09:10 en ST-01 (préstamo FINALIZADO, importeCent=200) y u1 hace POST /api/vehiculos/P-002/incidencias {tipo: PINCHAZO, descripcion: "Rueda trasera pinchada"} a las 09:11 (ya sin préstamo EN_CURSO)
- **THEN** responde 201 y P-002 pasa a AVERIADO; el importeCent=200 del préstamo FINALIZADO no cambia

### Requirement: [E4-PANEL] El panel cuenta las incidencias abiertas por gravedad tras los reportes
El sistema MUST reflejar en `GET /api/panel` las incidencias reportadas y resueltas: `incidenciasAbiertas` cuenta las ABIERTA y EN_REPARACION por gravedad (`total`, `grave`, `leve`) y la RESUELTA no cuenta; `disponibilidad` excluye del denominador los vehículos AVERIADO (D-045, D-036).

#### Scenario: [US-72] CA5 [E4-PANEL] el panel cuenta 2 GRAVE y 78 de 78 disponibles tras PINCHAZO de u1
- **WHEN** u1 reportó PINCHAZO en B-003 (AVERIADO), B-060 está AVERIADO (80 vehículos totales) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=100,0 % (78 de 78); incidenciasAbiertas=2 (GRAVE=2; LEVE=0)

#### Scenario: [US-72] CA6 [E4-PANEL] el panel cuenta 1 GRAVE y 1 LEVE tras LUCES de u1
- **WHEN** u1 reportó LUCES en B-004 (LEVE, ABIERTA) y u5 hace GET /api/panel
- **THEN** responde 200 con incidenciasAbiertas=2 (GRAVE=1; LEVE=1); disponibilidad=100,0 % (79 de 79)

#### Scenario: [US-72] CA7 [E4-PANEL] una incidencia EN_REPARACION sigue contando como abierta
- **WHEN** la incidencia de B-060 está EN_REPARACION y u5 hace GET /api/panel
- **THEN** responde 200 con incidenciasAbiertas=1 (GRAVE=1; LEVE=0)

#### Scenario: [US-72] CA8 [E4-PANEL] una incidencia RESUELTA deja 0 abiertas y 80 de 80 disponibles
- **WHEN** la incidencia de B-060 está RESUELTA, B-060 está DISPONIBLE en ST-08 y u5 hace GET /api/panel
- **THEN** responde 200 con incidenciasAbiertas=0 (GRAVE=0; LEVE=0); disponibilidad=100,0 % (80 de 80)

### Requirement: [E4-R9] Un cambio de estado válido actualiza la incidencia
El sistema MUST aplicar en `PATCH /api/incidencias/:id` del OPERARIO la transición válida ABIERTA a EN_REPARACION y EN_REPARACION a RESUELTA, y responder 200 con `{ incidencia }` ya actualizada. Pasar a EN_REPARACION MUST NOT cambiar el estado del vehículo (D-042, D-066).

#### Scenario: [US-77] CA1 [E4-R9] u4 pasa la incidencia de B-060 a EN_REPARACION
- **WHEN** la incidencia de B-060 está ABIERTA y u4 cambia el estado de la incidencia de B-060 a EN_REPARACION
- **THEN** responde 200 y la incidencia de B-060 pasa a EN_REPARACION; B-060 sigue AVERIADO

#### Scenario: [US-77] CA2 [E4-R9] u4 pasa la incidencia de B-060 a RESUELTA
- **WHEN** la incidencia de B-060 está EN_REPARACION y u4 cambia el estado de la incidencia de B-060 a RESUELTA
- **THEN** responde 200 y la incidencia de B-060 pasa a RESUELTA

### Requirement: [E4-R11] Resolver la última GRAVE devuelve el vehículo AVERIADO a DISPONIBLE
El sistema MUST, al pasar una incidencia a RESUELTA, dejar DISPONIBLE en su misma estación al vehículo AVERIADO sin ninguna GRAVE ABIERTA o EN_REPARACION, y MUST mantenerlo AVERIADO si le queda alguna. Una LEVE sin resolver no bloquea la vuelta a DISPONIBLE. Pasar a EN_REPARACION no libera el vehículo y un vehículo no AVERIADO conserva su estado.

#### Scenario: [US-77] CA3 [E4-R11] resolver la única GRAVE deja B-060 DISPONIBLE en ST-08
- **WHEN** B-060 está AVERIADO en ST-08 (semilla) con su única incidencia GRAVE EN_REPARACION y u4 cambia el estado de la incidencia de B-060 a RESUELTA
- **THEN** responde 200 y B-060 pasa a DISPONIBLE en ST-08

#### Scenario: [US-77] CA4 [E4-R11] pasar a EN_REPARACION no libera el vehículo
- **WHEN** la incidencia de B-060 está ABIERTA (semilla) y u4 cambia el estado de la incidencia de B-060 a EN_REPARACION
- **THEN** responde 200 y B-060 sigue AVERIADO

#### Scenario: [US-77] CA5 [E4-R11] con dos GRAVE, resolver FRENOS deja B-003 AVERIADO
- **WHEN** B-003 está AVERIADO con dos GRAVE EN_REPARACION (FRENOS de u1, PINCHAZO de u2) y u4 cambia el estado de la incidencia FRENOS de B-003 a RESUELTA
- **THEN** responde 200 y B-003 sigue AVERIADO (queda la PINCHAZO GRAVE sin resolver)

#### Scenario: [US-77] CA6 [E4-R11] resolver la última GRAVE deja B-003 DISPONIBLE en ST-01
- **WHEN** B-003 (de ST-01) está AVERIADO, la FRENOS ya está RESUELTA, la PINCHAZO GRAVE está EN_REPARACION y u4 cambia el estado de la incidencia PINCHAZO de B-003 a RESUELTA
- **THEN** responde 200 y B-003 pasa a DISPONIBLE en ST-01

#### Scenario: [US-77] CA7 [E4-R11] una LEVE abierta no bloquea la vuelta a DISPONIBLE
- **WHEN** B-003 está AVERIADO con una GRAVE PINCHAZO EN_REPARACION y una LEVE LUCES ABIERTA y u4 cambia el estado de la incidencia PINCHAZO de B-003 a RESUELTA
- **THEN** responde 200 y B-003 pasa a DISPONIBLE en ST-01 (la LEVE no bloquea)

#### Scenario: [US-77] CA8 [E4-R11] resolver la LEVE no libera B-003 con una GRAVE abierta
- **WHEN** B-003 está AVERIADO con una GRAVE PINCHAZO ABIERTA y una LEVE LUCES EN_REPARACION y u4 cambia el estado de la incidencia LUCES de B-003 a RESUELTA
- **THEN** responde 200 y B-003 sigue AVERIADO

#### Scenario: [US-78] CA1 [E4-R11] resolver una LEVE en B-004 DISPONIBLE no cambia el estado
- **WHEN** B-004 está DISPONIBLE con una LEVE LUCES EN_REPARACION y u4 cambia el estado de la incidencia LUCES de B-004 a RESUELTA
- **THEN** responde 200 y B-004 sigue DISPONIBLE

### Requirement: [E4-R11] Resolver una incidencia de BATERIA recarga el patinete a bateriaCompletaPct
El sistema MUST dejar la batería del patinete en `bateriaCompletaPct` (100) al pasar a RESUELTA una incidencia de tipo `BATERIA`, aunque el patinete esté EN_USO o AVERIADO con GRAVE sin resolver, sin cambiar por ello su estado (D-044). La batería MUST NOT cambiar al pasar a EN_REPARACION ni al resolver una incidencia de otro tipo. Tras recargarlo, un patinete DISPONIBLE que estaba por debajo de `bateriaMinimaPct` MUST poder reservarse.

#### Scenario: [US-78] CA2 [E4-R11] resolver BATERIA deja P-018 con batería 100
- **WHEN** P-018 está DISPONIBLE en ST-07 con batería 19, hay una incidencia BATERIA de u1 EN_REPARACION y u4 cambia el estado de la incidencia BATERIA de P-018 a RESUELTA
- **THEN** responde 200 y P-018 tiene batería=100; P-018 sigue DISPONIBLE

#### Scenario: [US-78] CA3 [E4-R11] pasar BATERIA a EN_REPARACION no cambia la batería
- **WHEN** P-018 tiene batería 19, hay una incidencia BATERIA de u1 ABIERTA y u4 cambia el estado de la incidencia BATERIA de P-018 a EN_REPARACION
- **THEN** responde 200 y P-018 tiene batería=19

#### Scenario: [US-78] CA4 [E4-R11] u1 reserva P-018 tras resolver la BATERIA
- **WHEN** P-018 tiene batería 100 tras resolver la BATERIA (antes 19), u1 no tiene reserva (bateria_min=20) y u1 hace POST /api/vehiculos/P-018/reservar
- **THEN** responde 201 y P-018 pasa a RESERVADO

#### Scenario: [US-78] CA5 [E4-R11] resolver BATERIA con P-002 EN_USO sube la batería a 100
- **WHEN** P-002 está EN_USO por u1 (préstamo EN_CURSO), hay una incidencia BATERIA de u2 EN_REPARACION y u4 cambia el estado de la incidencia BATERIA de P-002 a RESUELTA
- **THEN** responde 200 y P-002 tiene batería=100; P-002 sigue EN_USO; el préstamo sigue EN_CURSO

#### Scenario: [US-78] CA6 [E4-R11] resolver BATERIA con una GRAVE abierta sube la batería y deja AVERIADO
- **WHEN** P-018 está AVERIADO en ST-07 con batería 19, con una GRAVE FRENOS de u2 ABIERTA y una BATERIA de u1 EN_REPARACION y u4 cambia el estado de la incidencia BATERIA de P-018 a RESUELTA
- **THEN** responde 200 y P-018 tiene batería=100; P-018 sigue AVERIADO

#### Scenario: [US-78] CA7 [E4-R11] resolver LUCES no recarga la batería de P-018
- **WHEN** P-018 está DISPONIBLE en ST-07 con batería 19, hay una incidencia LUCES de u1 EN_REPARACION y u4 cambia el estado de la incidencia LUCES de P-018 a RESUELTA
- **THEN** responde 200 y P-018 tiene batería=19; P-018 sigue DISPONIBLE
