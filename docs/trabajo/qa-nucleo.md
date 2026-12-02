VEREDICTO: APROBADO

Revisión completa repetida contra la main actual (diff `git diff main...HEAD`), sin fiarse del informe anterior.

## CRITERIOS
- [NUCLEO-1] GET /api/salud responde 200 | test "[NUCLEO-1] GET /api/salud responde 200" (status 200, estado "ok") | ok
- [NUCLEO-2] un error responde con code y message | test con título idéntico (status 404, code NO_ENCONTRADO, message string no vacío) | ok
- [NUCLEO-3] X-Reloj llega al dominio | test con título idéntico (status 200, ahora "2026-12-01T08:10:00.000Z") | ok
- [NUCLEO-4] la semilla carga 9 estaciones (8 activas), 80 vehículos y B-060 AVERIADO | test con título idéntico (vacía tablas, siembra, cuenta 9/8/80 y estado B-060) | ok
- [NUCLEO-5] P-018 tiene batería 19 y P-017 batería 20 | test con título idéntico (valores 19 y 20) | ok

Trazabilidad: 5 escenarios, 5 tests, títulos idénticos, sin PENDIENTE, sin tests sobrantes en nucleo.test.ts. Cada test comprueba valores concretos con toBe; ninguno puede pasar en vacío. Los dos tests extra (unit de extensiones y humo web) los piden las tasks 2.3 y 6.4.
Semilla comprobada contra la spec: 112 docks activos (16+14+14+12+12+16+12+16), baterías P-001..P-016 con 100-4(n-1), P-017..P-020 = 20/19/10/5, B-060 AVERIADO, bonos, incidencia y los dos préstamos D-050 (inicio 06:00, fin 12:00 +01:00). Catálogo de errors.ts: statuses según D-001/NUCLEO-R2; los codes del contrato.json no incluidos (DEVOLUCION_LIBRE_*, ZONA_PROHIBIDA, etc.) pertenecen a CR1 y no a este change.

## SEGURIDAD
1. zod en cada endpoint: `grep -rnE 'safeParse|\.parse\(' apps/api/src` da middleware.ts:24 (X-Reloj) y :33 (X-Usuario). El único endpoint (GET /api/salud) no tiene entrada. OK.
2. SQL parametrizado: `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src` sale vacío. seed.ts usa placeholders `?`; los literales de la incidencia son constantes. OK.
3. Titular y rol: no hay endpoints con titular o rol en este change; no aplica.
4. eval, new Function, child_process: grep vacío. OK.
5. IA en el producto: grep vacío. OK.
6. Secretos: `git status` solo muestra docs/evidencias/BocetoFlujoAgentes.jpeg (sin .env); grep de api_key/secret/password excluyendo node_modules y dist vacío (sin excluir dist da coincidencias solo en el bundle compilado de React). OK.
7. Errores 500: app.ts:24 devuelve `{code:"ERROR_INTERNO", message:"Error interno"}` sin stack ni message interno. OK.
8. X-Reloj: middleware.ts:20 ignora la cabecera si NODE_ENV es production. OK.
9. Dependencias: `npm audit --omit=dev` da 1 high (zod <4.6.6, GHSA-mrhx-c7xc-m3w5). Ver hallazgo 1. Las dependencias nuevas las piden las tasks 1.2 y 6.1/6.3.
10. Límites de entrada: express.json() sin límite explícito (por defecto 100 kb). Ver hallazgo 2.

Alcance: el diff no toca .claude/, scripts/ ni test/sistema/. Incluye docs/aprobaciones/*, docs/trabajo/*, openspec/changes/nucleo (artefactos del flujo, esperables).

## HALLAZGOS
1. package.json de apps/api (dependencia zod ^3.25.0) [MEDIA]: `npm audit --omit=dev` reporta severidad high (consumo de memoria al validar colecciones grandes). La API solo valida cabeceras cortas, así que el riesgo actual es bajo, pero queda anotado para el siguiente change.
2. apps/api/src/app.ts:9 [BAJA]: express.json() sin límite de tamaño explícito (aplica el valor por defecto de 100 kb).
3. apps/api/test/aceptacion/nucleo.test.ts [BAJA]: ningún escenario cubre que X-Reloj se ignore en producción ni el 422 de X-Reloj/X-Usuario inválidos (la spec NUCLEO-R3 los exige, pero no tienen escenario; no es incumplimiento de trazabilidad).
4. apps/api/src/middleware.ts:20 [BAJA]: en producción una X-Reloj inválida se ignora en silencio en lugar de dar 422; coherente con la spec, solo se anota.

Ninguno ALTA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/nucleo.test.ts`: Test Files 1 passed (1), Tests 5 passed (5)
- `npm run build`: api tsc OK; web "✓ built in 763ms"
- `npm test`: api Tests 8 passed (8); web Tests 1 passed (1); test:sistema "ℹ pass 167", "ℹ fail 0"
- `npm audit --omit=dev`: "1 high severity vulnerability" (zod <4.6.6), exit 1
- `node scripts/estado.mjs nucleo`: "change nucleo: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3" (el aviso se refiere al informe anterior, hecho contra la main antigua; este informe lo sustituye)
- Greps de seguridad: resultados descritos en SEGURIDAD.

## SIN VERIFICAR
- `git check-ignore` y `git ls-files apps/api/data` fueron bloqueados por la guardia del revisor, así que no confirmé directamente que apps/api/data y dist estén en .gitignore. `git status` limpio tras ejecutar build indica que dist no se rastrea; la task 1.3 no la comprobé de forma independiente.
- El arranque real en puerto 3001 y `npm run seed` no se ejecutaron (la guardia solo permite lectura); se comprobó por lectura de código y por los tests.
- Comportamiento con NODE_ENV=production no ejecutado, solo revisado por lectura.
