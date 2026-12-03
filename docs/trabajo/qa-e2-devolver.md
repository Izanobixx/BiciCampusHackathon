VEREDICTO: APROBADO

Revisión nueva tras el merge de origin/main en la rama (conflicto en app.ts y routers resuelto).

## CRITERIOS
39 escenarios de openspec/changes/e2-devolver/specs/prestamos/spec.md, 39 tests con título idéntico en apps/api/test/aceptacion/e2-devolver.test.ts. Sin PENDIENTE y sin tests sobrantes (el test de sistema "cada Scenario ... tiene un it() con el mismo título" y "no queda ningún PENDIENTE" pasan). Los tests comprueban status, code y valores; los rechazos verifican además que préstamo, vehículo y batería no cambian.

- [US-33] CA1 a CA8 [E2-R7]: ok (8)
- [US-34] CA1 [E2-R7]: ok
- [US-34] CA7 [E2-R1]: ok
- [US-34] CA2 a CA6 [E2-R8]: ok (5)
- [US-35] CA1 a CA4 [E2-R9]: ok (4)
- [US-35] CA5 a CA8 [E2-R10]: ok (4)
- [US-36] CA1 a CA6 [E2-R11]: ok (6)
- [US-37] CA1 a CA5 [E2-R11]: ok (5)
- [US-38] CA1 a CA5 [E2-R12]: ok (5)

Total 39/39 ok.

## SEGURIDAD
1. zod en cada endpoint: ok. routes/prestamos.ts:16-17 valida `:id` y cuerpo con safeParse y exige req.usuario; los demás routers también usan safeParse/parse (grep).
2. SQL parametrizado: ok para el change. El grep solo encuentra consultas.ts:29,39,40, preexistentes, que interpolan constantes internas (`columnas`, `presentes`, `sql`) y no entrada del usuario; los valores van con `?`. Todo el SQL de prestamos-repo.ts usa `?`.
3. Titular y rol: ok. NO_ES_TITULAR cubierto por US-33 CA1, CA2 (OPERARIO), CA4 y CA5, todos en verde. El rol OPERARIO no da privilegios sobre préstamos ajenos.
4. eval, new Function, child_process: vacío.
5. IA en el producto: vacío.
6. Secretos: git status sin ningún .env; grep de api_key/secret/password sin resultados en apps (excluyendo node_modules y dist).
7. Errores 500: app.ts:40 devuelve `ERROR_INTERNO` / "Error interno" sin stack ni message interno (D-006).
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production". ok.
9. Dependencias: npm audit --omit=dev da 0 vulnerabilidades; el change no añade dependencias.
10. Límites de entrada: app.ts:16 usa `express.json()` sin límite de tamaño explícito (el valor por defecto de Express es 100 kb). El estacionId se limita por regex.

Sistema de agentes: `git diff main...HEAD --stat -- .claude scripts test/sistema` está vacío.

## HALLAZGOS
1. apps/api/src/app.ts:16 [BAJA] express.json() sin límite de tamaño explícito (preexistente al change).
2. apps/api/src/routes/prestamos.ts:34 [BAJA] `if (!p) throw NO_ENCONTRADO` es código muerto: validarDevolucion (domain/prestamos.ts:66) ya lanza ese error cuando no hay préstamo. Solo sirve para el estrechamiento de tipos, y la validación del 404 queda duplicada.
3. git diff main...HEAD [BAJA] El diff contra el main local incluye ficheros de e1-derivados, e5-exportar-viajes, usuarios.ts, exportacion.ts, etc. Vienen del merge de origin/main (main local está desfasado), no del change. Los ficheros propios de e2-devolver (prestamos.ts, prestamos-repo.ts, domain/prestamos.ts, consultas.ts, app.ts) coinciden con lo que declara impl-e2-devolver.md. No he podido aislarlos con git diff contra origin/main.

Sin hallazgos ALTA ni MEDIA. Orden de validación (422, 404, NO_ES_TITULAR, 404 FINALIZADO, ESTACION_NO_OPERATIVA, ESTACION_LLENA) conforme a design.md. Códigos literales del catálogo. Escritura en transacción y solo tras validar. Parámetros de negocio tomados de `negocio` (descargaMinPorPunto, excesoMin); los números que aparecen en la lógica son 60_000 (ms por minuto, conversión de unidad) y ninguno es un valor de negocio.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e2-devolver.test.ts`: Tests  39 passed (39)
- `npm run build`: ✓ built in 3.06s (tsc --noEmit sin errores en api y web)
- `npm test`: api Tests  203 passed (203); web Tests  3 passed (3); sistema ℹ pass 180, ℹ fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e2-devolver`: change e2-devolver: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el aviso corresponde al QA anterior; este informe lo reemplaza)
- grep safeParse/parse en routes: coincidencias en estaciones.ts, usuarios.ts, prestamos.ts, vehiculos.ts
- grep SQL con interpolación: solo consultas.ts:29,39,40 (constantes internas)
- grep eval/Function/child_process: vacío
- grep anthropic/openai/@ai-sdk: vacío
- grep api_key/secret/password (sin dist): vacío
- grep X-Reloj en src: middleware.ts:19 y 25, condicionado a NODE_ENV en :20

## SIN VERIFICAR
- Alcance exacto del diff del change frente a origin/main: la guardia solo permite git diff contra main local, que está desfasado (hallazgo 3).
- Que estado.mjs muestre el QA vigente depende del sello que aplica la guardia al terminar; en la ejecución previa aún mostraba "DIFF CAMBIADO".
- El primer grep de secretos sin --exclude-dir=dist devolvió ruido del bundle de apps/web/dist (código minificado de React); no hay secretos en src.
