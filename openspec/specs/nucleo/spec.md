# nucleo Specification

## Purpose

TBD - created by archiving change nucleo. Update Purpose after archive.

## Requirements

### Requirement: [NUCLEO-R1] Endpoint de salud
El sistema MUST exponer `GET /api/salud` en el puerto 3001, que responde 200 con `{ "estado": "ok", "ahora": "<instante ISO en UTC>" }`. El campo `ahora` MUST ser el reloj de la petición ([NUCLEO-R3]).

#### Scenario: [NUCLEO-1] GET /api/salud responde 200
- **WHEN** se hace GET /api/salud con la app arrancada con la semilla
- **THEN** responde 200 con `estado` igual a `ok`

### Requirement: [NUCLEO-R2] Errores con code y message
El sistema MUST responder todo error con el cuerpo `{ code, message }` y el code literal de las épicas, definidos en un único catálogo. Status: 422 para `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE`, `FECHA_NO_PERMITIDA` y `PARAMETRO_INVALIDO`; 404 para `NO_ENCONTRADO`; 500 para `ERROR_INTERNO` (mensaje genérico, sin stack); 409 para el resto de errores de negocio. Una ruta inexistente MUST responder 404 `NO_ENCONTRADO`.

#### Scenario: [NUCLEO-2] un error responde con code y message
- **WHEN** se hace GET /api/ruta-inexistente con la app arrancada con la semilla
- **THEN** responde 404 con un cuerpo `{ code, message }` y code `NO_ENCONTRADO`

### Requirement: [NUCLEO-R3] Reloj y usuario simulados por cabecera
El sistema MUST aceptar la cabecera `X-Reloj` (ISO con zona) solo si `NODE_ENV` es distinto de `production` (D-016) y pasar al dominio el `now: Date` resultante; en otro caso `now` MUST ser la hora real. Las horas de negocio MUST interpretarse en Europe/Madrid. El sistema MUST leer `X-Usuario` (u1 a u5) en `req.usuario`. Una cabecera no interpretable o un usuario fuera de u1 a u5 MUST responder 422 `PARAMETRO_INVALIDO`.

#### Scenario: [NUCLEO-3] X-Reloj llega al dominio
- **WHEN** se hace GET /api/salud con la app arrancada fuera de producción y la cabecera X-Reloj `2026-12-01T09:10:00+01:00`
- **THEN** responde 200 con `ahora` igual a `2026-12-01T08:10:00.000Z`

### Requirement: [NUCLEO-R4] Semilla de estaciones y vehículos
El sistema MUST ofrecer `sembrar(db)` y `npm run seed`, que carga 9 estaciones ST-01 a ST-09 (8 activas; ST-09 "Cubos (en obras)" inactiva y vacía; 112 docks activos) y 80 vehículos (bicis B-001 a B-060 sin batería y patinetes P-001 a P-020), todos `DISPONIBLE` salvo B-060 `AVERIADO`. La batería de P-001 a P-016 MUST ser `100 - 4 * (n - 1)`; P-017 = 20, P-018 = 19, P-019 = 10 y P-020 = 5.

#### Scenario: [NUCLEO-4] la semilla carga 9 estaciones (8 activas), 80 vehículos y B-060 AVERIADO
- **WHEN** se ejecuta sembrar sobre una base vacía
- **THEN** hay 9 estaciones de las que 8 están activas, 80 vehículos y B-060 está `AVERIADO`

#### Scenario: [NUCLEO-5] P-018 tiene batería 19 y P-017 batería 20
- **WHEN** se consultan P-018 y P-017 en una base sembrada
- **THEN** P-018 tiene batería 19 y P-017 tiene batería 20
