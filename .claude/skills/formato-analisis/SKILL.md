---
name: formato-analisis
description: Formato común de la tabla de casos de los analistas A y B (contrato C1). Úsalo al escribir o leer docs/trabajo/analisis-<ID>.<A|B>.md o al reconciliar dos análisis.
user-invocable: false
---

# Tabla de casos (C1)

Cabecera y tabla, en este orden (la cabecera lleva comas):

    analista: B, ID: E2, reloj base: 2026-12-01 09:10 Europe/Madrid
    ALCANCE: SOLO_VALOR | COMPORTAMIENTO   (solo en un CR y solo el analista B)
    | id | regla | actor | dado | cuando | status | code | efectos | parametros | decision |

En un CR, una columna final: afecta = NUEVA, MODIFICA, ELIMINA o SIN_CAMBIO.
Columna por columna:
- id: A-01 o B-01, seguidos.
- regla: Ex-Rn tal como aparece en docs/epicas/contrato.json.
- actor: u1 a u5 (E0) o el rol (USUARIO, OPERARIO, GESTOR).
- dado: estado previo con datos de la semilla (P-018 DISPONIBLE, batería 19).
- cuando: método y ruta con /api, y el cuerpo si lo hay: POST /api/prestamos/{id}/devolver {estacionId: ST-05}.
- status: numérico. Las épicas dan 201 al crear y 200 al devolver; en lo demás, el de la épica o una D-xxx vigente (D-001, D-003, D-009).
- code: UPPER_SNAKE literal de la épica, o "-". Nunca NO_ESPECIFICADO.
- efectos: "<id> pasa a <ESTADO>", "<id> sigue <ESTADO>", "<campo>=<valor>" (importeCent=150), o "-".
- parametros: nombre=valor de la lista de abajo, separados por "; ", o "-".
- decision: solo las D-xxx vigentes cuyo tema nombra esa regla (D-005 (E1-R6 y E2-R5) en una fila de E2-R5), separadas por coma, o "-". Las generales (D-000, D-001, D-003, D-006, D-013, D-016) no se citan y las (PROPUESTA) no cuentan.
  Motivo: comparar.mjs marca la regla como decidida si cualquier fila cita una D-xxx vigente, y así se saltaría la reconciliación.
Toda celda vacía es "-", nunca un guion largo ni un espacio: comparar.mjs solo trata "-" como vacío. Ninguna celda contiene |; escribe 'o' en su lugar.

Nombres de parámetros. Los dos analistas usan los mismos, porque el comparador los compara literalmente:
hora_apertura=07:00; hora_cierre=22:00; bateria_min=20; reserva_min=10; exceso_min=240; descarga_min_por_punto=3;
bici_gratis_min=30; bici_bono_gratis_min=60; bloque_min=15; bloque_cent=50; patinete_desbloqueo_cent=50;
patinete_min_cent=15; plus_descuento_pct=50; tope_diario_cent=600; recargo_cent=500; excesos_bloqueo=2;
ventana_excesos_dias=30; bloqueo_dias=7; bono_dias=30; descripcion_min=5; descripcion_max=200; incidencias_dia_max=5
Si necesitas uno que no está, créalo en minúsculas_con_guiones_bajos y con la unidad en el nombre.

Normas:
- Una fila por caso y por regla. Valores literales: nada de "batería baja", "error" o "un usuario".
- Lo que no dicen ni la épica ni una decisión vigente: code "-" y una línea en Huecos.
- Después de la tabla, "## Huecos". Primera línea: "HUECOS: SÍ (n)" o "HUECOS: NO". Luego, "- Ex-Rn: <pregunta concreta>".
