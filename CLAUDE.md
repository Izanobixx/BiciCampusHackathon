
## Sistema de agentes BiciCampus
Fases y comandos (los lanza una persona, con /clear entre una fase y la siguiente):
1. /requisitos ID [--ligero]: analistas A y B, comparar, reconciliador y consolidar. PUERTA 1.
2. /planificar ID: historiador, plan.mjs y publicar.mjs en ensayo. PUERTA 2.
3. /construir change: arquitecto, PUERTA 3, esqueletos, autor-tests, programador, revisor y PUERTA 4 (y PUERTA VISUAL en -web).
4. /cambio CRn: impacto, pausa de lo afectado y el mismo flujo en modo cr.
Dónde vive todo: épicas en docs/epicas/, trabajo de los agentes en docs/trabajo/, decisiones en docs/memoria/decisiones.md,
sellos en docs/aprobaciones/, specs en openspec/, código en apps/, cifras en docs/evidencias/, equipo en docs/equipo.md.
Estado en cualquier momento: node scripts/estado.mjs.
Reglas duras:
- La spec manda: primero spec sellada, después tests sellados y después código. El código no cambia ni tests ni spec.
- Solo una persona aprueba, en su terminal: node scripts/aprobar.mjs ruta. Ningún agente sella ni se salta una PUERTA.
- Sella siempre alguien distinto de quien lanzó el flujo.
- Una rama por change, con el nombre del change. Nadie hace push a main.
- Los agentes se pasan rutas, nunca contenido. Si una guardia bloquea, no se busca otro camino.
- Las decisiones con (PROPUESTA) no están decididas.
