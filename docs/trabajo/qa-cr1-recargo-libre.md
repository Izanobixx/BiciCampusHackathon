VEREDICTO: APROBADO

## CRITERIOS
Spec: 34 escenarios. Tests en apps/api/test/aceptacion/cr1-recargo-libre.test.ts: 34, con título idéntico, sin PENDIENTE y sin sobrantes. Cada test comprueba status 200 (en `cobrar` o explícito), minutos, importeCent, recargoCent, totalCent y bono según el escenario. Los de GRAVE y de AVERIADO comprueban también estado, zona_id y estacion_id con una consulta a la base.
- [US-135] CA1 [CR1-C5] u1 devuelve P-017 en Z-01 tras 10 min y paga 300: ok
- [US-135] CA2 [CR1-C5] u2 con BONO_PLUS devuelve P-004 en Z-03 y paga 200: ok
- [US-135] CA3 [CR1-C5] u1 con incidencia LEVE propia paga el recargo libre: ok
- [US-135] CA6 [CR1-C5] u1 excedido en devolución libre paga recargo 600 y total 1200: ok
- [US-135] CA5 [CR1-C5] u1 con GRAVE propia no paga ni recargo libre: ok
- [US-135] CA4 [CR1-C4] u1 con GRAVE de u2 sobre P-017 paga 300 y P-017 queda AVERIADO: ok
- [US-136] CA1 a CA5 [CR1-C5]: ok (5 tests)
- [US-44] CA1 a CA7 [E3-R3]: ok (7 tests)
- [US-45] CA1 a CA8 [E3-R3]: ok (8 tests)
- [US-46] CA1 a CA8 [E3-R4]: ok (8 tests)

Los 17 tests retirados de e3-tarifas.test.ts ([US-44] CA1-5, [US-45] CA1-7, [US-46] CA1-5) son los que el CR modifica y reaparecen en el fichero del change. Es lo que pide la skill.

Ejecución: 34/34 del change en verde, más 4 tests unitarios.

## SEGURIDAD
1. zod en endpoints: el diff no añade rutas. `apps/api/src/routes/prestamos.ts:34` (idSchema.safeParse) y `:44` (cuerpoSchema.safeParse) siguen validando la entrada. ok
2. SQL parametrizado: el grep devuelve 3 coincidencias (consultas.ts:29, consultas.ts:48, incidencias-repo.ts:63). Ninguna está en el diff. Interpolan solo constantes internas (`columnas`, `presentes`, `sql`) y los valores van con `?`. ok
3. Titular y rol: el cambio no toca esa lógica. Los tests de NO_ES_TITULAR y ROL_NO_AUTORIZADO de otros changes pasan en `npm test` (api 635/635). Los de GRAVE propia y ajena (CA5, CA4) comprueban que solo se anula el cobro del titular. ok
4. eval, new Function, child_process: grep vacío. ok
5. IA en el producto: grep vacío. ok
6. Secretos: grep de api_key, secret y password vacío; `git status --short` sin salida (ningún .env). ok
7. Errores 500: `apps/api/src/app.ts:48` devuelve `{code:"ERROR_INTERNO", message:"Error interno"}` sin stack. ok
8. X-Reloj: `apps/api/src/middleware.ts:20` ignora la cabecera si `NODE_ENV === "production"`. ok
9. Dependencias: `npm audit --omit=dev` da 0 vulnerabilidades. El diff no añade ninguna dependencia. ok
10. Límites de entrada: `express.json()` sin límite explícito en `apps/api/src/app.ts:20`. Es anterior al change y no es de este diff. BAJA, sin cambios de este change.

Parámetros de negocio: el grep sobre tarifas.ts y prestamos.ts solo encuentra `(100 - plusDescuentoPct) + 50) / 100` en tarifas.ts:32, que es aritmética de porcentaje de código previo. `cobroLibre` usa `negocio.recargoLibreCent`. Se eliminó el import de `negocio` en prestamos.ts. ok

## HALLAZGOS
1. package.json:13 [BAJA] `"predev": "npm run seed"` aparece en `git diff main...HEAD`. Ninguna task lo pide. Viene del merge de origin/main. Si main local está desfasado, desaparece al actualizarlo; si no, es cambio ajeno al change.
2. apps/api/test/unit/recargo-libre.test.ts:3 [BAJA] El test unitario importa `negocio.ts` y compara contra `negocio.recargoLibreCent`, en lugar de usar el literal 100 como oráculo independiente. Los tests de aceptación sí usan literales, así que el riesgo es bajo.
3. apps/api/src/domain/incidencias.ts:120 [BAJA] `estadoAlDevolverLibre` duplica la lógica de `estadoAlDevolver`. Lo piden las tasks 1.2 y 2.2, así que no es sobreconstrucción grave. Se anota por si conviene unificarlas.
4. apps/api/src/routes/prestamos.ts:76-78 [BAJA] Con `anulado` verdadero, `cobroSinLibre` ya viene a 0 y `cobroLibre` recibe `anulado=true`. La rama funciona y los tests la cubren. La anulación queda repartida en dos sitios, lo que hace el código más difícil de seguir.

Sin hallazgos ALTA ni MEDIA. El diff no toca .claude/, scripts/ ni test/sistema/.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr1-recargo-libre.test.ts apps/api/test/unit/recargo-libre.test.ts` -> "Tests  38 passed (38)"
- `npm run build` -> "✓ built in 2.60s" (tsc de api y web sin errores)
- `npm test` -> api: "Test Files  27 passed (27)" y "Tests  635 passed (635)". web: falla con "Cannot read properties of undefined (reading 'setItem')" y "localStorage is not available because --localstorage-file was not provided". El comando sale con código 1 por la parte web (ver SIN VERIFICAR). Los tests de sistema (`test:sistema`) no llegaron a ejecutarse porque `npm run test --workspaces` se detuvo antes.
- `npm audit --omit=dev` -> "found 0 vulnerabilities"
- `node scripts/estado.mjs cr1-recargo-libre` -> "change cr1-recargo-libre: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3" (el sello anterior caducó por el merge; este informe lo renueva)
- grep de seguridad: puntos 1, 2, 4, 5, 6, 8 y de parámetros ejecutados como se describe arriba.

## SIN VERIFICAR
- Tests de apps/web: fallan en local por Node 26 (localStorage de jsdom). La persona ha confirmado que el CI usa Node 22 y está en verde. No pude ejecutarlos en Node 22. El change no toca apps/web, así que no hay relación causal visible. Lo acepto sobre esa confirmación.
- `npm run test:sistema`: no se ejecutó porque el fallo de web corta la cadena `&&` de `npm test`. El diff no toca test/sistema/.
- Los puntos de titular y rol dependen de tests de otros changes. Este change no cambia esa lógica.
- No se abrió cr1-devolucion-libre.test.ts para comprobar que se retiraron los tests de US-35 CA13 que menciona design.md. Esa suite pasa completa (161 tests), así que no hay contradicción observable.
