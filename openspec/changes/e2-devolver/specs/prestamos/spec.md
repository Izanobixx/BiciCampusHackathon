## ADDED Requirements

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
