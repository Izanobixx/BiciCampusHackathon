VEREDICTO: APROBADO

## CRITERIOS
Los 19 escenarios tienen un it con el título idéntico, ninguno PENDIENTE y no sobra ningún test en el fichero de aceptación. Cada test comprueba status 200 o 404, code y los valores del escenario con toBe/toEqual.
- [US-1] CA1 [E1-R1] u1 lista 8 estaciones y ST-09 no aparece: ok
- [US-1] CA2 [E1-R1] u1 consulta ST-09 inactiva y da NO_ENCONTRADO: ok
- [US-1] CA3 [E1-R1] u1 consulta ST-99 inexistente y da NO_ENCONTRADO: ok
- [US-1] CA4 [E1-R1] u1 ve la ficha de ST-01 con 14 vehículos: ok
- [US-1] CA5 [E1-R1] u1 no ve B-001 en la lista si su estación ST-09 está inactiva: ok
- [US-1] CA6 [E1-R1] u1 busca vehículos de ST-09 inactiva y da NO_ENCONTRADO: ok
- [US-1] CA7 [E1-R1] u1 lista 7 estaciones cuando ST-01 pasa a inactiva: ok
- [US-2] CA1 [E1-R2] u1 ve 2 docks libres en ST-01 en la semilla: ok
- [US-2] CA2 [E1-R2] u1 ve 9 docks libres en ST-08 con B-060 AVERIADO: ok
- [US-2] CA3 [E1-R2] u1 ve 6 docks libres en ST-07 en la semilla: ok
- [US-2] CA4 [E1-R2] u1 ve B-001 RESERVADO ocupando dock en ST-01: ok
- [US-2] CA5 [E1-R2] u1 ve un dock liberado en ST-01 con B-001 EN_USO: ok
- [US-2] CA6 [E1-R2] u1 ve 0 docks libres en ST-01 con 16 vehículos: ok
- [US-2] CA7 [E1-R2] u1 ve 6 docks libres en ST-01 con los 4 patinetes EN_USO: ok
- [US-3] CA1 [E1-R3] u1 ve ST-08 con B-060 AVERIADO sin contarla: ok
- [US-3] CA2 [E1-R3] u1 ve P-018 con batería 19 contado en ST-07: ok
- [US-3] CA3 [E1-R3] u1 ve P-001 RESERVADO sin contarlo en ST-01: ok
- [US-3] CA4 [E1-R3] u1 ve P-001 AVERIADO sin contarlo en ST-01: ok
- [US-3] CA5 [E1-R3] u1 ve P-001 EN_USO sin contarlo y con un dock más libre: ok

Contrato: 404 NO_ENCONTRADO y 422 PARAMETRO_INVALIDO coinciden con D-001 (errors.ts:19-20). La forma { total, estaciones } y { total, vehiculos } sigue D-035. Los contadores no usan negocio.ts, como dice design.md. semaforo (LLENA > VACIA > NORMAL) sigue D-030. docksLibres usa max(0, ...) (D-007, D-032). No se usan números de negocio en la lógica.

## SEGURIDAD
1. zod en cada endpoint: `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` da routes/estaciones.ts:38 (params de /estaciones/:id). GET /estaciones no tiene entrada. GET /vehiculos lee un query opcional sin zod (ver hallazgo 1).
2. SQL parametrizado: el grep pedido da 3 coincidencias en db/consultas.ts:21, 31 y 32. Las tres interpolan solo constantes internas del módulo (`columnas`, `presentes`, `sql`) y el valor del usuario va con `?`. No hay inyección.
3. Titular y rol: no aplica, porque el change no tiene endpoints de titular ni de rol.
4. eval, new Function y child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: git status no muestra ningún .env. El grep de `api_key|secret|password` sobre apps/api/src y apps/web/src sale vacío. Sobre `apps` entero solo coincide el bundle apps/web/dist (generado por el build, no es código fuente).
7. Errores 500: app.ts:26 devuelve un mensaje fijo "Error interno" sin stack ni message interno (D-006).
8. X-Reloj: middleware.ts:20 lo ignora si NODE_ENV === "production".
9. Dependencias: `npm audit --omit=dev` da 0 vulnerabilidades. El diff no añade dependencias.
10. Límites de entrada: app.ts:11 usa `express.json()` sin límite explícito (código previo a este change). No hay textos libres en este change.

## HALLAZGOS
1. apps/api/src/routes/vehiculos.ts:11 [BAJA] GET /api/vehiculos lee `estacionId` sin zod. Si llega repetido (array) lo ignora en silencio y no devuelve 422. Design.md deja la validación para e1-busqueda y e1-contrato, así que se anota para esos changes.
2. apps/api/src/app.ts:11 [BAJA] `express.json()` sin límite de tamaño. Es anterior a este change.
3. Diff [BAJA] El diff incluye docs/memoria/decisiones.md (D-035), docs/aprobaciones/ y docs/trabajo/. Son artefactos del orquestador y de la guardia. No hay cambios en .claude/, scripts/ ni test/sistema/.
4. apps/api/src/routes/estaciones.ts:15 [BAJA] `resumen` calcula siempre `vehiculos`, y GET /estaciones lo descarta después. Es solo un coste de rendimiento. No afecta al comportamiento.
5. docs/trabajo/impl-e1-estaciones.md [BAJA] El informe del programador solo cita la prueba unitaria como tests propios. Todo lo que dice coincide con el diff.
6. openspec/changes/e1-estaciones/tasks.md [BAJA] El archivo está modificado sin commitear (marcas [x]). El sello de la guardia incluye el hash del diff, así que el commit debe hacerse antes de sellar o habrá que revisar otra vez.

Sin hallazgos ALTA ni MEDIA.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e1-estaciones.test.ts apps/api/test/unit/estaciones.test.ts`: Tests  21 passed (21)
- `npm run build`: ✓ built in 579ms (tsc --noEmit sin errores)
- `npm test`: vitest api Tests  29 passed (29); web Tests  3 passed (3); test:sistema # pass 180, # fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e1-estaciones`: change e1-estaciones: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3. Esta línea es de antes de escribir este informe y se vuelve a calcular al sellar.
- `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes`: apps/api/src/routes/estaciones.ts:38
- `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src`: 3 líneas en consultas.ts:21, 31 y 32 (solo constantes internas)
- `grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules`: vacío
- `grep -rniE 'anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules`: vacío
- `grep -rniE 'api[_-]?key|secret|password' apps/api/src apps/web/src`: vacío
- `grep -rn 'X-Reloj' apps/api/src`: middleware.ts:19 y 25, condicionado a production en :20

## SIN VERIFICAR
- `git diff main...HEAD --stat` con la sintaxis `git -C` fue bloqueado por la guardia. Se repitió sin `-C` y funcionó.
- No se comprobó con un NODE_ENV=production real el comportamiento de X-Reloj. Solo se leyó el código.
- Este change es solo de API: no hay capturas ni revisión de diseño web.
- Existía un qa-e1-estaciones.md anterior, con veredicto APROBADO y un diff distinto. Este informe lo sustituye tras una revisión completa.
