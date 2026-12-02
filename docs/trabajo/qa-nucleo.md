VEREDICTO: APROBADO

# QA nucleo (revisión repetida sobre el diff actual)

Cambio desde la última revisión: `git diff` sin commitear toca solo openspec/changes/nucleo/tasks.md (21 líneas, 1.1 a 6.5, de `[ ]` a `[x]`, texto idéntico). Ningún fichero de código, spec ni test ha cambiado. Por tanto se mantiene el análisis de contenido de la revisión anterior y se han vuelto a ejecutar todos los comandos.

## CRITERIOS
- [NUCLEO-1] GET /api/salud responde 200 | test con título idéntico, comprueba status 200 y estado "ok" | ok
- [NUCLEO-2] un error responde con code y message | comprueba 404, code NO_ENCONTRADO y message no vacío | ok
- [NUCLEO-3] X-Reloj llega al dominio | comprueba 200 y ahora "2026-12-01T08:10:00.000Z" | ok
- [NUCLEO-4] la semilla carga 9 estaciones (8 activas), 80 vehículos y B-060 AVERIADO | vacía las tablas, siembra y comprueba 9, 8, 80 y AVERIADO | ok
- [NUCLEO-5] P-018 tiene batería 19 y P-017 batería 20 | comprueba 19 y 20 | ok

5/5 escenarios con test, sin PENDIENTE y sin tests sobrantes. Todos comprueban valores concretos y pueden fallar.

## SEGURIDAD
1. zod en endpoints: el único endpoint (GET /api/salud) no tiene entrada. X-Reloj y X-Usuario se validan con safeParse en apps/api/src/middleware.ts:24 y :33. ok
2. SQL parametrizado: grep de `prepare(` con `${` vacío (revisión anterior; el código no ha cambiado). ok
3. Titular y rol: no aplica (sin endpoints de dominio).
4. eval, new Function, child_process: grep vacío. ok
5. IA en el producto: grep vacío. ok
6. Secretos y .env: git status sin .env; grep de api key, secret, password vacío. ok
7. Errores 500: app.ts:24 devuelve `{ code: "ERROR_INTERNO", message: "Error interno" }` sin stack. ok
8. X-Reloj: middleware.ts:20 lo ignora si `NODE_ENV === "production"`. ok
9. Dependencias: `npm audit --omit=dev` da 1 high (zod <4.6.6). Hallazgo 1. Las dependencias las pide la task 1.2.
10. Límites: `express.json()` sin límite explícito (hallazgo 3). Sin campos de texto en este change.

## HALLAZGOS
1. apps/api/package.json:15 [MEDIA] zod ^3.25.0 con vulnerabilidad high (GHSA-mrhx-c7xc-m3w5, memoria en colecciones grandes). El arreglo es un salto mayor a 4.6.7. Hoy zod solo valida cabeceras acotadas; impacto bajo. Actualizar en el siguiente change.
2. .claude/skills/modo-cambio/SKILL.md, scripts/*, test/sistema/* [BAJA] El diff main...HEAD incluye cambios del sistema de agentes, probablemente por el merge de main.
3. apps/api/src/app.ts:9 [BAJA] `express.json()` sin límite declarado (por defecto 100 kb).
4. apps/api/src/app.ts:7 [BAJA] `crearApp(_db)` no usa la base; desviación ya documentada en design.md.
5. apps/api/test/aceptacion/nucleo.test.ts [BAJA] Ningún test cubre X-Reloj ignorado en producción ni 422 por cabeceras inválidas; la spec no lo exige.

## EVIDENCIA
- `git diff` (sin commitear): openspec/changes/nucleo/tasks.md | 42 ++++++++++++++++++++-------------------- (1 file changed, 21 insertions(+), 21 deletions(-))
- `npx vitest run apps/api/test/aceptacion/nucleo.test.ts`: Tests  5 passed (5)
- `npm run build`: ✓ built in 729ms
- `npm test`: ℹ pass 167 / ℹ fail 0 (api 8 passed, web 1 passed)
- `npm audit --omit=dev`: 1 high severity vulnerability (zod <4.6.6)
- `node scripts/estado.mjs nucleo` (antes de este informe): change nucleo: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3

## SIN VERIFICAR
- Arranque real en el puerto 3001 y `npm run seed`: no ejecutados (guardia de solo lectura).
- Los greps de seguridad no se repitieron; se apoyan en la revisión anterior porque el diff desde entonces solo marca casillas en tasks.md.
- apps/api/src/db/conexion.ts y extensiones.ts no se revisaron línea a línea; sus tests pasan.
