## ADDED Requirements

### Requirement: [E1-R5] Buscar vehículos por tipo y estación
El sistema MUST listar con `GET /api/vehiculos` los vehículos que están en una estación activa, con `{ total, vehiculos }`, y MUST permitir combinar los filtros `tipo` (BICI o PATINETE), `estacionId` y `bateriaMin` con AND (D-009). Un vehículo EN_USO no está en ninguna estación y MUST NOT aparecer; AVERIADO y RESERVADO sí aparecen (D-009, D-034). Si `estacionId` no existe, MUST responder 404 `NO_ENCONTRADO`.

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

### Requirement: [E1-R5] Buscar solo vehículos disponibles
El sistema MUST aceptar el filtro `soloDisponibles` en `GET /api/vehiculos`: con `true` MUST devolver solo vehículos DISPONIBLES; con `false` u omitido MUST devolver también los RESERVADO y AVERIADO (D-009). El filtro MUST combinarse con `tipo`, `estacionId` y `bateriaMin`. Un vehículo EN_USO con `estacionId` null MUST NOT aparecer en ningún caso (D-009, D-034).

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

### Requirement: [E1-R5] Filtrar vehículos por batería mínima
El sistema MUST aceptar el filtro entero `bateriaMin` (0 a 100) en `GET /api/vehiculos` y MUST devolver solo los vehículos con batería mayor o igual que `bateriaMin` (límite inclusivo). Las bicis no tienen batería y MUST quedar excluidas siempre que se indique `bateriaMin`, también con 0 (D-009). `bateriaMin` es un filtro del usuario y MUST NOT leerse de `bateriaMinimaPct`.

#### Scenario: [US-7] CA1 [E1-R5] u1 filtra patinetes con batería 20 y obtiene 17
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 con la semilla E1 sin cambios
- **THEN** responde 200 con total=17; ids=P-001 a P-017; excluye P-018, P-019, P-020

#### Scenario: [US-7] CA2 [E1-R5] u1 filtra bicis con batería 50 y obtiene lista vacía
- **WHEN** u1 hace GET /api/vehiculos?tipo=BICI&bateriaMin=50 con la semilla E1 sin cambios
- **THEN** responde 200 con total=0; lista vacía

#### Scenario: [US-7] CA3 [E1-R5] u1 filtra con bateriaMin=19 y entra P-018
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=19 con la semilla E1 sin cambios (límite bateriaMin igual a la batería de P-018)
- **THEN** responde 200 con total=18; ids=P-001 a P-018

#### Scenario: [US-7] CA4 [E1-R5] u1 filtra con bateriaMin=20 y entra P-017
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=20 con la semilla E1 sin cambios (límite bateriaMin igual a la batería de P-017)
- **THEN** responde 200 con total=17; incluye P-017 (batería 20)

#### Scenario: [US-7] CA5 [E1-R5] u1 filtra con bateriaMin=21 y sale P-017
- **WHEN** u1 hace GET /api/vehiculos?tipo=PATINETE&bateriaMin=21 con la semilla E1 sin cambios
- **THEN** responde 200 con total=16; ids=P-001 a P-016; P-017 ausente

#### Scenario: [US-7] CA6 [E1-R5] u1 filtra con bateriaMin=0 y solo salen patinetes
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=0 con la semilla E1 sin cambios (extremo inferior)
- **THEN** responde 200 con total=20; solo patinetes P-001 a P-020; sin bicis

#### Scenario: [US-7] CA7 [E1-R5] u1 filtra con bateriaMin=100 y solo sale P-001
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=100 con la semilla E1 sin cambios (extremo superior)
- **THEN** responde 200 con total=1; ids=P-001

#### Scenario: [US-7] CA8 [E1-R5] u1 filtra con bateriaMin=50 y salen 13 patinetes
- **WHEN** u1 hace GET /api/vehiculos?bateriaMin=50 con la semilla E1 sin cambios
- **THEN** responde 200 con total=13; ids=P-001 a P-013; sin bicis
