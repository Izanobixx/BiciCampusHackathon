## ADDED Requirements

### Requirement: [CR1-C1] Consultar las zonas de devolución
El sistema MUST exponer `GET /api/zonas` a cualquier rol (u1 a u5), que responde 200 con `{ total, zonas }` ordenadas por id y cada zona con `id`, `nombre` y `tipo` (`LIBRE` o `PROHIBIDA`) (D-052). La semilla CR1 MUST incluir Z-01 "Explanada del Ágora" `LIBRE`, Z-02 "Paseo peatonal del Rectorado" `PROHIBIDA` y Z-03 "Aparcamiento ETSID" `LIBRE`.

#### Scenario: [US-119] CA1 [CR1-C1] u5 ve Z-01 Explanada del Ágora de tipo LIBRE
- **WHEN** la semilla CR1 está cargada y u5 hace GET /api/zonas
- **THEN** responde 200 y Z-01 nombre=Explanada del Ágora; Z-01 tipo=LIBRE

#### Scenario: [US-119] CA2 [CR1-C1] u5 ve Z-02 Paseo peatonal del Rectorado de tipo PROHIBIDA
- **WHEN** la semilla CR1 está cargada y u5 hace GET /api/zonas
- **THEN** responde 200 y Z-02 nombre=Paseo peatonal del Rectorado; Z-02 tipo=PROHIBIDA

#### Scenario: [US-119] CA3 [CR1-C1] u5 ve Z-03 Aparcamiento ETSID de tipo LIBRE
- **WHEN** la semilla CR1 está cargada y u5 hace GET /api/zonas
- **THEN** responde 200 y Z-03 nombre=Aparcamiento ETSID; Z-03 tipo=LIBRE

#### Scenario: [US-119] CA4 [CR1-C1] u1 con rol USUARIO ve la lista Z-01, Z-02 y Z-03
- **WHEN** u1 tiene rol USUARIO, la semilla CR1 está cargada y u1 hace GET /api/zonas
- **THEN** responde 200 con lista con Z-01, Z-02 y Z-03

#### Scenario: [US-119] CA5 [CR1-C1] u4 con rol OPERARIO ve la lista Z-01, Z-02 y Z-03
- **WHEN** u4 tiene rol OPERARIO, la semilla CR1 está cargada y u4 hace GET /api/zonas
- **THEN** responde 200 con lista con Z-01, Z-02 y Z-03

### Requirement: [CR1-C1] Crear zonas solo siendo GESTOR
El sistema MUST permitir `POST /api/zonas` con `{ nombre, tipo }` solo al GESTOR (u5) y responder 201 con `{ zona: { id, nombre, tipo } }`. El id lo genera el servidor, con formato `Z-nn` y el siguiente libre (la primera zona nueva es `Z-04`) (D-052, D-055). Un usuario con otro rol MUST recibir 409 `ROL_NO_AUTORIZADO` y no se crea ninguna zona.

#### Scenario: [US-120] CA1 [CR1-C1] u5 crea Plaza Norte PROHIBIDA y se genera Z-04
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: PROHIBIDA}
- **THEN** responde 201 y zona nueva Z-04 con tipo=PROHIBIDA

#### Scenario: [US-120] CA2 [CR1-C1] u5 crea Plaza Sur LIBRE y se genera Z-04
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Sur, tipo: LIBRE}
- **THEN** responde 201 y zona nueva Z-04 con tipo=LIBRE

#### Scenario: [US-120] CA3 [CR1-C1] u1 con rol USUARIO no puede crear Plaza Norte
- **WHEN** u1 tiene rol USUARIO y hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona

#### Scenario: [US-120] CA4 [CR1-C1] u4 con rol OPERARIO no puede crear Plaza Norte
- **WHEN** u4 tiene rol OPERARIO y hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona

### Requirement: [CR1-C1] Validar el alta de zonas
El sistema MUST comprobar en `POST /api/zonas` primero el rol (409 `ROL_NO_AUTORIZADO`) y después la entrada (D-055). Un `tipo` distinto de `LIBRE` o `PROHIBIDA` (sensible a mayúsculas), un `nombre` vacío (también solo espacios) y un `nombre` o `tipo` ausentes MUST dar 422 `PARAMETRO_INVALIDO` sin crear ninguna zona. Un `nombre` repetido MUST admitirse (201) y recibir el siguiente id libre (D-052, D-055).

#### Scenario: [US-121] CA1 [CR1-C1] u5 usa tipo CERRADA y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: CERRADA}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA2 [CR1-C1] u5 usa nombre vacío y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: , tipo: LIBRE}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA3 [CR1-C1] u5 repite el nombre Plaza Norte y se crea Z-05
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02, Z-03 y Z-04 (Plaza Norte, LIBRE) y u5 hace POST /api/zonas {nombre: Plaza Norte, tipo: LIBRE}
- **THEN** responde 201 y zona nueva Z-05 con nombre=Plaza Norte (nombre repetido admitido)

#### Scenario: [US-121] CA4 [CR1-C1] u5 omite el nombre y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {tipo: LIBRE}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA5 [CR1-C1] u5 omite el tipo y da PARAMETRO_INVALIDO
- **WHEN** u5 tiene rol GESTOR, existen Z-01, Z-02 y Z-03 y u5 hace POST /api/zonas {nombre: Plaza Norte}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y no se crea ninguna zona

#### Scenario: [US-121] CA6 [CR1-C1] u1 con tipo CERRADA recibe ROL_NO_AUTORIZADO antes que la validación
- **WHEN** u1 tiene rol USUARIO, existen Z-01, Z-02 y Z-03 y u1 hace POST /api/zonas {nombre: Plaza Norte, tipo: CERRADA}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona (el rol se comprueba antes que la validación)

#### Scenario: [US-121] CA7 [CR1-C1] u4 con cuerpo vacío recibe ROL_NO_AUTORIZADO antes que la validación
- **WHEN** u4 tiene rol OPERARIO, existen Z-01, Z-02 y Z-03 y u4 hace POST /api/zonas {}
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y no se crea ninguna zona (el rol se comprueba antes que la validación)

### Requirement: [CR1-C4] Un vehículo FUERA_DE_ESTACION no es reservable y conserva bateriaBaja
El sistema MUST tratar el estado `FUERA_DE_ESTACION` como un vehículo sin estación (`estacionId = null`) con `zonaId` informado (D-051). Un vehículo FUERA_DE_ESTACION MUST tener `reservable=false` con cualquier batería y `bateriaBaja` MUST seguir la regla de E1-R6 (true en un patinete con batería menor que `bateriaMinimaPct`, D-013). No existe recarga automática: sigue FUERA_DE_ESTACION hasta que el OPERARIO lo recoge (D-064).

#### Scenario: [US-133] CA5 [CR1-C4] u1 ve P-017 FUERA_DE_ESTACION no reservable y con batería baja
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 con batería 17 (bateria_min=20) y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION
- **THEN** responde 200 y lista con P-017; P-017 reservable=false; P-017 bateriaBaja=true (no hay recarga: sigue FUERA_DE_ESTACION hasta que el OPERARIO lo recoja)

### Requirement: [CR1-C8] El catálogo lista los FUERA_DE_ESTACION con su zonaId
El sistema MUST listar en `GET /api/vehiculos` también los vehículos FUERA_DE_ESTACION, con `estado`, `zonaId` y `estacionId=null`, tanto sin filtros como con `estado=FUERA_DE_ESTACION` (D-051). Los vehículos EN_USO MUST NOT aparecer. Un AVERIADO sin estación (`estacionId` null, con `zonaId`) MUST aparecer solo con `estado=AVERIADO` explícito y no sin filtro (D-067; sin escenario). Los filtros `tipo` y `estado` MUST combinarse con AND.

#### Scenario: [US-133] CA1 [CR1-C8] u1 ve P-017 con zonaId=Z-01 al filtrar FUERA_DE_ESTACION
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION
- **THEN** responde 200 y lista con P-017; P-017 zonaId=Z-01

#### Scenario: [US-133] CA2 [CR1-C8] u1 ve P-017 FUERA_DE_ESTACION en el catálogo sin filtro
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos
- **THEN** responde 200 y la lista incluye P-017 con estado=FUERA_DE_ESTACION; zonaId=Z-01; estacionId=null

#### Scenario: [US-133] CA3 [CR1-C8] u1 filtra FUERA_DE_ESTACION y BICI y la lista sale vacía
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION&tipo=BICI
- **THEN** responde 200 y lista vacía

#### Scenario: [US-133] CA4 [CR1-C8] u1 no ve B-001 EN_USO pero sí P-017 FUERA_DE_ESTACION
- **WHEN** B-001 está EN_USO desde 09:10, P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos
- **THEN** responde 200 y la lista no incluye B-001; la lista incluye P-017

### Requirement: [CR1-C8] Filtrar el catálogo por estado
El sistema MUST aceptar el filtro `estado` en `GET /api/vehiculos` con los valores `DISPONIBLE`, `RESERVADO`, `AVERIADO` y `FUERA_DE_ESTACION`, exactos y en mayúsculas (D-051, D-059). Cualquier otro valor (`XYZ`, `EN_USO`, un valor en minúsculas) MUST dar 422 `PARAMETRO_INVALIDO`. `estado=FUERA_DE_ESTACION` combinado con `soloDisponibles=true` MUST dar 200 con lista vacía, porque FUERA_DE_ESTACION no cuenta como disponible (D-059).

#### Scenario: [US-134] CA1 [CR1-C8] u1 usa estado=XYZ y da PARAMETRO_INVALIDO
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=XYZ
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-134] CA2 [CR1-C8] u1 usa estado=EN_USO y da PARAMETRO_INVALIDO
- **WHEN** B-001 está EN_USO desde 09:10 y u1 hace GET /api/vehiculos?estado=EN_USO
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-134] CA3 [CR1-C8] u1 filtra RESERVADO y ve P-016 sin P-017
- **WHEN** P-016 está RESERVADO por u1 a las 09:45, P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=RESERVADO
- **THEN** responde 200 y lista con P-016; la lista no incluye P-017

#### Scenario: [US-134] CA4 [CR1-C8] u1 filtra AVERIADO y ve B-060 sin P-017
- **WHEN** B-060 está AVERIADO, P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=AVERIADO
- **THEN** responde 200 y lista con B-060; la lista no incluye P-017

#### Scenario: [US-134] CA5 [CR1-C8] u1 usa estado=fuera_de_estacion en minúsculas y da PARAMETRO_INVALIDO
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=fuera_de_estacion
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-134] CA6 [CR1-C8] u1 combina FUERA_DE_ESTACION con soloDisponibles=true y la lista sale vacía
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estado=FUERA_DE_ESTACION&soloDisponibles=true
- **THEN** responde 200 y lista vacía (FUERA_DE_ESTACION no cuenta como disponible)

## MODIFIED Requirements

### Requirement: [E1-R2] Docks libres de una estación
El sistema MUST calcular `docksLibres = max(0, capacidad - vehículos presentes)` (D-007), con presentes los vehículos de la estación `DISPONIBLE`, `RESERVADO` o `AVERIADO`. Un `EN_USO` y un `FUERA_DE_ESTACION` MUST NOT contar, porque su `estacionId` es null (D-051); al recogerlo hacia una estación sí ocupa dock. El `max(0, ...)` es solo defensivo (D-032) y no lleva escenario.

#### Scenario: [US-2] CA1 [E1-R2] u1 ve 2 docks libres en ST-01 en la semilla
- **WHEN** u1 hace GET /api/estaciones/ST-01 con la semilla E1 sin cambios
- **THEN** responde 200 con docksLibres=2 (16 - 14)

#### Scenario: [US-2] CA2 [E1-R2] u1 ve 9 docks libres en ST-08 con B-060 AVERIADO
- **WHEN** u1 hace GET /api/estaciones/ST-08 con B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes)
- **THEN** responde 200 con docksLibres=9 (16 - 7); bicisDisponibles=4; patinetesDisponibles=2

#### Scenario: [US-2] CA3 [E1-R2] u1 ve 6 docks libres en ST-07 en la semilla
- **WHEN** u1 hace GET /api/estaciones/ST-07 con la semilla E1 sin cambios
- **THEN** responde 200 con docksLibres=6 (12 - 6)

#### Scenario: [US-2] CA4 [E1-R2] u1 ve B-001 RESERVADO ocupando dock en ST-01
- **WHEN** u1 hace GET /api/estaciones/ST-01 con B-001 RESERVADO por u1 en ST-01
- **THEN** responde 200 con docksLibres=2; bicisDisponibles=9

#### Scenario: [US-2] CA5 [E1-R2] u1 ve un dock liberado en ST-01 con B-001 EN_USO
- **WHEN** u1 hace GET /api/estaciones/ST-01 con B-001 EN_USO con estacionId=null y ST-01 con 13 vehículos presentes
- **THEN** responde 200 con docksLibres=3 (16 - 13); bicisDisponibles=9

#### Scenario: [US-2] CA6 [E1-R2] u1 ve 0 docks libres en ST-01 con 16 vehículos
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 (capacidad 16) con 16 vehículos presentes (2 añadidos con la db del arnés dentro del test)
- **THEN** responde 200 con docksLibres=0 (16 - 16)

#### Scenario: [US-2] CA7 [E1-R2] u1 ve 6 docks libres en ST-01 con los 4 patinetes EN_USO
- **WHEN** u1 hace GET /api/estaciones/ST-01 con los 4 patinetes de ST-01 EN_USO
- **THEN** responde 200 con docksLibres=6; patinetesDisponibles=0; bicisDisponibles=10

#### Scenario: [US-2] CA8 [E1-R2] u1 devuelve P-017 en Z-01 y ST-06 queda con 4 docks libres
- **WHEN** P-017 está EN_USO desde 09:40 (origen ST-06), ST-06 tiene capacidad 16 con 12 vehículos presentes y u1 hace POST /api/prestamos/{id}/devolver {zonaId: Z-01}
- **THEN** responde 200 y ST-06 docksLibres=4 (P-017 FUERA_DE_ESTACION no ocupa dock)

#### Scenario: [US-2] CA9 [E1-R2] u1 devuelve P-017 en ST-06 y queda con 3 docks libres
- **WHEN** P-017 está EN_USO desde 09:40 (origen ST-06), ST-06 tiene capacidad 16 con 12 vehículos presentes y u1 hace POST /api/prestamos/{id}/devolver {estacionId: ST-06}
- **THEN** responde 200 y ST-06 docksLibres=3

#### Scenario: [US-2] CA10 [E1-R2] u4 recoge P-017 en ST-02 y queda con 2 docks libres
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, ST-02 tiene capacidad 14 con 11 vehículos presentes y u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
- **THEN** responde 200 y ST-02 docksLibres=2

### Requirement: [E1-R3] Bicis y patinetes disponibles por estación
El sistema MUST calcular `bicisDisponibles` y `patinetesDisponibles` contando solo los vehículos de la estación en estado `DISPONIBLE`. Un patinete `DISPONIBLE` con batería menor que `bateriaMinimaPct` MUST contarse en `patinetesDisponibles` (D-008). Los vehículos `RESERVADO`, `AVERIADO`, `EN_USO` y `FUERA_DE_ESTACION` MUST NOT contarse; un patinete recogido hacia la estación vuelve a ser `DISPONIBLE` y MUST contarse aunque su batería sea baja.

#### Scenario: [US-3] CA1 [E1-R3] u1 ve ST-08 con B-060 AVERIADO sin contarla
- **WHEN** u1 hace GET /api/estaciones/ST-08 con B-060 AVERIADO en ST-08
- **THEN** responde 200 con bicisDisponibles=4; patinetesDisponibles=2

#### Scenario: [US-3] CA2 [E1-R3] u1 ve P-018 con batería 19 contado en ST-07
- **WHEN** u1 hace GET /api/estaciones/ST-07 con P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
- **THEN** responde 200 con patinetesDisponibles=1; bicisDisponibles=5

#### Scenario: [US-3] CA3 [E1-R3] u1 ve P-001 RESERVADO sin contarlo en ST-01
- **WHEN** u1 hace GET /api/estaciones/ST-01 con P-001 RESERVADO en ST-01
- **THEN** responde 200 con patinetesDisponibles=3; docksLibres=2

#### Scenario: [US-3] CA4 [E1-R3] u1 ve P-001 AVERIADO sin contarlo en ST-01
- **WHEN** u1 hace GET /api/estaciones/ST-01 con P-001 AVERIADO en ST-01
- **THEN** responde 200 con patinetesDisponibles=3; docksLibres=2

#### Scenario: [US-3] CA5 [E1-R3] u1 ve P-001 EN_USO sin contarlo y con un dock más libre
- **WHEN** u1 hace GET /api/estaciones/ST-01 con P-001 EN_USO con estacionId=null
- **THEN** responde 200 con patinetesDisponibles=3; docksLibres=3

#### Scenario: [US-3] CA6 [E1-R3] u1 ve ST-06 con 2 patinetes disponibles tras la devolución libre de P-017
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 tras venir de ST-06 (P-015 y P-016 DISPONIBLE) y u1 hace GET /api/estaciones/ST-06
- **THEN** responde 200 y patinetesDisponibles=2

#### Scenario: [US-3] CA7 [E1-R3] u4 recoge P-017 y ST-02 cuenta 4 patinetes disponibles
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, ST-02 tiene P-005, P-006 y P-007 DISPONIBLE (bateria_min=20) y u4 hace POST /api/vehiculos/P-017/recoger {estacionId: ST-02}
- **THEN** responde 200 y ST-02 patinetesDisponibles=4 (P-017 DISPONIBLE con batería 17 cuenta)

### Requirement: [E1-R5] Buscar vehículos por tipo y estación
El sistema MUST listar con `GET /api/vehiculos` los vehículos de una estación activa y los `FUERA_DE_ESTACION`, con `{ total, vehiculos }`, y combinar con AND los filtros `tipo`, `estacionId`, `bateriaMin` y `estado` (D-009, D-051). Un EN_USO MUST NOT aparecer y un FUERA_DE_ESTACION MUST NOT aparecer al filtrar por `estacionId`. Si `estacionId` no existe, MUST responder 404 `NO_ENCONTRADO`.

#### Scenario: [US-5] CA1 [E1-R5] u1 lista 80 vehículos incluido B-060 AVERIADO
- **WHEN** u1 hace GET /api/vehiculos con la semilla E1 sin cambios
- **THEN** responde 200 con total=80; incluye B-060 AVERIADO

#### Scenario: [US-5] CA2 [E1-R5] u1 filtra 60 bicis por tipo BICI
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI con la semilla E1 sin cambios
- **THEN** responde 200 con total=60; ids=B-001 a B-060

#### Scenario: [US-5] CA3 [E1-R5] u1 filtra 20 patinetes por tipo PATINETE
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con la semilla E1 sin cambios
- **THEN** responde 200 con total=20; ids=P-001 a P-020

#### Scenario: [US-5] CA4 [E1-R5] u1 filtra 6 vehículos de ST-07
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-07 con la semilla E1 sin cambios
- **THEN** responde 200 con total=6; ids=B-051 a B-055 y P-018

#### Scenario: [US-5] CA5 [E1-R5] u1 busca en ST-99 inexistente y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-99 y no existe ST-99
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-5] CA6 [E1-R5] u1 combina tipo, estación y batería 90 en ST-01
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-01&bateriaMin=90 con la semilla E1 sin cambios
- **THEN** responde 200 con total=3; ids=P-001, P-002, P-003; P-004 (batería 88) ausente

#### Scenario: [US-5] CA7 [E1-R5] u1 no encuentra patinetes con batería 20 en ST-07
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07&bateriaMin=20 con la semilla E1 sin cambios (P-018 en ST-07 con batería 19)
- **THEN** responde 200 con total=0; lista vacía

#### Scenario: [US-5] CA8 [E1-R5] u1 filtra PATINETE y FUERA_DE_ESTACION y ve P-017
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?tipo=PATINETE&estado=FUERA_DE_ESTACION
- **THEN** responde 200 y lista con P-017

#### Scenario: [US-5] CA9 [E1-R5] u1 filtra por estacionId=ST-06 y no ve P-017
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?estacionId=ST-06
- **THEN** responde 200 y la lista no incluye P-017

### Requirement: [E1-R5] Buscar solo vehículos disponibles
El sistema MUST aceptar el filtro `soloDisponibles` en `GET /api/vehiculos`: con `true` MUST devolver solo vehículos DISPONIBLES; con `false` u omitido MUST devolver también los RESERVADO, AVERIADO y FUERA_DE_ESTACION (D-009, D-051). Un vehículo FUERA_DE_ESTACION MUST NOT contar como disponible: no aparece con `soloDisponibles=true` ni con `estado=DISPONIBLE`. El filtro MUST combinarse con `tipo`, `estacionId` y `bateriaMin`. Un vehículo EN_USO MUST NOT aparecer en ningún caso (D-009, D-034).

#### Scenario: [US-6] CA1 [E1-R5] u1 excluye B-060 AVERIADO con soloDisponibles=true
- **WHEN** u1 hace GET /api/vehiculos?soloDisponibles=true con B-060 AVERIADO
- **THEN** responde 200 con total=79; B-060 ausente

#### Scenario: [US-6] CA2 [E1-R5] u1 incluye B-060 AVERIADO con soloDisponibles=false
- **WHEN** u1 hace GET /api/vehiculos?soloDisponibles=false con B-060 AVERIADO
- **THEN** responde 200 con total=80; B-060 presente

#### Scenario: [US-6] CA3 [E1-R5] u1 excluye P-002 RESERVADO con soloDisponibles=true
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&soloDisponibles=true con P-002 RESERVADO
- **THEN** responde 200 con total=19; P-002 ausente

#### Scenario: [US-6] CA4 [E1-R5] u1 incluye P-002 RESERVADO sin soloDisponibles
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con P-002 RESERVADO
- **THEN** responde 200 con total=20; P-002 presente

#### Scenario: [US-6] CA5 [E1-R5] u1 no ve P-001 EN_USO sin estación
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con P-001 EN_USO con estacionId=null
- **THEN** responde 200 con total=19; P-001 ausente

#### Scenario: [US-6] CA6 [E1-R5] u1 busca disponibles en ST-08 sin B-060 AVERIADO
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-08&soloDisponibles=true con B-060 AVERIADO en ST-08
- **THEN** responde 200 con total=6; ids=B-056 a B-059, P-019, P-020; B-060 ausente

#### Scenario: [US-6] CA7 [E1-R5] u1 busca bicis disponibles en ST-08 sin B-060 AVERIADO
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI&estacionId=ST-08&soloDisponibles=true con B-060 AVERIADO en ST-08
- **THEN** responde 200 con total=4; ids=B-056 a B-059

#### Scenario: [US-6] CA8 [E1-R5] u1 excluye P-017 RESERVADO con batería 20 y soloDisponibles=true
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20&soloDisponibles=true con P-017 RESERVADO, batería 20
- **THEN** responde 200 con total=16; ids=P-001 a P-016; P-017 ausente

#### Scenario: [US-6] CA9 [E1-R5] u1 filtra estado=DISPONIBLE y no ve P-017 FUERA_DE_ESTACION
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, el resto de la semilla E1 sin cambios y u1 hace GET /api/vehiculos?estado=DISPONIBLE
- **THEN** responde 200 y la lista no incluye P-017

#### Scenario: [US-6] CA10 [E1-R5] u1 usa soloDisponibles=true y no ve P-017 FUERA_DE_ESTACION
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01 y u1 hace GET /api/vehiculos?soloDisponibles=true
- **THEN** responde 200 y la lista no incluye P-017

### Requirement: [E1-R5] Rechazar parámetros de búsqueda inválidos
El sistema MUST responder 422 con code `PARAMETRO_INVALIDO` en `GET /api/vehiculos` cuando `bateriaMin` no es un entero de 0 a 100, cuando `tipo` no es BICI ni PATINETE, cuando `soloDisponibles` no es `true` ni `false` o cuando `estado` no es DISPONIBLE, RESERVADO, AVERIADO ni FUERA_DE_ESTACION (D-009, D-001, D-051). Si además `estacionId` no existe, el 422 MUST ganar al 404 `NO_ENCONTRADO` (D-013).

#### Scenario: [US-8] CA1 [E1-R5] u1 usa bateriaMin=101 y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=101 con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA2 [E1-R5] u1 usa bateriaMin=-1 y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=-1 con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA3 [E1-R5] u1 usa bateriaMin=abc y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=abc con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA4 [E1-R5] u1 usa bateriaMin=50.5 y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=50.5 con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA5 [E1-R5] u1 usa tipo=DRON y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?tipo=DRON con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA6 [E1-R5] u1 usa soloDisponibles=si y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?soloDisponibles=si con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA7 [E1-R5] u1 usa tipo=DRON con ST-99 y gana PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?tipo=DRON&estacionId=ST-99 y no existe ST-99
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-8] CA8 [E1-R5] u1 usa estado=XYZ con ST-99 y gana PARAMETRO_INVALIDO
- **WHEN** P-017 está FUERA_DE_ESTACION en Z-01, ST-99 no existe y u1 hace GET /api/vehiculos?estado=XYZ&estacionId=ST-99
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`
