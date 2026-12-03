VEREDICTO: APROBADO

Revisión repetida tras la segunda fusión de main (904416b; único conflicto en docs/evidencias/medicion.csv, sin marcadores de conflicto residuales). Convivencia E1 y E2 comprobada: routes/vehiculos.ts contiene a la vez el GET /vehiculos con conMarcas (E1) y los POST reservar y desbloquear (E2), y los 67 tests de e2-reservar, los 19 de e1-derivados, los de e1-estaciones y e1-busqueda pasan juntos en npm test.

## CRITERIOS
Los 19 escenarios tienen un it con el título idéntico, sin PENDIENTE y sin tests sobrantes (los 3 de apps/api/test/unit/derivados.test.ts los pide la task 1.3). Cada test comprueba status 200 y el valor exacto con toBe (semaforo, docksLibres, bicisDisponibles, patinetesDisponibles, reservable, bateriaBaja). Los vehículos se buscan por id y se comprueba el valor del campo, de modo que un vehículo ausente hace fallar el test. Ninguno puede pasar en vacío.
- [US-4] CA1 [E1-R4] u1 ve ST-01 NORMAL en la semilla: ok
- [US-4] CA2 [E1-R4] u1 ve ST-05 VACIA con sus 8 vehículos EN_USO: ok
- [US-4] CA3 [E1-R4] u1 ve ST-07 VACIA sin vehículos DISPONIBLES: ok
- [US-4] CA4 [E1-R4] u1 ve ST-07 NORMAL con una sola bici DISPONIBLE: ok
- [US-4] CA5 [E1-R4] u1 ve ST-01 LLENA con 16 vehículos presentes: ok
- [US-4] CA6 [E1-R4] u1 ve ST-01 NORMAL con 15 vehículos y 1 dock libre: ok
- [US-4] CA7 [E1-R4] u1 ve ST-08 LLENA sin vehículos DISPONIBLES: ok
- [US-10] CA1 [E1-R6] u1 ve P-018 con batería 19 no reservable y con bateriaBaja: ok
- [US-10] CA2 [E1-R6] u1 ve P-017 con batería 20 reservable en el límite: ok
- [US-10] CA3 [E1-R6] u1 ve P-016 con batería 40 reservable: ok
- [US-10] CA4 [E1-R6] u1 ve P-019 y P-020 con batería baja en la ficha de ST-08: ok
- [US-10] CA5 [E1-R6] u1 ve P-018, P-019 y P-020 con batería baja al filtrar bateriaMin=0: ok
- [US-11] CA1 [E1-R6] u1 ve B-001 DISPONIBLE reservable sin batería baja: ok
- [US-11] CA2 [E1-R6] u1 ve B-060 AVERIADO no reservable: ok
- [US-11] CA3 [E1-R6] u1 ve P-001 RESERVADO con batería 100 no reservable: ok
- [US-11] CA4 [E1-R6] u1 ve P-018 AVERIADO con batería 19 no reservable y con bateriaBaja: ok
- [US-11] CA5 [E1-R6] u1 ve P-018 RESERVADO con batería 19 no reservable y con bateriaBaja: ok
- [US-11] CA6 [E1-R6] u1 ve P-018 reservable tras resolver incidencia BATERIA: ok
- [US-11] CA7 [E1-R6] u1 ve P-017 no reservable tras devolverse con batería 19: ok

## SEGURIDAD
1. zod: no hay rutas nuevas. `grep -rnE 'safeParse|\.parse\(' apps/api/src/routes` da estaciones.ts:39, vehiculos.ts:18 y vehiculos.ts:28. ok.
2. SQL parametrizado: `grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src` da solo db/consultas.ts:21, :31 y :32, que interpolan fragmentos internos (columnas, presentes, sql); los valores de usuario van con `?`. El change no toca consultas.ts. ok (ver SIN VERIFICAR).
3. Titular y rol: el change es de solo lectura, sin escenarios NO_ES_TITULAR ni ROL_NO_AUTORIZADO. No aplica.
4. `grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules`: vacío. ok.
5. `grep -rniE 'anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules`: vacío. ok.
6. Secretos: `git status --short` vacío, sin .env. `grep -rniE 'api[_-]?key|secret|password|sk-ant' apps --exclude-dir=node_modules --exclude-dir=dist`: vacío. Sin excluir dist hay coincidencias solo en apps/web/dist (bundle minificado de React, artefacto de build). Grep sobre el diff contra main (`git diff main...HEAD -U0 -i -G 'api_key|secret|password|sk-ant'`): solo coincide docs/trabajo/qa-e1-derivados.md, el informe QA anterior que citaba esas palabras; ningún fichero de código. ok.
7. Errores 500: app.ts:36 devuelve `{ code: "ERROR_INTERNO", message: "Error interno" }`, sin stack ni message interno (D-006). ok.
8. X-Reloj: middleware.ts:20 ignora la cabecera si `process.env.NODE_ENV === "production"`. ok.
9. `npm audit --omit=dev`: 0 vulnerabilidades; el diff no toca package.json. ok.
10. Límites de entrada: app.ts:14 `express.json()` sin límite explícito (por defecto 100 kb). Ver hallazgo 1.

## HALLAZGOS
1. apps/api/src/app.ts:14 [BAJA] express.json() sin límite de tamaño explícito. No lo introduce este change.
2. apps/api/src/app.ts:26-37 y routes/vehiculos.ts:18 [BAJA] filtrosVehiculos.parse lanza ZodError, que el manejador no mapea y acaba como 500 ERROR_INTERNO. Los 422 de filtros inválidos corresponden a e1-contrato (fuera de alcance de este change, design.md); se anota para ese change.
3. Parámetros: sin números de negocio en la lógica. domain/vehiculos.ts:30 usa `negocio.bateriaMinimaPct`; grep de 19 y 20 en los tres ficheros de src tocados, vacío. Sin hallazgo.
4. Alcance: el diff de código toca solo lo que piden las tasks 1.1 a 2.3 (domain/vehiculos.ts, routes/vehiculos.ts, routes/estaciones.ts y tests). Sin cambios en .claude/, scripts/ ni test/sistema/. Los sellos de docs/aprobaciones y medicion.csv son artefactos de la guardia. Sin hallazgo.
5. Contrato: sin codes ni errores nuevos; orden de validación sin cambios (D-013). bateriaBaja solo para PATINETE con bateria no nula, en cualquier estado (D-010, D-013); reservable = DISPONIBLE y no bateriaBaja. Sin hallazgo.

Hallazgos: ALTA 0, MEDIA 0, BAJA 2.

## EVIDENCIA
- `npx vitest run apps/api/test/aceptacion/e1-derivados.test.ts apps/api/test/unit/derivados.test.ts`: Tests  22 passed (22)
- `npm run build`: ✓ built in 575ms (tsc --noEmit sin errores en api y web)
- `npm test`: api Test Files  10 passed (10), Tests  146 passed (146); web Tests  3 passed (3); test:sistema leído entero: # tests 180, # pass 180, # fail 0, # cancelled 0, # skipped 0
- `npm run test:sistema`: # tests 180, # pass 180, # fail 0 (salida recorrida de la línea 1 a la 1093)
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e1-derivados`: change e1-derivados: spec INTACTO, tests INTACTO, QA APROBADO (diff vigente), intentos en rojo 0/3 (corresponde al sello previo; el sello nuevo lo pone la guardia sobre este informe)
- grep de secretos sobre apps (sin dist): sin salida. Sobre el diff: solo docs/trabajo/qa-e1-derivados.md.

## SIN VERIFICAR
- Las interpolaciones de consultas.ts las clasifiqué como fragmentos internos por su uso; no leí la definición de cada una porque este change no las toca.
- Un `git diff main...HEAD --stat` con `git -C` fue bloqueado por la guardia; lo repetí sin `-C` y funcionó. No afecta al resultado.
