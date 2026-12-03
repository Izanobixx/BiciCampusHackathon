VEREDICTO: APROBADO

Segunda revisión. El test sellado se corrigió solo en tipos (`b[0]!`), el build ya está en verde y los 22 escenarios pasan. `npm test` sale con código 1 solo por apps/web (localStorage del Node 26 local, ajeno a este change, según indica quien lanza la revisión; ver SIN VERIFICAR).

## CRITERIOS
Los 22 escenarios tienen un it con el título idéntico, ninguno PENDIENTE y no sobra ninguno. Cada test comprueba status, code o bono.tipo/desde/hasta, y la tabla `bonos` con SELECT cuando el escenario dice que algo "sigue".
- [US-50] CA1 a CA7 [E3-R6]: test presente, ok (7/7)
- [US-51] CA1 a CA8 [E3-R6]: test presente, ok (8/8)
- [US-52] CA1 a CA7 [E3-R7]: test presente, ok (7/7)
- Total 22/22 ok.

## SEGURIDAD
1. zod: ok. usuarios.ts:33 `z.object({tipo, desde}).safeParse(req.body)`; tipo y fecha se validan después en `validarContratoBono` (enum y calendario real).
2. SQL parametrizado: ok. `crearBono` usa `VALUES (?, ?, ?, ?)`. El grep solo devuelve 3 líneas previas (consultas.ts:29, consultas.ts:48, incidencias-repo.ts:63), con columnas internas.
3. Titular y rol: usuarios.ts:30-31 (X-Usuario ausente, NO_ES_TITULAR). Ningún escenario del change lo prueba; design.md lo remite a e3-cuenta (D-108). El change no pide rol.
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: git status sin .env; grep de api_key|secret|password en apps (sin dist) vacío.
7. Errores 500: app.ts:48 devuelve `{code:"ERROR_INTERNO", message:"Error interno"}`, sin stack.
8. X-Reloj: middleware.ts:20 lo ignora si `NODE_ENV === "production"`.
9. Dependencias: 0 vulnerabilidades; el diff no añade dependencias.
10. Límites: app.ts:20 `express.json()` sin límite explícito (valor por defecto de 100 kb). Código previo.

## HALLAZGOS
1. [BAJA] apps/api/test/aceptacion/e3-bonos.test.ts:36 y 156: `expect(b[0]!.tipo).toContain('PLUS')` es más débil que un `toBe` exacto. Inicio, fin y recuento sí se comprueban con valores exactos, por lo que el test puede fallar.
2. [BAJA] apps/api/src/routes/usuarios.ts:30-31: el control de acceso (X-Usuario ausente, NO_ES_TITULAR) no tiene test en este change; está declarado como pendiente para e3-cuenta (design.md, D-108).
3. [BAJA] apps/api/src/app.ts:20: `express.json()` sin límite explícito. No es de este change.
4. [BAJA] El `npm test` raíz sale con código 1 por fallos de apps/web (e1-web, e2-web, e4-web). No cuenta contra este change (ver SIN VERIFICAR).

Sin hallazgos ALTA ni MEDIA. Sin números de negocio en la lógica: la duración sale de `negocio.bonoDias` (tarifas.ts:65). El orden de validación sigue design.md; codes y status son los del catálogo. El diff de apps/ solo toca lo que piden las tasks 1.1 a 3.4, todas marcadas, y no hay cambios del sistema de agentes ni dependencias nuevas.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e3-bonos.test.ts apps/api/test/unit/bonos.test.ts`: Test Files  2 passed (2) / Tests  25 passed (25)
- `npm run build`: sin errores (api tsc --noEmit y web `✓ built in 3.47s`)
- `npm test`: apps/api Test Files  27 passed (27) / Tests  639 passed (639); apps/web: e4-web (5 | 5 failed), e2-web (36 | 36 failed) y e1-web fallan por localStorage; Exit code 1
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e3-bonos`: change e3-bonos: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (la línea corresponde al informe anterior; se resella con este)
- `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes`: incluye apps/api/src/routes/usuarios.ts:33
- `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src`: 3 líneas previas (consultas.ts:29, consultas.ts:48, incidencias-repo.ts:63)
- `grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules`: vacío
- `grep -rniE 'anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules`: vacío
- `grep -rniE 'api[_-]?key|secret|password' apps --exclude-dir=node_modules --exclude-dir=dist`: vacío
- `grep -rn 'X-Reloj' apps/api/src`: middleware.ts:19 y :25 (condicionado a NODE_ENV en :20)
- `git status --short`: M tasks.md; ?? test, aprobaciones, impl y qa (sin .env)

## SIN VERIFICAR
- Los fallos de apps/web por localStorage: no he podido confirmar que ya existan en main (no puedo cambiar de rama). Me baso en lo indicado por quien lanza la revisión (Node 26 local; CI con Node 22 en verde) y en que el diff no toca apps/web.
- La línea de estado.mjs sobre el QA saldrá vigente tras el sellado de la guardia; no la puedo forzar yo.
- Capturas y diseño: no aplica, el change es de API.
