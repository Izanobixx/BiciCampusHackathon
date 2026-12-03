## ADDED Requirements

### Requirement: [E1-R5] Rechazar parámetros de búsqueda inválidos
El sistema MUST responder 422 con code `PARAMETRO_INVALIDO` en `GET /api/vehiculos` cuando `bateriaMin` no es un entero de 0 a 100, cuando `tipo` no es BICI ni PATINETE o cuando `soloDisponibles` no es `true` ni `false` (D-009, D-001). Si además `estacionId` no existe, el 422 MUST ganar al 404 `NO_ENCONTRADO` (D-013).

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

### Requirement: [E1-R5] Rechazar tipo en minúsculas y parámetros vacíos
El sistema MUST responder 422 con code `PARAMETRO_INVALIDO` en `GET /api/vehiculos` cuando `tipo` viene en minúsculas, igual que un tipo desconocido, y cuando `bateriaMin` o `estacionId` están presentes pero vacíos (D-031, D-009).

#### Scenario: [US-9] CA1 [E1-R5] u1 usa tipo=bici en minúsculas y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?tipo=bici con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-9] CA2 [E1-R5] u1 usa bateriaMin vacío y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin= con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-9] CA3 [E1-R5] u1 usa estacionId vacío y da PARAMETRO_INVALIDO
- **WHEN** u1 hace GET /api/vehiculos?estacionId= con la semilla E1 sin cambios
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

### Requirement: [E1-R7] Orden estable de estaciones y vehículos
El sistema MUST devolver siempre en el mismo orden `GET /api/estaciones`, `GET /api/vehiculos` y los `vehiculos` de `GET /api/estaciones/:id`. Las estaciones MUST ordenarse por nombre con `localeCompare(nombre, 'es', { sensitivity: 'base' })` (D-011) y, si empatan, por id. Los vehículos MUST ordenarse por id en orden natural: primero el prefijo (B antes que P) y después la parte numérica (D-012). Los filtros no alteran el criterio de orden.

#### Scenario: [US-12] CA1 [E1-R7] u1 ve las estaciones ordenadas por nombre con Acceso Camino de Vera primero
- **WHEN** u1 hace GET /api/estaciones con la semilla E1 sin cambios
- **THEN** responde 200 con orden=ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03 (Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF)

#### Scenario: [US-12] CA2 [E1-R7] u1 ve los vehículos de B-001 a B-060 y después P-001 a P-020
- **WHEN** u1 hace GET /api/vehiculos con la semilla E1 sin cambios
- **THEN** responde 200 con orden=B-001 a B-060 y después P-001 a P-020

#### Scenario: [US-12] CA3 [E1-R7] u1 ve los vehículos de la ficha de ST-01 en orden
- **WHEN** u1 hace GET /api/estaciones/ST-01 con la semilla E1 sin cambios
- **THEN** responde 200 con vehiculos en orden=B-001 a B-010 y después P-001 a P-004

#### Scenario: [US-12] CA4 [E1-R7] u1 ve los vehículos de ST-07 en orden
- **WHEN** u1 hace GET /api/vehiculos?estacionId=ST-07 con la semilla E1 sin cambios
- **THEN** responde 200 con orden=B-051, B-052, B-053, B-054, B-055, P-018

#### Scenario: [US-12] CA5 [E1-R7] u1 ve ST-01 antes que ST-10 con el mismo nombre Ágora
- **WHEN** u1 hace GET /api/estaciones y se añade ST-10 activa de nombre Ágora
- **THEN** responde 200 con ST-01 antes que ST-10 (mismo nombre, desempate por id)

#### Scenario: [US-12] CA6 [E1-R7] u1 ve los patinetes filtrados de P-001 a P-017 en orden
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 con la semilla E1 sin cambios
- **THEN** responde 200 con orden=P-001 a P-017
