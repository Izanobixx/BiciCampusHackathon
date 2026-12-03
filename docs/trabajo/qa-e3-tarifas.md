VEREDICTO: APROBADO

Segunda revision. El rechazo anterior era el TS18048 en el test sellado. Corregido (e3-tarifas.test.ts:7 usa `h = ''` por defecto y el helper `ms` castea): `npm run build` compila y `npm test` termina con `# fail 0`. El codigo de produccion no cambio respecto a la primera revision; solo cambio el helper del test.

## CRITERIOS
54 escenarios en specs/tarifas/spec.md y 54 it en e3-tarifas.test.ts con titulo C4 identico; vitest del change: 54 passed. Sin PENDIENTE ni it sobrantes (conteo heredado de la primera revision y confirmado por los 54 passed; el cambio de esta vuelta solo toca el helper de la linea 7-10).
- US-40 CA1 a CA6: ok (6)
- US-41 CA1 a CA4: ok (4)
- US-42 CA1 a CA7: ok (7)
- US-43 CA1 a CA6: ok (6)
- US-44 CA1 a CA5: ok (5)
- US-45 CA1 a CA7: ok (7)
- US-46 CA1 a CA5: ok (5)
- US-47 CA1 a CA6: ok (6)
- US-48 CA1 a CA8: ok (8)
Calidad: los tests comprueban status, code e importes literales con toBe/toBeNull; no importan negocio.ts; ninguno es incapaz de fallar. Los 4 escenarios negativos (US-47 CA4/CA6, US-48 CA2/CA3) comprueban 201 y vehiculo EN_USO y se apoyan en sus pares positivos.

## SEGURIDAD
1. zod: no hay endpoints nuevos; devolver y desbloquear/reservar siguen usando safeParse (routes/prestamos.ts, vehiculos.ts). ok.
2. SQL parametrizado: el grep solo devuelve consultas.ts:29,39,40 (preexistentes, interpolan constantes internas). Las consultas nuevas de prestamos-repo.ts usan `?`. ok.
3. Titular y rol: el cobro usa el usuarioId de la sesion y filtra bonos y tope por ese usuario. NO_ES_TITULAR sigue cubierto por los tests de e2-devolver, en verde dentro de npm test (api 296 passed). Rol no aplica. ok.
4. eval/new Function/child_process: grep vacio. ok.
5. IA en el producto: grep vacio. ok.
6. Secretos: grep `api[_-]?key|secret|password` vacio; git status sin .env. ok.
7. Errores 500: app.ts devuelve ERROR_INTERNO con "Error interno", sin stack (revisado en la primera vuelta; no cambia). ok.
8. X-Reloj: middleware.ts:19 y :25; se ignora con NODE_ENV production (condicion en :20, revisada en la primera vuelta). ok.
9. npm audit: found 0 vulnerabilities. Sin dependencias nuevas.
10. Limites: app.ts:17 express.json() sin limite explicito (100 kb por defecto); BAJA preexistente.
Sistema de agentes: `git diff main...HEAD --stat -- .claude scripts test` vacio; el diff no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. apps/api/test/unit/extensiones.test.ts:1-10 [BAJA] Se modifico un test de un change anterior (se quito el it del stub calcularImporte); lo pide la task 1.6 pero la task no lista el test.
2. apps/api/src/app.ts:17 [BAJA] express.json() sin limite explicito (preexistente).
3. apps/api/src/db/prestamos-repo.ts:49-54 [BAJA] importePagadoEnDia carga todos los FINALIZADO del usuario y filtra en JS; correcto, no escala.
4. apps/api/src/db/prestamos-repo.ts:39 [BAJA] tipoDeVehiculo no comprueba fila inexistente; con la FK actual no puede darse.
Contrato: codes del catalogo (USUARIO_BLOQUEADO, PARAMETRO_INVALIDO, NO_ENCONTRADO), orden de calculo de design.md (minutos, tarifa, bono, tope, recargo aparte, total), transaccion unica. Parametros: tarifas.ts usa negocio.ts; solo quedan `+ 50`/`100` de redondeo de porcentaje y DIA_MS, no son parametros de negocio. Sin parametros nuevos.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e3-tarifas.test.ts` -> Tests  54 passed (54)
- `npm run build` -> ✓ built in 601ms (sin errores TS)
- `npm test` -> api: Tests  296 passed (296); web: Tests  26 passed (26); sistema: # tests 180, # pass 180, # fail 0, # cancelled 0, # skipped 0
- `npm audit --omit=dev` -> found 0 vulnerabilities
- `node scripts/estado.mjs e3-tarifas` -> change e3-tarifas: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el RECHAZADO es el informe anterior; este lo sustituye)
- `grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules` -> vacio
- `grep -rniE 'anthropic|openai|@ai-sdk|api[_-]?key|secret|password' apps --exclude-dir=node_modules --exclude-dir=dist` -> vacio
- `grep -rn 'X-Reloj' apps/api/src` -> middleware.ts:19 y :25
- `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src` -> solo consultas.ts:29,39,40
- `git diff main...HEAD --stat -- .claude scripts test` -> vacio

## SIN VERIFICAR
- El conteo exacto de it con grep fue bloqueado por la guardia (backtick/dolar en comillas dobles); me baso en los 54 passed y en el conteo de la primera revision.
- Origen de las cadenas interpoladas en consultas.ts (preexistente, fuera del diff).
- Cobertura de DST (marzo/octubre) en diaLocalMadrid: los tests usan solo nov-dic (+01:00).
- Revision de app.ts:42 y middleware.ts:20 no repetida en esta vuelta (sin cambios en src desde la primera).
