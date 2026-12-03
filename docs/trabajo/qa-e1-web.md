VEREDICTO: APROBADO

change: e1-web (solo web; el diff no toca apps/api)

## CRITERIOS
Los 22 escenarios de specs/web/spec.md tienen un it con el título idéntico, ninguno PENDIENTE y no sobra ningún test (22 it en apps/web/test/aceptacion/e1-web.test.tsx). Todos pasan.
- [US-13] CA1 [E1-R1] ST-09 no aparece, 8 filas: ok
- [US-13] CA2 [E1-R1] ST-01 10 bicis y 4 patinetes: ok
- [US-14] CA1 [E1-R1] detalle ST-01 con 14 vehículos: ok
- [US-14] CA2 [E1-R1] aviso al abrir ST-09 inactiva: ok
- [US-14] CA3 [E1-R1] aviso al abrir ST-99 inexistente: ok
- [US-13] CA3 [E1-R2] ST-01 con 2 docks libres: ok
- [US-14] CA4 [E1-R2] detalle ST-08 con 9 docks libres: ok
- [US-14] CA5 [E1-R3] detalle ST-08 sin contar B-060: ok
- [US-13] CA4 [E1-R4] semáforo NORMAL: ok
- [US-13] CA5 [E1-R4] ST-05 VACIA, 12 docks libres, 0 bicis, 0 patinetes: ok
- [US-13] CA6 [E1-R4] ST-01 LLENA, 0 docks libres: ok
- [US-15] CA1 [E1-R5] 80 vehículos, B-060 Averiado: ok
- [US-15] CA2 [E1-R5] 17 patinetes con Tipo Patinete y Batería 20: ok
- [US-15] CA3 [E1-R5] 6 vehículos en ST-07: ok
- [US-15] CA4 [E1-R5] 79 vehículos con Solo disponibles: ok
- [US-15] CA5 [E1-R5] sin resultados con Bici y Batería 50: ok
- [US-15] CA6 [E1-R5] error con Batería 101: ok
- [US-14] CA6 [E1-R6] P-019 y P-020 batería baja en ST-08: ok
- [US-15] CA7 [E1-R6] P-018 batería baja y no reservable: ok
- [US-15] CA8 [E1-R6] P-017 reservable con 20: ok
- [US-13] CA7 [E1-R7] listado con Acceso Camino de Vera primero: ok
- [US-14] CA7 [E1-R7] vehículos de ST-01 en orden: ok

Calidad de los tests: cada uno tiene expect sobre valores concretos (toHaveLength, toEqual sobre el orden de ids, la URL pedida con sus parámetros, textos y aria-label). Ninguno carece de aserción. Matices (BAJA, ver hallazgos).

## SEGURIDAD
Change solo web: no hay endpoints, SQL ni manejador de errores nuevos.
1. zod en endpoints: no aplica, el diff no toca apps/api (git diff main...HEAD --stat -- apps/api: vacío).
2. SQL parametrizado: no aplica, sin SQL en el diff.
3. Titular y rol: no aplica en este change, no hay endpoints nuevos.
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: grep de api key, secret y password vacío. git status no muestra ningún .env.
7. Errores 500 (D-006): no aplica, no hay API nueva. El cliente (apps/web/src/api.ts) solo usa el code del cuerpo o ERROR_INTERNO y nunca pinta message.
8. X-Reloj: grep en apps/web/src vacío. La web no lo envía, solo envía X-Usuario: u1 fijo, lo que pide el design.
9. Dependencias: npm audit --omit=dev da found 0 vulnerabilities. El diff no toca package.json ni package-lock.json.
10. Límites de entrada: no aplica en servidor. El cliente no valida y delega en la API, como pide el design. La ruta se codifica con encodeURIComponent y la consulta usa URLSearchParams. grep de dangerouslySetInnerHTML o innerHTML vacío.
Alcance del sistema de agentes: el diff no toca .claude/, scripts/ ni test/sistema/.

## HALLAZGOS
1. [MEDIA] apps/web/src/paginas/TarjetaVehiculo.tsx:8 y :23-27. El spec E1-R6 dice que con bateriaBaja verdadero la web MUST mostrar el texto "Batería baja". El código lo condiciona además a estado === "DISPONIBLE" y entonces sustituye la etiqueta de estado (Libre) por "Batería baja". Si la API devuelve bateriaBaja=true con otro estado, no se muestra el texto. Además, el estado "Libre" desaparece de la tarjeta de un vehículo con batería baja, algo que el design (estado en palabra) no menciona. Ningún test cubre ese caso, así que el desvío no se detecta.
2. [BAJA] docs/trabajo/impl-e1-web.md:11 y capturas *-movil.png. Las capturas de móvil salen de 696 px de ancho, no de 390, y el programador admite que no lo ha investigado. La revisión visual de móvil queda sin garantía. Sobre el código de estilo, esta revisión comprobó las capturas de escritorio con Read: estaciones/ST-08 y vehículos.
3. [BAJA] docs/trabajo/capturas/e1-web-tmp/estilo-escritorio.png y estilo-movil.png están en el diff. Son capturas temporales que ninguna task pide y sobran.
4. [BAJA] apps/web/test/aceptacion/e1-web.test.tsx:396. En US-15 CA7 el test acepta "1 vehículos" o "1 vehículo" con un .catch. El escenario no fija el singular, y el componente usa "1 vehículo". El fallback hace el test permisivo con la concordancia.
5. [BAJA] apps/web/test/aceptacion/e1-web.test.tsx:176. En US-13 CA1 la comprobación de que ST-09 no aparece depende solo de lo que el stub devuelve, así que prueba poco. El conteo de 8 filas sí es válido.
6. [BAJA] Alcance. Se añade la pestaña de navegación por debajo de 1000 px, que diseno.md §6 quita (desviación declarada por el programador). Está justificada para poder navegar, pero es un desvío del diseño.
7. [BAJA] git status. openspec/changes/e1-web/tasks.md está modificado sin commitear (casillas marcadas) y hay ficheros nuevos en docs/aprobaciones (qa-e1-web.json y el de la aceptación), del sistema de sellado. No son código de producto.

Colores sueltos fuera de tokens.css: grep vacío. La captura de escritorio de ST-08 y la de vehículos cumplen lo visible de docs/diseno.md (barra superior con pestañas, paneles de vidrio, píldoras con texto, andén isométrico con los 16 docks numerados). No se detecta incumplimiento de la lista negra en lo que se ve.

## EVIDENCIA
- npx vitest run apps/web/test/aceptacion/e1-web.test.tsx: Tests  22 passed (22)
- npm run build: ✓ built in 598ms (tsc --noEmit sin errores)
- npm test: API Tests  164 passed (164); web Tests  26 passed (26); test:sistema # pass 180, # fail 0
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e1-web: change e1-web: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el QA previo es de otro hash de código; esta revisión lo renueva)
- grep -rnE '#[0-9a-fA-F]{3,6}' apps/web/src --exclude=tokens.css: sin salida
- grep eval/new Function/child_process, IA, secretos, X-Reloj/innerHTML: sin salida
- git diff main...HEAD --stat -- apps/api .claude scripts test package.json package-lock.json apps/web/package.json: sin salida

## SIN VERIFICAR
- Las capturas de móvil (estaciones-movil.png, vehiculos-movil.png, estacionesST-08-movil.png) y la de estaciones-escritorio.png no se abrieron con Read. Solo se miraron estacionesST-08-escritorio.png y vehiculos-escritorio.png. La lista negra de diseño se comprobó solo sobre lo visible de esas dos.
- No se releyeron docs/diseno.md ni SKILL diseno-bicicampus punto por punto. El contraste, el foco y prefers-reduced-motion no se verificaron.
- No se leyeron App.tsx, comun.tsx, FilaDocks.tsx ni los CSS línea a línea. Se revisaron solo por grep de colores, patrones peligrosos y los tests. El descarte de respuestas viejas (contador) no tiene test de aceptación.
- El comportamiento contra la API real (no stub) no se ejecutó. Los tests usan fetch simulado, como pide el design.
