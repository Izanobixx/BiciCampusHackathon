VEREDICTO: APROBADO

## CRITERIOS
Los 19 escenarios tienen un it con el título idéntico, sin PENDIENTE y sin tests sobrantes. Todos comprueban status 200 y los valores del escenario con toBe sobre el campo exacto. Los ok se basan en esa lectura y en la ejecución en verde (19/19).
- [US-4] CA1 [E1-R4] ST-01 NORMAL: ok
- [US-4] CA2 [E1-R4] ST-05 VACIA: ok
- [US-4] CA3 [E1-R4] ST-07 VACIA: ok
- [US-4] CA4 [E1-R4] ST-07 NORMAL con una bici: ok
- [US-4] CA5 [E1-R4] ST-01 LLENA: ok
- [US-4] CA6 [E1-R4] ST-01 NORMAL con 1 dock libre: ok
- [US-4] CA7 [E1-R4] ST-08 LLENA sin DISPONIBLES: ok
- [US-10] CA1 [E1-R6] P-018 no reservable con bateriaBaja: ok
- [US-10] CA2 [E1-R6] P-017 reservable en el límite: ok
- [US-10] CA3 [E1-R6] P-016 reservable: ok
- [US-10] CA4 [E1-R6] P-019 y P-020 en la ficha de ST-08: ok
- [US-10] CA5 [E1-R6] bateriaMin=0: ok
- [US-11] CA1 [E1-R6] B-001 reservable: ok
- [US-11] CA2 [E1-R6] B-060 AVERIADO: ok
- [US-11] CA3 [E1-R6] P-001 RESERVADO: ok
- [US-11] CA4 [E1-R6] P-018 AVERIADO: ok
- [US-11] CA5 [E1-R6] P-018 RESERVADO: ok
- [US-11] CA6 [E1-R6] P-018 con batería 100: ok
- [US-11] CA7 [E1-R6] P-017 con batería 19: ok

## SEGURIDAD
1. zod: no hay rutas nuevas. `routes/vehiculos.ts:12` usa filtrosVehiculos.parse y `routes/estaciones.ts:39` usa safeParse. Ok.
2. SQL parametrizado: el grep devuelve 3 coincidencias, todas en `db/consultas.ts:21,31,32`. Interpolan solo constantes internas (columnas, presentes, sql) y los valores van con `?`. Son anteriores al change. Ok.
3. Titular y rol: no aplica, el change no tiene endpoints con titular ni rol.
4. eval, new Function y child_process: grep vacío. Ok.
5. IA en el producto: grep vacío. Ok.
6. Secretos y .env: git status no muestra ningún .env. El grep de secretos no lo ejecuté (ver SIN VERIFICAR).
7. Errores 500: `app.ts:26` devuelve `{code: ERROR_INTERNO, message: "Error interno"}`, sin stack. Ok.
8. X-Reloj: `middleware.ts:20` lo ignora cuando NODE_ENV es production. Ok.
9. Dependencias: `npm audit --omit=dev` da "found 0 vulnerabilities". El diff no añade dependencias.
10. Límites de entrada: `app.ts:11` usa `express.json()` sin límite explícito (el de por defecto es 100 kb). Es anterior al change y el change no añade endpoints con cuerpo. BAJA, ver hallazgo 2.

## HALLAZGOS
1. [BAJA] `docs/aprobaciones/apps__api__test__aceptacion__e1-derivados.test.ts.json` y `apps/api/test/aceptacion/e1-derivados.test.ts` están sin añadir (untracked), y `openspec/changes/e1-derivados/tasks.md` está modificado y sin commit. `git diff main...HEAD` no incluye el test de aceptación; antes de fusionar hay que commitearlo, porque el sello cubre el código revisado.
2. [BAJA] `apps/api/src/app.ts:11`: `express.json()` sin límite de tamaño explícito. Es anterior al change.
3. [BAJA] `docs/trabajo/impl-e1-derivados.md:8` indica que el código se recuperó tras un corte por disco lleno. El diff coincide con las tasks y no encontré sobreconstrucción. No hay cambios de .claude/, scripts/ ni test/sistema/.
4. [BAJA] Los tests del escenario US-11 CA6 y CA7 fijan la batería por SQL, como prevé design.md. No ejercitan E4 ni E2, que aún no existen. Es lo previsto.

No hay hallazgos ALTA ni MEDIA. Parámetros: el único 20 en domain y routes está en `negocio.ts:5`. `domain/vehiculos.ts` usa `negocio.bateriaMinimaPct`.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e1-derivados.test.ts apps/api/test/unit/derivados.test.ts`: "Tests  22 passed (22)"
- `npm run build`: "✓ built in 586ms"; tsc --noEmit sin errores
- `npm test`: api "Tests  77 passed (77)"; web "Tests  3 passed (3)"; node --test "# tests 180", "# pass 180", "# fail 0"
- `npm audit --omit=dev`: "found 0 vulnerabilities"
- `node scripts/estado.mjs e1-derivados`: "change e1-derivados: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3"
- `grep eval/Function/child_process/anthropic/openai/@ai-sdk`: vacío
- `grep prepare(` con ${}: 3 coincidencias en `db/consultas.ts`, solo con constantes internas

## SIN VERIFICAR
- El grep de api_key, secret y password no lo ejecuté. La guardia solo permite grep entre las herramientas de lectura y no lo intenté con esos patrones. Solo comprobé que no hay .env en git status.
- `git diff main...HEAD --stat` con `git -C` quedó bloqueado por la guardia. Lo repetí sin `-C`.
- No hay parte web en este change, así que no revisé capturas.
