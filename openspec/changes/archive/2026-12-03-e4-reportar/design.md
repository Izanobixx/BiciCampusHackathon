# Diseño del change e4-reportar

## Endpoints
- POST /api/vehiculos/:id/incidencias, cuerpo `{ tipo, descripcion }`. Zod valida `:id` con forma `B-nnn` o `P-nnn`, `req.usuario` presente y `tipo` en el enum `FRENOS | PINCHAZO | BATERIA | LUCES | CADENA | OTRO`; si no, 422 `PARAMETRO_INVALIDO`. `descripcion` se valida en dominio (no con zod): se lee como `unknown`.
- Éxito, 201: `{ incidencia: { id, vehiculoId, usuarioId, tipo, gravedad, descripcion, estado: "ABIERTA", creadaEn }, vehiculo: { id, estado } }`. `descripcion` va recortada; `creadaEn` es `now.toISOString()`; `estado` del vehículo es el actual. `gravedad`: FRENOS y PINCHAZO GRAVE, el resto LEVE.
- Errores `{ code, message }` ya en el catálogo de `errors.ts`: 422 `PARAMETRO_INVALIDO`, `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE`; 404 `NO_ENCONTRADO`; 409 `INCIDENCIA_DUPLICADA`, `LIMITE_INCIDENCIAS`.
- Sin restricción de horario ni de rol (u1 a u5 reportan). Alta e inserción en una transacción de SQLite; un rechazo no guarda nada.

## Orden de validación
- Entrada (usuario, id, tipo) 422 `PARAMETRO_INVALIDO`; después R1 descripción 422 (no necesita el recurso, D-013); después 404 del vehículo; después R2, R3, R4 (D-038).
- R1: `typeof` string, recorte con `trim()` y longitud en caracteres (`Array.from`) entre `descripcionMin` y `descripcionMax`. Un valor que no es texto o falta da `DESCRIPCION_INVALIDA`.
- R3: misma terna usuario, vehículo y tipo con estado ABIERTA o EN_REPARACION. R4: incidencias del usuario (cualquier estado) con el mismo día natural en Europe/Madrid que `now`; si ya hay `incidenciasDiaMax`, rechaza.

## Parámetros
- De `negocio.ts`: descripcionMin, descripcionMax, incidenciasDiaMax. No falta ninguno.

## Decisiones
- D-001, D-003, D-009, D-013, D-016, D-037, D-038, D-039, D-046, D-071, D-097.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` devuelve `{ app, db }` con la semilla (incidencia GRAVE FRENOS de u2 sobre B-060 el 29-nov). Hora con X-Reloj (`2026-12-01T09:10:00+01:00` por defecto) y usuario con X-Usuario. No hace falta ampliarlo.
- Estados de partida por SQL sobre `db` (tabla `incidencias`: `vehiculo_id`, `usuario_id`, `tipo`, `gravedad`, `estado`, `descripcion`, `creada` en ISO): incidencias previas de u1 (US-66, US-68), EN_REPARACION y RESUELTA (US-66 CA2 y CA3, sin PATCH todavía) y `UPDATE vehiculos SET estado = 'AVERIADO'` en B-006 (US-66 CA7). "Incidencias hoy" se comprueba con `SELECT COUNT(*)` por `usuario_id` y día.
- El 201 se comprueba con el cuerpo y con la fila insertada; los rechazos, con que el recuento y el estado del vehículo no cambian.

## Fuera de alcance
- R5 y R7 (GRAVE deja AVERIADO, anula la reserva y no cobra, e4-panel y e4-efectos): en este change una GRAVE solo se guarda y no cambia el estado del vehículo.
- R2 sobre patinete y R6 (e4-cola), cola, cambio de estado y R11 (e4-cola), panel (e4-panel), pantallas (e4-web) y la columna `resueltaEn`.
