# Diseño del change e4-cola

## Endpoints
- GET /api/incidencias?estado=: 200 `{ incidencias: [{ id, vehiculoId, usuarioId, tipo, gravedad, descripcion, estado, creadaEn }] }`. `estado` opcional (zod enum `ABIERTA | EN_REPARACION | RESUELTA`; vacío o minúsculas es 422). Sin `estado`, todas.
- PATCH /api/incidencias/:id, cuerpo `{ estado }` (D-066: ruta y status los fija el arquitecto). 200 `{ incidencia }` con la forma de arriba. Solo ABIERTA a EN_REPARACION y EN_REPARACION a RESUELTA; actualiza la incidencia sin tocar el vehículo (R11 es de e4-efectos).
- Id público de incidencia: `INC-nnn` (número de fila con 3 dígitos). Se aplica también al `id` del 201 de POST /api/vehiculos/:id/incidencias, hoy numérico. `:id` mal formado es 422 `PARAMETRO_INVALIDO`.
- Errores `{ code, message }` ya en `errors.ts`: 409 `ROL_NO_AUTORIZADO`, `TRANSICION_INVALIDA`; 422 `PARAMETRO_INVALIDO`; 404 `NO_ENCONTRADO`. R2 y R6 de POST ya funcionan desde e4-reportar: US-67 solo los fija con tests.

## Orden de validación
- GET: `X-Usuario` (422, D-097), rol OPERARIO (409), `estado` (422). El rol gana (D-048).
- PATCH: `X-Usuario` (422), rol OPERARIO (409), entrada `:id` y `estado` (422), incidencia existente (404), transición (409). 422 antes que 404 (D-013) y rol antes que todo (D-042, D-048).
- Rol: columna `usuarios.rol = 'OPERARIO'`; no es u4 fijo.

## Parámetros
- Ninguno de `negocio.ts`.

## Decisiones
- D-013, D-031, D-042, D-043, D-048, D-059, D-066, D-093, D-097.

## Arnés de test
- `nuevaApp()` de `src/arnes.ts` ya devuelve `{ app, db }` sembrada (B-060 con GRAVE FRENOS de u2, creada `2026-11-29T10:00:00+01:00`, id de fila 1, es `INC-001`). Hora con X-Reloj y usuario con X-Usuario. No hace falta ampliarlo.
- Estados de partida por SQL sobre `db` (tabla `incidencias`: `vehiculo_id`, `usuario_id`, `tipo`, `gravedad`, `estado`, `descripcion`, `creada`): incidencias de u1 y u2, `UPDATE incidencias SET estado` y mismo `creada` para el empate (US-74 CA5). B-007 RESERVADO y B-006 EN_USO (US-67 CA7 y CA8) con POST reservar y desbloquear de e2.
- El id para PATCH se lee con `SELECT id FROM incidencias WHERE vehiculo_id = ?` y se formatea `INC-` más el número con 3 dígitos; INC-999 no existe.
- El orden se comprueba con `incidencias.map(i => i.vehiculoId)`; los rechazos, con que la fila no cambia.

## Fuera de alcance
- Efectos sobre el vehículo al pasar a EN_REPARACION o RESUELTA (R11, batería a 100) y los escenarios de éxito de US-77 y US-78 (e4-efectos).
- R5 y R7 (GRAVE deja AVERIADO y no cobra) y panel (e4-panel, e4-efectos); pantallas (e4-web).
