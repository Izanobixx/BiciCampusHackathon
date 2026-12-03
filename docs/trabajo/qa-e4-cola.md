VEREDICTO: APROBADO

## CRITERIOS
Los 40 escenarios de la spec tienen un it con título idéntico (40 escenarios, 40 it, ninguno PENDIENTE, ninguno sobrante). Los 40 tests están en verde. Cada test comprueba status, code y los valores del escenario (estado en BD, orden de `vehiculoId`, estado de reserva y préstamo).
- [US-67] CA1 a CA8 [E4-R2/R6]: ok (status, code TIPO_NO_APLICABLE, gravedad LEVE, estado del vehículo, reserva ACTIVA de u1 y préstamo EN_CURSO).
- [US-73] CA1 a CA6 [E4-R8]: ok (409 ROL_NO_AUTORIZADO; CA5 y CA6 comprueban que el rol gana sobre el estado inválido).
- [US-73] CA7 y CA8, [US-74] CA7 y CA8, [US-76] CA8 [E4-R8]: ok (listas exactas con toEqual, estados y 422 PARAMETRO_INVALIDO).
- [US-74] CA1 a CA6 [E4-R10]: ok (orden exacto; CA5 inserta empate de `creada` por SQL).
- [US-75] CA1 a CA7 [E4-R9]: ok (409 TRANSICION_INVALIDA y la incidencia no cambia; CA1 comprueba también B-060 AVERIADO).
- [US-76] CA1 a CA3 y [US-75] CA8 [E4-R8]: ok (409 ROL_NO_AUTORIZADO y la incidencia no cambia).
- [US-76] CA4 a CA7 [E4-R9]: ok (422 PARAMETRO_INVALIDO, 404 NO_ENCONTRADO, rol gana sobre enum).

## SEGURIDAD
1. zod en cada endpoint: ok. `apps/api/src/routes/incidencias.ts:91` (GET, `estado`) y `:99` (PATCH, `estado`); `:id` se valida con `parsearId` y da 422. Evidencia: grep safeParse.
2. SQL parametrizado: ok. El grep solo encuentra interpolación de la constante `columnas` (`incidencias-repo.ts:54`, también `consultas.ts`), que es un literal fijo. Los valores van con `?`.
3. Titular y rol: ok. `exigirOperario` se aplica en GET y PATCH, y los tests de ROL_NO_AUTORIZADO (US-73 CA1 a CA6, US-76 CA1 a CA3, US-75 CA8, US-76 CA7) están en verde. No hay NO_ES_TITULAR en este change.
4. eval, Function, child_process: ok. El grep sale vacío.
5. IA en el producto: ok. El grep sale vacío.
6. Secretos: ok. `git status` no muestra .env y el grep sobre apps/api/src y apps/web/src sale vacío. En apps completo el grep devuelve coincidencias solo en `apps/web/dist`, que es salida de build minificada.
7. Errores 500 sin detalles (D-006): ok. `app.ts:44` devuelve `ERROR_INTERNO` genérico, sin stack ni message.
8. X-Reloj en producción: ok. `middleware.ts:20` lo ignora si `NODE_ENV === "production"`.
9. Dependencias: ok. `npm audit` da 0 vulnerabilidades y el diff no añade dependencias.
10. Límites de entrada: BAJA. `express.json()` sin límite explícito (`app.ts:18`). Es anterior a este change.

## HALLAZGOS
1. apps/api/src/app.ts:18 [BAJA] `express.json()` sin límite de tamaño configurado (preexistente).
2. Los tests no cubren la task 3.3 (`id` con formato `INC-nnn` en el 201 de POST) ni la forma completa de `{ incidencia }` en el 200 del PATCH, que es la rama de éxito (esa la cubre e4-efectos). Ningún escenario de la spec lo pide. [BAJA]
3. apps/api/src/routes/incidencias.ts:99 [BAJA] `INC-000` o un `:id` mal formado da 422. Es coherente con el diseño. El diff no toca .claude/, scripts/ ni test/sistema/. No hay sobreconstrucción.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e4-cola.test.ts`: Tests  40 passed (40)
- `npm run build`: ✓ built in 678ms (tsc sin errores)
- `npm test`: api Tests  323 passed (323); web Tests  26 passed (26); sistema sin fallos en el tramo visible
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e4-cola`: change e4-cola: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- `grep -c '#### Scenario'` sobre la spec: 40. `grep -c '^  it('` sobre el test: 40.
- Greps de seguridad: ver apartado SEGURIDAD.

## SIN VERIFICAR
- El resultado final de `npm test` para test:sistema: la salida quedó truncada. La línea de impl dice `# fail 0`, pero no la vi completa.
- No pude ejecutar `git diff --stat` con `-C`: la guardia lo bloqueó. Usé `git diff main...HEAD` sin `-C`.
- El tope de tamaño de `express.json` y los límites de longitud de texto no se ejecutaron: solo los leí en el código.
- No he comprobado el contenido de `docs/aprobaciones/*.json`.
- Parámetros de negocio (apartado 5): el change no usa ninguno según design.md. El grep sobre negocio.ts no devolvió valores, así que no encontré ningún número de negocio literal en el diff.
