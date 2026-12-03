VEREDICTO: APROBADO

Tercera revisión, tras el merge de origin/main en e3-bonos (entró cr1-recargo-libre). Los 22 escenarios tienen test y pasan; build, tests de la API y audit en verde; spec y tests INTACTO.

## CRITERIOS
Los 22 títulos de it coinciden con los de spec.md (7 de US-50, 8 de US-51, 7 de US-52). No hay PENDIENTE ni tests sobrantes en e3-bonos.test.ts. Cada test comprueba status, code (o bono.tipo/desde/hasta) y, en los errores, el estado de la tabla bonos con SELECT.
- [US-50] CA1 a CA7: ok (7)
- [US-51] CA1 a CA8: ok (8)
- [US-52] CA1 a CA7: ok (7)
Total 22/22.

## SEGURIDAD
1. zod: ok. usuarios.ts:33 usa z.object(...).safeParse(req.body); tipo y desde se validan a fondo en validarContratoBono (domain/tarifas.ts). Un cuerpo ausente da 422.
2. SQL parametrizado: ok. crearBono usa INSERT con ? (prestamos-repo.ts). El grep de interpolación solo encuentra consultas previas con columnas fijas internas (consultas.ts:29 y 48, incidencias-repo.ts:63), sin entrada de usuario y ajenas a este change.
3. Titular y rol: ok. usuarios.ts:31-32 da 422 sin X-Usuario y 409 NO_ES_TITULAR si no coincide con :id. D-108 dice que los escenarios de acceso son de e3-cuenta, así que no hay test aquí; la lógica está implementada.
4. eval, new Function, child_process: ok, grep vacío.
5. IA en el producto: ok, grep vacío.
6. Secretos: ok. git status limpio, sin .env. El grep sobre apps/api/src y apps/web/src sale vacío (sobre apps entero solo aparecía el bundle apps/web/dist, que es salida de build).
7. Errores 500: ok. app.ts:48 devuelve {code: "ERROR_INTERNO", message: "Error interno"} sin stack.
8. X-Reloj: ok. middleware.ts:20 lo ignora si NODE_ENV === "production".
9. npm audit --omit=dev: 0 vulnerabilidades. El diff no añade dependencias.
10. Límites: express.json() sin límite explícito (app.ts:20, usa el valor por defecto de 100 kb, anterior a este change). tipo y desde son enumerado y fecha estricta, sin texto libre.

## HALLAZGOS
1. [BAJA] El diff main...HEAD incluye trabajo ajeno a e3-bonos: cr1-recargo-libre (src/domain/incidencias.ts, routes/prestamos.ts, el borrado de partes de e3-tarifas.test.ts, openspec/changes/cr1-recargo-libre) y package.json:13 (predev, commit e0a9c33). Es porque main local está desfasado respecto a origin/main. Revisar el diff contra origin/main para confirmar que no hay más. No toca .claude/, scripts/ ni test/sistema/.
2. [BAJA] e3-bonos.test.ts:36, 56 y 156 comprueban el tipo del bono sembrado o insertado con toContain('PLUS') en vez de toBe. Es laxo, pero no deja pasar un fallo del escenario porque se comprueban también las fechas y el recuento.
3. [BAJA] El esquema zod de usuarios.ts:33 usa z.unknown() para tipo y desde y delega la validación a la función de dominio. Funciona y respeta el orden de design.md, pero zod no aporta validación de campos.

Sin números de negocio en la lógica: bonoDias se lee de negocio.ts (tarifas.ts:59). Orden de validación según design.md: ok. Códigos y status según D-001: ok.

## EVIDENCIA
- npx vitest run apps/api/test/aceptacion/e3-bonos.test.ts apps/api/test/unit/bonos.test.ts: Test Files  2 passed (2) / Tests  25 passed (25)
- npm run build: ✓ built in 3.10s (tsc sin errores en api y web)
- npm test -w apps/api: Test Files  29 passed (29) / Tests  660 passed (660)
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e3-bonos: change e3-bonos: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- grep safeParse/parse en routes: incluye apps/api/src/routes/usuarios.ts:33
- grep SQL interpolado, eval/Function/child_process, IA, secretos (src): ver SEGURIDAD

## SIN VERIFICAR
- npm test en la raíz (incluye apps/web y test:sistema): no lo ejecuté. Según quien lanza la revisión, el fallo de localStorage de apps/web es del Node 26 local y el CI con Node 22 está en verde. Solo ejecuté npm test -w apps/api.
- Contraste con origin/main: no pude confirmar que el diff contra origin/main contenga solo e3-bonos, porque main local está desfasado.
