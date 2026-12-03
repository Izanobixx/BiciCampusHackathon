## ADDED Requirements

### Requirement: [E1-R4] Semáforo de ocupación de una estación
El sistema MUST devolver en la ficha (`GET /api/estaciones/:id`) y en el listado (`GET /api/estaciones`) el campo `semaforo` con valor `VACIA`, `NORMAL` o `LLENA` (D-030). `semaforo` MUST ser `LLENA` si `docksLibres` es 0, aunque no haya vehículos `DISPONIBLE` (LLENA gana a VACIA). Si no, MUST ser `VACIA` si no hay ningún vehículo `DISPONIBLE` en la estación. En cualquier otro caso MUST ser `NORMAL`.

#### Scenario: [US-4] CA1 [E1-R4] u1 ve ST-01 NORMAL en la semilla
- **WHEN** u1 hace GET /api/estaciones/ST-01 con la semilla E1 sin cambios (ST-01: 14 DISPONIBLES, docksLibres=2)
- **THEN** responde 200 con semaforo=NORMAL

#### Scenario: [US-4] CA2 [E1-R4] u1 ve ST-05 VACIA con sus 8 vehículos EN_USO
- **WHEN** u1 hace GET /api/estaciones/ST-05 con los 8 vehículos de ST-05 EN_USO
- **THEN** responde 200 con semaforo=VACIA; docksLibres=12; bicisDisponibles=0; patinetesDisponibles=0

#### Scenario: [US-4] CA3 [E1-R4] u1 ve ST-07 VACIA sin vehículos DISPONIBLES
- **WHEN** u1 hace GET /api/estaciones/ST-07 con P-018 RESERVADO y B-051 a B-055 AVERIADOS en ST-07 (ningún DISPONIBLE)
- **THEN** responde 200 con semaforo=VACIA; docksLibres=6

#### Scenario: [US-4] CA4 [E1-R4] u1 ve ST-07 NORMAL con una sola bici DISPONIBLE
- **WHEN** u1 hace GET /api/estaciones/ST-07 con B-052 a B-055 y P-018 EN_USO y B-051 DISPONIBLE
- **THEN** responde 200 con semaforo=NORMAL; bicisDisponibles=1; patinetesDisponibles=0; docksLibres=11

#### Scenario: [US-4] CA5 [E1-R4] u1 ve ST-01 LLENA con 16 vehículos presentes
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 (capacidad 16) con 16 vehículos presentes, 14 DISPONIBLES (2 añadidos con la db del arnés dentro del test)
- **THEN** responde 200 con semaforo=LLENA; docksLibres=0

#### Scenario: [US-4] CA6 [E1-R4] u1 ve ST-01 NORMAL con 15 vehículos y 1 dock libre
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 (capacidad 16) con 15 vehículos presentes, DISPONIBLES (docksLibres=1)
- **THEN** responde 200 con semaforo=NORMAL; docksLibres=1

#### Scenario: [US-4] CA7 [E1-R4] u1 ve ST-08 LLENA sin vehículos DISPONIBLES
- **WHEN** u1 hace GET /api/estaciones/ST-08 con ST-08 (capacidad 16) con 16 vehículos presentes, todos RESERVADO o AVERIADO (ninguno DISPONIBLE)
- **THEN** responde 200 con semaforo=LLENA; docksLibres=0; bicisDisponibles=0; patinetesDisponibles=0

### Requirement: [E1-R6] Batería baja de los patinetes
El sistema MUST incluir en cada vehículo de `GET /api/vehiculos` y en `vehiculos` de `GET /api/estaciones/:id` el campo booleano `bateriaBaja` (D-010). `bateriaBaja` MUST ser true en un patinete con batería menor que `bateriaMinimaPct`, en cualquier estado (D-013), y false en un patinete con batería igual o mayor y en una bici (D-005). Un patinete con `bateriaBaja` en estado `DISPONIBLE` MUST seguir listándose con `reservable=false`.

#### Scenario: [US-10] CA1 [E1-R6] u1 ve P-018 con batería 19 no reservable y con bateriaBaja
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20
- **THEN** responde 200 con P-018 presente; P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-10] CA2 [E1-R6] u1 ve P-017 con batería 20 reservable en el límite
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con P-017 DISPONIBLE, batería 20 en ST-06 (límite) y bateria_min=20
- **THEN** responde 200 con P-017 reservable=true; P-017 bateriaBaja=false

#### Scenario: [US-10] CA3 [E1-R6] u1 ve P-016 con batería 40 reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con P-016 DISPONIBLE, batería 40 en ST-06 y bateria_min=20
- **THEN** responde 200 con P-016 reservable=true; P-016 bateriaBaja=false

#### Scenario: [US-10] CA4 [E1-R6] u1 ve P-019 y P-020 con batería baja en la ficha de ST-08
- **WHEN** u1 hace GET /api/estaciones/ST-08 con P-019 batería 10 y P-020 batería 5 en ST-08 y bateria_min=20
- **THEN** responde 200 con P-019 reservable=false; P-019 bateriaBaja=true; P-020 reservable=false; P-020 bateriaBaja=true

#### Scenario: [US-10] CA5 [E1-R6] u1 ve P-018, P-019 y P-020 con batería baja al filtrar bateriaMin=0
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=0 con la semilla E1 sin cambios y bateria_min=20
- **THEN** responde 200 con P-018, P-019 y P-020 presentes con reservable=false y bateriaBaja=true

### Requirement: [E1-R6] Vehículo reservable según su estado y su batería
El sistema MUST incluir en cada vehículo de `GET /api/vehiculos` y en `vehiculos` de `GET /api/estaciones/:id` el campo booleano `reservable` (D-010). `reservable` MUST ser true solo si el vehículo está `DISPONIBLE` y es una bici o un patinete con batería igual o mayor que `bateriaMinimaPct` (D-005). Un vehículo `RESERVADO` o `AVERIADO` MUST tener `reservable=false` con cualquier batería.

#### Scenario: [US-11] CA1 [E1-R6] u1 ve B-001 DISPONIBLE reservable sin batería baja
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI con B-001 DISPONIBLE (bici)
- **THEN** responde 200 con B-001 reservable=true; B-001 bateriaBaja=false

#### Scenario: [US-11] CA2 [E1-R6] u1 ve B-060 AVERIADO no reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI con B-060 AVERIADO (bici)
- **THEN** responde 200 con B-060 reservable=false; B-060 bateriaBaja=false

#### Scenario: [US-11] CA3 [E1-R6] u1 ve P-001 RESERVADO con batería 100 no reservable
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE con P-001 RESERVADO, batería 100 y bateria_min=20
- **THEN** responde 200 con P-001 reservable=false; P-001 bateriaBaja=false

#### Scenario: [US-11] CA4 [E1-R6] u1 ve P-018 AVERIADO con batería 19 no reservable y con bateriaBaja
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 AVERIADO, batería 19 y bateria_min=20
- **THEN** responde 200 con P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-11] CA5 [E1-R6] u1 ve P-018 RESERVADO con batería 19 no reservable y con bateriaBaja
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 RESERVADO, batería 19 y bateria_min=20
- **THEN** responde 200 con P-018 reservable=false; P-018 bateriaBaja=true

#### Scenario: [US-11] CA6 [E1-R6] u1 ve P-018 reservable tras resolver incidencia BATERIA
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07 con P-018 DISPONIBLE con batería 100 tras resolver una incidencia BATERIA (E4-R11) y bateria_min=20
- **THEN** responde 200 con P-018 reservable=true; P-018 bateriaBaja=false

#### Scenario: [US-11] CA7 [E1-R6] u1 ve P-017 no reservable tras devolverse con batería 19
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06 con P-017 DISPONIBLE con batería 19 tras devolverse un viaje de 3 minutos desde batería 20 (E2-R11) y bateria_min=20
- **THEN** responde 200 con P-017 reservable=false; P-017 bateriaBaja=true
