# incidencias Specification

## Purpose

TBD - created by archiving change e4-reportar. Update Purpose after archive.

## Requirements

### Requirement: [E4-R1] Descripción de descripcionMin a descripcionMax caracteres
El sistema MUST rechazar con 422 `DESCRIPCION_INVALIDA` el reporte de una incidencia cuya `descripcion` tenga menos de `descripcionMin` o más de `descripcionMax` caracteres, esté vacía o falte. Los límites 5 y 200 están dentro y 4 y 201 fuera. Un rechazo no cambia el estado del vehículo ni guarda nada (D-038).

#### Scenario: [US-63] CA1 [E4-R1] u1 no puede reportar con descripción de 3 caracteres
- **WHEN** B-005 está DISPONIBLE (estado semilla) y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "mal"} (3 caracteres)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-63] CA2 [E4-R1] u1 no puede reportar con descripción de 4 caracteres
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "malo"} (4 caracteres, uno por debajo)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-63] CA3 [E4-R1] u1 reporta con descripción de 5 caracteres
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "falla"} (5 caracteres, límite; descripcion_min=5)
- **THEN** responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA

#### Scenario: [US-63] CA4 [E4-R1] u1 reporta con descripción de 200 caracteres
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "a" repetida 200 veces} (200 caracteres, límite; descripcion_max=200)
- **THEN** responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA

#### Scenario: [US-63] CA5 [E4-R1] u1 no puede reportar con descripción de 201 caracteres
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "a" repetida 201 veces} (201 caracteres)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-63] CA6 [E4-R1] u1 no puede reportar con descripción vacía
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: ""}
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-63] CA7 [E4-R1] u1 no puede reportar sin descripción
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO} (sin descripcion, es obligatoria)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-63] CA8 [E4-R1] u1 no puede reportar con 5 espacios
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "     "} (5 espacios)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

### Requirement: [E4-R1] Descripción recortada y contada en caracteres
El sistema MUST recortar (trim) la `descripcion` antes de contarla y MUST contar caracteres, no bytes (D-046, D-038). Una `descripcion` que no es texto MUST dar 422 `DESCRIPCION_INVALIDA`. La incidencia guardada lleva la descripción ya recortada.

#### Scenario: [US-64] CA1 [E4-R1] u1 no puede reportar con ab y 3 espacios
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ab   "} (2 letras y 3 espacios: 5 caracteres sin recortar, 2 tras el recorte)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-64] CA2 [E4-R1] u1 reporta con falla rodeada de espacios
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "  falla  "} (9 caracteres sin recortar, 5 tras el recorte)
- **THEN** responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA

#### Scenario: [US-64] CA3 [E4-R1] u1 reporta con 200 caracteres y 3 espacios finales
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "a" repetida 200 veces seguida de 3 espacios} (203 caracteres sin recortar, 200 tras el recorte)
- **THEN** responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA

#### Scenario: [US-64] CA4 [E4-R1] u1 no puede reportar con una descripción numérica
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: 12345} (un número, no es texto)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-64] CA5 [E4-R1] u1 reporta con 5 eñes (10 bytes)
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ñññññ"} (5 caracteres, 10 bytes en UTF-8)
- **THEN** responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA

#### Scenario: [US-64] CA6 [E4-R1] u1 reporta con 200 eñes (400 bytes)
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ñ" repetida 200 veces} (200 caracteres, 400 bytes)
- **THEN** responde 201 y B-005 sigue DISPONIBLE; incidencia ABIERTA

#### Scenario: [US-64] CA7 [E4-R1] u1 no puede reportar con 201 eñes
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "ñ" repetida 201 veces} (201 caracteres)
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

### Requirement: [E4-R1] Entrada válida y reporte abierto a cualquier rol
El sistema MUST validar la entrada de `POST /api/vehiculos/:id/incidencias` antes que las reglas de negocio: `X-Usuario` ausente, `tipo` ausente o fuera de `FRENOS`, `PINCHAZO`, `BATERIA`, `LUCES`, `CADENA` y `OTRO` dan 422 `PARAMETRO_INVALIDO` (D-039, D-009, D-097). Un vehículo inexistente MUST dar 404 `NO_ENCONTRADO`, y el 422 de entrada gana al 404 (D-013). Cualquier usuario de u1 a u5 MUST poder reportar, sin restricción por rol (D-039, D-071).

#### Scenario: [US-65] CA1 [E4-R1] entrada inválida gana sobre descripción corta
- **WHEN** B-005 está DISPONIBLE (falla a la vez la entrada y la descripción) y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: RUEDA, descripcion: "mal"}
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y B-005 sigue DISPONIBLE

#### Scenario: [US-65] CA2 [E4-R1] u1 no puede reportar sin tipo
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {descripcion: "Sillín flojo"} (sin tipo)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y B-005 sigue DISPONIBLE

#### Scenario: [US-65] CA3 [E4-R1] u1 no puede reportar con tipo desconocido
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: RUEDA, descripcion: "Sillín flojo"} (tipo desconocido)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y B-005 sigue DISPONIBLE

#### Scenario: [US-65] CA4 [E4-R1] u1 no puede reportar sobre B-999 inexistente
- **WHEN** el vehículo B-999 no existe y u1 hace POST /api/vehiculos/B-999/incidencias {tipo: OTRO, descripcion: "Sillín flojo"}
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-65] CA5 [E4-R1] 422 de entrada gana sobre 404 en B-999 sin tipo
- **WHEN** el vehículo B-999 no existe (falla a la vez 422 y 404) y u1 hace POST /api/vehiculos/B-999/incidencias {descripcion: "Sillín flojo"} (sin tipo)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-65] CA6 [E4-R1] no se puede reportar sin cabecera X-Usuario
- **WHEN** B-005 está DISPONIBLE y se hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Sillín flojo"} (sin cabecera X-Usuario)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y B-005 sigue DISPONIBLE

#### Scenario: [US-65] CA7 [E4-R1] u4 operario reporta LUCES en B-004
- **WHEN** B-004 está DISPONIBLE, u4 es OPERARIO y u4 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
- **THEN** responde 201 y la incidencia de u4 queda ABIERTA; B-004 sigue DISPONIBLE

#### Scenario: [US-65] CA8 [E4-R1] u5 gestor reporta LUCES en B-004
- **WHEN** B-004 está DISPONIBLE, u5 es GESTOR y u5 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
- **THEN** responde 201 y la incidencia de u5 queda ABIERTA; B-004 sigue DISPONIBLE

### Requirement: [E4-R1] La descripción se valida antes que R2 y R3
El sistema MUST comprobar la descripción (R1) antes que `TIPO_NO_APLICABLE` (R2), `INCIDENCIA_DUPLICADA` (R3) y `LIMITE_INCIDENCIAS` (R4): el orden es R1, R2, R3, R4 (D-038). Si falla R1 junto con otra regla, la respuesta MUST ser 422 `DESCRIPCION_INVALIDA`.

#### Scenario: [US-64] CA8 [E4-R1] descripción corta gana sobre TIPO_NO_APLICABLE en una bici
- **WHEN** B-005 es BICI DISPONIBLE (fallan a la vez R1 y R2) y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: BATERIA, descripcion: "mal"}
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-005 sigue DISPONIBLE

#### Scenario: [US-66] CA8 [E4-R1] descripción corta gana sobre INCIDENCIA_DUPLICADA
- **WHEN** u1 ya reportó LUCES en B-004 (ABIERTA) (fallan a la vez R1 y R3) y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "mal"}
- **THEN** responde 422 con code `DESCRIPCION_INVALIDA` y B-004 sigue DISPONIBLE

### Requirement: [E4-R2] BATERIA solo sobre un patinete
El sistema MUST rechazar con 422 `TIPO_NO_APLICABLE` el reporte de tipo `BATERIA` sobre una bici. R2 se comprueba después de R1 y antes de R3 y R4 (D-038). Los escenarios de reportar BATERIA y otros tipos sobre un patinete son del change e4-cola.

#### Scenario: [US-68] CA7 [E4-R2] TIPO_NO_APLICABLE gana sobre el límite diario
- **WHEN** B-005 es BICI DISPONIBLE y u1 tiene 5 incidencias hoy (fallan a la vez R2 y R4) y hace POST /api/vehiculos/B-005/incidencias {tipo: BATERIA, descripcion: "Sin batería"} (sería la 6.ª del día)
- **THEN** responde 422 con code `TIPO_NO_APLICABLE` y B-005 sigue DISPONIBLE; u1 sigue con 5 incidencias hoy

### Requirement: [E4-R3] Incidencia duplicada del mismo usuario
El sistema MUST rechazar con 409 `INCIDENCIA_DUPLICADA` el reporte de un usuario con el mismo `tipo` sobre el mismo vehículo si ya tiene una incidencia suya sin resolver, es decir ABIERTA o EN_REPARACION. Una RESUELTA no cuenta; otro usuario, otro tipo u otro vehículo tampoco. R3 se comprueba antes que R4: una duplicada que además es la 6.ª del día MUST dar `INCIDENCIA_DUPLICADA` (D-038). Un rechazo no cambia el estado del vehículo.

#### Scenario: [US-66] CA1 [E4-R3] u1 no puede repetir LUCES en B-004 ABIERTA
- **WHEN** u1 ya reportó LUCES en B-004 (ABIERTA) y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
- **THEN** responde 409 con code `INCIDENCIA_DUPLICADA` y B-004 sigue DISPONIBLE

#### Scenario: [US-66] CA2 [E4-R3] u1 no puede repetir LUCES en B-004 EN_REPARACION
- **WHEN** u1 reportó LUCES en B-004 y u4 la pasó a EN_REPARACION (sin resolver) y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera sigue sin encender"}
- **THEN** responde 409 con code `INCIDENCIA_DUPLICADA` y B-004 sigue DISPONIBLE

#### Scenario: [US-66] CA3 [E4-R3] u1 repite LUCES en B-004 tras resolverse
- **WHEN** u1 reportó LUCES en B-004 y u4 la dejó RESUELTA y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera vuelve a fallar"}
- **THEN** responde 201 y la incidencia nueva queda ABIERTA; B-004 sigue DISPONIBLE

#### Scenario: [US-66] CA4 [E4-R3] u2 reporta LUCES en B-004 aunque u1 ya lo hizo
- **WHEN** u1 reportó LUCES en B-004 (ABIERTA) y u2 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"} (otro usuario, la duplicada es solo la suya)
- **THEN** responde 201 y la incidencia de u2 queda ABIERTA; B-004 sigue DISPONIBLE

#### Scenario: [US-66] CA5 [E4-R3] u1 reporta CADENA en B-004 con LUCES abierta
- **WHEN** u1 reportó LUCES en B-004 (ABIERTA) y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: CADENA, descripcion: "Cadena suelta"} (mismo vehículo, otro tipo)
- **THEN** responde 201 y la incidencia CADENA queda ABIERTA; B-004 sigue DISPONIBLE

#### Scenario: [US-66] CA6 [E4-R3] u1 reporta LUCES en B-005 con LUCES abierta en B-004
- **WHEN** u1 reportó LUCES en B-004 (ABIERTA) y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"} (mismo tipo, otro vehículo)
- **THEN** responde 201 y la incidencia LUCES en B-005 queda ABIERTA

#### Scenario: [US-66] CA7 [E4-R3] u1 no puede repetir FRENOS en B-006 AVERIADO
- **WHEN** u1 reportó FRENOS en B-006 (ABIERTA), B-006 está AVERIADO y u1 hace POST /api/vehiculos/B-006/incidencias {tipo: FRENOS, descripcion: "Frenos sin respuesta"} (duplicada GRAVE)
- **THEN** responde 409 con code `INCIDENCIA_DUPLICADA` y B-006 sigue AVERIADO

#### Scenario: [US-68] CA8 [E4-R3] INCIDENCIA_DUPLICADA gana sobre el límite diario
- **WHEN** u1 tiene 5 incidencias hoy, una de ellas LUCES en B-004 ABIERTA (falla a la vez R3 y R4) y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"} (duplicada y 6.ª del día)
- **THEN** responde 409 con code `INCIDENCIA_DUPLICADA` y u1 sigue con 5 incidencias hoy

### Requirement: [E4-R4] Máximo de incidencias por usuario y día natural
El sistema MUST rechazar con 409 `LIMITE_INCIDENCIAS` el reporte de un usuario que ya tiene `incidenciasDiaMax` incidencias creadas en el día natural en Europe/Madrid del reloj (D-037). Cuentan las incidencias de cualquier estado; el límite es por usuario. La 5.ª del día se admite y la 6.ª se rechaza sin guardarse, así que no cuenta. El día cambia a las 00:00:00 hora local.

#### Scenario: [US-68] CA1 [E4-R4] u1 reporta su 5.ª incidencia del día
- **WHEN** u1 tiene 4 incidencias hoy (LUCES B-004, CADENA B-004, OTRO B-004, LUCES B-005) y hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"} (la 5.ª del día; incidencias_dia_max=5)
- **THEN** responde 201 y u1 pasa a 5 incidencias hoy

#### Scenario: [US-68] CA2 [E4-R4] u1 no puede reportar la 6.ª del día
- **WHEN** u1 tiene 5 incidencias hoy (LUCES B-004, CADENA B-004, OTRO B-004, LUCES B-005, CADENA B-005) y hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Ruido al frenar"} (la 6.ª del día)
- **THEN** responde 409 con code `LIMITE_INCIDENCIAS` y u1 sigue con 5 incidencias hoy; la 6.ª rechazada no se guarda

#### Scenario: [US-68] CA3 [E4-R4] u2 reporta aunque u1 haya llegado al límite
- **WHEN** u1 tiene 5 incidencias hoy, u2 solo la semilla del 29-nov y u2 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Ruido al frenar"} (el límite es por usuario)
- **THEN** responde 201 y la incidencia de u2 queda ABIERTA

#### Scenario: [US-68] CA4 [E4-R4] u1 reporta tras el cambio de día natural
- **WHEN** u1 tiene 5 incidencias creadas el 1-dic-2026 entre las 23:10 y las 23:50, el reloj marca 2026-12-02 00:00:00 (cambio de día natural, dentro de 24 h) y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"}
- **THEN** responde 201 y u1 pasa a 1 incidencia hoy (2-dic)

#### Scenario: [US-68] CA5 [E4-R4] u1 no puede reportar a las 23:59:59 del mismo día
- **WHEN** u1 tiene 5 incidencias creadas el 1-dic-2026 a las 00:05, el reloj marca 2026-12-01 23:59:59 y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"}
- **THEN** responde 409 con code `LIMITE_INCIDENCIAS` y u1 sigue con 5 incidencias hoy

#### Scenario: [US-68] CA6 [E4-R4] el día se cuenta en Europe/Madrid
- **WHEN** u1 tiene 5 incidencias creadas el 1-dic-2026 a las 00:30 Europe/Madrid (23:30 UTC del 30-nov), el reloj marca 2026-12-01 09:10 y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: CADENA, descripcion: "Cadena floja"}
- **THEN** responde 409 con code `LIMITE_INCIDENCIAS` y u1 sigue con 5 incidencias hoy
