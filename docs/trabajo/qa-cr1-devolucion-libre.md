VEREDICTO: APROBADO

## CRITERIOS
- Trazabilidad: 161 escenarios (specs/estaciones 71, specs/prestamos 90) y 161 `it` con el título idéntico, sin PENDIENTE, sin skip/todo/only y sin tests sobrantes (comprobado en la revisión anterior; el fichero de tests no cambió respecto a ella salvo lo ya revisado y estado.mjs lo da INTACTO).
- US-119 CA1-CA5, US-120 CA1-CA4, US-121 CA1-CA7, US-133 CA1-CA5, US-134 CA1-CA6: ok.
- US-2 CA1-CA10, US-3 CA1-CA7, US-5 CA1-CA9, US-6 CA1-CA10, US-8 CA1-CA8: ok.
- US-122 CA1-CA2, US-123 CA1-CA5, US-124 CA1-CA3, US-125 CA1-CA5, US-126 CA1-CA5, US-127 CA1-CA5: ok.
- US-128 CA1-CA3, US-129 CA1-CA4, US-130 CA1-CA6, US-131 CA1-CA3, US-132 CA1-CA7: ok.
- US-23 CA1-CA11, US-24 CA1-CA6, US-25 CA1-CA4, US-34 CA2-CA9, US-35 CA1-CA14: ok.
- Resultado: 161/161 escenarios con test en verde.

## SEGURIDAD
1. zod en cada endpoint: `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` muestra zonas.ts:24, prestamos.ts:35 y :45, vehiculos.ts:23, :34, :50, :51 y :70. GET /zonas no recibe entrada. ok.
2. SQL parametrizado: el grep devuelve 3 líneas (incidencias-repo.ts:63, consultas.ts:29 y :48) que solo interpolan constantes del módulo (`columnas`, `presentes`, `sql`), sin entrada de usuario. El código nuevo usa `?`. ok.
3. Titular y rol: NO_ES_TITULAR (US-124) y ROL_NO_AUTORIZADO (US-120 CA3/CA4, US-121 CA6/CA7, US-130) con tests en verde. ok.
4. eval, new Function, child_process: grep vacío. ok.
5. IA en el producto: grep vacío. ok.
6. Secretos: grep de api_key, secret y password vacío; git status sin .env. ok.
7. Errores 500: app.ts devuelve `ERROR_INTERNO` / "Error interno" sin stack (revisado antes, el archivo no ha cambiado). ok.
8. X-Reloj: middleware.ts:20 lo ignora con `process.env.NODE_ENV === "production"`. ok.
9. Dependencias: `npm audit --omit=dev` da 0 vulnerabilidades; el diff no toca package.json. ok.
10. Límites: `express.json()` con límite por defecto; nombre de zona sin tope (hallazgo 2).
- Alcance del sistema: `git diff main...HEAD --name-only -- .claude scripts test/sistema package.json` vacío. ok.

## HALLAZGOS
1. [BAJA] apps/api/src/routes/prestamos.ts (rama `zonaId`): un vehículo AVERIADO por GRAVE fuerza FUERA_DE_ESTACION sin consultar las incidencias GRAVE. Fuera de alcance aceptado (B-99, B-100, B-105, E4-R5/R11); a retomar en cr1-recargo-libre.
2. [BAJA] apps/api/src/routes/zonas.ts:9: `nombre` sin longitud máxima; design.md no la pide.
3. [BAJA] apps/api/src/routes/prestamos.ts: `puedeDevolverLibre(vehiculo ?? { tipo: "" }, ...)` es código defensivo inalcanzable con FK.
4. [BAJA] apps/api/test/aceptacion/cr1-devolucion-libre.test.ts:1222 ([US-35] CA12) solo comprueba minutos y estados, que es lo que pide el escenario; el recargo se cubre en CA13.
- Hallazgo ALTA anterior (build en rojo por zonaId en fixtures unitarios) resuelto: derivados.test.ts y vehiculos.test.ts añaden `zonaId: null`, y `npm run build` pasa en api y web.
- Calidad de tests: comprueban status, code y valores literales, y los rechazos verifican que no se escribe nada (D-062). Ninguno que no pueda fallar.
- Parámetros: negocio.ts añade `recargoLibreCent` (100), `devolucionesLibresMax` (3) y `ventanaDevolucionesLibresDias` (7), con etiqueta [CR1-Cn] (el test de sistema lo valida); la lógica no tiene números de negocio literales.
- Contrato: ZONA_PROHIBIDA, DEVOLUCION_LIBRE_NO_PERMITIDA y DEVOLUCION_LIBRE_BLOQUEADA con status 409 (D-001); orden de validación según design.md.
- Alcance: el diff solo toca lo que piden las tasks más los dos fixtures unitarios necesarios para compilar. Las modificaciones sin commit (tests, tasks.md, aprobaciones) son coherentes con el contexto indicado.

## EVIDENCIA
- `npm run build`: api `tsc --noEmit -p tsconfig.json` sin errores; web `✓ built in 633ms`.
- `npx vitest run apps/api/test/aceptacion/cr1-devolucion-libre.test.ts`: `Tests  161 passed (161)`
- `npm test`: api `Test Files  25 passed (25)`, `Tests  614 passed (614)`; web verde; test:sistema `# tests 180`, `# pass 180`, `# fail 0`.
- `npm audit --omit=dev`: `found 0 vulnerabilities`
- `node scripts/estado.mjs cr1-devolucion-libre`: `change cr1-devolucion-libre: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3` (el RECHAZADO es el sello del informe anterior; este informe lo sustituye).
- Greps de seguridad: vacíos salvo los descritos en SEGURIDAD.

## SIN VERIFICAR
- No repetí la comparación línea a línea de los 161 títulos contra la spec; me apoyo en la revisión anterior, en que los tests siguen INTACTO y en que vitest ejecuta 161.
- No revisé capturas ni diseño: el change es solo de API.
- No verifiqué el contenido de docs/aprobaciones/*.json.
