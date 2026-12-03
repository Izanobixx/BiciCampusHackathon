VEREDICTO: APROBADO

Tercera revisión, tras la corrección visual del commit 2cd07f9 (desbordamiento horizontal en móvil). Sin hallazgos ALTA.

## CRITERIOS
36 escenarios de spec y 36 it en apps/web/test/aceptacion/e2-web.test.tsx, con títulos idénticos, sin PENDIENTE, skip ni todo. Los 36 pasan (vitest: 36 passed). Leí los tests de US-137 y US-138 a US-139 (CA1 a CA3): comprueban texto, estado habilitado o deshabilitado, peticiones POST y usuario; pueden fallar.
- [US-137] CA1 a CA7 [E2-R2]: ok (7)
- [US-138] CA1, CA2 [E2-R2]: ok
- [US-138] CA3, CA4 [E2-R5]: ok
- [US-139] CA1 a CA5 [E2-R5]: ok (5)
- [US-140] CA1 a CA4 [E2-R6]: ok (4)
- [US-140] CA5 a CA7 [E2-R6]: ok (3)
- [US-141] CA1 a CA5 [E2-R7]: ok (5)
- [US-142] CA1, CA2 [E2-R7]: ok
- [US-142] CA3, CA4 [E2-R8]: ok
- [US-142] CA5, CA6 [E2-R9]: ok
- [US-142] CA7, CA8 [E2-R10]: ok
Total 36/36.

## SEGURIDAD
1. zod en endpoints nuevos: ok. vehiculos.ts:31 (idSchema.safeParse en GET /vehiculos/:id) y X-Usuario obligatorio; GET /prestamos/actual valida X-Usuario (middleware con zod enum).
2. SQL parametrizado: ok en el diff, con todas las consultas nuevas usando `?`. El grep devuelve 2 líneas preexistentes en apps/api/src/db/consultas.ts:29,39,40, que interpolan solo constantes internas (columnas, presentes, sql) y no entrada del usuario. No están en el diff.
3. Titular y rol: las rutas nuevas son de lectura y filtran por req.usuario (solo ve su reserva o préstamo). Los tests NO_ES_TITULAR y ROL_NO_AUTORIZADO de la API están en verde en npm test (246 passed).
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: grep vacío. git status no muestra ningún .env.
7. 500 sin detalles (D-006): app.ts:42 devuelve {code: ERROR_INTERNO, message: "Error interno"}, sin stack.
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production". La web no lo envía.
9. npm audit: 0 vulnerabilidades. El diff no añade dependencias.
10. Límites de entrada: app.ts:17 usa express.json() sin límite explícito (se aplica el valor por defecto de 100 kb; preexistente). Ver hallazgo 2.
Sistema de agentes en el diff: el diff no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [BAJA] apps/web/src/paginas/Paneles.tsx:44 (`r.prestamo.minutos ?? r.minutos`): la web cubre dos formas de respuesta de devolver (arnés con `minutos` en la raíz, API real en `prestamo.minutos`). Es tolerancia sin respaldo en la spec. Hay que alinear el arnés con la API real.
2. [BAJA] apps/api/src/app.ts:17: express.json() sin límite de tamaño explícito (preexistente, no es de este change).
3. [BAJA] docs/trabajo/capturas/e2-web/estacionesST-08-movil.png: ahora mide 390 px, pero el andén 3D queda muy pequeño (escalado fuerte) y casi ilegible. Es aceptable para 5.2 y conviene revisarlo en el siguiente change. En la captura la píldora "Batería baja" parece mostrarse sin tilde por el tamaño; el código (TarjetaVehiculo.tsx:24) sí la lleva.
4. [BAJA] El diff incluye ficheros de proceso (docs/aprobaciones, docs/evidencias/medicion.csv, docs/trabajo/qa y impl). No es código del sistema de agentes.

## EVIDENCIA
- npx vitest run apps/web/test/aceptacion/e2-web.test.tsx: Tests  36 passed (36)
- npm run build: ✓ built in 591ms (api con tsc --noEmit y web con vite build, sin errores)
- npm test: api Tests  246 passed (246); web Tests  64 passed (64); sistema # tests 180, # pass 180, # fail 0
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e2-web: change e2-web: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el aviso es de la revisión anterior; este QA se sella sobre el diff actual)
- grep safeParse|parse en routes: usuarios.ts:13, vehiculos.ts:20,31,46, estaciones.ts:40, prestamos.ts:24,25
- grep eval|new Function|child_process: vacío
- grep anthropic|openai|@ai-sdk: vacío
- grep api_key|secret|password: vacío
- grep '#[0-9a-fA-F]{3,6}' en apps/web/src, excluido tokens.css: vacío
- Capturas abiertas con Read (las 8). Móviles: estaciones-movil, estacionesST-08-movil, vehiculosP-004-movil y vehiculosP-018-movil se ven a 390 px de ancho, sin barra ni desbordamiento horizontal. Escritorio: estaciones, ST-08 (andén 3D con tarjetas en cuadrícula), P-004 y P-018 coherentes con el diseño (vidrio, píldoras, botón principal, aviso con círculo rojo, botones deshabilitados atenuados). Sin incumplimientos de la lista negra apreciables.

## SIN VERIFICAR
- Anchura de las capturas: la medí a ojo en la visualización (390 px). `file` está bloqueado por la guardia del revisor, así que no tengo el dato exacto en píxeles.
- Números de negocio en la lógica: el grep de 10, 20, 240, 12 y 30 solo devolvió REFRESCO_MS (constante de la web, permitida por design.md). No leí negocio.ts entero.
- Comportamiento real del navegador (foco, prefers-reduced-motion, entrada con --muelle): solo lo verifican los tests en jsdom y las capturas estáticas.
