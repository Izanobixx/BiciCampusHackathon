VEREDICTO: APROBADO

Segunda revisión, tras el commit 3032ae9 (barra de pestañas a 390 px y capturas con u5 y u4).

## CRITERIOS
- [US-79] CA1 [E4-PANEL] u5 ve los indicadores del panel con los datos semilla: test idéntico, ok
- [US-79] CA2 [E4-PANEL] u5 ve 98,7 % y 1 viaje tras desbloquear B-001: test idéntico, ok
- [US-79] CA3 [E4-R8] u1 no ve el panel ni la cola: test idéntico, ok
- [US-79] CA4 [E4-R10] u4 ve B-060 GRAVE antes que B-004 LEVE en la cola: test idéntico, ok
- [US-79] CA5 [E4-R9] u4 pulsa Tomar en B-060 y pasa a EN_REPARACION: test idéntico, ok

5 escenarios, 5 tests, ninguno PENDIENTE y ninguno sobrante. Los tests comprueban valores concretos (textos, orden de filas, cabecera X-Usuario, método y cuerpo del PATCH).

## SEGURIDAD
El diff solo toca apps/web (git diff main...HEAD --stat no muestra apps/api); los puntos de la API no aplican.
1. zod en endpoints: no aplica, sin rutas nuevas.
2. SQL parametrizado: no aplica, sin SQL en el diff.
3. Titular y rol: la web no decide el rol, lo pinta desde el 409 ROL_NO_AUTORIZADO de la API; CA3 y CA4 en verde.
4. eval, new Function, child_process, dangerouslySetInnerHTML: grep vacío.
5. IA en el producto (anthropic, openai, @ai-sdk): grep vacío.
6. Secretos (api_key, secret, password) en apps/web: grep vacío. git status no muestra ningún .env.
7. Errores 500: no aplica; la web muestra un texto genérico en errores que no son de rol.
8. X-Reloj: no aplica, sin cambios en la API.
9. npm audit --omit=dev: found 0 vulnerabilities. Sin dependencias nuevas.
10. Límites de entrada: no aplica, sin entradas de texto nuevas.
Sistema de agentes: el diff no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [BAJA] openspec/changes/e4-web/tasks.md:14: la task 3.1 sigue sin marcar aunque las capturas con u5 y u4 ya existen (panel-u5-*.png, panel-u4-*.png). Falta solo el marcado. (Hallazgo MEDIA 1 de la primera revisión, resuelto: ya he visto el panel y la cola con datos.)
2. [BAJA] apps/web/src/api.ts (tipo Incidencia, id: number) y PaginaPanel.tsx:57,61 (volando: number | null, tomar(id: number)): la API da el id público como cadena "INC-001" (D-066). Funciona porque solo se interpola, pero el tipo es incorrecto.
3. [BAJA] apps/web/src/App.tsx y api.ts: cambios de formato (`enVehiculos =ruta`, `pedirEstaciones =() =>`) en líneas que ninguna task pide.
4. [BAJA] PaginaPanel.tsx:138 y 140: el error genérico se pinta con Aviso409, un componente pensado para el 409. Cumple la spec pero el nombre confunde.
5. [BAJA] paginas.css (commit 3032ae9): el bloque @media (max-width: 400px) retoca .barra, .marca, nav y .pestana, que son de la barra global y no del panel. Lo justifica la captura móvil (la barra no cabía) pero ninguna task lo pide.
6. [BAJA] docs/aprobaciones/*.json aparecen en el diff y en git status; son aprobaciones de spec y de tests, no del sistema de agentes.

Comparación visual con docs/diseno.md, por captura:
- panel-u5-escritorio y panel-u5-movil: panel de flota con h2, "hoy 03/12", cuatro indicadores (100,0 %, 0, 0,00 €, 1 (1 grave)), Top salidas con texto vacío; vidrio y tokens, indicadores en una fila en escritorio y apilados en móvil. Sin nada sobresaliente.
- panel-u4-escritorio y panel-u4-movil: cola con píldora GRAVE en rojo, B-060, Frenos, descripción entre comillas, ABIERTA y botón Tomar; en móvil se reparte en dos líneas y cabe. Barra de pestañas cabe a 390 px.
- Sin colores fuera de tokens.css (grep vacío). No he visto incumplimientos de la lista negra de diseño en las capturas. No he encontrado números de negocio en la lógica.

## EVIDENCIA
- `npx vitest run apps/web/test/aceptacion/e4-web.test.tsx`: Tests  5 passed (5)
- `npm run build`: ✓ built in 678ms (tsc sin errores)
- `npm test`: api Tests  359 passed (359); web e4-web.test.tsx 5 tests ok y sin fallos en el listado; test:sistema # tests 180, # pass 180, # fail 0
- `npm audit --omit=dev`: found 0 vulnerabilities
- `node scripts/estado.mjs e4-web`: change e4-web: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3
- `grep -rnE '#[0-9a-fA-F]{3,6}' apps/web/src --exclude=tokens.css`: vacío
- `grep -rnE 'eval\(|new Function|child_process|dangerouslySetInnerHTML|anthropic|openai|@ai-sdk' apps ...`: vacío
- `grep -rniE 'api[_-]?key|secret|password' apps/web/src apps/web/test`: vacío

## SIN VERIFICAR
- Contra la API real no se ejecutó nada en el test: usa un stub de fetch que copia el rol de la API según design.md. Las capturas sí se generaron con datos (u5 y u4), pero no sé con qué API.
- No leí la línea resumen final de web en npm test (salida larga guardada en fichero); los 5 tests del change pasan y no vi fallos en el listado.
- La captura u5 no muestra la cola y la u4 no muestra el panel, coherente con el 409 por sección; no pude confirmar contra la API real que u5 reciba 409 en /api/incidencias.
