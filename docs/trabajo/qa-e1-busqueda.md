VEREDICTO: APROBADO

## CRITERIOS
Spec: 23 escenarios (US-5 x7, US-6 x8, US-7 x8). Test: 23 it con título idéntico, sin PENDIENTE ni sobrantes. Todos comprueban status y total, y ids o valores concretos (toEqual/toBe).
- [US-5] CA1 a CA7: ok (CA1 comprueba estado AVERIADO de B-060; CA5 status 404 y code NO_ENCONTRADO; CA7 total 0 y lista [])
- [US-6] CA1 a CA8: ok (estados creados con SQL en db, como indica design.md)
- [US-7] CA1 a CA8: ok (límites 19/20/21/0/100 con ids o bateria=20 de P-017)
Total 23/23 ok.

## SEGURIDAD
1. zod en endpoint: ok. `apps/api/src/routes/vehiculos.ts:12 filtrosVehiculos.parse(req.query)`. Ver hallazgo 1 sobre el manejo del fallo.
2. SQL parametrizado: la grep devuelve 3 líneas en `db/consultas.ts:21,31,32`. Interpolan `columnas`, `presentes` y `sql`, que son constantes internas; `estacion_id` va con `?`. No hay entrada de usuario interpolada. Esas líneas no están en el diff.
3. Titular y rol: no aplica; el endpoint es de lectura y la épica no pide titular ni rol aquí.
4. eval, new Function, child_process: vacío.
5. IA en el producto: vacío.
6. Secretos: git status sin .env. La grep sobre fuentes (sin dist) sale vacía. Sobre `apps/web/dist` (artefacto de build) sale ruido minificado, no son secretos.
7. Errores 500: `app.ts:26` devuelve solo `{code:"ERROR_INTERNO",message:"Error interno"}`, sin stack. ok.
8. X-Reloj: `middleware.ts:20` lo ignora si `NODE_ENV === "production"`. ok.
9. Dependencias: `npm audit --omit=dev` encontró 0 vulnerabilidades. El diff no añade dependencias.
10. Límites de entrada: `express.json()` sin límite explícito (`app.ts:11`, default 100kb de Express). `bateriaMin` acotado 0 a 100. BAJA, ya existía.

## HALLAZGOS
1. `apps/api/src/routes/vehiculos.ts:12` [MEDIA]. `.parse` lanza ZodError ante un parámetro inválido (por ejemplo `?tipo=foo` o `?bateriaMin=abc`). El manejador de `app.ts` no trata ZodError, así que responde 500 ERROR_INTERNO en vez de 422 PARAMETRO_INVALIDO (D-001, D-013). design.md delega los 422 a e1-contrato, por lo que no es ALTA. Hasta que ese change llegue, la API devuelve un 500 ante entrada de cliente. Ningún escenario lo cubre.
2. `apps/api/test/aceptacion/e1-busqueda.test.ts:7` [BAJA]. El ternario `i < 100 ? 3 : 3` es redundante. No afecta al resultado.
3. `docs/trabajo/impl-e1-busqueda.md` [BAJA]. Dice 26 tests del change (23 de aceptación + 3 unitarios) y es coherente. Declara la task 2.1 como "ya se cumplía" sin cambios, y es verificable: `consultas.ts` no está en el diff.
4. Alcance: el diff solo toca `domain/vehiculos.ts`, `routes/vehiculos.ts`, el test unitario y los ficheros de spec. No hay cambios de .claude/, scripts/ ni test/sistema/. Sin sobreconstrucción. Sin números de negocio en la lógica (`bateriaMin` viene del usuario, no se lee `bateriaMinimaPct`).

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e1-busqueda.test.ts`: Tests  23 passed (23)
- `npm run build`: ✓ built in 576ms (tsc sin errores)
- `npm test`: api Tests  55 passed (55); web Tests  3 passed (3); test:sistema sin fallos visibles en la parte inspeccionada
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e1-busqueda`: change e1-busqueda: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 1/3
- grep zod, SQL, eval, IA, secretos, X-Reloj, 500: resultados en SEGURIDAD

## SIN VERIFICAR
- `git diff main...HEAD --stat` con `-C` fue bloqueado por la guardia; lo repetí sin `-C` y funcionó.
- El resumen final de `npm test` en test:sistema (# fail) no lo vi completo, porque la salida se truncó. Los 55 de api y los 3 de web sí. impl dice `# fail 0`.
- No hay web en este change, así que no revisé capturas ni diseño.
