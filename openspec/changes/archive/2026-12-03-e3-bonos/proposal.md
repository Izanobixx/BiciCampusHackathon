# Propuesta: e3-bonos

## Por qué
E3 ya cobra los viajes y aplica el bono vigente (change e3-tarifas), pero los bonos solo existen en la semilla. Falta que un usuario pueda contratar el suyo.

## Qué cambia
- Nuevo POST /api/usuarios/:id/bonos con `{ tipo, desde }`: crea un bono de 30 días (`hasta` = `desde` + 29 días) y responde 201 con `bono`.
- Validación: `tipo` BASICO o PLUS, `desde` en `YYYY-MM-DD` real y no anterior a hoy (día natural Europe/Madrid, D-105), y sin solape con otro bono del usuario. Precedencia `PARAMETRO_INVALIDO`, `FECHA_NO_PERMITIDA`, `BONO_YA_ACTIVO`.

## Historias y reglas
- US-50 (E3-R6, contratar con fecha permitida), US-51 (E3-R6, tipo y fecha mal formados) y US-52 (E3-R7, solape de bonos).
- 2 requisitos y 22 escenarios, en la capacidad `tarifas`.
- Decisiones: D-105 (cierra D-002), D-106 y D-108.

## Impacto
- `tarifas`: se añaden E3-R6 y E3-R7 a la spec existente (ADDED); los requisitos E3-R1 a E3-R5 no cambian.
- Los bonos creados aquí los leen sin cambios el cálculo del cobro (`bonosDe`) y, más adelante, "Mi cuenta".
- Este change ya aplica D-108 en el endpoint: X-Usuario obligatorio (422 `PARAMETRO_INVALIDO` si falta) y `NO_ES_TITULAR` (409) si no coincide con `:id`, en ese orden y antes de validar el cuerpo. Los escenarios de ese acceso son de e3-cuenta (US-53 a US-56) y no están en esta spec.
- Sin nuevos parámetros en `negocio.ts` (usa `bonoDias`) ni codes de error nuevos.
