VEREDICTO: APROBADO

## CRITERIOS
Los 20 escenarios de specs/prestamos/spec.md tienen un it con el título idéntico, todos en verde (20/20). No queda PENDIENTE ni sobra ningún test. Cada test comprueba status, code o contadores y estado en base de datos (vehículo, reserva, préstamo.excedido).
- [US-31] CA1 [E2-R6] u1 reserva P-002 con expiraEn 09:20: ok
- [US-31] CA2 [E2-R6] mantenimiento 09:19 no caduca: ok
- [US-31] CA3 [E2-R6] desbloquea a las 09:19, CONSUMIDA: ok
- [US-31] CA4 [E2-R6] desbloquea a las 09:19:59, CONSUMIDA: ok
- [US-31] CA5 [E2-R6] mantenimiento 09:19:59 no caduca: ok
- [US-31] CA6 [E2-R6] mantenimiento 09:21 caduca: ok
- [US-31] CA7 [E2-R6] mantenimiento 09:20:00 caduca: ok
- [US-31] CA8 [E2-R6] no toca P-003 EN_USO CONSUMIDA: ok
- [US-32] CA1 [E2-R6] RESERVA_CADUCADA tras mantenimiento: ok
- [US-32] CA2 [E2-R6] RESERVA_CADUCADA 09:21 sin mantenimiento: ok
- [US-32] CA4 [E2-R6] RESERVA_CADUCADA 09:20:00 sin mantenimiento: ok
- [US-32] CA7 [E2-R6] desbloqueo tras el aviso, 201 y EN_CURSO: ok
- [US-32] CA3 [E2-R6] u2 reserva a las 09:22 tras mantenimiento: ok
- [US-32] CA5 [E2-R6] u2 reserva sin mantenimiento, VEHICULO_NO_DISPONIBLE: ok
- [US-32] CA6 [E2-R6] u2 desbloquea sin mantenimiento, VEHICULO_NO_DISPONIBLE: ok
- [US-39] CA1 [E2-R12] 13:11 marca excedido: ok
- [US-39] CA2 [E2-R12] 13:10 no marca: ok
- [US-39] CA3 [E2-R12] 13:10:01 marca: ok
- [US-39] CA4 [E2-R12] segundo mantenimiento 13:20, 0 y excedido=1: ok
- [US-39] CA5 [E2-R12] 13:10:00 no marca: ok

## SEGURIDAD
1. zod en endpoints: el endpoint nuevo POST /api/mantenimiento/ejecutar no tiene cuerpo; design.md pide solo comprobar req.usuario, y lo hace (routes/mantenimiento.ts:9, 422 PARAMETRO_INVALIDO). Los demás endpoints mantienen safeParse (grep: estaciones, vehiculos, usuarios, prestamos). Ok.
2. SQL parametrizado: las consultas nuevas usan `?`. El grep devuelve 2 líneas en apps/api/src/db/consultas.ts:29,39,40, preexistentes y fuera del diff (interpolan columnas/fragmentos; no verifiqué su origen). Ver SIN VERIFICAR.
3. Titular y rol: D-068 no pide rol en mantenimiento. El desbloqueo usa el usuario de la reserva (usuario_id). Los tests de CA5 y CA6 de US-32 cubren que otro usuario recibe VEHICULO_NO_DISPONIBLE. Ok.
4. eval, new Function y child_process: vacío. Ok.
5. IA en el producto: vacío. Ok.
6. Secretos: grep vacío; git status sin ficheros .env. Ok.
7. Errores 500: app.ts:42 devuelve ERROR_INTERNO con "Error interno", sin stack. Ok.
8. X-Reloj: middleware.ts:19-20 lo ignora si NODE_ENV es production. Ok.
9. npm audit --omit=dev: found 0 vulnerabilities. Sin dependencias nuevas en el diff.
10. Límites: express.json() sin límite explícito (app.ts:17, preexistente, usa el valor por defecto de 100 kb). El endpoint nuevo ignora el cuerpo.
Sistema: el diff no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. apps/api/src/app.ts:17 [BAJA] express.json() sin límite de tamaño explícito. Preexistente, no lo introduce este change.
2. apps/api/src/routes/mantenimiento.ts:9 [BAJA] La validación 422 de usuario ausente no está cubierta por ningún test (no hay escenario que lo pida, y design.md la describe).
3. apps/api/src/db/consultas.ts:29,39,40 [BAJA] Interpolación de plantillas en prepare, preexistente y fuera del diff; no verificado que los fragmentos sean constantes.

Sin hallazgos ALTA ni MEDIA. Sin números de negocio en la lógica nueva (el grep no encontró 10, 240, 20 ni 15 en los ficheros tocados; usan negocio.excesoMin vía excedidoTrasViaje). Orden de validación respetado: RESERVA_CADUCADA tras VEHICULO_NO_DISPONIBLE y antes de USUARIO_BLOQUEADO (domain/prestamos.ts). La marca avisada se escribe fuera de la transacción revertida (routes/vehiculos.ts).

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/e2-mantenimiento.test.ts: Tests  20 passed (20)
- npm run build: ✓ built in 3.39s (tsc sin errores)
- npm test: api Tests 223 passed (223); web Tests 26 passed (26); test:sistema ℹ fail 0
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e2-mantenimiento: change e2-mantenimiento: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3

## SIN VERIFICAR
- git diff main...HEAD y git status se ejecutaron sin git -C; el primer intento con -C fue bloqueado por la guardia y no se esquivó.
- Origen de los fragmentos interpolados en consultas.ts (código preexistente).
- Las capturas y el diseño no aplican (change de API).
- La spec de los 20 escenarios se revisó contra los tests por lectura; el CI C4 no se ejecutó aparte de test:sistema (que pasó).
