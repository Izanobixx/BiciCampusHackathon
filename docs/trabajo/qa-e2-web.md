VEREDICTO: APROBADO

Revisión independiente de e2-web sobre la rama e2-web (merge de main incluido, 6eaa8e3). Sin hallazgos ALTA.

## CRITERIOS
36 escenarios en spec.md y 36 it en apps/web/test/aceptacion/e2-web.test.tsx, con títulos idénticos (comparados con grep sobre ambos ficheros), sin PENDIENTE, skip, todo ni only. Los 36 pasan. Leí los tests de US-140 a US-142 (líneas 420-641) y el código de FichaVehiculo y Paneles: los tests comprueban texto, habilitado o deshabilitado, rutas y cuerpos de los POST y el usuario; pueden fallar.
- [US-137] CA1 a CA7 [E2-R2]: ok (7)
- [US-138] CA1, CA2 [E2-R2]: ok (2)
- [US-138] CA3, CA4 [E2-R5]: ok (2)
- [US-139] CA1 a CA5 [E2-R5]: ok (5)
- [US-140] CA1 a CA4 [E2-R6]: ok (4)
- [US-140] CA5 a CA7 [E2-R6]: ok (3)
- [US-141] CA1 a CA5 [E2-R7]: ok (5)
- [US-142] CA1, CA2 [E2-R7]: ok (2)
- [US-142] CA3, CA4 [E2-R8]: ok (2)
- [US-142] CA5, CA6 [E2-R9]: ok (2)
- [US-142] CA7, CA8 [E2-R10]: ok (2)
Total 36/36.

## SEGURIDAD
1. zod en endpoints nuevos: ok. GET /api/vehiculos/:id usa idSchema.safeParse (vehiculos.ts:31); GET /api/prestamos/actual solo depende de X-Usuario, validado por zod enum en middleware.ts:16.
2. SQL parametrizado: ok en el diff (las consultas nuevas de prestamos-repo.ts usan `?`). El grep devuelve 3 líneas preexistentes en apps/api/src/db/consultas.ts:29,39,40, fuera del diff, con interpolación de fragmentos internos (hallazgo 4).
3. Titular y rol: ok. Las rutas nuevas solo leen y filtran por req.usuario (usuario_id en reservaActivaDe y prestamoEnCursoDe); US-141 CA2 en verde. El diff no añade escrituras.
4. eval, new Function, child_process: grep vacío.
5. IA en el producto: grep vacío.
6. Secretos: grep de api_key, secret y password vacío; git status limpio, sin .env.
7. Errores 500: app.ts:44 devuelve { code: "ERROR_INTERNO", message: "Error interno" }, sin stack.
8. X-Reloj: middleware.ts:20 lo ignora con NODE_ENV production. La web no lo envía (la hora sale de /api/salud).
9. npm audit --omit=dev: 0 vulnerabilidades. El diff no añade dependencias.
10. Límites: app.ts:18 usa express.json() sin límite explícito (por defecto 100 kb); BAJA, preexistente.

## HALLAZGOS
1. [BAJA] apps/web/src/paginas/Paneles.tsx:63 y apps/web/src/api.ts (devolver): la web lee `r.prestamo.minutos ?? r.minutos` para cubrir la diferencia entre el arnés y la API real, declarada por el programador. Es tolerancia a una discrepancia de contrato sin resolver; conviene alinear spec o arnés.
2. [BAJA] apps/web/test/aceptacion/e2-web.test.tsx:512: US-141 CA2 con stub que devuelve null para u2 solo comprueba el X-Usuario enviado y la ausencia del panel; el aislamiento real lo cubre solo el test de humo de la API.
3. [BAJA] apps/web/src/paginas/Paneles.tsx:24-32: tras un 409 al desbloquear desde el panel de reserva no se reconsulta (la spec lo exige solo para la ficha). Sin impacto en los escenarios.
4. [BAJA] apps/api/src/db/consultas.ts:29,39,40: SQL con plantillas interpoladas, preexistente y con constantes internas; revisar en el siguiente change.
5. [BAJA] El diff incluye docs/memoria/decisiones.md (D-079, D-080), sellos, medición y capturas en docs/. No hay cambios en .claude/, scripts/ ni test/sistema/; solo se anota.

Parámetros de negocio: grep de 10, 20, 240, 4, 12 y 15 sobre los ficheros nuevos de web y api sin coincidencias; reservaMin sale de negocio.ts. REFRESCO_MS es constante de la web prevista en el diseño. Colores: grep de hexadecimales fuera de tokens.css vacío. Capturas P-018 escritorio y ST-08 móvil (390 px, sin desbordamiento) coherentes con docs/diseno.md: vidrio, píldora de estado y aviso con círculo rojo; sin incumplimientos de la lista negra.

## EVIDENCIA
- npx vitest run apps/web/test/aceptacion/e2-web.test.tsx: Tests  36 passed (36)
- npm run build: ✓ built in 605ms (tsc de api y web sin errores)
- npm test: api Tests  286 passed (286); web Tests  64 passed (64)
- npm audit --omit=dev: found 0 vulnerabilities
- node scripts/estado.mjs e2-web: change e2-web: spec INTACTO, tests INTACTO, QA APROBADO (DIFF CAMBIADO: revisar otra vez), intentos en rojo 0/3 (el sello anterior es de otro diff; este informe lo sustituye)
- grep de eval, IA, secretos y SQL con interpolación: vacíos salvo las 3 líneas preexistentes del punto 2

## SIN VERIFICAR
- Dos comandos (git -C ... y estado.mjs con ruta absoluta) fueron bloqueados por la guardia; los repetí sin esa forma y funcionaron.
- No ejecuté la web contra la API real en un navegador; solo stubs de fetch y capturas.
- Solo abrí 2 de las 8 capturas (P-018 escritorio y ST-08 móvil).
- No leí línea a línea los tests de US-137 a US-139 (líneas 1-420); me apoyé en que pasan y en los helpers comunes.
- El fichero qa-e2-web.md existía con otro contenido (cuarta revisión previa) y lo he sustituido.
