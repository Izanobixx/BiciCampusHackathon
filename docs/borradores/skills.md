Aquí tenéis las 10 skills completas, cada una con su ruta. Son borradores terminados y coherentes con los contratos C1–C7, con las decisiones D-001 a D-015 y con los 8 agentes. Para que cuenten como vuestras (norma 5 y criterio G), cada dueño tiene que revisar la suya junto a su agente, ajustarla a su criterio y commitearla con su nombre.

| Skill | Ruta | Dueño | La usan | Cómo se carga |
|---|---|---|---|---|
| formato-analisis | `.claude/skills/formato-analisis/SKILL.md` | P1 | analista-a, analista-b, reconciliador | Precargada (`skills:`) |
| lente-funcional | `.claude/skills/lente-funcional/SKILL.md` | P1 | analista-a | Precargada |
| lente-normativa | `.claude/skills/lente-normativa/SKILL.md` | P2 | analista-b | Precargada |
| gherkin-bicicampus | `.claude/skills/gherkin-bicicampus/SKILL.md` | P2 | historiador | Precargada |
| spec-bicicampus | `.claude/skills/spec-bicicampus/SKILL.md` | P3 | arquitecto | Precargada |
| modo-cambio | `.claude/skills/modo-cambio/SKILL.md` | P3 | analistas, historiador, arquitecto | Precargada |
| contrato-bicicampus | `.claude/skills/contrato-bicicampus/SKILL.md` | P4 | arquitecto, autor-tests, programador | Precargada, y por `paths: apps/**` en la conversación principal |
| tests-aceptacion | `.claude/skills/tests-aceptacion/SKILL.md` | P4 | autor-tests, revisor | Precargada |
| revision-seguridad | `.claude/skills/revision-seguridad/SKILL.md` | P5 | revisor | Precargada |
| diseno-bicicampus | `.claude/skills/diseno-bicicampus/SKILL.md` | P5 | arquitecto, autor-tests, programador y revisor, solo en changes -web | Con Read, y por `paths: apps/web/**` |

Todas llevan `user-invocable: false`: son conocimiento de fondo, no comandos. No uso `disable-model-invocation`, porque una skill con ese campo no se puede precargar en un agente.

---

### 1 · `.claude/skills/formato-analisis/SKILL.md`
```markdown
---
name: formato-analisis
description: Formato común de la tabla de casos de los analistas A y B (contrato C1). Úsalo al escribir o leer docs/trabajo/analisis-<ID>.<A|B>.md o al reconciliar dos análisis.
user-invocable: false
---

# Tabla de casos (C1)

Cabecera y tabla, en este orden:

    analista: B · ID: E2 · reloj base: 2026-12-01 09:10 Europe/Madrid
    ALCANCE: SOLO_VALOR | COMPORTAMIENTO      ← solo en un CR y solo el analista B
    | id | regla | actor | dado | cuando | status | code | efectos | parametros | decision |

Columna por columna:
- id: A-01… o B-01…, seguidos.
- regla: Ex-Rn tal como aparece en docs/epicas/contrato.json.
- actor: u1–u5 (E0) o el rol (USUARIO, OPERARIO, GESTOR).
- dado: estado previo con datos de la semilla (P-018 DISPONIBLE, batería 19).
- cuando: método y ruta con /api, y el cuerpo si lo hay: POST /api/prestamos/{id}/devolver {estacionId: ST-05}.
- status: 200 consulta, devolución o cambio · 201 creación · 404 NO_ENCONTRADO (D-003) · 409 o 422 según D-001 · 422 PARAMETRO_INVALIDO (D-009).
- code: UPPER_SNAKE literal de la épica, o —.
- efectos: «<id> pasa a <ESTADO>», «<id> sigue <ESTADO>», «<campo>=<valor>» (importeCent=150), o —.
- parametros: nombre=valor de la lista de abajo, separados por «; », o —.
- decision: las D-xxx aplicadas, separadas por coma, o —.
- En un CR, columna final afecta: NUEVA, MODIFICA, ELIMINA o SIN_CAMBIO.

Nombres de parámetros. Los dos analistas usan los mismos, porque el comparador los compara literalmente:
hora_apertura=07:00 · hora_cierre=22:00 · bateria_min=20 · reserva_min=10 · exceso_min=240 · descarga_min_por_punto=3 ·
bici_gratis_min=30 · bici_bono_gratis_min=60 · bloque_min=15 · bloque_cent=50 · patinete_desbloqueo_cent=50 ·
patinete_min_cent=15 · plus_descuento_pct=50 · tope_diario_cent=600 · recargo_cent=500 · excesos_bloqueo=2 ·
ventana_excesos_dias=30 · bloqueo_dias=7 · bono_dias=30 · descripcion_min=5 · descripcion_max=200 · incidencias_dia_max=5
Si necesitas uno que no está, créalo en minúsculas_con_guiones_bajos y con la unidad en el nombre.

Normas:
- Una fila por caso y por regla. Valores literales: nada de «batería baja», «error» o «un usuario».
- Lo que no dicen ni la épica ni una decisión: NO_ESPECIFICADO en la celda y una línea en Huecos.
- Después de la tabla, «## Huecos». Primera línea: «HUECOS: SÍ (n)» o «HUECOS: NO». Luego, «- Ex-Rn: <pregunta concreta>».
```

### 2 · `.claude/skills/lente-funcional/SKILL.md`
```markdown
---
name: lente-funcional
description: Cómo recorrer una épica por actor y usuario demo para encontrar los casos y huecos que una lectura regla a regla no ve. Úsalo como analista A.
user-invocable: false
---

# Lente funcional: la épica vista por quien la usa

## Usuarios demo (E0)
- u1 Laia · USUARIO · sin bono: el caso normal.
- u2 Marc · USUARIO · BONO_PLUS del 15-nov al 14-dic-2026: descuentos.
- u3 Nerea · USUARIO · BONO_BASICO caducado (1–30 nov) y excesos el 2 y el 20-nov: bloqueo de 7 días, que terminó el 27-nov.
- u4 Pau · OPERARIO: cola de incidencias.
- u5 Joan · GESTOR: panel.
Esta lista es solo un recordatorio: comprueba siempre los datos en E0.

## Cómo recorres
1. Para cada usuario demo que la épica toca, escribe su recorrido completo: qué consulta, qué intenta y qué ve después.
2. Encadena los pasos: lo que deja un paso es el «dado» del siguiente (reservar → caduca → desbloquear; desbloquear → devolver → importe → tope → recargo → bloqueo).
3. En cada paso, el camino feliz y al menos un tropiezo realista para ese usuario: u3 intentando reservar, u1 devolviendo en una estación llena, u1 consultando la cola de incidencias.
4. Mira el wireframe: cada botón y cada dato visible es un caso. ¿Qué ve u1 si no hay patinetes con batería? ¿Qué le muestra «Mi cuenta» a u3?
5. Cruza épicas solo a través de docs/trabajo/dependencias.md. Por ejemplo: una avería grave durante el viaje deja el vehículo AVERIADO al devolverlo y el viaje sin cobrar.

## Qué buscas sobre todo
- Reglas que se cruzan en un mismo recorrido y que, leídas por separado, parecen independientes.
- Pasos sin regla: algo que el usuario hace o ve y que ninguna regla describe. Va a Huecos como «flujo sin regla».
- Estados de pantalla que la épica no define (vacío, error, carga). Van a Huecos.

## Qué no haces
- No inventas recorridos que la épica no permite: pagar, iniciar sesión, mapa.
- No repites la tabla de reglas, que es trabajo del analista B. Tu valor es el recorrido.

Fuentes: E0 (usuarios demo) y los wireframes de cada épica.
```

### 3 · `.claude/skills/lente-normativa/SKILL.md`
```markdown
---
name: lente-normativa
description: Técnicas de diseño de pruebas (ISTQB) aplicadas a las reglas de BiciCampus para sacar casos nominales, límites y errores. Úsalo como analista B.
user-invocable: false
---

# Lente normativa: cada regla, hasta romperla

Para cada regla Rn, en este orden:

1. Particiones de equivalencia: un caso por cada clase válida y uno por cada clase inválida, con su code.
2. Valores límite: el valor exacto, uno por debajo y uno por encima.
   - Batería 19 / 20 / 21 (E1-R6, E2-R5).
   - Reserva a los 10:00 y a los 10:01 min (E2-R6). Horario 06:59 / 07:00 y 21:59 / 22:00 (E2-R1).
   - Préstamo de 240 y de 241 min (E2-R12). Bici a los 30 / 31 / 45 / 46 min (E3).
   - Tope de 6,00 € justo alcanzado y superado (E3-R3). Descripción de 4 / 5 / 200 / 201 caracteres (E4-R1).
   - 5.ª y 6.ª incidencia del día (E4-R4).
3. Tablas de decisión cuando se combinan condiciones: bono (ninguno, BASICO, PLUS, caducado) × vehículo × tope × exceso (E3); gravedad × estado del vehículo (E4-R5).
4. Transiciones de estado: cada transición permitida y al menos una prohibida.
   - Vehículo: DISPONIBLE, RESERVADO, EN_USO, AVERIADO (E2 + E4).
   - Reserva: ACTIVA → CONSUMIDA o CADUCADA. Préstamo: EN_CURSO → FINALIZADO (con excedido).
   - Incidencia: ABIERTA → EN_REPARACION → RESUELTA, sin saltos ni vuelta atrás (E4-R9).
5. Precedencia: si fallan dos reglas a la vez, gana la primera de la tabla (E2). Escribe al menos un caso con dos fallos: a las 22:05, P-018 al 19 % → FUERA_DE_SERVICIO.
6. Tiempo y dinero, donde se esconden los errores:
   - Europe/Madrid. El «día natural» del tope es el de la devolución. El bono que cuenta es el vigente al inicio, con fechas inclusivas, y hasta = desde + 29 días.
   - Minutos redondeados hacia arriba (30 min 01 s = 31). Bloques de 15 min «o fracción». El 50 % del PLUS redondea .5 hacia arriba. El recargo va después del tope.
   - Bloqueo de 7 días desde la hora exacta del segundo exceso en 30 días.
7. Permisos: titular frente a otra persona (NO_ES_TITULAR); rol correcto frente a incorrecto (ROL_NO_AUTORIZADO).
8. Dependencias: si la regla usa algo de otra épica (docs/trabajo/dependencias.md), un caso que lo ejercite.

Además:
- Cada fila de «Ejemplos para los tests de aceptación» de la épica es un caso, con sus datos exactos.
- Entradas inválidas, solo si la épica o una decisión fija la respuesta (D-009). Si no, van a Huecos.

Fuentes: ISTQB Foundation Level (técnicas de caja negra) y épicas E1–E4.
```

### 4 · `.claude/skills/gherkin-bicicampus/SKILL.md`
```markdown
---
name: gherkin-bicicampus
description: Formato de las historias de usuario y de sus escenarios en BiciCampus (contratos C3 y C4). Úsalo al escribir docs/trabajo/historias-<ID>.md.
user-invocable: false
---

# Historias y escenarios

## Cabecera de cada historia (la lee plan.mjs: claves y orden exactos)
    ## [US-21] Reservar un vehículo durante 10 minutos
    Épica: E2 · Cubre: E2-R1, E2-R2, E2-R5, E2-R6 · Estimación: M · Depende de: e1-vehiculos · Change: e2-reservar · Capacidad: prestamos · Estado-CR: —
    Decisiones: D-001, D-005
    Como USUARIO quiero reservar un vehículo 10 minutos para que siga ahí cuando llegue a la estación.

## Escenario
    Escenario: [US-21] CA1 [E2-R5] u1 no puede reservar P-018 con batería 19
      Dado P-018 DISPONIBLE con batería 19 y el reloj a 2026-12-01 09:10
      Cuando u1 hace POST /api/vehiculos/P-018/reservar
      Entonces responde 409 con code BATERIA_INSUFICIENTE y P-018 sigue DISPONIBLE
      Origen: B-01

## Reglas
- Título: [US-n] CAk [Ex-Rm] más una frase corta en castellano con el dato que lo distingue. Es el nombre del test: escríbelo una vez y bien, sin comillas ni backticks.
- Un solo «Cuando» por escenario. Si hay dos acciones, son dos escenarios.
- Datos concretos de la semilla y del reloj; status, code y valores literales de la fila de origen.
- Hasta 8 escenarios por historia. S = hasta 3 y sin estados nuevos; M = de 4 a 8, o si cambia estados. Si saldría L, divídela.
- Numeración por bloques: E1 1–19 · E2 20–39 · E3 40–59 · E4 60–79 · E5 80–99 · CR desde 100. Dentro de cada historia: CA1, CA2…
- Capacidades: estaciones (E1), prestamos (E2), tarifas (E3), incidencias (E4), exportacion (E5), web (pantallas).
- Changes: <épica>-<slug>, con 1–3 historias de la misma capacidad. <épica>-web en la última ola, si la épica tiene wireframe. cr<n>-<slug> en un CR.
- Escenarios de web: lo que una persona ve o hace en pantalla («la lista muestra ST-01 con 2 docks libres»), no detalles de la API.

## Al final del fichero
    ## Cobertura
    | fila de requisitos | historia · escenario |
Cada fila de requisitos-<ID>.md aparece una sola vez, o como «trasladado a Ex (D-014)».
```

### 5 · `.claude/skills/spec-bicicampus/SKILL.md`
```markdown
---
name: spec-bicicampus
description: Cómo escribir un change de OpenSpec en BiciCampus (delta de spec, design.md, tasks.md y proposal.md). Úsalo al crear o corregir openspec/changes/<change>/.
user-invocable: false
---

# Change de OpenSpec

## specs/<capacidad>/spec.md (delta)
    ## ADDED Requirements
    ### Requirement: [E2-R5] Batería mínima para reservar y desbloquear
    El sistema MUST rechazar reservar o desbloquear un patinete con batería menor que bateriaMinimaPct.

    #### Scenario: [US-21] CA1 [E2-R5] u1 no puede reservar P-018 con batería 19
    - **WHEN** u1 hace POST /api/vehiculos/P-018/reservar con P-018 al 19 % y el reloj a 2026-12-01 09:10
    - **THEN** responde 409 con code `BATERIA_INSUFICIENTE` y P-018 sigue DISPONIBLE

- Un Requirement por regla (o por regla e historia, si la regla se reparte entre varios changes), siempre con SHALL o MUST.
- Un Scenario por cada escenario de las historias, con el título copiado tal cual. Exactamente cuatro #.
- Capacidad = la de la historia: estaciones, prestamos, tarifas, incidencias, exportacion, web o nucleo.
- En un CR: MODIFIED con el requisito completo y REMOVED con **Reason:** (ver la skill modo-cambio).

## design.md (40 líneas como máximo)
Secciones fijas, en viñetas: Endpoints (o Pantallas, en -web) · Orden de validación · Parámetros (nombres de negocio.ts, nunca números) · Decisiones · Arnés de test · Fuera de alcance.
- Orden de validación: los parámetros (422) antes que el recurso (404), según D-013. En E2, el orden de la tabla de reglas.
- Arnés de test: cómo fijan los tests la hora (X-Reloj), el usuario (X-Usuario) y los datos (semilla, o datos creados en el propio test). Si hace falta algo que todavía no existe, va como task.

## tasks.md
    ## 1. Dominio
    - [ ] 1.1 Función pura puedeReservar(vehiculo, usuario, now) en apps/api/src/domain/prestamos.ts
    ## 2. API
    - [ ] 2.1 POST /api/vehiculos/:id/reservar con validación zod
- Tareas pequeñas, ordenadas y comprobables. Sin tareas de tests de aceptación ni de validar la spec.

## proposal.md
Por qué · Qué cambia · Historias y reglas que cubre · Impacto en otras capacidades. Media página como máximo.

## Antes de terminar
openspec validate <change> --strict, hasta que pase (3 intentos como máximo).

Fuente: documentación de OpenSpec (formato delta).
```

### 6 · `.claude/skills/modo-cambio/SKILL.md`
```markdown
---
name: modo-cambio
description: Cómo se procesa un cambio de requisitos (CR) sin rediseñar el sistema. Úsalo cuando el ID o el change empiecen por CR o cr.
user-invocable: false
---

# Modo cambio (CR1, CR2…)

Principio: un CR entra por el flujo normal. No se borra ninguna historia, no se parchea nada por fuera y la spec cambia antes que el código.

## Analistas
- Lee el CR y el informe de impacto. Para cada regla que toca, rellena la columna afecta: NUEVA, MODIFICA, ELIMINA o SIN_CAMBIO.
- Etiqueta: si el CR numera sus propias reglas, usa esas ([CR1-R2]); si solo modifica una existente, usa la de la épica ([E2-R5]).
- Analista B, en la cabecera: ALCANCE: SOLO_VALOR si solo cambian valores de negocio.ts; si no, ALCANCE: COMPORTAMIENTO. Si dudas, COMPORTAMIENTO.
- Si el CR contradice una decisión D-xxx, anótalo en Huecos: esa decisión la revisa una persona.

## Historiador
- Historias existentes afectadas: misma numeración, Estado-CR: MODIFICADA y escenarios reescritos con los valores nuevos.
- Historias que dejan de tener sentido: Estado-CR: OBSOLETA. Nunca se borran.
- Historias nuevas: desde US-100, con Estado-CR: NUEVA. Changes: cr<n>-<slug>.
- Si el CR solo cambia un valor, lo normal es un único change con una sola historia MODIFICADA.

## Arquitecto
- ## MODIFIED Requirements: copia el requisito entero de openspec/specs/<capacidad>/spec.md y edítalo. Un MODIFIED parcial pierde texto al archivar.
- ## REMOVED Requirements para lo eliminado, con el nombre exacto y una línea **Reason:**.
- design.md: qué parámetro de negocio.ts cambia (nombre y valor nuevo) y qué tests existentes quedan afectados (los que llevan la etiqueta de la regla).

## Tests (el autor-tests; ver la skill tests-aceptacion)
- Los tests se actualizan antes que el código. El fichero del change cr lleva los escenarios del delta, y de los ficheros de changes anteriores se quitan los it que cubrían un escenario modificado o eliminado. Así cada escenario tiene un único test.

## Lo que se mide
- Qué se rompió: los tests que pasan a rojo después de actualizar los tests y antes de tocar el código.
- Cuánto costó: medir.mjs al inicio y al fin del CR.
- Durante un CR no se modifica ningún agente ni ninguna skill.
```

### 7 · `.claude/skills/contrato-bicicampus/SKILL.md`
```markdown
---
name: contrato-bicicampus
description: Contrato técnico de BiciCampus (stack, carpetas, errores, cabeceras, tiempo, importes y parámetros de negocio). Úsalo al diseñar, probar, implementar o revisar código de la API o de la web.
user-invocable: false
paths: apps/**
---

# Contrato técnico

## Stack (lo fija la organización)
Node 22 · TypeScript estricto · Express 5 en :3001 con prefijo /api · SQLite con better-sqlite3 (apps/api/data/bicicampus.db, fuera de git; se carga con npm run seed) · React + Vite en :5173 con proxy de /api · Vitest + Supertest. Sin IA en el producto y sin dependencias que ninguna task pida.

## Carpetas
- apps/api/src/domain/: las reglas, como funciones puras con la hora inyectada (now: Date). Sin Express ni SQL dentro.
- apps/api/src/routes/: HTTP, validación zod y traducción de errores.
- apps/api/src/domain/negocio.ts: cada valor de negocio una sola vez, con su etiqueta. Ejemplo: bateriaMinimaPct: 20, // [E1-R6] [E2-R5]
- apps/web/src/: pantallas. apps/web/src/estilo/: tokens.css y componentes base.

## Errores
- El cuerpo es siempre { code, message }, con el code literal de la épica.
- Status:
  - según D-001: 422 para DESCRIPCION_INVALIDA, TIPO_NO_APLICABLE y FECHA_NO_PERMITIDA, y 409 para el resto;
  - 404 NO_ENCONTRADO (D-003);
  - 422 PARAMETRO_INVALIDO (D-009);
  - 500 ERROR_INTERNO, sin detalles internos (D-006).
  Si decisiones.md dice otra cosa, manda decisiones.md.
- Orden: los parámetros (422) antes que el recurso (404), según D-013. En E2, la primera regla de la tabla que falla.

## Cabeceras
- X-Reloj: hora simulada en ISO con zona (2026-12-01T09:10:00+01:00). Solo se acepta fuera de producción (NODE_ENV distinto de production).
- X-Usuario: usuario demo (u1–u5). No hay login.

## Tiempo e importes
- Zona Europe/Madrid. Los minutos de préstamo se redondean hacia arriba. El «día natural» del tope es el de la devolución.
- Importes en céntimos enteros (importeCent, recargoCent). En pantalla, euros con coma: 1,50 €.

## Identificadores
Estaciones ST-01…ST-09 · bicis B-001…B-060 · patinetes P-001…P-020 · código de préstamo BC- más 4 caracteres en mayúsculas.

Fuentes: .claude/hints/stack-y-estandares.md, E0 y decisiones.md.
```

### 8 · `.claude/skills/tests-aceptacion/SKILL.md`
```markdown
---
name: tests-aceptacion
description: Cómo escribir y revisar los tests de aceptación de BiciCampus (API con Supertest y web con Testing Library). Úsalo al rellenar o revisar apps/api/test/aceptacion/ o apps/web/test/aceptacion/.
user-invocable: false
---

# Tests de aceptación

## Reglas que no se negocian
- Un it por escenario, con el título idéntico (lo comprueba el CI). No cambies, borres ni añadas ningún it.
- El test es un oráculo independiente: usa los valores literales de la épica y de las decisiones. No importes negocio.ts.
- Comprueba el resultado completo: status, body.code y los valores del escenario. Si el escenario dice que algo «sigue» o «pasa a» un estado, compruébalo después con una consulta GET.
- Rojo por la razón correcta: el test falla porque falta el comportamiento, no por un import roto o un error de tipos.

## API (Supertest)
Copia el arnés de apps/api/test/aceptacion/nucleo.test.ts (cómo se crean la app y la base con la semilla). Usa una base nueva por test, para que no se contaminen entre sí.

    it('[US-21] CA1 [E2-R5] u1 no puede reservar P-018 con batería 19', async () => {
      const res = await request(app)
        .post('/api/vehiculos/P-018/reservar')
        .set('X-Reloj', '2026-12-01T09:10:00+01:00')
        .set('X-Usuario', 'u1');
      expect(res.status).toBe(409);
      expect(res.body.code).toBe('BATERIA_INSUFICIENTE');
    });

- Estados que la semilla no tiene (una estación llena, un préstamo de hace 4 h): créalos dentro del test, con la API y el reloj. Nunca editando la semilla.
- Fechas y horas siempre con X-Reloj, igual que en los ejemplos de la épica.

## Web (jsdom + @testing-library/react)
- Simula fetch con los datos de los ejemplos de la épica (vi.stubGlobal('fetch', …)). No levantes la API.
- Busca como lo haría una persona: getByRole, getByLabelText, getByText. Nada de selectores CSS ni ids internos.
- Comprueba lo que se ve: textos, cifras con formato (1,50 €) y los estados de carga, vacío y error.

## Si falta algo en el arnés
No lo inventes. Pon «// SUPUESTO-ARNÉS: <qué>» al principio del fichero y avísalo en tu mensaje final.

## En un change cr
Los it de changes anteriores que cubren un escenario modificado o eliminado por el CR se quitan de su fichero. El fichero del change cr lleva los escenarios nuevos y los modificados. Es la única vez que tocas tests de otro change.

## Al revisar
Un test que no puede fallar (sin expect, o que comprueba lo mismo que prepara) es un hallazgo ALTA.
```

### 9 · `.claude/skills/revision-seguridad/SKILL.md`
```markdown
---
name: revision-seguridad
description: Checklist de seguridad del revisor de BiciCampus, con el comando que da la evidencia de cada punto. Úsalo en cada revisión de un change.
user-invocable: false
---

# Revisión de seguridad

Cada punto va al apartado SEGURIDAD del QA con su evidencia (el comando y su resultado). Un comando por llamada y los patrones entre comillas simples.

1. Validación zod en cada endpoint nuevo (ALTA): lee cada ruta del diff y ejecuta
       grep -rnE 'safeParse|\.parse\(' apps/api/src/routes
2. SQL parametrizado (ALTA). El resultado debe salir vacío:
       grep -rnE 'prepare\(`[^`]*\$\{' apps/api/src
3. Titular y rol comprobados donde la épica lo pide (ALTA): los tests de NO_ES_TITULAR y ROL_NO_AUTORIZADO, en verde.
4. Sin eval, new Function ni child_process (ALTA). Vacío:
       grep -rnE 'eval\(|new Function|child_process' apps --exclude-dir=node_modules
5. Sin IA en el producto (ALTA). Vacío:
       grep -rniE 'anthropic|openai|@ai-sdk' apps --exclude-dir=node_modules
6. Sin secretos ni ficheros .env (ALTA): git status no muestra ningún .env, y
       grep -rniE 'api[_-]?key|secret|password' apps --exclude-dir=node_modules
7. Errores 500 sin detalles internos (MEDIA, D-006): el manejador de errores no devuelve stack ni el message interno.
8. X-Reloj ignorado en producción (MEDIA):
       grep -rn 'X-Reloj' apps/api/src
   y comprueba que se condiciona a NODE_ENV.
9. Dependencias: npm audit --omit=dev. Si hay high o critical, MEDIA. Cada dependencia nueva del diff necesita una task que la pida; si sobra, BAJA.
10. Límites de entrada (BAJA): express.json con límite de tamaño, y longitudes de texto según la épica (descripción de 5 a 200).

Sobre el propio sistema de agentes:
- El diff no toca .claude/, scripts/ ni test/sistema/. Si lo hace, hallazgo BAJA: hay sistema mezclado en un change de producto.
- node scripts/estado.mjs <change> muestra la spec y los tests INTACTO.

Si una comprobación no se puede ejecutar (por ejemplo, la guardia la bloquea), no la esquives: va a SIN VERIFICAR.

Fuentes: OWASP Top 10 (inyección, control de acceso, configuración) y D-006.
```

### 10 · `.claude/skills/diseno-bicicampus/SKILL.md`
```markdown
---
name: diseno-bicicampus
description: Sistema de diseño de la web de BiciCampus (tokens, elemento firma, lista negra, calidad mínima y revisión visual). Úsalo en cualquier change -web y al revisar pantallas.
user-invocable: false
paths: apps/web/**
---

# Diseño de BiciCampus

## Fuente única
- Dirección visual: docs/diseno.md. La decide el equipo y manda sobre esta skill.
- Estilo: apps/web/src/estilo/tokens.css (colores con nombre, tipografía, espaciado en múltiplos de 4 px, radios por jerarquía) y los componentes base de apps/web/src/estilo/. Ningún color hex, tamaño de fuente ni sombra fuera de tokens.css.
- Tipografía: Barlow Semi Condensed para nombres de estación y cifras grandes; Atkinson Hyperlegible para todo lo demás. Cifras con tabular-nums.

## Elemento firma: el dock
Cada estación se dibuja como su fila real de docks (FilaDocks): bici, patinete con su batería como relleno, libre y averiado. La ocupación y el semáforo (VACIA, NORMAL, LLENA) se leen en esa fila, no en una etiqueta de color suelta. Accesible: role="img" y un aria-label como «8 de 12 docks ocupados: 5 bicis, 2 patinetes, 1 averiado».

## Lista negra (delata un diseño genérico de IA)
Degradados · la misma sombra gris en todas las tarjetas · todo en tarjetas redondeadas idénticas · emojis · etiquetas en MAYÚSCULAS espaciadas · puntos medios «A · B» en la interfaz · flechas «→» en botones · fondo crema con acento terracota · fondo negro con acento verde ácido · la fuente Inter · iconos decorativos sin función · animaciones de entrada en cada bloque.

## Calidad mínima
- Móvil primero (360 px) y también escritorio. Foco visible con teclado. Contraste AA. Respeta prefers-reduced-motion.
- Etiqueta en cada campo. El estado nunca se comunica solo con color.

## Textos
- Castellano llano, en frase normal (no Title Case). Botones con el verbo primero: «Reservar P-017».
- Errores que dicen qué pasó y qué hacer, a partir del code: «Este patinete no tiene batería suficiente. Elige otro con más carga.»
- Estados vacíos que invitan a actuar. Importes como 1,50 €.

## Revisión visual (el programador antes de terminar; el revisor al revisar)
Con la API y la web arrancadas:
    npx playwright screenshot --viewport-size=390,844 http://localhost:5173/<ruta> docs/trabajo/capturas/<change>/<pantalla>-movil.png
    npx playwright screenshot --viewport-size=1280,800 http://localhost:5173/<ruta> docs/trabajo/capturas/<change>/<pantalla>-escritorio.png
Mira cada PNG con Read y compáralo con docs/diseno.md y con esta lista. Como máximo, dos pasadas de corrección. Un incumplimiento de la lista negra es un hallazgo MEDIA.
```

---

## Tres ajustes que estas skills piden fuera de ellas

1. **Autor-tests.** Su prompt dice «no cambies ningún título ni borres ningún it», pero en un CR la skill `tests-aceptacion` le pide quitar los it de escenarios modificados. Añadid esta línea en el paso 1 del agente: «Excepción: en un change cr, sigue la sección "En un change cr" de la skill tests-aceptacion».
2. **X-Reloj solo fuera de producción.** Lo incluye `contrato-bicicampus` porque el revisor del simulacro lo marcó como hallazgo MEDIA, pero todavía no es una decisión. Registradla en `decisiones.md` con el siguiente número del bloque de quien la tome.
3. **Nombres de parámetros.** `formato-analisis` usa snake_case (`bateria_min`), mientras que `negocio.ts` usará camelCase (`bateriaMinimaPct`). No hace falta que coincidan: unos sirven para comparar análisis y los otros para el código. Pero la etiqueta `[Ex-Rn]` sí debe coincidir en los dos sitios.

## Comprobación en 2 minutos

```bash
wc -l .claude/skills/*/SKILL.md                        # cada una ≈ 45 líneas como máximo, frontmatter incluido
npm run test:sistema                                   # agentes.test ya no avisa de skills inexistentes
grep -rh "^name:" .claude/skills/*/SKILL.md | sort     # 10 nombres, idénticos a los de skills: de los agentes
```

Con la primera prueba real (`/requisitos E2` en modo completo), revisad en la salida de `comparar` el porcentaje de reglas «exactas» y los códigos inventados. Es la medida directa de si `formato-analisis` y las dos lentes funcionan, y es una cifra que podéis llevar al pitch.
