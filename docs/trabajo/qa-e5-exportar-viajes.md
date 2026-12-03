VEREDICTO: APROBADO

Segunda revisión. El hallazgo ALTA anterior (tipos del test con noUncheckedIndexedAccess) está corregido: `npm run build` y `npm test` salen en verde.

## CRITERIOS
- [US-80] CA1 [E5-R1] u3 descarga sus 2 viajes, el más reciente primero: ok (status, 2 filas, fin y códigos de ambas, sin fila de u2)
- [US-80] CA2 [E5-R1] u1 no puede descargar los viajes de u3: ok (409, NO_ES_TITULAR, sin filas)
- [US-80] CA3 [E5-R1] u4 OPERARIO no puede descargar los viajes de u3: ok (409, NO_ES_TITULAR)
- [US-80] CA4 [E5-R1] el préstamo EN_CURSO de P-002 no aparece: ok (1 fila de B-001, sin P-002)
- [US-80] CA5 [E5-R1] sin cabecera X-Usuario da PARAMETRO_INVALIDO: ok (422, code, sin filas)
- [US-80] CA6 [E5-R1] X-Usuario u9 da PARAMETRO_INVALIDO: ok (422, code)
- [US-80] CA7 [E5-R1] u1 pide los viajes de u9 que no existe: ok (409, NO_ES_TITULAR)
- [US-80] CA8 [E5-R1] mismo fin desempata por id descendente: ok (orden BBB, AAA)
- [US-81] CA1 [E5-R2] el cuerpo empieza con BOM UTF-8: ok (bytes efbbbf)
- [US-81] CA2 [E5-R2] líneas con \r\n y campos con ;: ok (11 campos por línea, sin \n suelto)
- [US-81] CA3 [E5-R2] cabecera más 2 filas son 3 líneas: ok
- [US-81] CA4 [E5-R2] el cuerpo termina con \r\n tras la última fila: ok
- [US-81] CA5 [E5-R2] cabeceras Content-Type y Content-Disposition: ok (valores exactos)
- [US-81] CA6 [E5-R5] u1 sin préstamos FINALIZADO recibe solo la cabecera: ok (cuerpo exacto)
- [US-81] CA7 [E5-R5] u1 solo con un préstamo EN_CURSO de B-001 recibe solo la cabecera: ok

15 escenarios en la spec, 15 tests con título idéntico, sin PENDIENTE y sin tests sobrantes. Cada test comprueba status y code o valores concretos.

## SEGURIDAD
1. zod: `routes/usuarios.ts:13` safeParse de id y usuario; el middleware `usuario` valida X-Usuario con enum. grep de safeParse en routes lo muestra.
2. SQL parametrizado: el grep solo da `db/consultas.ts:21,31,32`, código previo al change que interpola fragmentos internos, no entrada. La consulta nueva (`prestamos-repo.ts`) usa `?`.
3. Titular y rol: `usuarios.ts:15` compara usuario con id; tests CA2, CA3 y CA7 en verde. No hay 404.
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: git status sin .env; grep de api_key, secret y password vacío.
7. 500 sin detalles: `app.ts:38` devuelve ERROR_INTERNO con "Error interno" fijo.
8. X-Reloj: `middleware.ts:20` lo ignora con NODE_ENV=production.
9. `npm audit --omit=dev`: 0 vulnerabilidades; el diff no añade dependencias.
10. Límites de entrada: sin cuerpo en este endpoint; id exige min(1).

## HALLAZGOS
1. [BAJA] `apps/api/test/unit/exportacion.test.ts`: test unitario añadido que no es un escenario; revisar que alguna task de tasks.md lo pida (no es sobreconstrucción grave, 3 tests).
2. [BAJA] `apps/api/src/routes/usuarios.ts:14`: el mensaje de PARAMETRO_INVALIDO dice "Falta la cabecera X-Usuario" aunque el fallo de zod puede ser un id vacío. Es solo texto; el code es correcto.
3. [BAJA] El diff contra main incluye ficheros de aprobaciones y openspec del change; no toca .claude/, scripts/ ni test/sistema/.

Sin hallazgos ALTA ni MEDIA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e5-exportar-viajes.test.ts`: Tests  15 passed (15)
- `npm run build`: ✓ built in 3.30s (tsc sin errores en api y web)
- `npm test`: api Tests 142 passed (142); web Tests 3 passed (3); sistema ℹ pass 180, ℹ fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e5-exportar-viajes`: change e5-exportar-viajes: spec INTACTO, tests INTACTO, QA RECHAZADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3. El QA marcado RECHAZADO es el informe anterior; este lo sustituye.
- grep prepare con interpolación: solo consultas.ts:21,31,32 (previo)
- grep eval/Function/child_process, IA, secretos: vacíos
- grep X-Reloj: middleware.ts:19 y 25, condicionado a NODE_ENV en :20

## SIN VERIFICAR
- Que las tasks pidan el test unitario exportacion.test.ts: no lo contrasté línea a línea con tasks.md.
- Estado vigente del sello tras este informe: lo fija la guardia al terminar; no pude comprobarlo antes de escribir.
- Parámetros de negocio.ts: el change no usa ninguno (design.md); no encontré números de negocio en los ficheros nuevos al leerlos.
