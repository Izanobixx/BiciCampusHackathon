# Change nucleo

## Por qué
Es la ola 0: E1 a E5 se apoyan en una base común. Sin monorepo, cimientos de la API, semilla y entorno de test web, ninguna épica puede construirse ni probarse.

## Qué cambia
- Monorepo con npm workspaces (`apps/api`, `apps/web`) y los scripts que espera el CI.
- API Express con prefijo `/api`: `GET /api/salud`, catálogo único de errores `{ code, message }`, reloj `X-Reloj` (solo fuera de producción) y usuario `X-Usuario`, y la factoría `crearApp(db)`.
- Semilla completa (E0 y E1) con `sembrar(db)` y `npm run seed`.
- `negocio.ts` con los 23 valores de negocio etiquetados.
- Puntos de extensión en `extensiones.ts` con implementación por defecto (bloqueo, importe, estado al devolver).
- Web vacía con Vitest, jsdom y Testing Library, y un test de humo.

## Historias y reglas
No hay historias numeradas: la entrada es `docs/trabajo/nucleo.md`. Escenarios NUCLEO-1 a NUCLEO-5. Cubre D-001, D-003, D-005, D-006, D-009, D-013, D-016 y D-050, y deja etiquetadas las reglas E1-R6, E2-R1, E2-R5, E2-R6, E2-R11, E2-R12, E3-R1 a E3-R6, E4-R1, E4-R4 y E4-R11.

## Impacto
- E1 a E5 consumen la semilla, `negocio.ts`, el catálogo de errores, los middlewares y los puntos de extensión.
- E2 consulta `politicaBloqueo` (E2-R3); E3 implementa `politicaBloqueo` y `calcularImporte`; E4 implementa `estadoAlDevolver` y el cobro a 0 de E4-R7.
- Los changes `-web` dependen del entorno de test web.
- Sin cambios en otras capacidades: es la primera.
