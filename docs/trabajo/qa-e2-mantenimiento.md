VEREDICTO: APROBADO

Re-revisión tras el merge de origin/main (entra e1-contrato). El código de e2-mantenimiento se ha releído entero y todas las comprobaciones se han ejecutado de nuevo.

## CRITERIOS
Los 20 escenarios de la spec tienen un it con título idéntico. Ninguno queda PENDIENTE y no sobra ninguno. Cada test comprueba status, code y valores concretos (toBe sobre el campo exacto), y el estado posterior en la base de datos.
- [US-31] CA1 [E2-R6] u1 reserva P-002 con expiraEn 09:20: ok
- [US-31] CA2 [E2-R6] mantenimiento 09:19 no caduca: ok
- [US-31] CA3 [E2-R6] desbloquea a las 09:19, CONSUMIDA: ok
- [US-31] CA4 [E2-R6] desbloquea a las 09:19:59, CONSUMIDA: ok
- [US-31] CA5 [E2-R6] mantenimiento 09:19:59 no caduca: ok
- [US-31] CA6 [E2-R6] mantenimiento 09:21 caduca: ok
- [US-31] CA7 [E2-R6] mantenimiento 09:20:00 caduca: ok
- [US-31] CA8 [E2-R6] no toca P-003 EN_USO con reserva CONSUMIDA: ok
- [US-32] CA1 [E2-R6] RESERVA_CADUCADA tras mantenimiento 09:21: ok
- [US-32] CA2 [E2-R6] RESERVA_CADUCADA a las 09:21 sin mantenimiento: ok
- [US-32] CA3 [E2-R6] u2 reserva a las 09:22 tras mantenimiento: ok
- [US-32] CA4 [E2-R6] RESERVA_CADUCADA a las 09:20:00 sin mantenimiento: ok
- [US-32] CA5 [E2-R6] u2 no reserva a las 09:21 sin mantenimiento: ok
- [US-32] CA6 [E2-R6] u2 no desbloquea a las 09:21 sin mantenimiento: ok
- [US-32] CA7 [E2-R6] desbloqueo tras aviso, 201 EN_CURSO: ok
- [US-39] CA1 [E2-R12] 13:11 marca excedido: ok
- [US-39] CA2 [E2-R12] 13:10 no marca: ok
- [US-39] CA3 [E2-R12] 13:10:01 marca: ok
- [US-39] CA4 [E2-R12] segundo mantenimiento 13:20 mantiene excedido y da 0: ok
- [US-39] CA5 [E2-R12] 13:10:00 no marca: ok
Total: 20/20.

Contrato:
- Los codes son literales del catálogo (RESERVA_CADUCADA, VEHICULO_NO_DISPONIBLE, PARAMETRO_INVALIDO).
- El orden de validación sigue design.md: R1 horario, R2 disponibilidad, RESERVA_CADUCADA, R3 bloqueo (`apps/api/src/domain/prestamos.ts:87-100`).
- El aviso persiste fuera de la transacción que revierte (`apps/api/src/routes/vehiculos.ts:86-95`).
- Mantenimiento: transacción única, cuenta solo lo cambiado (`apps/api/src/routes/mantenimiento.ts:13-19`).
- Parámetros: no hay números de negocio literales en la lógica; se usan negocio.reservaMin y negocio.excesoMin.

## SEGURIDAD
1. zod en cada endpoint: `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` muestra safeParse en vehiculos, estaciones, prestamos y usuarios. mantenimiento.ts no tiene cuerpo ni parámetros y valida `req.usuario` (422 PARAMETRO_INVALIDO), como pide design.md. X-Usuario y X-Reloj se validan con zod en `apps/api/src/middleware.ts`. ok.
2. SQL parametrizado: el grep da 3 coincidencias en `apps/api/src/db/consultas.ts:29,39,40`. Son interpolaciones de columnas y fragmentos constantes de e1-contrato y anteriores, no entrada del usuario; los valores van con `?`. Los métodos nuevos de prestamos-repo usan solo `?`. ok.
3. Titular y rol: las reservas y los préstamos se consultan por `req.usuario`. El endpoint de mantenimiento es abierto a cualquier usuario autenticado (D-068) y no tiene NO_ES_TITULAR ni ROL_NO_AUTORIZADO. Los tests de otros changes (e2-devolver) pasan. ok.
4. eval, new Function, child_process: grep vacío en apps/. ok.
5. IA en el producto: grep vacío. ok.
6. Secretos: git status limpio, sin .env. El grep de api_key, secret y password sobre apps/api/src y apps/web/src sale vacío. Sobre `apps` entero solo coincide el bundle minificado `apps/web/dist` (React, artefacto de build), que no es código fuente. ok.
7. Errores 500: `apps/api/src/app.ts:42` devuelve ERROR_INTERNO con "Error interno", sin stack ni message interno (D-006). ok.
8. X-Reloj: `apps/api/src/middleware.ts:20` lo ignora si `NODE_ENV === "production"`. ok.
9. Dependencias: npm audit --omit=dev da 0 vulnerabilidades. El diff no añade dependencias. ok.
10. Límites de entrada: `express.json()` usa el límite por defecto de 100 kb, y el endpoint nuevo no tiene cuerpo ni textos. ok.

## HALLAZGOS
1. [BAJA] El diff `main...HEAD` incluye los ficheros de e1-contrato (`routes/estaciones.ts`, `domain/ordenacion.ts`, `routes/vehiculos.ts` y `domain/vehiculos.ts` en su parte de filtros, `test/aceptacion/e1-contrato.test.ts`, `openspec/changes/e1-contrato`). Entran por el merge de origin/main, porque main local aún no los tiene. No es sobreconstrucción de e2-mantenimiento. No hay cambios de `.claude/`, `scripts/` ni `test/sistema/`.
2. [BAJA] `apps/api/src/routes/vehiculos.ts:89-93`: el aviso se escribe en el catch, fuera de la transacción. Es lo que pide design.md. Si dos desbloqueos concurrentes llegan a la vez podrían avisar dos veces, pero better-sqlite3 es síncrono y no es explotable aquí. Solo se anota.

No hay hallazgos ALTA ni MEDIA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e2-mantenimiento.test.ts`: Tests  20 passed (20)
- `npm run build`: ✓ built in 3.29s (tsc --noEmit sin errores en api y web)
- `npm test`: api Tests  243 passed (243); web Tests  26 passed (26); sistema ℹ pass 180, ℹ fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e2-mantenimiento`: change e2-mantenimiento: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
  (el "DIFF CAMBIADO" se debe al merge; este informe lo renueva).
- Greps de seguridad: ver SEGURIDAD.

## SIN VERIFICAR
- `git diff main...HEAD --stat`: la guardia lo bloqueó la primera vez con la sintaxis `git -C`. Se repitió con `git diff` y funcionó.
- Verificación humana: el panel web no cambia en este change, así que no se revisaron capturas ni diseño.
- La rotación del rol del endpoint de mantenimiento queda fuera de alcance (D-068), así que no se probó ningún escenario de rol.
