---
name: gherkin-bicicampus
description: Formato de las historias de usuario y de sus escenarios en BiciCampus (contratos C3 y C4). Úsalo al escribir docs/trabajo/historias-<ID>.md.
user-invocable: false
---

# Historias y escenarios

## Cabecera de cada historia (la lee plan.mjs: claves y orden exactos)
Los campos van separados por " | " (barra con un espacio a cada lado). Un campo vacío lleva un guion normal.

    ## [US-21] Reservar un vehículo durante 10 minutos
    Épica: E2 | Cubre: E2-R1, E2-R2, E2-R5, E2-R6 | Estimación: M | Depende de: e1-vehiculos | Change: e2-reservar | Capacidad: prestamos | Estado-CR: -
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
- Un solo "Cuando" por escenario. Si hay dos acciones, son dos escenarios.
- Datos concretos de la semilla y del reloj; status, code y valores literales de la fila de origen.
- Hasta 8 escenarios por historia. S = hasta 3 y sin estados nuevos; M = de 4 a 8, o si cambia estados. Si saldría L, divídela.
- Numeración por bloques: E1 1 a 19, E2 20 a 39, E3 40 a 59, E4 60 a 79, E5 80 a 99, CR desde 100. Dentro de cada historia: CA1, CA2 y siguientes.
- Capacidades: estaciones (E1), prestamos (E2), tarifas (E3), incidencias (E4), exportacion (E5), web (pantallas).
- Changes: <épica>-<slug>, con 1 a 3 historias de la misma capacidad. <épica>-web en la última ola, si la épica tiene wireframe. cr<n>-<slug> en un CR.
- Escenarios de web: lo que una persona ve o hace en pantalla (por ejemplo, "la lista muestra ST-01 con 2 docks libres"), no detalles de la API.

## Al final del fichero
    ## Cobertura
    | fila de requisitos | historia, escenario |
Cada fila de requisitos-<ID>.md aparece una sola vez, o como "trasladado a Ex (D-014)".
