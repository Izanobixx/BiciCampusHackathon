VEREDICTO: APROBADO

Segunda revisión tras el RECHAZADO anterior. Los dos motivos del rechazo (build api en rojo y píldora estirada en capturas) están corregidos.

## CRITERIOS
Spec: 36 escenarios; e2-web.test.tsx: 36 it con título idéntico (listado de `it(` frente a `#### Scenario`), sin PENDIENTE y sin tests sobrantes. He leído el cuerpo de los 36 tests: comprueban textos, estados habilitado/deshabilitado, peticiones POST enviadas (ruta, método, cuerpo, X-Usuario), avisos con `(code)` y ausencia de peticiones donde el escenario lo pide. Ninguno es vacuo.
- [US-137] CA1 a CA7 (7): ok
- [US-138] CA1 a CA4 (4): ok
- [US-139] CA1 a CA5 (5): ok
- [US-140] CA1 a CA7 (7): ok
- [US-141] CA1 a CA5 (5): ok
- [US-142] CA1 a CA8 (8): ok
Resultado: 36/36 con test en verde.

## SEGURIDAD
1. zod: GET /vehiculos/:id usa idSchema (vehiculos.ts:31); GET /prestamos/actual solo depende de X-Usuario, validado por el middleware con zod (middleware.ts:16,34) y comprobado en prestamos.ts:16. ok.
2. SQL parametrizado: el grep devuelve consultas.ts:29,39,40, código previo que interpola constantes internas, fuera del diff. Las consultas nuevas de prestamos-repo.ts usan `?`. ok.
3. Titular y rol: las rutas nuevas devuelven solo datos del propio X-Usuario o un vehículo público; `reservadoPor` lo exige D-079. Tests NO_ES_TITULAR del núcleo en verde (npm test). ok.
4. eval/Function/child_process: vacío.
5. IA en el producto: vacío.
6. Secretos: grep vacío; git status sin .env.
7. 500: app.ts:42 devuelve `{ code: "ERROR_INTERNO", message: "Error interno" }`, sin stack. ok.
8. X-Reloj: middleware.ts:20 lo ignora con `NODE_ENV === "production"`. ok.
9. npm audit --omit=dev: found 0 vulnerabilities. Sin dependencias nuevas en el diff.
10. Límites: app.ts:17 `express.json()` sin límite explícito (usa el de 100 kb por defecto); código previo, no tocado por el change.
Sistema mezclado: el diff main...HEAD no toca .claude/, scripts/ ni test/sistema/. ok.
Colores: grep de hex fuera de tokens.css vacío; los gradientes usan variables de tokens.

## HALLAZGOS
1. docs/trabajo/impl-e2-web.md:8 y apps/web/src/estilo/FilaDocks.css [BAJA]: la task 5.2 pedía comprobar el andén a 390x844 con captura y no se hizo (las rutas capturadas no muestran andén). El escalado por media query queda sin verificar visualmente.
2. apps/api/src/domain/vehiculos.ts (conMarcas genérica) [BAJA]: usa `v as unknown as VehiculoPresente` para esquivar el tipo. Funciona y el build pasa, pero el cast oculta la diferencia de estacionId.
3. apps/web (lectura de `prestamo.minutos ?? minutos`) [BAJA]: desviación entre arnés y API real, ya declarada por el programador. La API real devuelve `prestamo.minutos`. Conviene alinear spec y arnés.
4. Capturas: las seis revisadas con Read. La píldora "● DISPONIBLE" ya tiene su tamaño natural, el aviso con círculo rojo y los botones deshabilitados se ven coherentes con docs/diseno.md, y los textos no se desbordan a 390 px. Sin incumplimientos de la lista negra apreciados. Sin hallazgo.

## EVIDENCIA
- npx vitest run apps/web/test/aceptacion/e2-web.test.tsx: Tests  36 passed (36)
- npm run build: api y web compilan (tsc --noEmit sin errores); web: `✓ built in 637ms`
- npm test: api Tests  246 passed (246); web Tests  64 passed (64); test:sistema `# tests 180`, `# pass 180`, `# fail 0`
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e2-web: `change e2-web: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3` (el QA RECHAZADO es el anterior, que este informe sustituye)
- grep SQL con ${ en prepare: solo consultas.ts:29,39,40 (previo)
- grep eval/Function/child_process, IA, secretos: sin resultados
- grep hex en apps/web/src fuera de tokens.css: sin resultados
- git diff main...HEAD --stat: sin cambios en .claude/, scripts/ ni test/sistema/

## SIN VERIFICAR
- Los límites de longitud de texto de la épica no aplican a las rutas nuevas (solo lectura); no hay más que comprobar.
- El comportamiento real del andén a 390 px (hallazgo 1).
- Un primer `git diff main...HEAD --stat` con `-C` fue bloqueado por la guardia; lo repetí en la forma permitida.
