VEREDICTO: APROBADO

# QA e4-reportar

## CRITERIOS
40 escenarios de spec.md, 40 tests con título idéntico, ninguno PENDIENTE, ninguno sobrante (el fichero tiene 40 it). Todos en verde.
- [US-63] CA1 a CA8 [E4-R1]: ok (rechazoDescripcion / aceptada comprueban status, code, estado del vehículo, recuento, descripción recortada y creadaEn)
- [US-64] CA1 a CA7 [E4-R1]: ok (recorte, número, eñes en caracteres)
- [US-64] CA8 [E4-R1]: ok
- [US-65] CA1 a CA3 [E4-R1]: ok
- [US-65] CA4 [E4-R1] B-999 inexistente: ok (ver hallazgo 1)
- [US-65] CA5 a CA8 [E4-R1]: ok
- [US-66] CA1 a CA7 [E4-R3]: ok
- [US-66] CA8 [E4-R1]: ok
- [US-68] CA1 a CA6 [E4-R4]: ok
- [US-68] CA7 [E4-R2]: ok
- [US-68] CA8 [E4-R3]: ok

Sobre la nota del autor-tests (US-65 CA4 declarado verde antes de programar): basta. El escenario solo exige 404 NO_ENCONTRADO para un id inexistente, y ese resultado coincidía con el 404 genérico de una ruta aún sin crear. Hoy el test pasa por la ruta real: zod acepta B-999 por regex, valida la descripción y devuelve el 404 desde leerVehiculo dentro de la transacción. Además comprueba que no se inserta nada. Ningún otro escenario tiene esa condición. Se anota como BAJA.

Sobre la corrección de la línea 356 (`tipos[i]!`): el build pasa (ver EVIDENCIA). El cambio es solo de tipos y no altera lo que el test comprueba.

## SEGURIDAD
1. zod en cada endpoint: ok. routes/incidencias.ts:20 hace safeParse de id (/^[BP]-\d{3}$/) y tipo (z.enum). La descripción se valida en dominio, como pide design.md. El grep sobre routes lista el safeParse de la ruta nueva.
2. SQL parametrizado: ok. incidencias-repo.ts usa solo `?`. El grep devuelve dos líneas en db/consultas.ts:29,39,40, que no son del change. Interpolan columnas y fragmentos internos, no entrada de usuario (no auditado a fondo, ver SIN VERIFICAR).
3. Titular y rol: el change no tiene NO_ES_TITULAR ni ROL_NO_AUTORIZADO (el reporte está abierto a u1 a u5, D-039). Los tests US-65 CA7 y CA8 (u4 y u5) están en verde. El usuario sale de req.usuario y no del cuerpo.
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: git status sin .env; grep de api_key, secret y password vacío.
7. Errores 500: app.ts:44 devuelve `{code:"ERROR_INTERNO", message:"Error interno"}`, sin stack. Ok.
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV es production. Ok.
9. Dependencias: npm audit --omit=dev da 0 vulnerabilidades. El diff no añade dependencias.
10. Límites de entrada: express.json() usa el límite por defecto (100 kb) en app.ts:18. Descripción de 5 a 200 caracteres validada. Ok.

Sistema mezclado: el diff main...HEAD no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. apps/api/test/aceptacion/e4-reportar.test.ts:157 [BAJA]: el test de B-999 nunca estuvo en rojo (el 404 coincidía con el de una ruta inexistente). Ahora sí ejercita la ruta, pero no prueba la ausencia de comportamiento previa.
2. apps/api/test/aceptacion/e4-reportar.test.ts:132, 165, 205 [BAJA]: US-65 CA1, US-65 CA5 y US-64 CA8 no comprueban que el recuento de incidencias no cambia. Sí comprueban status y code.
3. apps/api/src/domain/incidencias.ts:42 [BAJA, informativo]: R2 solo cubre bici con BATERIA, como pide el alcance. No es sobreconstrucción.
4. docs/evidencias/medicion.csv modificado en el árbol de trabajo [BAJA]: fichero ajeno al código del change. Se anota por si se cuela en el commit.

No hay hallazgos ALTA ni MEDIA. Los valores de negocio salen de negocio.ts (descripcionMin, descripcionMax, incidenciasDiaMax). El grep de 5, 200 y 6 en los tres ficheros nuevos no devuelve nada. Los codes son literales del catálogo y el orden de validación coincide con design.md: entrada, R1, 404, R2, R3, R4. Alta e inserción van en una transacción.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/e4-reportar.test.ts: Tests  40 passed (40)
- npm run build: ✓ built in 645ms (tsc --noEmit sin errores en api y web)
- npm test: api Tests 283 passed (283); web Tests 26 passed (26); sistema sin fallos (la salida está truncada y no se leyó el resumen final de test:sistema)
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e4-reportar: change e4-reportar: spec INTACTO, tests INTACTO, QA SIN_VEREDICTO, intentos en rojo 0/3
- grep de seguridad: puntos 2 a 6 como se indica arriba

## SIN VERIFICAR
- Resumen final de test:sistema: la salida de npm test se truncó y solo se vieron los workspaces api y web. El programador declara 180 pass y fail 0.
- Las consultas de db/consultas.ts:29,39,40 con interpolación no se auditaron a fondo: son de otros changes.
- No se hizo mutación del código (no se puede editar). Que cada test pueda fallar se razona leyendo sus aserciones.
