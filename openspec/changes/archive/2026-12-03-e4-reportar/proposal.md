# Propuesta del change e4-reportar

## Por qué
Cualquier usuario debe poder avisar de un problema en un vehículo (E4). Este change abre la capacidad `incidencias` con el alta y sus reglas de validación, que son la base de la cola, el panel y los efectos sobre el vehículo de los changes siguientes.

## Qué cambia
- Nuevo endpoint POST /api/vehiculos/:id/incidencias, abierto a u1 a u5, que guarda la incidencia ABIERTA con su gravedad derivada del tipo.
- Validación de entrada (usuario, id, tipo) y de la descripción de 5 a 200 caracteres, recortada y contada en caracteres.
- Rechazo de la incidencia duplicada del mismo usuario y del exceso de 5 incidencias por usuario y día natural en Europe/Madrid.
- La comprobación de `BATERIA` sobre una bici (R2) entra solo en lo que fija el orden de validación frente al límite diario.

## Historias y reglas
- US-63, US-64, US-65, US-66 y US-68: 40 escenarios.
- Reglas: E4-R1, E4-R2 (solo precedencia), E4-R3 y E4-R4.
- Decisiones: D-037, D-038, D-039, D-046 y las de entrada y roles D-009, D-013, D-071, D-097.

## Impacto
- Capacidad nueva `incidencias` (openspec/specs/incidencias/spec.md al archivar).
- `apps/api`: router nuevo y registro en `app.ts`. La tabla `incidencias` y los códigos de error ya existen.
- Ninguna capacidad existente cambia: una GRAVE todavía no altera el estado del vehículo ni los préstamos (e4-panel y e4-efectos). e4-cola completa R2 sobre patinete y R6, y añadirá sus escenarios al requisito de R2 con un MODIFIED.
