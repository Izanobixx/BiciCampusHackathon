Contexto: hackathon NTT DATA x UPV. No programamos la app a mano: construimos un SISTEMA DE AGENTES de Claude Code
que la construye con Spec-Driven Development (OpenSpec). App BiciCampus: API Express 5 (:3001, /api) + SQLite
(better-sqlite3) y web React + Vite (:5173), TypeScript estricto, Vitest + Supertest. Lee .claude/hints/stack-y-estandares.md.

Principio de diseño: el modelo solo trabaja donde hace falta criterio; todo lo verificable lo hace código (scripts Node
sin dependencias, 0 tokens) y lo imponen hooks. Los agentes no se hablan: se pasan RUTAS de ficheros en docs/trabajo/.

Reglas para escribir el sistema:
- Node 22, ESM (.mjs), SIN dependencias npm en scripts/ y .claude/guardias/. Todos los scripts usan rutas de scripts/rutas.mjs.
- Español en mensajes, nombres y documentos.
- Tests del sistema con node:test en test/sistema/*.test.mjs, sobre un repo git TEMPORAL (mkdtemp + git init -b main),
  nunca sobre el repo real (salvo repo.test.mjs).
- NO leas transcripts de Claude Code ni dependas de su formato interno: cambia entre versiones. De la entrada de los hooks
  usa solo: tool_name, tool_input, agent_type, agent_id, agent_transcript_path, stop_hook_active.
- No toques .claude/settings.json, .claude/hooks/ ni .github/ (son de la organización).
- Estilo de todo lo que escribas (código, documentos, mensajes de scripts y de agentes): puntuación normal. Nada de
  raya larga, punto medio, flechas, puntos suspensivos de un solo carácter ni símbolos matemáticos como "mayor o igual":
  usa comas, dos puntos, paréntesis, "a", "mayor o igual que" y el guion normal. Sin emojis.

CONTRATOS DE FORMATO (fuente única: scripts, agentes y skills los usan tal cual):
C1 Análisis, docs/trabajo/analisis-<ID>.<A|B>.md. Cabecera: "analista: A|B, ID: <ID>, reloj base: <fecha hora> Europe/Madrid"
   y, solo en un CR, "ALCANCE: SOLO_VALOR | COMPORTAMIENTO". Tabla:
   | id | regla | actor | dado | cuando | status | code | efectos | parametros | decision |
   id A-01 o B-01; regla Ex-Rn; status numérico; code UPPER_SNAKE o "-"; parametros "nombre=valor; ..." o "-";
   decision "D-xxx, D-yyy" o "-". En un CR, columna extra al final: afecta = NUEVA, MODIFICA, ELIMINA o SIN_CAMBIO.
   Después "## Huecos": primera línea "HUECOS: SÍ (n)" o "HUECOS: NO" y luego "- Ex-Rn: <pregunta>" por hueco.
C2 Reconciliación, docs/trabajo/reconciliacion-<ID>.md. Tabla: | regla | clase | usar | pregunta |
   clase = FORMA, COMPLEMENTARIA, INVENTADA, CONFLICTO o HUECO; usar = ids de fila separados por coma, o PENDIENTE;
   pregunta solo si usar = PENDIENTE: "<título corto>: ¿...? A) ... [ids] B) ... [ids]".
C3 Historias, docs/trabajo/historias-<ID>.md. "## [US-n] <título>" y en la línea siguiente:
   "Épica: Ex | Cubre: Ex-Rn, Ex-Rm | Estimación: S o M | Depende de: <changes> o - | Change: <change> | Capacidad: <cap> | Estado-CR: - o NUEVA o MODIFICADA o OBSOLETA"
   Escenarios: "Escenario: <título C4>" y líneas Dado, Cuando, Entonces y "Origen: <id de fila>".
C4 Título de escenario = título de test, idéntico en historias, spec y test: "[US-n] CAk [Ex-Rm] <descripción>" o "[NUCLEO-n] <descripción>".
C5 Decisiones, docs/memoria/decisiones.md: "- D-xxx (tema): decisión. Decide: quién, fecha." Si lleva "(PROPUESTA)" no está decidida.
C6 Mensaje final de cada agente: "ESTADO: ..." (el revisor, "VEREDICTO: ...") + "RUTA: ..." + 3 líneas como máximo. Nunca contenido de ficheros.
C7 QA, docs/trabajo/qa-<change>.md: la primera línea es exactamente "VEREDICTO: APROBADO" o "VEREDICTO: RECHAZADO".
