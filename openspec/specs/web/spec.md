# web Specification

## Purpose

TBD - created by archiving change e1-web. Update Purpose after archive.

## Requirements

### Requirement: [E1-R1] Listado de estaciones activas con bicis y patinetes
La web MUST mostrar en `/estaciones` una fila por cada estación que devuelve `GET /api/estaciones` (solo activas, D-033), con el nombre de la estación como encabezado, y MUST NOT mostrar nunca una estación que la API no devuelve. Cada fila MUST mostrar `bicisDisponibles` y `patinetesDisponibles` con `aria-label` "N bicis" y "N patinetes" ("1 bici" y "1 patinete" con 1).

#### Scenario: [US-13] CA1 [E1-R1] u1 ve 8 estaciones en el listado y ST-09 no aparece
- **WHEN** u1 abre `/estaciones` y la API responde `{ total: 8, estaciones }` con las 8 estaciones activas de la semilla E1, sin ST-09
- **THEN** la lista "Estaciones" tiene 8 filas y ninguna es "Cubos (en obras)" (ST-09)

#### Scenario: [US-13] CA2 [E1-R1] u1 ve la fila de ST-01 con 10 bicis y 4 patinetes
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" con bicisDisponibles=10 y patinetesDisponibles=4
- **THEN** la fila "Ágora" contiene un elemento con `aria-label` "10 bicis" y otro con `aria-label` "4 patinetes"

### Requirement: [E1-R1] Detalle de estación y aviso de estación no encontrada
La web MUST mostrar en `/estaciones/:id` el detalle de la estación que devuelve `GET /api/estaciones/:id`, con la lista "Vehículos aquí" de sus vehículos en el orden de la API. Si la API responde 404 `NO_ENCONTRADO` (estación inexistente o inactiva, D-003, D-033), la web MUST mostrar un aviso `role="status"` con el texto "Esa estación no existe o está cerrada. Elige otra del listado." y un enlace "Ver estaciones", y MUST NOT mostrar vehículos.

#### Scenario: [US-14] CA1 [E1-R1] u1 ve el detalle de ST-01 con 14 vehículos
- **WHEN** u1 abre `/estaciones` con ST-01 activa=true y 14 vehículos en la respuesta de la API y pulsa el botón "Ver Ágora" de la fila de ST-01
- **THEN** la ruta pasa a `/estaciones/ST-01` y la lista "Vehículos aquí" tiene 14 elementos: B-001 a B-010 y P-001 a P-004

#### Scenario: [US-14] CA2 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-09 inactiva
- **WHEN** u1 abre `/estaciones/ST-09` con ST-09 con activa=false y la API responde 404 con code `NO_ENCONTRADO`
- **THEN** la pantalla muestra un aviso `role="status"` con el texto "Esa estación no existe o está cerrada. Elige otra del listado." y no muestra la lista "Vehículos aquí"

#### Scenario: [US-14] CA3 [E1-R1] u1 ve el aviso de no encontrada al abrir ST-99 inexistente
- **WHEN** u1 abre `/estaciones/ST-99`, no existe ST-99 y la API responde 404 con code `NO_ENCONTRADO`
- **THEN** la pantalla muestra un aviso `role="status"` con el texto "Esa estación no existe o está cerrada. Elige otra del listado." y no muestra la lista "Vehículos aquí"

### Requirement: [E1-R2] Docks libres en el listado y en el detalle
La web MUST mostrar `docksLibres` tal como lo devuelve la API (D-007), con el texto `Docks libres N`, en cada fila del listado y en el detalle de la estación. La web MUST NOT recalcularlo.

#### Scenario: [US-13] CA3 [E1-R2] u1 ve la fila de ST-01 con 2 docks libres
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" con docksLibres=2
- **THEN** la fila "Ágora" muestra el texto `Docks libres 2`

#### Scenario: [US-14] CA4 [E1-R2] u1 ve el detalle de ST-08 con 9 docks libres
- **WHEN** u1 abre `/estaciones` con B-060 AVERIADO en ST-08 (capacidad 16; 5 bicis y 2 patinetes presentes; la API devuelve docksLibres=9) y pulsa el botón "Ver Acceso Camino de Vera" de la fila de ST-08
- **THEN** el detalle muestra el texto `Docks libres 9` (16 - 7)

### Requirement: [E1-R3] Detalle sin contar los vehículos averiados como disponibles
La web MUST mostrar en el detalle `bicisDisponibles` y `patinetesDisponibles` tal como los devuelve la API (D-008), que solo cuentan vehículos `DISPONIBLE`, con `aria-label` "N bicis" y "N patinetes".

#### Scenario: [US-14] CA5 [E1-R3] u1 ve el detalle de ST-08 sin contar B-060 AVERIADO
- **WHEN** u1 abre `/estaciones` con B-060 AVERIADO en ST-08 (la API devuelve bicisDisponibles=4 y patinetesDisponibles=2) y pulsa el botón "Ver Acceso Camino de Vera" de la fila de ST-08
- **THEN** el detalle contiene un elemento con `aria-label` "4 bicis" y otro con `aria-label` "2 patinetes"

### Requirement: [E1-R4] Semáforo de ocupación en el listado
La web MUST mostrar en cada fila del listado una píldora de semáforo con el texto "Vacía", "Normal" o "Llena" según el campo `semaforo` de la API (`VACIA`, `NORMAL` o `LLENA`, D-030). La web MUST NOT recalcular el semáforo.

#### Scenario: [US-13] CA4 [E1-R4] u1 ve la fila de ST-01 con semáforo NORMAL
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" con semaforo=NORMAL (14 DISPONIBLES, docksLibres=2)
- **THEN** la fila "Ágora" muestra una píldora con el texto "Normal"

#### Scenario: [US-13] CA5 [E1-R4] u1 ve la fila de ST-05 con semáforo VACIA y 12 docks libres
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-05 "ETSA" con semaforo=VACIA, docksLibres=12, bicisDisponibles=0 y patinetesDisponibles=0 (sus 8 vehículos están EN_USO)
- **THEN** la fila "ETSA" muestra una píldora con el texto "Vacía", el texto `Docks libres 12`, un elemento con `aria-label` "0 bicis" y otro con `aria-label` "0 patinetes"

#### Scenario: [US-13] CA6 [E1-R4] u1 ve la fila de ST-01 con semáforo LLENA y 0 docks libres
- **WHEN** u1 abre `/estaciones` y la API devuelve ST-01 "Ágora" (capacidad 16) con semaforo=LLENA y docksLibres=0 (16 vehículos presentes, 14 DISPONIBLES)
- **THEN** la fila "Ágora" muestra una píldora con el texto "Llena" y el texto `Docks libres 0`

### Requirement: [E1-R5] Buscar vehículos con filtros en pantalla
La web MUST ofrecer en `/vehiculos` los controles Tipo, Estación, Batería ≥ y Solo disponibles, y MUST pedir `GET /api/vehiculos` con los filtros combinados (D-009) cada vez que cambie uno; un control vacío MUST NOT enviar su parámetro (D-031). El resultado MUST mostrar el total ("N vehículos", a partir del `total` de `{ total, vehiculos }`, D-035) y la lista "Resultados" con un elemento por vehículo, o el aviso de vacío si no hay ninguno.

#### Scenario: [US-15] CA1 [E1-R5] u1 ve 80 vehículos sin aplicar filtros
- **WHEN** u1 abre `/vehiculos` sin filtros y la API responde `{ total: 80, vehiculos }` con los 80 vehículos de la semilla E1, B-060 AVERIADO incluido
- **THEN** el total muestra "80 vehículos", la lista "Resultados" tiene 80 elementos e incluye B-060 con el estado "Averiado"

#### Scenario: [US-15] CA2 [E1-R5] u1 ve 17 patinetes con Tipo Patinete y Batería 20
- **WHEN** u1 elige Tipo "Patinete" y escribe 20 en "Batería ≥" y la API responde 17 patinetes (P-001 a P-017) a `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20`
- **THEN** la web pide `GET /api/vehiculos?tipo=PATINETE&bateriaMin=20`, el total muestra "17 vehículos", la lista tiene P-001 a P-017 y no tiene P-018, P-019 ni P-020

#### Scenario: [US-15] CA3 [E1-R5] u1 ve 6 vehículos al elegir la estación ST-07
- **WHEN** u1 elige en el control Estación la opción con valor `ST-07` y la API responde 6 vehículos a `GET /api/vehiculos?estacionId=ST-07`
- **THEN** el total muestra "6 vehículos" y la lista tiene B-051 a B-055 y P-018

#### Scenario: [US-15] CA4 [E1-R5] u1 ve 79 vehículos con Solo disponibles marcado
- **WHEN** u1 marca "Solo disponibles" con B-060 AVERIADO y la API responde 79 vehículos a `GET /api/vehiculos?soloDisponibles=true`
- **THEN** el total muestra "79 vehículos" y la lista no tiene B-060

#### Scenario: [US-15] CA5 [E1-R5] u1 no ve resultados con Tipo Bici y Batería 50
- **WHEN** u1 elige Tipo "Bici" y escribe 50 en "Batería ≥" y la API responde `{ total: 0, vehiculos: [] }`
- **THEN** la lista "Resultados" no tiene ningún elemento y se muestra el texto "Ningún vehículo cumple estos filtros. Prueba a bajar la batería mínima."

### Requirement: [E1-R5] Error de parámetro inválido en la búsqueda
La web MUST NOT validar los valores de los filtros en el cliente. Ante un 422 `PARAMETRO_INVALIDO` de la API (D-009, D-013) MUST mostrar un aviso `role="status"` con el texto "Algún filtro no es válido. La batería va de 0 a 100." y MUST NOT mostrar la lista de resultados anterior.

#### Scenario: [US-15] CA6 [E1-R5] u1 ve el error de parámetro con Batería 101
- **WHEN** u1 escribe 101 en "Batería ≥" y la API responde 422 con code `PARAMETRO_INVALIDO`
- **THEN** la pantalla muestra un aviso `role="status"` con el texto "Algún filtro no es válido. La batería va de 0 a 100." y no muestra ningún elemento de la lista "Resultados"

### Requirement: [E1-R6] Batería baja y vehículo no reservable en pantalla
La web MUST pintar `reservable` y `bateriaBaja` tal como los devuelve la API (D-010, D-013) y MUST NOT repetir el umbral `bateriaMinimaPct`. Cada vehículo, en el detalle y en la búsqueda, con `bateriaBaja` verdadero MUST mostrar el texto "Batería baja" y con `reservable` falso MUST mostrar el texto "No reservable"; con `bateriaBaja` y `reservable` en el valor contrario MUST NOT mostrar esos textos.

#### Scenario: [US-14] CA6 [E1-R6] u1 ve P-019 y P-020 con batería baja en el detalle de ST-08
- **WHEN** u1 abre `/estaciones` con P-019 batería 10 y P-020 batería 5 en ST-08 y bateria_min=20 (la API devuelve bateriaBaja=true y reservable=false para los dos) y pulsa el botón "Ver Acceso Camino de Vera" de la fila de ST-08
- **THEN** los elementos de P-019 y de P-020 de la lista "Vehículos aquí" muestran los textos "Batería baja" y "No reservable"

#### Scenario: [US-15] CA7 [E1-R6] u1 ve P-018 con batería baja y no reservable
- **WHEN** u1 elige Tipo "Patinete" y la Estación con valor `ST-07` con P-018 DISPONIBLE, batería 19 en ST-07 y bateria_min=20 (la API devuelve bateriaBaja=true y reservable=false)
- **THEN** el elemento de P-018 de la lista "Resultados" muestra los textos "Batería baja" y "No reservable"

#### Scenario: [US-15] CA8 [E1-R6] u1 ve P-017 con batería 20 reservable
- **WHEN** u1 elige Tipo "Patinete" y la Estación con valor `ST-06` con P-017 DISPONIBLE, batería 20 en ST-06 (límite) y bateria_min=20 (la API devuelve reservable=true y bateriaBaja=false)
- **THEN** el elemento de P-017 de la lista "Resultados" muestra el estado "Libre" y no muestra los textos "Batería baja" ni "No reservable"

### Requirement: [E1-R7] Orden de estaciones y vehículos en pantalla
La web MUST pintar las estaciones y los vehículos en el mismo orden en que los devuelve la API (D-011, D-012) y MUST NOT reordenarlos.

#### Scenario: [US-13] CA7 [E1-R7] u1 ve el listado con Acceso Camino de Vera primero
- **WHEN** u1 abre `/estaciones` y la API devuelve las 8 estaciones activas en el orden ST-08, ST-01, ST-06, ST-02, ST-07, ST-05, ST-04, ST-03
- **THEN** los nombres de las filas van en el orden Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF

#### Scenario: [US-14] CA7 [E1-R7] u1 ve los vehículos de ST-01 en orden
- **WHEN** u1 abre `/estaciones` y pulsa el botón "Ver Ágora" de la fila de ST-01, y la API devuelve sus vehículos en el orden B-001 a B-010 y después P-001 a P-004
- **THEN** los elementos de la lista "Vehículos aquí" van en el orden B-001 a B-010 y después P-001 a P-004
