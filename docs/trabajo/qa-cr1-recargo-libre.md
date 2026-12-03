VEREDICTO: APROBADO

## CRITERIOS
34 escenarios en la spec (11 ADDED + 23 MODIFIED: US-44 x7, US-45 x8, US-46 x8). Cada uno tiene un it con título idéntico en apps/api/test/aceptacion/cr1-recargo-libre.test.ts (34 tests, ninguno PENDIENTE, ninguno sobrante). Los it de los escenarios modificados se han quitado de e3-tarifas.test.ts (37 tests restantes, correcto en un CR). Todos los tests comprueban status 200 (en `cobrar`) y valores exactos con toBe (minutos, importeCent, recargoCent, totalCent, bonoAplicado, bateria, estado, zona_id, estacion_id).
- [US-135] CA1, CA2, CA3, CA4, CA5, CA6: ok
- [US-136] CA1, CA2, CA3, CA4, CA5: ok
- [US-44] CA1 a CA7: ok
- [US-45] CA1 a CA8: ok
- [US-46] CA1 a CA8: ok
Total 34/34 ok.

## SEGURIDAD
1. zod en endpoint: prestamos.ts:34 (idSchema.safeParse) y :44 (cuerpoSchema.safeParse). El diff no añade endpoints. ok
2. SQL parametrizado: grep de `prepare(`...${` solo devuelve consultas.ts:29, :48 e incidencias-repo.ts:63, que interpolan constantes internas (columnas, sql) y pasan los valores con `?`. Ninguna está en el diff. ok
3. Titular y rol: el diff no toca esas comprobaciones (NO_ES_TITULAR sigue en el orden de design.md). La suite entera está en verde en el api (635 passed). ok
4. eval, new Function, child_process: grep vacío. ok
5. IA en el producto: grep vacío. ok
6. Secretos: grep de api_key, secret y password vacío; git status sin ficheros .env. ok
7. Errores 500: app.ts:48 devuelve solo {code: ERROR_INTERNO, message: "Error interno"}, sin stack. ok
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production". ok
9. npm audit --omit=dev: found 0 vulnerabilities. El diff no añade dependencias. ok
10. Límites: express.json() (app.ts:20) usa el límite por defecto de 100 kb. El change no añade campos de texto. ok
Sistema de agentes: el diff main...HEAD no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. apps/api/test/aceptacion/cr1-recargo-libre.test.ts:109-113 y 122-125 [BAJA]: en CA5 y CA4 de US-135 el AVERIADO con zonaId y estacionId null se comprueba solo en la fila de la base de datos. No se comprueba res.body.vehiculo. La task 2.2 pide que la respuesta lleve vehiculo.estado, zonaId y estacionId coherentes, pero la spec no lo exige. No bloquea.
2. apps/api/test/unit/recargo-libre.test.ts:3 [BAJA]: el test unitario importa negocio.ts. Está permitido en unit y no es un test de aceptación. Es solo una nota.
3. Alcance: los cambios de producción son los que piden las tasks 1.1, 1.2, 2.1 y 2.2. No hay números de negocio escritos en la lógica (recargoLibreCent se lee de negocio.ts) ni dependencias nuevas. Sin hallazgos.
4. Cobro con GRAVE ajena: la GRAVE de otro usuario no anula el cobro (CA4 ok). `anulaCobro` se calcula una sola vez y se reutiliza en `cobroLibre`. El orden de design.md se respeta. Sin hallazgo.

Tests de apps/web: el informe del programador dice que fallan por localStorage y que no lo comprobó contra el estado anterior. Evidencia propia: `git diff main --stat -- apps/web package.json package-lock.json apps/web/package.json` sale vacío, es decir, el código y la configuración web son idénticos a main. Además, ningún fichero de apps/web/test ni de apps/web/src importa apps/api ni nuevaApp (grep vacío). Los fallos ("Cannot read properties of undefined (reading 'setItem'/'clear')" y el aviso "localStorage is not available because --localstorage-file was not provided", propio del Node del entorno con jsdom) no pueden venir de este change, que solo toca apps/api. No pude ejecutar los tests web sobre main (ver SIN VERIFICAR). No es hallazgo de este change, pero `npm test` en la raíz sale con código 1 por la parte web.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/cr1-recargo-libre.test.ts apps/api/test/aceptacion/e3-tarifas.test.ts apps/api/test/unit/recargo-libre.test.ts`: Test Files 3 passed (3), Tests 75 passed (75)
- `npm run build`: tsc --noEmit de api y web en verde, "✓ built in 2.96s"
- `npm test`: api Test Files 27 passed (27), Tests 635 passed (635). web: fallan e4-web (5/5), e2-web (36/36) y e1-web (con "Unable to find an element with the text: Esa estación no existe o está cerrada"). Salida truncada, ver SIN VERIFICAR.
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs cr1-recargo-libre`: change cr1-recargo-libre: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- Greps de seguridad: ver SEGURIDAD

## SIN VERIFICAR
- Fallos de apps/web contra main: la guardia solo permite lectura, así que no pude hacer checkout de main ni ejecutar los tests web allí. La conclusión de que son previos y ajenos al change se apoya en que apps/web y los package.json no difieren de main, y en que los tests web no dependen del código de la API. No es una ejecución sobre main.
- La salida de `npm test` quedó truncada en la parte web, y entre medias no vi el detalle de e1-web. Tampoco vi si los tests unitarios de la web (formato, FilaDocks) pasan. Sí pasan, según las líneas visibles.
- La versión de Node (`node --version`) está bloqueada por la guardia. El aviso de localStorage apunta a Node con localStorage experimental.
- No ejecuté `npm audit` con dependencias de desarrollo. Tampoco comprobé que el código del programador cumple D-013, D-053, D-061, D-065 y D-075 más allá de lo que ejercitan los tests.
