# Lecciones candidatas para las skills

Regla: este fichero solo propone. Una persona decide cada fila y cambia su estado a ACEPTADA o DESCARTADA.
Si se acepta, quien es dueño de la skill la edita en un commit normal "feat(skill): ... (lección L-xxx)".
Nunca se edita una skill durante un CR abierto. Lo genera node scripts/lecciones.mjs y no escribe en .claude/.

| id | señal | veces | evidencia | skill propuesta | estado |
|---|---|---|---|---|---|
| L-001 | SUPUESTO-ARNÉS en un test de aceptación | 3 | apps/api/test/aceptacion/e2-reservar.test.ts, apps/api/test/aceptacion/nucleo.test.ts | tests-aceptacion, contrato-bicicampus | PROPUESTA |
| L-002 | SUPUESTO-ARNÉS implementado por el programador | 17 | docs/trabajo/impl-e1-busqueda.md, docs/trabajo/impl-e1-contrato.md, docs/trabajo/impl-e1-derivados.md, docs/trabajo/impl-e1-estaciones.md, docs/trabajo/impl-e1-web.md, docs/trabajo/impl-e2-devolver.md, docs/trabajo/impl-e2-mantenimiento.md, docs/trabajo/impl-e2-reservar.md, docs/trabajo/impl-e2-web.md, docs/trabajo/impl-e3-tarifas.md, docs/trabajo/impl-e4-cola.md, docs/trabajo/impl-e4-efectos.md, docs/trabajo/impl-e4-panel.md, docs/trabajo/impl-e4-reportar.md, docs/trabajo/impl-e4-web.md, docs/trabajo/impl-e5-exportar-viajes.md, docs/trabajo/impl-nucleo.md | tests-aceptacion, contrato-bicicampus | PROPUESTA |
| L-003 | desviación de diseño | 2 | docs/trabajo/impl-e4-web.md, docs/trabajo/impl-nucleo.md | diseno-bicicampus | PROPUESTA |
| L-004 | desviación de sobreconstrucción | 1 | docs/trabajo/impl-e4-panel.md | lo-justo | PROPUESTA |
| L-005 | desviación declarada por el programador | 7 | docs/trabajo/impl-e1-busqueda.md, docs/trabajo/impl-e1-derivados.md, docs/trabajo/impl-e1-estaciones.md, docs/trabajo/impl-e1-web.md, docs/trabajo/impl-e2-web.md, docs/trabajo/impl-e3-tarifas.md, docs/trabajo/impl-e5-exportar-viajes.md | sin asignar | PROPUESTA |
| L-006 | hallazgo BAJA de diseño | 6 | docs/trabajo/qa-e1-web.md, docs/trabajo/qa-e2-web.md, docs/trabajo/qa-e4-web.md | diseno-bicicampus | PROPUESTA |
| L-007 | hallazgo BAJA de otros | 34 | docs/trabajo/qa-e1-busqueda.md, docs/trabajo/qa-e1-estaciones.md, docs/trabajo/qa-e1-web.md, docs/trabajo/qa-e2-devolver.md, docs/trabajo/qa-e2-mantenimiento.md, docs/trabajo/qa-e2-web.md, docs/trabajo/qa-e3-tarifas.md, docs/trabajo/qa-e4-cola.md, docs/trabajo/qa-e4-efectos.md, docs/trabajo/qa-e4-panel.md, docs/trabajo/qa-e4-reportar.md, docs/trabajo/qa-e4-web.md, docs/trabajo/qa-e5-exportar-viajes.md, docs/trabajo/qa-nucleo.md | sin asignar | PROPUESTA |
| L-008 | hallazgo BAJA de seguridad | 15 | docs/trabajo/qa-e1-contrato.md, docs/trabajo/qa-e1-derivados.md, docs/trabajo/qa-e1-estaciones.md, docs/trabajo/qa-e2-devolver.md, docs/trabajo/qa-e2-web.md, docs/trabajo/qa-e3-tarifas.md, docs/trabajo/qa-e4-cola.md, docs/trabajo/qa-e4-efectos.md, docs/trabajo/qa-e5-exportar-viajes.md, docs/trabajo/qa-nucleo.md | revision-seguridad | PROPUESTA |
| L-009 | hallazgo BAJA de sobreconstrucción | 4 | docs/trabajo/qa-e1-contrato.md, docs/trabajo/qa-e2-mantenimiento.md, docs/trabajo/qa-e4-cola.md, docs/trabajo/qa-e5-exportar-viajes.md | lo-justo | PROPUESTA |
| L-010 | hallazgo MEDIA de otros | 1 | docs/trabajo/qa-e1-web.md | sin asignar | PROPUESTA |
| L-011 | hallazgo MEDIA de seguridad | 2 | docs/trabajo/qa-e1-busqueda.md, docs/trabajo/qa-nucleo.md | revision-seguridad | PROPUESTA |
| L-012 | regla en CONFLICTO entre analistas | 1 | docs/trabajo/reconciliacion-CR2.md | sin asignar | PROPUESTA |
