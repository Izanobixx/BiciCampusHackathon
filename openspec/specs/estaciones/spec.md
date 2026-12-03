# estaciones Specification

## Purpose

TBD - created by archiving change e1-estaciones. Update Purpose after archive.

## Requirements

### Requirement: [E1-R1] Solo se listan las estaciones activas
El sistema MUST listar con `GET /api/estaciones` solo las estaciones con `activa = true`, con `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y `semaforo` (D-030). `GET /api/estaciones/:id` MUST devolver la ficha con sus vehículos, y 404 `NO_ENCONTRADO` si la estación no existe o está inactiva (D-003, D-033). `GET /api/vehiculos` MUST excluir los vehículos de estaciones inactivas y responder 404 `NO_ENCONTRADO` con el `estacionId` de una inactiva.

#### Scenario: [US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece
- **WHEN** u1 hace GET /api/estaciones con la semilla E1 sin cambios
- **THEN** responde 200 con total=8; ST-09 ausente; ST-01 bicisDisponibles=10; ST-01 patinetesDisponibles=4; ST-01 docksLibres=2; ST-01 semaforo=NORMAL

#### Scenario: [US-1] CA2 [E1-R1] u1 consulta ST-09 inactiva y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/estaciones/ST-09 con ST-09 con activa=false
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-1] CA3 [E1-R1] u1 consulta ST-99 inexistente y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/estaciones/ST-99 y no existe ST-99
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-1] CA4 [E1-R1] u1 ve la ficha de ST-01 con 14 vehículos
- **WHEN** u1 hace GET /api/estaciones/ST-01 con ST-01 activa=true y 14 vehículos
- **THEN** responde 200 con vehiculos=14 (B-001 a B-010; P-001 a P-004)

#### Scenario: [US-1] CA5 [E1-R1] u1 no ve B-001 en la lista si su estación ST-09 está inactiva
- **WHEN** u1 hace GET /api/vehiculos con B-001 DISPONIBLE asignado a ST-09 (activa=false) y el resto de la semilla igual
- **THEN** responde 200 con B-001 ausente; total=79

#### Scenario: [US-1] CA6 [E1-R1] u1 busca vehículos de ST-09 inactiva y da NO_ENCONTRADO
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-09 con ST-09 con activa=false
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-1] CA7 [E1-R1] u1 lista 7 estaciones cuando ST-01 pasa a inactiva
- **WHEN** u1 hace GET /api/estaciones con ST-01 pasada a activa=false y el resto de la semilla igual
- **THEN** responde 200 con total=7; ST-01 ausente; ST-09 ausente

### Requirement: [E1-R2] Docks libres de una estación
El sistema MUST calcular `docksLibres = max(0, capacidad - vehículos presentes)` (D-007), donde están presentes los vehículos de la estación en estado `DISPONIBLE`, `RESERVADO` o `AVERIADO`. Un vehículo `EN_USO` MUST NOT contar, porque su `estacionId` es null. El `max(0, ...)` es solo defensivo (D-032) y no lleva escenario.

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

### Requirement: [E1-R3] Bicis y patinetes disponibles por estación
El sistema MUST calcular `bicisDisponibles` y `patinetesDisponibles` contando solo los vehículos de la estación en estado `DISPONIBLE`. Un patinete `DISPONIBLE` con batería menor que `bateriaMinimaPct` MUST contarse en `patinetesDisponibles` (D-008). Los vehículos `RESERVADO`, `AVERIADO` y `EN_USO` MUST NOT contarse.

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
