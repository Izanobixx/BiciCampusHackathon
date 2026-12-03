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

### Requirement: [E4-R2] BATERIA y el resto de tipos se admiten sobre un patinete
El sistema MUST rechazar con 422 `TIPO_NO_APLICABLE` el reporte de tipo `BATERIA` sobre una bici y MUST admitir (201) `BATERIA` y cualquier otro tipo sobre un patinete. El reporte admitido queda ABIERTA con la gravedad de su tipo y no cambia el estado del vehículo (D-038).

#### Scenario: [US-67] CA1 [E4-R2] u1 no puede reportar BATERIA en la bici B-005
- **WHEN** B-005 es BICI DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: BATERIA, descripcion: "Sin batería"}
- **THEN** responde 422 con code `TIPO_NO_APLICABLE` y B-005 sigue DISPONIBLE

#### Scenario: [US-67] CA2 [E4-R2] u1 reporta BATERIA en el patinete P-001
- **WHEN** P-001 es PATINETE DISPONIBLE con batería 100 y u1 hace POST /api/vehiculos/P-001/incidencias {tipo: BATERIA, descripcion: "Batería se agota rápido"}
- **THEN** responde 201 y P-001 sigue DISPONIBLE; gravedad=LEVE

#### Scenario: [US-67] CA3 [E4-R2] u1 reporta LUCES en el patinete P-002
- **WHEN** P-002 es PATINETE DISPONIBLE y u1 hace POST /api/vehiculos/P-002/incidencias {tipo: LUCES, descripcion: "Luz delantera apagada"} (tipo distinto de BATERIA aplicable a patinete)
- **THEN** responde 201 y P-002 sigue DISPONIBLE; gravedad=LEVE

### Requirement: [E4-R6] Una incidencia LEVE no cambia el estado del vehículo
El sistema MUST clasificar como LEVE las incidencias de tipo `BATERIA`, `LUCES`, `CADENA` y `OTRO`, y una incidencia LEVE MUST NOT cambiar el estado del vehículo ni anular una reserva activa ni afectar a un préstamo en curso. `gravedad` va en el cuerpo de la respuesta 201.

#### Scenario: [US-67] CA4 [E4-R6] LUCES en B-004 es LEVE y no cambia el estado
- **WHEN** B-004 está DISPONIBLE y u1 hace POST /api/vehiculos/B-004/incidencias {tipo: LUCES, descripcion: "Luz trasera no enciende"}
- **THEN** responde 201 y B-004 sigue DISPONIBLE; gravedad=LEVE

#### Scenario: [US-67] CA5 [E4-R6] CADENA en B-002 es LEVE y no cambia el estado
- **WHEN** B-002 está DISPONIBLE y u1 hace POST /api/vehiculos/B-002/incidencias {tipo: CADENA, descripcion: "Cadena suelta"}
- **THEN** responde 201 y B-002 sigue DISPONIBLE; gravedad=LEVE

#### Scenario: [US-67] CA6 [E4-R6] OTRO en B-005 es LEVE y no cambia el estado
- **WHEN** B-005 está DISPONIBLE y u1 hace POST /api/vehiculos/B-005/incidencias {tipo: OTRO, descripcion: "Sillín flojo"}
- **THEN** responde 201 y B-005 sigue DISPONIBLE; gravedad=LEVE

#### Scenario: [US-67] CA7 [E4-R6] LEVE de u2 sobre B-007 RESERVADO no anula la reserva
- **WHEN** B-007 está RESERVADO por u1 y u2 hace POST /api/vehiculos/B-007/incidencias {tipo: LUCES, descripcion: "Luz trasera apagada"}
- **THEN** responde 201 y B-007 sigue RESERVADO; la reserva de u1 sigue ACTIVA

#### Scenario: [US-67] CA8 [E4-R6] LEVE sobre B-006 EN_USO no cambia el estado
- **WHEN** u1 tiene un préstamo EN_CURSO de B-006 (EN_USO) y u1 hace POST /api/vehiculos/B-006/incidencias {tipo: LUCES, descripcion: "Luz trasera apagada"}
- **THEN** responde 201 y B-006 sigue EN_USO

### Requirement: [E4-R8] Solo el OPERARIO consulta la cola de incidencias
El sistema MUST responder 409 `ROL_NO_AUTORIZADO` a `GET /api/incidencias` si el usuario de `X-Usuario` no es OPERARIO, aunque sea el autor de la incidencia. El rol se comprueba antes que el filtro `estado`: con rol incorrecto y `estado` inválido responde `ROL_NO_AUTORIZADO` (D-042, D-048).

#### Scenario: [US-73] CA1 [E4-R8] u1 no puede consultar la cola
- **WHEN** el estado es el semilla (incidencia de B-060 ABIERTA) y u1 hace GET /api/incidencias
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-73] CA2 [E4-R8] u5 no puede consultar la cola
- **WHEN** el estado es el semilla y u5 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-73] CA3 [E4-R8] u2 no puede consultar la cola aunque reportó la incidencia
- **WHEN** el estado es el semilla, u2 reportó la incidencia de B-060 y u2 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-73] CA4 [E4-R8] u1 no puede consultar la cola con su incidencia EN_REPARACION
- **WHEN** u1 reportó LUCES en B-004 (ABIERTA), u4 la pasó a EN_REPARACION y u1 hace GET /api/incidencias
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-73] CA5 [E4-R8] el rol gana sobre el estado en minúsculas
- **WHEN** el estado es el semilla (rol incorrecto y estado inválido a la vez) y u1 hace GET /api/incidencias?estado=abierta (minúsculas)
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-73] CA6 [E4-R8] el rol gana sobre el estado CERRADA
- **WHEN** el estado es el semilla (rol incorrecto y estado inválido a la vez) y u5 hace GET /api/incidencias?estado=CERRADA
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

### Requirement: [E4-R8] La cola se filtra por estado y sin filtro lista todas
El sistema MUST responder 200 `{ incidencias: [...] }` a `GET /api/incidencias` del OPERARIO. Con `estado` igual a `ABIERTA`, `EN_REPARACION` o `RESUELTA` MUST listar solo las incidencias de ese estado; sin `estado` MUST listar todas, también las RESUELTA (D-042, D-043). Un `estado` desconocido, vacío o en minúsculas MUST dar 422 `PARAMETRO_INVALIDO` (D-042, D-059).

#### Scenario: [US-73] CA7 [E4-R8] u4 ve las 2 incidencias ABIERTA
- **WHEN** el estado es el semilla, u1 reportó LUCES en B-004 (ABIERTA) y u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con lista B-060 y B-004 (2 incidencias ABIERTA)

#### Scenario: [US-73] CA8 [E4-R8] u4 filtra por EN_REPARACION y ve solo B-060
- **WHEN** en la semilla la incidencia de B-060 está EN_REPARACION y la incidencia LUCES de B-004 está ABIERTA y u4 hace GET /api/incidencias?estado=EN_REPARACION
- **THEN** responde 200 con lista solo B-060

#### Scenario: [US-74] CA7 [E4-R8] sin estado u4 ve las 3 incidencias
- **WHEN** el estado es el semilla, u1 reportó LUCES en B-004 (EN_REPARACION), u2 reportó CADENA en B-005 (RESUELTA) y u4 hace GET /api/incidencias (sin estado)
- **THEN** responde 200 con lista B-060 ABIERTA, B-004 EN_REPARACION y B-005 RESUELTA (3 incidencias)

#### Scenario: [US-74] CA8 [E4-R8] u4 no puede filtrar por CERRADA
- **WHEN** el estado es el semilla y u4 hace GET /api/incidencias?estado=CERRADA
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

#### Scenario: [US-76] CA8 [E4-R8] u4 no puede filtrar la cola por abierta en minúsculas
- **WHEN** el estado es el semilla y u4 hace GET /api/incidencias?estado=abierta (minúsculas)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO`

### Requirement: [E4-R10] Orden de la cola por gravedad y antigüedad
El sistema MUST ordenar la cola con las GRAVE antes que las LEVE y, dentro de cada gravedad, la más antigua primero por `creadaEn` (instante, no texto). En un empate de `creadaEn` MUST desempatar por `id` de incidencia ascendente (D-043, D-093). Las RESUELTA entran en la cola si no hay filtro de `estado`.

#### Scenario: [US-74] CA1 [E4-R10] la GRAVE del 29-nov va antes que la LEVE de hoy
- **WHEN** en la semilla B-060 tiene una GRAVE ABIERTA creada el 29-nov-2026, u1 reportó LUCES en B-004 a las 09:10 y u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con orden=B-060,B-004

#### Scenario: [US-74] CA2 [E4-R10] las GRAVE van antes que la LEVE
- **WHEN** en la semilla u1 reportó LUCES en B-004 a las 09:10 (LEVE), u2 reportó PINCHAZO en B-003 a las 09:30 (GRAVE), el reloj marca 09:40 y u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con orden=B-060,B-003,B-004

#### Scenario: [US-74] CA3 [E4-R10] entre GRAVE va primero la más antigua
- **WHEN** en la semilla B-060 tiene una GRAVE del 29-nov, u2 reportó PINCHAZO en B-003 a las 09:30 (GRAVE), el reloj marca 09:40 y u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con orden=B-060,B-003 (entre GRAVE, la más antigua primero)

#### Scenario: [US-74] CA4 [E4-R10] entre LEVE va primero la más antigua
- **WHEN** en la semilla u1 reportó LUCES en B-004 a las 09:10 y u2 reportó CADENA en B-005 a las 09:20 (ambas LEVE), el reloj marca 09:30 y u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con orden=B-060,B-004,B-005 (entre LEVE, la más antigua primero)

#### Scenario: [US-74] CA5 [E4-R10] el empate de creadaEn se desempata por id de incidencia
- **WHEN** en la semilla u1 reportó LUCES en B-004 y u2 reportó CADENA en B-005 con el mismo creadaEn 2026-12-01 09:10:00, en ese orden, y u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con orden=B-060,B-004,B-005 (empate de creadaEn, desempate por id de incidencia ascendente)

#### Scenario: [US-74] CA6 [E4-R10] sin estado la RESUELTA entra en la cola
- **WHEN** en la semilla u1 reportó LUCES en B-004 y u4 la dejó RESUELTA y u4 hace GET /api/incidencias (sin estado)
- **THEN** responde 200 con lista B-060 y B-004 (la RESUELTA entra); orden=B-060,B-004

### Requirement: [E4-R9] El ciclo ABIERTA, EN_REPARACION, RESUELTA no admite saltos ni vuelta atrás
El sistema MUST aceptar en `PATCH /api/incidencias/:id` solo las transiciones ABIERTA a EN_REPARACION y EN_REPARACION a RESUELTA, y MUST rechazar con 409 `TRANSICION_INVALIDA` cualquier otra: un salto de ABIERTA a RESUELTA, una vuelta atrás o pasar al mismo estado. Un rechazo no cambia la incidencia ni el estado del vehículo (D-042). Los efectos de una transición válida sobre el vehículo (R11) son del change e4-efectos.

#### Scenario: [US-75] CA1 [E4-R9] u4 no puede saltar de ABIERTA a RESUELTA
- **WHEN** la incidencia de B-060 está ABIERTA y u4 cambia el estado de la incidencia de B-060 a RESUELTA (salto)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue ABIERTA; B-060 sigue AVERIADO

#### Scenario: [US-75] CA2 [E4-R9] u4 no puede volver de EN_REPARACION a ABIERTA
- **WHEN** la incidencia de B-060 está EN_REPARACION y u4 cambia el estado de la incidencia de B-060 a ABIERTA (vuelta atrás)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue EN_REPARACION

#### Scenario: [US-75] CA3 [E4-R9] u4 no puede volver de RESUELTA a EN_REPARACION
- **WHEN** la incidencia de B-060 está RESUELTA y u4 cambia el estado de la incidencia de B-060 a EN_REPARACION (vuelta atrás)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue RESUELTA

#### Scenario: [US-75] CA4 [E4-R9] u4 no puede volver de RESUELTA a ABIERTA
- **WHEN** la incidencia de B-060 está RESUELTA y u4 cambia el estado de la incidencia de B-060 a ABIERTA (vuelta atrás)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue RESUELTA

#### Scenario: [US-75] CA5 [E4-R9] u4 no puede pasar EN_REPARACION al mismo estado
- **WHEN** la incidencia de B-060 está EN_REPARACION y u4 cambia el estado de la incidencia de B-060 a EN_REPARACION (mismo estado)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue EN_REPARACION

#### Scenario: [US-75] CA6 [E4-R9] u4 no puede pasar ABIERTA al mismo estado
- **WHEN** la incidencia de B-060 está ABIERTA y u4 cambia el estado de la incidencia de B-060 a ABIERTA (mismo estado)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue ABIERTA

#### Scenario: [US-75] CA7 [E4-R9] u4 no puede pasar RESUELTA al mismo estado
- **WHEN** la incidencia de B-060 está RESUELTA y u4 cambia el estado de la incidencia de B-060 a RESUELTA (mismo estado)
- **THEN** responde 409 con code `TRANSICION_INVALIDA` y la incidencia de B-060 sigue RESUELTA

### Requirement: [E4-R8] Solo el OPERARIO cambia el estado de una incidencia
El sistema MUST responder 409 `ROL_NO_AUTORIZADO` a `PATCH /api/incidencias/:id` si el usuario de `X-Usuario` no es OPERARIO, aunque sea el autor de la incidencia. El rol se comprueba antes que la entrada, la existencia y la transición (D-042, D-048). Un rechazo no cambia la incidencia.

#### Scenario: [US-76] CA1 [E4-R8] u1 no puede cambiar el estado de la incidencia
- **WHEN** la incidencia de B-060 está ABIERTA y u1 cambia el estado de la incidencia de B-060 a EN_REPARACION
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la incidencia de B-060 sigue ABIERTA

#### Scenario: [US-76] CA2 [E4-R8] u5 no puede cambiar el estado de la incidencia
- **WHEN** la incidencia de B-060 está ABIERTA y u5 cambia el estado de la incidencia de B-060 a EN_REPARACION
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la incidencia de B-060 sigue ABIERTA

#### Scenario: [US-76] CA3 [E4-R8] u2 no puede cambiar el estado de la incidencia que reportó
- **WHEN** la incidencia de B-060 está ABIERTA, reportada por u2, y u2 cambia el estado de la incidencia de B-060 a EN_REPARACION
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la incidencia de B-060 sigue ABIERTA

#### Scenario: [US-75] CA8 [E4-R8] el rol gana sobre la transición inválida
- **WHEN** la incidencia de B-060 está ABIERTA (falla a la vez el rol y la transición) y u1 cambia el estado de la incidencia de B-060 a RESUELTA (salto)
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la incidencia de B-060 sigue ABIERTA

### Requirement: [E4-R9] Entrada válida y existencia al cambiar el estado
El sistema MUST validar el cuerpo `{ estado }` de `PATCH /api/incidencias/:id` después del rol y antes de la existencia: un `estado` ausente, fuera de `ABIERTA`, `EN_REPARACION` y `RESUELTA` o en minúsculas MUST dar 422 `PARAMETRO_INVALIDO`, y una incidencia inexistente MUST dar 404 `NO_ENCONTRADO`. El orden es rol, entrada, existencia y transición (D-013, D-042, D-048). El éxito responde 200 con `{ incidencia }`.

#### Scenario: [US-76] CA4 [E4-R9] u4 no puede cambiar a CERRADA
- **WHEN** la incidencia de B-060 está ABIERTA y u4 cambia el estado de la incidencia de B-060 a CERRADA (fuera del enum)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y la incidencia de B-060 sigue ABIERTA

#### Scenario: [US-76] CA5 [E4-R9] u4 no encuentra la incidencia INC-999
- **WHEN** la incidencia INC-999 no existe y u4 cambia el estado de la incidencia INC-999 a EN_REPARACION
- **THEN** responde 404 con code `NO_ENCONTRADO`

#### Scenario: [US-76] CA6 [E4-R9] u4 no puede cambiar a en_reparacion en minúsculas
- **WHEN** la incidencia de B-060 está ABIERTA y u4 cambia el estado de la incidencia de B-060 a "en_reparacion" (minúsculas en el cuerpo)
- **THEN** responde 422 con code `PARAMETRO_INVALIDO` y la incidencia de B-060 sigue ABIERTA

#### Scenario: [US-76] CA7 [E4-R9] el rol gana sobre el estado fuera del enum
- **WHEN** la incidencia de B-060 está ABIERTA (rol incorrecto y estado fuera del enum a la vez) y u1 cambia el estado de la incidencia de B-060 a CERRADA
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO` y la incidencia de B-060 sigue ABIERTA

### Requirement: [E4-PANEL] Solo el GESTOR consulta el panel
El sistema MUST responder 409 `ROL_NO_AUTORIZADO` a `GET /api/panel` si el usuario de `X-Usuario` no es GESTOR (u1 a u4 en la semilla). Sin `X-Usuario` responde 422 `PARAMETRO_INVALIDO` (D-097). El rol se comprueba contra la columna `usuarios.rol` (D-036).

#### Scenario: [US-60] CA2 [E4-PANEL] u1 recibe ROL_NO_AUTORIZADO en el panel
- **WHEN** el estado es el semilla y u1 hace GET /api/panel
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

#### Scenario: [US-60] CA3 [E4-PANEL] u4 recibe ROL_NO_AUTORIZADO en el panel
- **WHEN** el estado es el semilla y u4 hace GET /api/panel
- **THEN** responde 409 con code `ROL_NO_AUTORIZADO`

### Requirement: [E4-PANEL] El panel muestra los indicadores de la flota
El sistema MUST responder 200 a `GET /api/panel` del GESTOR con `disponibilidad`, `vehiculosDisponibles`, `vehiculosOperativos`, `viajesHoy`, `ingresosHoy` (en céntimos, D-000), `incidenciasAbiertas` (`{ total, grave, leve }`, con las ABIERTA y EN_REPARACION) y `top3` (D-045, D-036). Con el estado semilla y el reloj a 2026-12-01 09:10 la respuesta MUST ser la de un día sin actividad.

#### Scenario: [US-60] CA1 [E4-PANEL] u5 ve el panel con el estado semilla
- **WHEN** el estado es el semilla, el reloj marca 2026-12-01 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=100,0 % (79 de 79); viajesHoy=0; ingresosHoy=0; incidenciasAbiertas=1 (GRAVE=1; LEVE=0); top3=[]

### Requirement: [E4-PANEL] Disponibilidad de la flota con un decimal half-up
El sistema MUST calcular `disponibilidad` como los vehículos DISPONIBLE entre (vehículos totales menos AVERIADO), por 100, redondeada a 1 decimal con half-up (D-049). Un vehículo RESERVADO o EN_USO cuenta en el denominador y no en el numerador. Si el denominador es 0, `disponibilidad` MUST ser 0,0 (D-045).

#### Scenario: [US-60] CA4 [E4-PANEL] disponibilidad 98,7 % tras desbloquear B-001
- **WHEN** u1 desbloquea B-001 a las 09:10 y B-001 está EN_USO y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=98,7 % (78 de 79); viajesHoy=1

#### Scenario: [US-60] CA5 [E4-PANEL] disponibilidad 97,5 % con B-001 y B-002 EN_USO
- **WHEN** u1 y u2 desbloquean B-001 y B-002 (EN_USO) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=97,5 % (77 de 79); viajesHoy=2

#### Scenario: [US-60] CA6 [E4-PANEL] una reserva sin desbloquear no cuenta como viaje
- **WHEN** u1 reserva B-001 (RESERVADO, sin desbloquear) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=98,7 % (78 de 79); viajesHoy=0

#### Scenario: [US-60] CA7 [E4-PANEL] disponibilidad 0,0 % con los 80 vehículos AVERIADO
- **WHEN** los 80 vehículos están AVERIADO (0 DISPONIBLE y denominador 0) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=0,0 % (0 de 0)

#### Scenario: [US-60] CA8 [E4-PANEL] disponibilidad 98,8 % redondeada half-up con 79 de 80
- **WHEN** la incidencia de B-060 está RESUELTA y B-060 DISPONIBLE en ST-08 (80 vehículos), u1 desbloquea B-001 (EN_USO) y u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad=98,8 % (79 de 80; 98,75 redondeado half-up); viajesHoy=1

### Requirement: [E4-PANEL] Viajes e ingresos del día natural
El sistema MUST contar en `viajesHoy` los préstamos, EN_CURSO o FINALIZADO, cuyo `inicio` cae en el día natural en Europe/Madrid del reloj (de 00:00:00 inclusive a 24:00:00 exclusive). El sistema MUST sumar en `ingresosHoy`, en céntimos, `importeCent` más `recargoCent` de los préstamos FINALIZADO cuyo `fin` cae en ese día; un préstamo EN_CURSO no ingresa. Viaje e ingreso se cuentan cada uno por su propia fecha (D-045, D-036).

#### Scenario: [US-61] CA1 [E4-PANEL] ingresosHoy=200 con un viaje de 10 min finalizado
- **WHEN** u1 desbloqueó P-001 a las 09:00 y lo devolvió a las 09:10 en ST-01 (10 min, importeCent=200) y u5 hace GET /api/panel
- **THEN** responde 200 con ingresosHoy=200; viajesHoy=1

#### Scenario: [US-61] CA2 [E4-PANEL] ingresosHoy=1100 con un viaje excedido de 250 min
- **WHEN** u1 desbloqueó P-001 a las 07:10 y lo devolvió a las 11:20 en ST-01 (250 min, excedido; importeCent=600; recargoCent=500), el reloj marca 11:25, con tope_diario_cent=600 y recargo_cent=500, y u5 hace GET /api/panel
- **THEN** responde 200 con ingresosHoy=1100; viajesHoy=1

#### Scenario: [US-61] CA3 [E4-PANEL] un préstamo EN_CURSO cuenta como viaje y no como ingreso
- **WHEN** u1 tiene un préstamo EN_CURSO de P-001 desde las 09:00 (sin finalizar) y u5 hace GET /api/panel
- **THEN** responde 200 con ingresosHoy=0; viajesHoy=1

#### Scenario: [US-61] CA4 [E4-PANEL] un préstamo del 30-nov no cuenta hoy
- **WHEN** el préstamo de u1 con B-001 se inició el 30-nov-2026 21:50 y se finalizó el 30-nov-2026 21:59 y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=0; ingresosHoy=0

#### Scenario: [US-61] CA5 [E4-PANEL] el ingreso cuenta el día del fin y el viaje el día del inicio
- **WHEN** el préstamo de u1 con B-001 se inició el 30-nov-2026 21:30 y se finalizó el 1-dic-2026 09:00 (690 min, excedido; importeCent=600; recargoCent=500), con tope_diario_cent=600 y recargo_cent=500, y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=0; ingresosHoy=1100

#### Scenario: [US-61] CA6 [E4-PANEL] un préstamo iniciado a las 00:00:00 cuenta como viaje de hoy
- **WHEN** el préstamo FINALIZADO de P-001 de u1 se inició el 1-dic-2026 00:00:00 y se finalizó a las 00:10:00 (importeCent=200), el reloj marca 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=1; ingresosHoy=200

#### Scenario: [US-61] CA7 [E4-PANEL] un préstamo iniciado a las 23:59:59 del día anterior no cuenta como viaje
- **WHEN** el préstamo FINALIZADO de P-001 de u1 se inició el 30-nov-2026 23:59:59 y se finalizó el 1-dic-2026 00:09:59 (importeCent=200), el reloj marca 09:10 y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=0; ingresosHoy=200

#### Scenario: [US-61] CA8 [E4-PANEL] un viaje con GRAVE del titular suma viaje y 0 de ingresos
- **WHEN** u1 sin bono desbloqueó P-002 a las 09:00, reportó PINCHAZO (GRAVE) a las 09:05 y lo devolvió a las 09:10 en ST-01 (importeCent=0; recargoCent=0) y u5 hace GET /api/panel
- **THEN** responde 200 con viajesHoy=1; ingresosHoy=0

### Requirement: [E4-PANEL] Top 3 de estaciones con más salidas en 168 horas
El sistema MUST devolver en `top3` hasta 3 estaciones, ordenadas por salidas descendente y, en empate, por id de estación ascendente. Una salida es un préstamo, EN_CURSO o FINALIZADO, con `estacionOrigenId` en esa estación. Solo cuentan las salidas con `inicio` posterior al reloj menos 168 horas: una salida hace exactamente 168 h no cuenta (D-045, D-054, D-057). Cada elemento lleva `estacionId`, `nombre` y `salidas`; sin salidas, `top3` es `[]`.

#### Scenario: [US-62] CA1 [E4-PANEL] top3=ST-01,ST-06,ST-03 con 3, 2 y 1 salidas
- **WHEN** hay préstamos de los últimos 7 días con salida en ST-01 (3), ST-06 (2) y ST-03 (1) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01,ST-06,ST-03

#### Scenario: [US-62] CA2 [E4-PANEL] ST-05 con 1 salida queda fuera del top3
- **WHEN** hay préstamos de los últimos 7 días con salida en ST-01 (4), ST-06 (3), ST-03 (2) y ST-05 (1) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01,ST-06,ST-03; ST-05 queda fuera

#### Scenario: [US-62] CA3 [E4-PANEL] las salidas de hace 8 días no cuentan
- **WHEN** hay 5 préstamos con salida en ST-02 el 23-nov-2026 09:10 (8 días antes) y 1 salida en ST-01 el 1-dic y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01

#### Scenario: [US-62] CA4 [E4-PANEL] un préstamo EN_CURSO cuenta para el top3
- **WHEN** u1 desbloquea B-001 de ST-01 a las 09:10 (EN_USO) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01

#### Scenario: [US-62] CA5 [E4-PANEL] el empate se desempata por id de estación
- **WHEN** hay préstamos de los últimos 7 días con 2 salidas cada una en ST-05, ST-03, ST-08 y ST-01 (empate) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-01,ST-03,ST-05 (desempate por id de estación); ST-08 queda fuera

#### Scenario: [US-62] CA6 [E4-PANEL] una salida hace exactamente 168 h no cuenta
- **WHEN** hay 1 préstamo con salida en ST-02 el 24-nov-2026 09:10:00 (exactamente 168 h antes del reloj 09:10) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=[]

#### Scenario: [US-62] CA7 [E4-PANEL] una salida hace 167 h 59 min 59 s sí cuenta
- **WHEN** hay 1 préstamo con salida en ST-04 el 24-nov-2026 09:10:01 (167 h 59 min 59 s antes del reloj 09:10) y u5 hace GET /api/panel
- **THEN** responde 200 con top3=ST-04

### Requirement: [E4-R5] Una incidencia GRAVE deja AVERIADO el vehículo y anula la reserva
El sistema MUST dejar AVERIADO un vehículo DISPONIBLE o RESERVADO al admitir (201) una incidencia GRAVE, y el 201 MUST devolver `vehiculo.estado` ya actualizado. Si estaba RESERVADO, la reserva ACTIVA MUST pasar a `ANULADA` (D-040). Sobre un AVERIADO o un EN_USO la GRAVE se admite sin cambiar el estado (el efecto al devolver es de e4-efectos). Un reporte rechazado no cambia nada (D-038).

#### Scenario: [US-69] CA1 [E4-R5] PINCHAZO en B-003 lo deja AVERIADO
- **WHEN** B-003 está DISPONIBLE en ST-01 y u1 hace POST /api/vehiculos/B-003/incidencias {tipo: PINCHAZO, descripcion: "Rueda delantera pinchada"}
- **THEN** responde 201 y B-003 pasa a AVERIADO; gravedad=GRAVE

#### Scenario: [US-69] CA2 [E4-R5] FRENOS en B-001 lo deja AVERIADO
- **WHEN** B-001 está DISPONIBLE y u1 hace POST /api/vehiculos/B-001/incidencias {tipo: FRENOS, descripcion: "Freno delantero flojo"}
- **THEN** responde 201 y B-001 pasa a AVERIADO; gravedad=GRAVE

#### Scenario: [US-69] CA3 [E4-R5] FRENOS en el patinete P-002 lo deja AVERIADO
- **WHEN** P-002 es un PATINETE DISPONIBLE y u1 hace POST /api/vehiculos/P-002/incidencias {tipo: FRENOS, descripcion: "Freno trasero sin respuesta"}
- **THEN** responde 201 y P-002 pasa a AVERIADO; gravedad=GRAVE

#### Scenario: [US-69] CA4 [E4-R5] GRAVE de u2 sobre B-007 RESERVADO anula la reserva de u1
- **WHEN** B-007 está RESERVADO por u1 (reserva ACTIVA, 09:10) y u2 hace POST /api/vehiculos/B-007/incidencias {tipo: FRENOS, descripcion: "Frenos rotos"}
- **THEN** responde 201 y B-007 pasa a AVERIADO; la reserva de u1 queda ANULADA

#### Scenario: [US-69] CA5 [E4-R5] u1 reserva B-008 tras anularse su reserva de B-007
- **WHEN** B-007 está AVERIADO tras la GRAVE de u2, la reserva de u1 está anulada, u1 no tiene reserva ni préstamo y u1 hace POST /api/vehiculos/B-008/reservar
- **THEN** responde 201 y B-008 pasa a RESERVADO

#### Scenario: [US-69] CA6 [E4-R5] u1 no puede desbloquear B-007 anulada
- **WHEN** B-007 está RESERVADO por u1, una GRAVE de u2 lo deja AVERIADO y anula la reserva y u1 hace POST /api/vehiculos/B-007/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-007 sigue AVERIADO

### Requirement: [E4-R7] Un vehículo AVERIADO no se puede reservar ni desbloquear
El sistema MUST responder 409 `VEHICULO_NO_DISPONIBLE` a reservar o desbloquear un vehículo AVERIADO por una incidencia GRAVE, sea quien sea el reportero, y el vehículo MUST seguir AVERIADO (E2-R2). El cobro a cero del viaje del titular con una GRAVE en curso es de e4-efectos (US-71).

#### Scenario: [US-69] CA7 [E4-R7] u2 no puede reservar B-003 AVERIADO
- **WHEN** B-003 está AVERIADO por el PINCHAZO de u1, u2 no tiene reserva ni préstamo y u2 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-003 sigue AVERIADO

#### Scenario: [US-69] CA8 [E4-R7] u1 no puede desbloquear B-003 AVERIADO
- **WHEN** B-003 está AVERIADO por el PINCHAZO de u2, u1 no tiene reserva y u1 hace POST /api/vehiculos/B-003/desbloquear
- **THEN** responde 409 con code `VEHICULO_NO_DISPONIBLE` y B-003 sigue AVERIADO
